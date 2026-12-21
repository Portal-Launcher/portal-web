// Makes the picture each page shows when it is shared or turns up in a search: tools/og.html with the page's own
// title on it, saved as src/static/og/<page>.jpg. The home page keeps src/static/og.jpg.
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
function page(path, title) {
  const n = title.length,
    size = n <= 12 ? 150 : n <= 20 ? 118 : n <= 30 ? 96 : n <= 44 ? 80 : 66;
  const kicker = path.startsWith("help/") ? "Help" : "";
  return template
    .replace(/<img class="w" src="[^"]*"/, `<img class="w" src="/img/${world(path)}-1672.avif"`)
    .replace(/<h1>[^]*?<\/h1>/, `${kicker ? `<em>${kicker}</em>` : ""}<h1>${esc(title)}</h1>`)
    .replace(/<p>[^]*?<\/p>/, "<p>A free Minecraft launcher, made for playing modpacks with friends.</p>")
    .replace(
      "</style>",
      `h1 { font-size: ${size}px; line-height: .98; max-width: 900px; } p { max-width: 640px; }
i { background: linear-gradient(90deg, rgb(9 6 16 / .95) 0%, rgb(9 6 16 / .86) 42%, rgb(9 6 16 / .35) 70%, rgb(9 6 16 / 0) 88%); }
em { margin: 34px 0 -18px; font: 500 22px/1 "JetBrains Mono", monospace; letter-spacing: .1em; text-transform: uppercase; font-style: normal; color: #c3a6ff; }
@font-face { font-family: "JetBrains Mono"; src: url(/fonts/JetBrainsMono-Medium.woff2); }
</style>`,
    );
}

// the pages, each with the heading it shows, which the build also gives as the picture's alt text
const pages = [...readFileSync(join(dist, "sitemap.xml"), "utf8").matchAll(/<loc>https?:\/\/[^/]+\/([^<]*)<\/loc>/g)]
  .map((m) => m[1])
  .filter((p) => p)
  .map((p) => {
    const html = readFileSync(join(dist, p + ".html"), "utf8"),
      title = unesc(html.match(/<meta property="og:image:alt" content="(?:Portal Launcher: )?([^"]*)">/)[1]);
    return { path: p, title, file: join(out, p.replace(/\//g, "-") + ".jpg") };
  })
  .filter((p) => all || !existsSync(p.file));

const types = { ".avif": "image/avif", ".woff2": "font/woff2", ".png": "image/png", ".webp": "image/webp" };
const server = createServer((q, s) => {
  const url = decodeURIComponent(new URL(q.url, "http://x").pathname);
  const one = pages.find((p) => url === `/og/${p.path}`);
  if (one) return s.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(page(one.path, one.title));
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
        `http://127.0.0.1:${port}/og/${p.path}`,
      ];
      execFile(browser, args, (e) => (e ? fail(e) : done()));
    });
    await sharp(shot).resize(1200, 630, { fit: "cover", position: "top" }).jpeg({ quality: 76, mozjpeg: true }).toFile(p.file);
    console.log(`${p.path}: ${p.title}`);
  }
} finally {
  server.close();
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`made ${pages.length} pictures in src/static/og`);
