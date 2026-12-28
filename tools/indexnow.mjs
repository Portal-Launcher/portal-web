// Tells the search engines that take IndexNow (Bing, which ChatGPT search reads, as well as Yandex, Seznam,
// Naver and others) which pages are new or changed, so they come and read them soon instead of some day.
// Never part of a build or a test.
//   node tools/indexnow.mjs                 every page in the built sitemap
//   node tools/indexnow.mjs --changed       only pages changed on or after --since (two days ago if not given)
//   node tools/indexnow.mjs --changed --since 2026-12-01
//   node tools/indexnow.mjs --dry           say what would be sent, and send nothing
// Those read the sitemap of the last build (dist/, or OUT=), so build first.
//   node tools/indexnow.mjs --live          what .github/workflows/indexnow.yml runs for each commit to main: waits for
//                                           Vercel to put it live, reads the live sitemap, and sends only the pages
//                                           whose day of last change is new since IndexNow last took them (kept in
//                                           .indexnow/sent.json)
// IndexNow asks for changed pages only, and not the same page again and again, so --live never sends the whole
// sitemap. A refusal or a network error is a warning in the log and never stops anything else.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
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
export function payload(xml, { origin, key: k, since, only } = {}) {
  const host = new URL(origin).host;
  const urlList = pages(xml)
    .filter((p) => new URL(p.loc).host === host)
    .filter((p) => !since || (p.lastmod && p.lastmod.slice(0, 10) >= since))
    .filter((p) => !only || only.includes(p.loc))
    .map((p) => p.loc)
    .slice(0, 10000);
  return { host, key: k, keyLocation: `${origin}/${k}.txt`, urlList };
}

// Each page of a sitemap and the day it last changed, as --live keeps it between runs.
export const days = (xml) => Object.fromEntries(pages(xml).map((p) => [p.loc, p.lastmod.slice(0, 10)]));

// The pages to send: new ones, and those whose day of last change IndexNow has not been told yet.
export const fresh = (xml, sent) =>
  pages(xml)
    .filter((p) => p.lastmod && sent[p.loc] !== p.lastmod.slice(0, 10))
    .map((p) => p.loc);

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => {
  const r = await fetch(url, { headers: { "cache-control": "no-cache" }, signal: AbortSignal.timeout(20000) });
  return { ok: r.ok, status: r.status, text: r.ok ? await r.text() : "" };
};
const warn = (m) => console.log(`::warning title=IndexNow::${m}`);

// The live site's sitemap, or "" when it can't be read.
const sitemap = async (origin) => {
  const m = await get(`${origin}/sitemap.xml`).catch(() => ({ ok: false }));
  return m.ok && m.text.includes("<urlset") ? m.text : "";
};

// Vercel's deploy of this commit to the live site, as GitHub records it: its address once it is done, "" if it
// failed, or null if it has not finished in 15 minutes.
async function deployed(repo, sha, token) {
  const api = (path) =>
    fetch(`https://api.github.com/repos/${repo}/${path}`, {
      headers: { accept: "application/vnd.github+json", authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(20000),
    }).then((r) => (r.ok ? r.json() : []));
  for (let i = 0; i < 60; i++) {
    if (i) await pause(15000);
    const [d] = await api(`deployments?sha=${sha}&environment=Production&per_page=1`).catch(() => []);
    if (!d) continue;
    const [now] = await api(`deployments/${d.id}/statuses?per_page=1`).catch(() => []);
    if (now?.state === "success") return now.environment_url || "x";
    if (now?.state === "failure" || now?.state === "error") return "";
  }
  return null;
}

// When a commit reaches main: note what the site shows now, wait for Vercel to put the commit live, then send the
// pages that changed. Never throws, so it never fails anything else.
async function live(config, k) {
  const origin = config.origin,
    state = join(root, ".indexnow", "sent.json"),
    out = process.env.GITHUB_OUTPUT,
    { GITHUB_REPOSITORY: repo, GITHUB_SHA: sha, GITHUB_TOKEN: token } = process.env;
  try {
    // With nothing kept from an earlier run (the first, or once GitHub has let the cache go), what the site shows
    // before this deploy is what IndexNow already had the chance to hear about.
    let sent = existsSync(state) ? JSON.parse(readFileSync(state, "utf8")) : null;
    if (!sent) {
      const before = await sitemap(origin);
      if (!before) return warn(`could not read ${origin}/sitemap.xml, so nothing was sent`);
      sent = days(before);
      console.log("nothing kept from an earlier run: counting from what the site shows before this deploy");
    } else console.log(`kept from the last run: ${Object.keys(sent).length} pages`);
    const at = await deployed(repo, sha, token);
    if (at === null) return warn("Vercel's deploy of this commit did not finish in 15 minutes, so nothing was sent");
    if (at === "") return warn("Vercel's deploy of this commit failed, so nothing was sent");
    // the deploy's own copy of the sitemap, when Vercel lets it be read, shows when the site has switched to it
    const want = at.startsWith("https://") ? await sitemap(at.replace(/\/$/, "")) : "";
    let xml = "";
    for (let i = 0; i < 8 && (!xml || (want && xml !== want)); i++) {
      if (i) await pause(15000);
      xml = await sitemap(origin);
    }
    if (!xml) return warn(`could not read ${origin}/sitemap.xml, so nothing was sent`);
    if (want && xml !== want) warn("the live sitemap is not yet this deploy's, so this sends what it shows now");
    const keyFile = await get(`${origin}/${k}.txt`).catch(() => ({ ok: false }));
    if (!keyFile.ok || keyFile.text.trim() !== k) return warn(`${origin}/${k}.txt does not hold the key, so nothing was sent`);
    const list = fresh(xml, sent),
      keep = () => {
        mkdirSync(dirname(state), { recursive: true });
        writeFileSync(state, JSON.stringify(days(xml), null, 2) + "\n");
        if (out) writeFileSync(out, "saved=true\n", { flag: "a" });
      };
    if (!list.length) {
      console.log("no page has changed since IndexNow was last told");
      return keep();
    }
    const body = payload(xml, { origin, key: k, only: list });
    const r = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
    console.log(body.urlList.join("\n"));
    if (r.status !== 200 && r.status !== 202)
      return warn(`IndexNow answered ${r.status} for ${body.urlList.length} pages, so they are sent again after the next deploy`);
    console.log(`sent ${body.urlList.length} pages to IndexNow, which answered ${r.status}`);
    keep();
  } catch (e) {
    warn(`nothing was sent: ${e.message ?? e}`);
  }
}

async function main(argv) {
  const { default: config } = await import(pathToFileURL(join(root, "site.config.mjs")).href);
  if (argv.includes("--live")) return live(config, key());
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
