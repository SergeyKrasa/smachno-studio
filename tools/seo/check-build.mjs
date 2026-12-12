import fs from "node:fs";
import path from "node:path";
import {
  DOCS_DIR,
  DEFAULT_MANIFEST_PATH,
  SITE_ORIGIN,
  walkFiles,
  collectDocsRoutes,
  findIndexNowFilesInDocs,
  readManifest,
  writeManifest,
  diffManifest
} from "./lib.mjs";

function parseArgs(argv) {
  const args = {
    manifest: DEFAULT_MANIFEST_PATH,
    initManifest: false,
    requireIndexNow: false,
    json: false
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--manifest" && argv[i + 1]) args.manifest = path.resolve(argv[++i]);
    else if (a === "--init-manifest") args.initManifest = true;
    else if (a === "--require-indexnow") args.requireIndexNow = true;
    else if (a === "--json") args.json = true;
  }
  return args;
}

function resolveLocalRef(docsDir, fromRel, rawRef) {
  const ref = rawRef.split("#")[0].split("?")[0].trim();
  if (!ref || /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(ref)) return null;
  let targetRel;
  if (ref.startsWith("/")) {
    targetRel = ref.slice(1);
  } else {
    const baseDir = path.posix.dirname(fromRel.replace(/\\/g, "/"));
    targetRel = path.posix.normalize(path.posix.join(baseDir === "." ? "" : baseDir, ref));
  }
  if (targetRel.endsWith("/") || targetRel === "") return path.join(docsDir, targetRel, "index.html");
  const exact = path.join(docsDir, targetRel);
  if (fs.existsSync(exact) && fs.statSync(exact).isDirectory()) return path.join(exact, "index.html");
  return exact;
}

function runSeoAudit(docsDir, { requireIndexNow }) {
  const errors = [];
  const warnings = [];
  const allFiles = walkFiles(docsDir);

  if (fs.existsSync(path.join(docsDir, "CNAME"))) {
    errors.push("docs/CNAME found (unexpected for Fornex root hosting).");
  }

  const textExts = new Set([".html", ".xml", ".txt", ".css", ".js", ".json", ".svg", ".webmanifest"]);
  for (const f of allFiles) {
    if (!textExts.has(path.extname(f).toLowerCase())) continue;
    const rel = path.relative(docsDir, f).replace(/\\/g, "/");
    const content = fs.readFileSync(f, "utf8");
    if (/sergeykrasa\.github\.io/i.test(content)) errors.push(`${rel}: contains github.io URL`);
    if (/\/smachno-studio\//i.test(content)) errors.push(`${rel}: contains /smachno-studio/ path prefix`);
  }

  // Validate HTML pages
  const htmlFiles = allFiles.filter((f) => f.endsWith(".html"));
  for (const file of htmlFiles) {
    const rel = path.relative(docsDir, file).replace(/\\/g, "/");
    const html = fs.readFileSync(file, "utf8");
    const route = rel === "index.html" ? "" : rel.endsWith("/index.html") ? rel.slice(0, -10) : rel;
    const expectedUrl = `${SITE_ORIGIN}/${route}`;

    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() || "";
    if (!title) errors.push(`${rel}: missing <title>`);
    else if (title.length > 90) warnings.push(`${rel}: <title> length ${title.length} > 90`);

    const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1]?.trim() || "";
    if (!desc) errors.push(`${rel}: missing meta description`);
    else if (desc.length < 40) warnings.push(`${rel}: meta description too short (${desc.length} chars)`);

    const robots = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1] || "";
    if (/noindex/i.test(robots)) errors.push(`${rel}: accidental noindex meta tag`);

    const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1] || "";
    if (canonical !== expectedUrl) errors.push(`${rel}: canonical="${canonical}" !== "${expectedUrl}"`);

    const ogUrl = html.match(/<meta\s+property="og:url"\s+content="([^"]+)"/i)?.[1] || "";
    if (ogUrl !== expectedUrl) errors.push(`${rel}: og:url="${ogUrl}" !== "${expectedUrl}"`);

    const ogImg = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i)?.[1] || "";
    if (!ogImg.startsWith(`${SITE_ORIGIN}/assets/img/`)) {
      errors.push(`${rel}: invalid og:image="${ogImg}"`);
    } else {
      const disk = path.join(docsDir, ogImg.slice(SITE_ORIGIN.length + 1));
      if (!fs.existsSync(disk)) errors.push(`${rel}: missing og:image file ${path.relative(docsDir, disk)}`);
    }

    // Structured data validation
    const jsonldBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
    if (rel !== "404.html" && rel !== "games/chef-challenge/index.html" && !rel.endsWith("recepty/index.html") && !rel.endsWith("nauka-vkusa/index.html") && !rel.endsWith("o-studii/index.html")) {
      if (jsonldBlocks.length === 0) warnings.push(`${rel}: no JSON-LD structured data`);
    }
    for (const block of jsonldBlocks) {
      try {
        const parsed = JSON.parse(block[1]);
        if (!parsed["@type"]) errors.push(`${rel}: JSON-LD missing @type`);
      } catch (e) {
        errors.push(`${rel}: invalid JSON-LD (${e.message})`);
      }
    }

    // Internal links & assets check
    for (const m of html.matchAll(/\b(?:href|src)="([^"]+)"/gi)) {
      const target = resolveLocalRef(docsDir, rel, m[1]);
      if (target && !fs.existsSync(target)) errors.push(`${rel}: broken ref "${m[1]}"`);
    }
    for (const m of html.matchAll(/\bsrcset="([^"]+)"/gi)) {
      for (const part of m[1].split(",")) {
        const ref = part.trim().split(/\s+/)[0];
        const target = resolveLocalRef(docsDir, rel, ref);
        if (target && !fs.existsSync(target)) errors.push(`${rel}: broken srcset ref "${ref}"`);
      }
    }
  }

  // Validate robots.txt
  const robotsPath = path.join(docsDir, "robots.txt");
  if (!fs.existsSync(robotsPath)) {
    errors.push("docs/robots.txt missing");
  } else {
    const rt = fs.readFileSync(robotsPath, "utf8");
    if (!rt.includes("Allow: /") || !rt.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`)) {
      errors.push("docs/robots.txt missing Allow: / or Sitemap URL");
    }
  }

  // Validate sitemap.xml + <lastmod>
  const sitemapPath = path.join(docsDir, "sitemap.xml");
  const sitemapDates = {};
  if (!fs.existsSync(sitemapPath)) {
    errors.push("docs/sitemap.xml missing");
  } else {
    const sm = fs.readFileSync(sitemapPath, "utf8");
    const urlNodes = [...sm.matchAll(/<url>\s*<loc>(.*?)<\/loc>\s*(?:<lastmod>(.*?)<\/lastmod>)?\s*<\/url>/g)];
    const routes = collectDocsRoutes(docsDir);
    const routeSet = new Set(routes.map((r) => r.url));
    const smSet = new Set();

    for (const node of urlNodes) {
      const loc = node[1];
      const lastmod = node[2] || "";
      if (!loc.startsWith(`${SITE_ORIGIN}/`)) errors.push(`sitemap.xml non-production loc: ${loc}`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) errors.push(`sitemap.xml missing/invalid <lastmod> for ${loc}: "${lastmod}"`);
      if (smSet.has(loc)) errors.push(`sitemap.xml duplicate loc: ${loc}`);
      smSet.add(loc);
      sitemapDates[loc] = lastmod;
      if (!routeSet.has(loc)) errors.push(`sitemap.xml loc does not map to a public HTML page: ${loc}`);
    }
    for (const r of routes) {
      if (!smSet.has(r.url)) errors.push(`Public page missing from sitemap.xml: ${r.url}`);
    }
  }

  // Validate IndexNow key file(s)
  const indexNowFiles = findIndexNowFilesInDocs(docsDir);
  if (requireIndexNow && indexNowFiles.length === 0) {
    errors.push("IndexNow key file missing in docs/ root (--require-indexnow specified).");
  }
  if (indexNowFiles.length > 1) {
    warnings.push(`Multiple *.txt key candidates found at docs root: ${indexNowFiles.map((f) => f.fileName).join(", ")}`);
  }
  for (const inf of indexNowFiles) {
    if (!inf.valid) {
      errors.push(`Invalid IndexNow key file ${inf.fileName}: ${inf.errors.join("; ")}`);
    }
  }

  return { errors, warnings, htmlCount: htmlFiles.length, sitemapDates, indexNowFiles };
}

const args = parseArgs(process.argv.slice(2));
const audit = runSeoAudit(DOCS_DIR, { requireIndexNow: args.requireIndexNow });
const currentRoutes = collectDocsRoutes(DOCS_DIR);
const prevManifest = readManifest(args.manifest);
const diff = diffManifest(currentRoutes, prevManifest);

if (args.initManifest && audit.errors.length === 0) {
  const pages = {};
  for (const r of currentRoutes) {
    pages[r.url] = {
      hash: r.hash,
      lastmod: audit.sitemapDates[r.url] || new Date().toISOString().slice(0, 10),
      checkedAt: new Date().toISOString()
    };
  }
  writeManifest(args.manifest, {
    site: SITE_ORIGIN,
    updatedAt: new Date().toISOString(),
    pages
  });
}

const summary = {
  ok: audit.errors.length === 0,
  htmlChecked: audit.htmlCount,
  sitemapUrls: Object.keys(audit.sitemapDates).length,
  indexNowFiles: audit.indexNowFiles.map((f) => ({ valid: f.valid, keyLength: f.keyLength, sha256: f.sha256 })),
  manifestPresent: Boolean(prevManifest),
  manifestInitializedNow: Boolean(args.initManifest && audit.errors.length === 0),
  diff: {
    added: diff.added.map((x) => x.url),
    modified: diff.modified.map((x) => x.url),
    removed: diff.removed.map((x) => x.url),
    unchangedCount: diff.unchanged.length
  },
  warnings: audit.warnings,
  errors: audit.errors
};

if (args.json) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log(`SEO audit: ${summary.ok ? "PASS" : "FAIL"} (${summary.htmlChecked} HTML pages, ${summary.sitemapUrls} sitemap URLs)`);
  console.log(`IndexNow root files: ${summary.indexNowFiles.length ? summary.indexNowFiles.map((f) => `valid=${f.valid}, len=${f.keyLength}`).join("; ") : "none (not configured yet)"}`);
  console.log(`Page diff (${summary.manifestPresent ? "vs manifest" : "no prior manifest yet"}): +${summary.diff.added.length} added, ~${summary.diff.modified.length} modified, -${summary.diff.removed.length} removed, =${summary.diff.unchangedCount} unchanged`);
  if (summary.diff.added.length) console.log("  Added:", summary.diff.added.join(", "));
  if (summary.diff.modified.length) console.log("  Modified:", summary.diff.modified.join(", "));
  if (summary.diff.removed.length) console.log("  Removed:", summary.diff.removed.join(", "));
  if (summary.warnings.length) console.log("Warnings:\n  - " + summary.warnings.join("\n  - "));
  if (summary.errors.length) console.error("Errors:\n  - " + summary.errors.join("\n  - "));
}

if (!summary.ok) process.exit(1);
