import fs from "node:fs";
import path from "node:path";
import {
  DOCS_DIR,
  DEFAULT_MANIFEST_PATH,
  DEFAULT_NOTIFY_LOG_PATH,
  SITE_ORIGIN,
  collectDocsRoutes,
  loadIndexNowKey,
  readManifest,
  writeManifest,
  diffManifest,
  maskSecret
} from "./lib.mjs";

function parseArgs(argv) {
  const args = {
    dryRun: false,
    all: false,
    manifest: DEFAULT_MANIFEST_PATH,
    urls: []
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") args.dryRun = true;
    else if (a === "--all") args.all = true;
    else if (a === "--manifest" && argv[i + 1]) args.manifest = path.resolve(argv[++i]);
    else if (a === "--urls" && argv[i + 1]) {
      args.urls = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  return args;
}

async function checkLiveUrl(url, expectedStatus = 200) {
  try {
    const res = await fetch(url, { redirect: "manual" });
    const text = expectedStatus === 200 ? await res.text() : "";
    const canonicalOk = expectedStatus !== 200 || text.includes(`rel="canonical" href="${url}"`);
    return {
      url,
      status: res.status,
      ok: expectedStatus === 200 ? res.status === 200 && canonicalOk : [301, 404, 410].includes(res.status),
      canonicalOk
    };
  } catch (e) {
    return { url, status: 0, ok: false, error: e.message };
  }
}

async function submitIndexNow(key, urlList) {
  const payload = {
    host: "smachnostudio.com",
    key,
    keyLocation: `${SITE_ORIGIN}/${key}.txt`,
    urlList
  };
  const endpoints = [
    "https://api.indexnow.org/indexnow",
    "https://www.bing.com/indexnow",
    "https://yandex.com/indexnow"
  ];
  const attempts = [];
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(payload)
      });
      const accepted = res.status === 200 || res.status === 202;
      attempts.push({
        endpoint,
        status: res.status,
        accepted,
        note: accepted ? "accepted_for_crawl_not_indexing_guarantee" : `http_${res.status}`
      });
      if (accepted && endpoint === endpoints[0]) break; // Shared endpoint distributes to all participants
    } catch (e) {
      attempts.push({ endpoint, status: 0, accepted: false, error: maskSecret(e.message, key) });
    }
  }
  return attempts;
}

(async () => {
  const args = parseArgs(process.argv.slice(2));
  const currentRoutes = collectDocsRoutes(DOCS_DIR);
  const prevManifest = readManifest(args.manifest);
  const diff = diffManifest(currentRoutes, prevManifest);

  let targetUrls;
  let removedUrls = [];
  if (args.urls.length > 0) {
    targetUrls = args.urls;
  } else if (args.all || !prevManifest) {
    targetUrls = currentRoutes.map((r) => r.url);
  } else {
    targetUrls = [...diff.added.map((x) => x.url), ...diff.modified.map((x) => x.url)];
    removedUrls = diff.removed.map((x) => x.url);
  }

  const allNotifyUrls = [...new Set([...targetUrls, ...removedUrls])];
  let sitemapLiveOk = false;
  let sitemapLiveStatus = 0;
  try {
    const smRes = await fetch(`${SITE_ORIGIN}/sitemap.xml`, { redirect: "manual" });
    sitemapLiveStatus = smRes.status;
    const smTxt = await smRes.text();
    sitemapLiveOk = smRes.status === 200 && smTxt.includes("<urlset");
  } catch {
    sitemapLiveOk = false;
  }

  const liveChecks = [];
  for (const u of targetUrls) liveChecks.push(await checkLiveUrl(u, 200));
  for (const u of removedUrls) liveChecks.push(await checkLiveUrl(u, 404));

  const indexNow = loadIndexNowKey();
  let liveKeyCheck = { configured: Boolean(indexNow), ok: false, status: null };
  if (indexNow) {
    try {
      const kRes = await fetch(`${SITE_ORIGIN}/${indexNow.key}.txt`, { redirect: "manual" });
      const kTxt = await kRes.text();
      liveKeyCheck = {
        configured: true,
        source: indexNow.source,
        keyLength: indexNow.key.length,
        status: kRes.status,
        ok: kRes.status === 200 && kTxt === indexNow.key
      };
    } catch (e) {
      liveKeyCheck = { configured: true, ok: false, status: 0, error: maskSecret(e.message, indexNow.key) };
    }
  }

  const allPagesLiveOk = sitemapLiveOk && liveChecks.every((c) => c.ok);
  const report = {
    mode: args.dryRun ? "dry-run" : "live",
    sitemapLive: { status: sitemapLiveStatus, ok: sitemapLiveOk },
    livePagesChecked: liveChecks.length,
    livePagesPassed: liveChecks.filter((c) => c.ok).length,
    failedLivePages: liveChecks.filter((c) => !c.ok),
    indexNowKey: liveKeyCheck,
    urlsToNotifyCount: allNotifyUrls.length,
    urlsToNotify: allNotifyUrls,
    indexNowResult: null,
    manifestUpdated: false
  };

  if (args.dryRun) {
    console.log(JSON.stringify(report, null, 2));
    if (!allPagesLiveOk) process.exit(1);
    return;
  }

  if (!allPagesLiveOk) {
    console.error("Aborting IndexNow notification: some target URLs or sitemap.xml failed live check on smachnostudio.com.");
    console.log(JSON.stringify(report, null, 2));
    process.exit(1);
  }
  if (!indexNow) {
    console.error("Aborting IndexNow notification: no local IndexNow key configured (INDEXNOW_KEY or ~/.smachno-seo/secrets.json).");
    console.log(JSON.stringify(report, null, 2));
    process.exit(1);
  }
  if (!liveKeyCheck.ok) {
    console.error(`Aborting IndexNow notification: live key file at ${SITE_ORIGIN}/<key>.txt returned status ${liveKeyCheck.status}. Deploy updated build first.`);
    console.log(JSON.stringify(report, null, 2));
    process.exit(1);
  }

  if (allNotifyUrls.length > 0) {
    report.indexNowResult = await submitIndexNow(indexNow.key, allNotifyUrls);
  } else {
    report.indexNowResult = [{ note: "no changed URLs to submit" }];
  }

  // Update manifest and append sanitized notify log
  const sitemapXml = fs.readFileSync(path.join(DOCS_DIR, "sitemap.xml"), "utf8");
  const lastmodMap = {};
  for (const m of sitemapXml.matchAll(/<loc>(.*?)<\/loc>\s*<lastmod>(.*?)<\/lastmod>/g)) {
    lastmodMap[m[1]] = m[2];
  }
  const pages = {};
  for (const r of currentRoutes) {
    pages[r.url] = { hash: r.hash, lastmod: lastmodMap[r.url] || new Date().toISOString().slice(0, 10), checkedAt: new Date().toISOString() };
  }
  writeManifest(args.manifest, { site: SITE_ORIGIN, updatedAt: new Date().toISOString(), pages });
  report.manifestUpdated = true;

  fs.mkdirSync(path.dirname(DEFAULT_NOTIFY_LOG_PATH), { recursive: true });
  fs.appendFileSync(
    DEFAULT_NOTIFY_LOG_PATH,
    JSON.stringify({
      timestamp: new Date().toISOString(),
      sitemapLiveOk,
      urlsSubmitted: allNotifyUrls,
      indexNowResult: report.indexNowResult
    }) + "\n",
    "utf8"
  );

  console.log(JSON.stringify(report, null, 2));
})();
