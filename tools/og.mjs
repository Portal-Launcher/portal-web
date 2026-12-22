// Makes the picture each page shows when it is shared or turns up in a search: tools/og.html with the page's own
// title on it, saved as src/static/og/<page>.jpg, and a translated page's in its own language as
// src/static/og/<language>-<page>.jpg (de-download.jpg). The home pages keep src/static/og.jpg.
//   node build.mjs && node tools/og.mjs            every page in the built sitemap that has no picture yet
//   node tools/og.mjs --all                        every page, again
// Run it after adding a page or changing a title. It needs Chrome or Edge on this PC, and sends nothing anywhere.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { ENGLISH, LANGS, catalog, wordsFor } from "./_i18n.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."),
  src = join(root, "src"),
  dist = join(root, process.env.OUT ?? "dist"),
  out = join(src, "static", "og");
const all = process.argv.includes("--all");
const browser = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
if (!browser) throw new Error("no Chrome or Edge found: set CHROME= to one");
if (!existsSync(join(dist, "sitemap.xml"))) throw new Error(`no build in ${dist}: build first`);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unesc = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
// A world behind each kind of page, so a help page, a guide and the download do not look alike in a list of
// links. The cherry village is the home page's own (src/static/og.jpg), so no other page uses it.
const kinds = {
  "w-portal": [
    "play-modpacks-with-friends",
    "join-a-friends-world",
    "move-from-prism-launcher",
    "curseforge-app-alternative",
    "compare",
    "guides",
    "best-minecraft-launcher",
    "best-minecraft-launcher-for-friends",
    "portal-vs-modrinth-app",
    "portal-vs-prism-launcher",
    "portal-vs-gdlauncher",
    "modrinth-shared-instances",
    "minecraft-launcher-without-ads",
  ],
  "w-copper": ["download", "requirements", "changelog"],
  "w-winter": ["faq", "about", "credits", "help", "press"],
  "w-end": ["privacy", "rules", "code-signing"],
};
const world = (path) =>
  path.startsWith("help/") ? "w-castle" : (Object.entries(kinds).find(([, ps]) => ps.includes(path))?.[0] ?? "w-winter");

const template = readFileSync(join(root, "tools", "og.html"), "utf8");
// each language's words, for the line under the title and the word over a help page's; a Chinese, Japanese or
// Korean character is as wide as two letters, so a title of them gets the size of one twice as long
const { english, langs } = catalog();
const said = Object.fromEntries(LANGS.map((L) => [L.code, wordsFor(L, langs[L.code]?.strings ?? {}, english.strings)]));
const width = (s) =>
  [...s].reduce((n, c) => n + (/[\u1100-\u11ff\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\uff00-\uff60]/.test(c) ? 2 : 1), 0);
function page(path, title, L) {
  const n = width(title),
    size = n <= 12 ? 150 : n <= 20 ? 118 : n <= 30 ? 96 : n <= 44 ? 80 : 66;
  const kicker = path.startsWith("help/") ? said[L.code]["bar.help"] : "";
  return template
    .replace("<!doctype html>", `<!doctype html><html lang="${L.bcp47}">`)
    .replace(/<img class="w" src="[^"]*"/, `<img class="w" src="/img/${world(path)}-1672.avif"`)
    .replace(/<h1>[^]*?<\/h1>/, `${kicker ? `<em>${kicker}</em>` : ""}<h1>${esc(title)}</h1>`)
    .replace(/<p>[^]*?<\/p>/, `<p>${said[L.code]["og.tagline"]}</p>`)
    .replace(
      "</style>",
      `h1 { font-size: ${size}px; line-height: .98; max-width: 900px; } p { max-width: 640px; }
i { background: linear-gradient(90deg, rgb(9 6 16 / .95) 0%, rgb(9 6 16 / .86) 42%, rgb(9 6 16 / .35) 70%, rgb(9 6 16 / 0) 88%); }
em { margin: 34px 0 -18px; font: 500 22px/1 "JetBrains Mono", monospace; letter-spacing: .1em; text-transform: uppercase; font-style: normal; color: #c3a6ff; }
@font-face { font-family: "JetBrains Mono"; src: url(/fonts/JetBrainsMono-Medium.woff2); }
</style>`,
    );
}

// the pages, each with the heading it shows, which the build also gives as the picture's alt text ("Portal
// Launcher: Download", in the page's language's own words for that)
const pages = [...readFileSync(join(dist, "sitemap.xml"), "utf8").matchAll(/<loc>https?:\/\/[^/]+\/([^<]*)<\/loc>/g)]
  .map((m) => m[1])
  .filter((p) => p && !LANGS.some((L) => L.path === p))
  .map((p) => {
    const L = LANGS.find((K) => !K.source && p.startsWith(K.path + "/")) ?? ENGLISH,
      html = readFileSync(join(dist, p + ".html"), "utf8"),
      alt = unesc(html.match(/<meta property="og:image:alt" content="([^"]*)">/)[1]),
      [before, after] = said[L.code]["og.page"].split("%1");
    const title = alt.startsWith(before) && alt.endsWith(after) ? alt.slice(before.length, alt.length - after.length || undefined) : alt;
    return { path: L.source ? p : p.slice(L.path.length + 1), L, title, file: join(out, p.replace(/\//g, "-") + ".jpg") };
  })
  .filter((p) => all || !existsSync(p.file));

const types = { ".avif": "image/avif", ".woff2": "font/woff2", ".png": "image/png", ".webp": "image/webp" };
const server = createServer((q, s) => {
  const url = decodeURIComponent(new URL(q.url, "http://x").pathname);
  const one = pages.find((p) => url === `/og/${p.file.split(/[\\/]/).pop()}`);
  if (one) return s.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(page(one.path, one.title, one.L));
  const f = join(src, url.split("?")[0]);
  if (url.includes("..") || !existsSync(f)) return s.writeHead(404).end();
  s.writeHead(200, { "content-type": types[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port,
  tmp = mkdtempSync(join(tmpdir(), "og-"));
mkdirSync(out, { recursive: true });
try {
  for (const p of pages) {
    const shot = join(tmp, "shot.png");
    // the browser is run from a separate process so this one can keep serving it
    await new Promise((done, fail) => {
      const args = [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--window-size=1200,630",
        "--virtual-time-budget=4000",
        `--user-data-dir=${join(tmp, "profile")}`,
        `--screenshot=${shot}`,
        `http://127.0.0.1:${port}/og/${p.file.split(/[\\/]/).pop()}`,
      ];
      execFile(browser, args, (e) => (e ? fail(e) : done()));
    });
    await sharp(shot).resize(1200, 630, { fit: "cover", position: "top" }).jpeg({ quality: 76, mozjpeg: true }).toFile(p.file);
    console.log(`${p.L.source ? "" : p.L.path + "/"}${p.path}: ${p.title}`);
  }
} finally {
  server.close();
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`made ${pages.length} pictures in src/static/og`);
