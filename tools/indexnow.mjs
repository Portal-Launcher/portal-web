// Tells the search engines that take IndexNow (Bing, which ChatGPT search reads, as well as Yandex, Seznam,
// Naver and others) which pages are new or changed, so they come and read them soon instead of some day.
// Only run by hand, after a deploy is live. Never part of a build or a test.
//   node tools/indexnow.mjs                 every page in the built sitemap
//   node tools/indexnow.mjs --changed       only pages changed on or after --since (two days ago if not given)
//   node tools/indexnow.mjs --changed --since 2026-12-01
//   node tools/indexnow.mjs --dry           say what would be sent, and send nothing
// It reads the sitemap of the last build (dist/, or OUT=), so build first.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const ENDPOINT = "https://api.indexnow.org/indexnow";

// The key is the one file in src/root named as 32 lowercase hex characters, holding only those characters.
export function key(dir = join(root, "src", "root")) {
  const files = readdirSync(dir).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (files.length !== 1) throw new Error(`expected one IndexNow key file in ${dir}, found ${files.length}`);
  const k = files[0].slice(0, 32);
  if (readFileSync(join(dir, files[0]), "utf8").trim() !== k) throw new Error(`${files[0]} has to hold its own name and nothing else`);
  return k;
}

// The pages a sitemap lists, each with its lastmod when it has one.
export const pages = (xml) =>
  [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => ({ loc: m[1], lastmod: m[2] ?? "" }));

// What is sent: https://www.indexnow.org/documentation
export function payload(xml, { origin, key: k, since } = {}) {
  const host = new URL(origin).host;
  const urlList = pages(xml)
    .filter((p) => new URL(p.loc).host === host)
    .filter((p) => !since || (p.lastmod && p.lastmod.slice(0, 10) >= since))
    .map((p) => p.loc)
    .slice(0, 10000);
  return { host, key: k, keyLocation: `${origin}/${k}.txt`, urlList };
}

async function main(argv) {
  const { default: config } = await import(pathToFileURL(join(root, "site.config.mjs")).href);
  const dist = join(root, process.env.OUT ?? "dist"),
    map = join(dist, "sitemap.xml");
  if (!existsSync(map)) throw new Error(`no sitemap in ${dist}: build first`);
  const at = argv.indexOf("--since"),
    since = argv.includes("--changed") ? (at >= 0 ? argv[at + 1] : new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10)) : undefined;
  if (since !== undefined && !/^\d{4}-\d\d-\d\d$/.test(since)) throw new Error(`--since takes a date like 2026-12-01, not ${since}`);
  const k = key();
  if (!existsSync(join(dist, `${k}.txt`))) throw new Error(`the build has no ${k}.txt, so the search engines could not check the key`);
  const body = payload(readFileSync(map, "utf8"), { origin: config.origin, key: k, since });
  if (!body.urlList.length) {
    console.log(since ? `no page changed on or after ${since}` : "the sitemap lists no pages");
    return;
  }
  if (argv.includes("--dry")) {
    console.log(JSON.stringify(body, null, 2));
    return;
  }
  const r = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  // 200 and 202 both mean it was taken. The rest say what is wrong.
  const why = {
    400: "the request was not what IndexNow expects",
    403: `the key was not found at ${body.keyLocation}: deploy first`,
    422: "a page is not on the host, or the key does not match",
    429: "too many requests: wait and try again",
  };
  if (r.status !== 200 && r.status !== 202) throw new Error(`IndexNow answered ${r.status}: ${why[r.status] ?? (await r.text())}`);
  console.log(`sent ${body.urlList.length} pages to IndexNow (${r.status})`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(process.argv.slice(2)).catch((e) => {
    console.error(String(e.message ?? e));
    process.exitCode = 1;
  });
