import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { DOCS_DIR, REPO_ROOT, findIndexNowFilesInDocs, sha256 } from "./lib.mjs";

function parseArgs(argv) {
  const args = {
    out: path.join(REPO_ROOT, "fornex", "smachnostudio-fornex-deploy.zip"),
    requireIndexNow: false
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out" && argv[i + 1]) args.out = path.resolve(argv[++i]);
    else if (a === "--require-indexnow") args.requireIndexNow = true;
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
const htaccessPath = path.join(REPO_ROOT, "fornex", ".htaccess");

if (!fs.existsSync(DOCS_DIR) || !fs.existsSync(path.join(DOCS_DIR, "index.html"))) {
  console.error("Missing docs/index.html. Run `node build.mjs` first.");
  process.exit(1);
}
if (!fs.existsSync(htaccessPath)) {
  console.error(`Missing ${htaccessPath}.`);
  process.exit(1);
}

const indexNowFiles = findIndexNowFilesInDocs(DOCS_DIR);
if (args.requireIndexNow && !indexNowFiles.some((f) => f.valid)) {
  console.error("No valid IndexNow key file found at docs/ root (--require-indexnow set).");
  process.exit(1);
}

fs.mkdirSync(path.dirname(args.out), { recursive: true });

// Pack using .NET ZipArchive via PowerShell so paths strictly use POSIX '/' and preserve dotfiles (.htaccess)
const psPack = `
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$docsDir = $env:PACK_DOCS_DIR
$htaccessPath = $env:PACK_HTACCESS
$zipPath = $env:PACK_ZIP_PATH
$excludeRel = @(
  ".nojekyll",
  "assets/img/SOURCES.md",
  "assets/img/games/chef-challenge/IMAGES.md",
  "games/chef-challenge/README.md",
  "games/chef-challenge/audio/README.txt"
)
if (Test-Path -LiteralPath $zipPath) { Remove-Item -LiteralPath $zipPath -Force }
$zip = [System.IO.Compression.ZipFile]::Open($zipPath, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($f in (Get-ChildItem -LiteralPath $docsDir -Recurse -Force -File)) {
    $rel = $f.FullName.Substring($docsDir.Length + 1).Replace('\\', '/')
    if ($excludeRel -contains $rel) { continue }
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
  [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $htaccessPath, ".htaccess", [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
} finally {
  $zip.Dispose()
}
`;

execFileSync("powershell.exe", ["-NoProfile", "-Command", psPack], {
  env: {
    ...process.env,
    PACK_DOCS_DIR: DOCS_DIR,
    PACK_HTACCESS: htaccessPath,
    PACK_ZIP_PATH: args.out
  },
  stdio: "inherit"
});

// Verify ZIP contents directly from disk stream
const psInspect = `
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($env:PACK_ZIP_PATH)
try {
  $sha = [System.Security.Cryptography.SHA256]::Create()
  function EntryHash($name) {
    $e = $zip.GetEntry($name)
    if ($null -eq $e) { return $null }
    $s = $e.Open()
    $ms = New-Object System.IO.MemoryStream
    try { $s.CopyTo($ms); return ([System.BitConverter]::ToString($sha.ComputeHash($ms.ToArray()))).Replace("-", "").ToLowerInvariant() }
    finally { $s.Dispose(); $ms.Dispose() }
  }
  $names = @($zip.Entries | ForEach-Object { $_.FullName })
  $rootFiles = @($names | Where-Object { $_ -notmatch '/' } | Sort-Object)
  $rootHashes = @{}
  foreach ($rf in $rootFiles) { $rootHashes[$rf] = EntryHash $rf }
  [ordered]@{
    entryCount = $names.Count
    backslashes = @($names | Where-Object { $_ -match '\\\\' })
    rootFiles = $rootFiles
    topDirs = @($names | Where-Object { $_ -match '/' } | ForEach-Object { ($_ -split '/')[0] } | Sort-Object -Unique)
    forbidden = @($names | Where-Object {
      $_ -match '^(docs|src|content|references|fornex|tools)/' -or
      $_ -match 'node_modules|wp-|xmlrpc|\\.php$|\\.nojekyll$|README|SOURCES\\.md|IMAGES\\.md|build\\.mjs|INSTALL-FORNEX|\\.zip$|\\.git|\\.seo-state|secrets\\.json|\\.indexnow\\.key$'
    })
    rootHashes = $rootHashes
  } | ConvertTo-Json -Depth 4
} finally {
  $zip.Dispose()
}
`;

const report = JSON.parse(
  execFileSync("powershell.exe", ["-NoProfile", "-Command", psInspect], {
    env: { ...process.env, PACK_ZIP_PATH: args.out },
    encoding: "utf8"
  })
);

const errors = [];
if (report.backslashes.length > 0) errors.push(`Backslashes found in ZIP entries: ${report.backslashes.length}`);
if (report.forbidden.length > 0) errors.push(`Forbidden files inside ZIP: ${report.forbidden.join(", ")}`);

for (const reqRoot of [".htaccess", "404.html", "index.html", "robots.txt", "sitemap.xml"]) {
  if (!report.rootFiles.includes(reqRoot)) {
    errors.push(`Missing ${reqRoot} directly at ZIP root.`);
  }
}

const diskComparisons = [
  [".htaccess", htaccessPath],
  ["index.html", path.join(DOCS_DIR, "index.html")],
  ["404.html", path.join(DOCS_DIR, "404.html")],
  ["robots.txt", path.join(DOCS_DIR, "robots.txt")],
  ["sitemap.xml", path.join(DOCS_DIR, "sitemap.xml")],
  ...indexNowFiles.map((inf) => [inf.fileName, inf.filePath])
];
for (const [entryName, diskFile] of diskComparisons) {
  const diskHash = sha256(fs.readFileSync(diskFile));
  if (report.rootHashes[entryName] !== diskHash) {
    errors.push(`SHA-256 mismatch at archive root for ${entryName}`);
  }
}

const sizeBytes = fs.statSync(args.out).size;
console.log(JSON.stringify({
  ok: errors.length === 0,
  zipPath: args.out,
  zipSizeBytes: sizeBytes,
  zipSizeMB: Number((sizeBytes / 1048576).toFixed(2)),
  entryCount: report.entryCount,
  rootFiles: report.rootFiles.map((f) => (f.endsWith(".txt") && f !== "robots.txt" ? `<indexnow-key:${f.length - 4}>.txt` : f)),
  topDirs: report.topDirs,
  errors
}, null, 2));

if (errors.length > 0) process.exit(1);
