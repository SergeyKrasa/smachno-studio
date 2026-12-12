import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const DOCS_DIR = path.join(REPO_ROOT, "docs");
export const DEFAULT_MANIFEST_PATH = path.join(REPO_ROOT, ".seo-state", "manifest.json");
export const DEFAULT_NOTIFY_LOG_PATH = path.join(REPO_ROOT, ".seo-state", "notify-log.jsonl");
export const SITE_ORIGIN = "https://smachnostudio.com";
export const INDEXNOW_KEY_RE = /^[a-zA-Z0-9-]{8,128}$/;

/** Normalize generated HTML before hashing so build cache-buster strings (?v=...) don't cause false diffs. */
export function normalizeHtmlForHash(html) {
  return String(html)
    .replace(/\r\n/g, "\n")
    .replace(/(\.(?:css|js))\?v=[a-z0-9]+/gi, "$1");
}

/** Return lowercase hex SHA-256 digest of string or Buffer. */
export function sha256(input) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

/** Recursively list all files inside a directory. */
export function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

/** Collect all public HTML routes under docs/ (excluding 404.html), sorted deterministically. */
export function collectDocsRoutes(docsDir = DOCS_DIR) {
  const htmlFiles = walkFiles(docsDir)
    .filter((f) => f.endsWith(".html"))
    .sort((a, b) => a.localeCompare(b));

  const routes = [];
  for (const filePath of htmlFiles) {
    const rel = path.relative(docsDir, filePath).replace(/\\/g, "/");
    if (rel === "404.html") continue;
    const route = rel === "index.html" ? "" : rel.endsWith("/index.html") ? rel.slice(0, -10) : rel;
    const rawHtml = fs.readFileSync(filePath, "utf8");
    const hash = sha256(normalizeHtmlForHash(rawHtml));
    routes.push({
      route,
      url: `${SITE_ORIGIN}/${route}`,
      rel,
      filePath,
      hash
    });
  }
  return routes.sort((a, b) => a.route.localeCompare(b.route));
}

/** Load and validate local IndexNow key from env or %USERPROFILE%/.smachno-seo/ without logging raw value. */
export function loadIndexNowKey() {
  const envKey = process.env.INDEXNOW_KEY?.trim();
  if (envKey) {
    if (!INDEXNOW_KEY_RE.test(envKey)) {
      throw new Error("INDEXNOW_KEY env variable has invalid format (expected 8-128 chars of a-z, A-Z, 0-9, -).");
    }
    return { key: envKey, source: "env:INDEXNOW_KEY" };
  }

  const secretDir = path.join(os.homedir(), ".smachno-seo");
  const secretsJson = path.join(secretDir, "secrets.json");
  if (fs.existsSync(secretsJson)) {
    const data = JSON.parse(fs.readFileSync(secretsJson, "utf8").replace(/^\uFEFF/, ""));
    const k = String(data.indexNowKey || data.INDEXNOW_KEY || "").trim();
    if (k) {
      if (!INDEXNOW_KEY_RE.test(k)) {
        throw new Error(`Invalid indexNowKey in ${secretsJson} (expected 8-128 chars of a-z, A-Z, 0-9, -).`);
      }
      return { key: k, source: "~/.smachno-seo/secrets.json" };
    }
  }

  const keyTxt = path.join(secretDir, "indexnow.key");
  if (fs.existsSync(keyTxt)) {
    const k = fs.readFileSync(keyTxt, "utf8").replace(/^\uFEFF/, "").trim();
    if (k) {
      if (!INDEXNOW_KEY_RE.test(k)) {
        throw new Error(`Invalid key in ${keyTxt} (expected 8-128 chars of a-z, A-Z, 0-9, -).`);
      }
      return { key: k, source: "~/.smachno-seo/indexnow.key" };
    }
  }

  return null;
}

/** Detect and strictly validate any IndexNow key *.txt files placed directly at docs root. */
export function findIndexNowFilesInDocs(docsDir = DOCS_DIR) {
  const results = [];
  if (!fs.existsSync(docsDir)) return results;

  for (const entry of fs.readdirSync(docsDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    if (!entry.name.endsWith(".txt") || entry.name === "robots.txt") continue;
    const base = entry.name.slice(0, -4);
    const full = path.join(docsDir, entry.name);
    const buf = fs.readFileSync(full);
    const hasBom = buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
    const text = buf.toString("utf8");
    const errors = [];
    if (!INDEXNOW_KEY_RE.test(base)) errors.push("filename does not match IndexNow key rule (8-128 [a-zA-Z0-9-])");
    if (hasBom) errors.push("file must not contain UTF-8 BOM");
    if (text !== base) errors.push("file content must equal exact key with no extra spaces/newlines/HTML");

    results.push({
      fileName: entry.name,
      filePath: full,
      keyLength: base.length,
      sha256: sha256(buf),
      valid: errors.length === 0,
      errors
    });
  }
  return results;
}

/** Read SEO manifest JSON if it exists; otherwise return null. */
export function readManifest(manifestPath = DEFAULT_MANIFEST_PATH) {
  if (!fs.existsSync(manifestPath)) return null;
  return JSON.parse(fs.readFileSync(manifestPath, "utf8").replace(/^\uFEFF/, ""));
}

/** Write SEO manifest JSON safely, creating parent directories. */
export function writeManifest(manifestPath = DEFAULT_MANIFEST_PATH, data) {
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

/** Compute added, modified, removed, and unchanged routes between current docs/ and previous manifest. */
export function diffManifest(currentRoutes, prevManifest) {
  const prevPages = prevManifest?.pages || {};
  const currentByUrl = new Map(currentRoutes.map((r) => [r.url, r]));

  const added = [];
  const modified = [];
  const unchanged = [];
  for (const item of currentRoutes) {
    const prev = prevPages[item.url];
    if (!prev) {
      added.push(item);
    } else if (prev.hash !== item.hash) {
      modified.push(item);
    } else {
      unchanged.push(item);
    }
  }

  const removed = [];
  for (const [url, meta] of Object.entries(prevPages)) {
    if (!currentByUrl.has(url)) {
      removed.push({ url, ...meta });
    }
  }

  return { added, modified, removed, unchanged };
}

/** Redact any secret token/key before printing or writing logs. */
export function maskSecret(text, secret) {
  if (!secret) return String(text);
  return String(text).split(secret).join("[REDACTED]");
}
