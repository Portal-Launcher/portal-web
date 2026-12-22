// Builds the site: src/ in, dist/ out. No framework; every page is plain HTML.
//   node build.mjs            build once
//   node build.mjs --serve    build, serve on :3000 and rebuild on change (PORT=, OUT= to run a second one)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, watch, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build as bundle } from "esbuild";
import { Marked } from "marked";
import { installerSound } from "./tools/installer.mjs";
import { safe } from "./tools/notes.mjs";

const root = dirname(fileURLToPath(import.meta.url)),
  src = join(root, "src"),
  // OUT=<folder> builds somewhere else, so a second dev server or a production check leaves the running one alone
  dist = join(root, process.env.OUT ?? "dist");
const serve = process.argv.includes("--serve");
// --demo: build with accounts on, and pass /api on to the demo service (portal-api: npm run demo)
const demo = process.argv.includes("--demo") ? (process.env.PORTAL_DEMO ?? "http://127.0.0.1:8791/v1") : "";
if (demo) {
  process.env.PORTAL_API = "/api";
  process.env.PORTAL_ACCOUNTS = "1";
  process.env.PORTAL_MICROSOFT ??= "1";
}
const { default: config } = await import("./site.config.mjs");
const read = (p) => readFileSync(join(src, p), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const hash = (b) => createHash("sha256").update(b).digest("hex").slice(0, 8);

// What the pages say about a release goes into links people download from, so nothing is taken on trust:
// a version is numbers, a file comes from this project's own releases, and a checksum is a checksum.
function sound(r) {
  const bad = (what) => {
    throw new Error(`the release's ${what} is not what a release looks like`);
  };
  if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(r.version)) bad("version");
  if (!/^\d{4}-\d\d-\d\d$/.test(r.date)) bad("date");
  const tag = r.tag ?? r.version;
  if (tag !== r.version && tag !== "v" + r.version) bad("tag");
  // Addresses are put together here from the checked parts and never copied from the record, so a
  // record cannot point a Download button anywhere but this project's own release of that version.
  // The AppImage alone keeps one name from release to release (AppImageUpdate looks for it in the newest one).
  const file = (f, shape, named = true) => {
    if (!/^[\w+-][\w.+-]*$/.test(f.name) || f.name.includes("..") || !shape.test(f.name) || (named && !f.name.includes(r.version)))
      bad("file");
    if (!Number.isInteger(f.size) || f.size <= 0) bad("size");
    if (!/^sha256:[0-9a-f]{64}$/.test(f.digest ?? "")) bad("checksum");
    return { name: f.name, url: `https://github.com/${config.repo}/releases/download/${tag}/${f.name}`, size: f.size, digest: f.digest };
  };
  if (!r.setup) bad("installer");
  return {
    version: r.version,
    tag,
    date: r.date,
    url: `https://github.com/${config.repo}/releases/tag/${tag}`,
    setup: file(r.setup, /Setup.*\.exe$/i),
    zip: r.zip ? file(r.zip, /\.zip$/i) : null,
    // the Mac disk image and the Linux AppImage, when the release has them: the pages only name the systems it is out for
    dmg: r.dmg ? file(r.dmg, /^PortalLauncher-macOS-.*\.dmg$/) : null,
    appimage: r.appimage ? file(r.appimage, /^PortalLauncher-Linux-x86_64\.AppImage$/, false) : null,
    mac: !!r.dmg,
    linux: !!r.appimage,
  };
}
// What the pages say about the systems Portal runs on, from what the newest release has.
// PORTAL_PLATFORMS=all previews the pages as they will be once a release has the Mac and Linux builds.
function systems(rel) {
  const all = process.env.PORTAL_PLATFORMS === "all",
    mac = all || rel.mac,
    linux = all || rel.linux;
  const names = ["Windows", mac && "macOS", linux && "Linux"].filter(Boolean);
  return {
    mac,
    linux,
    every: mac && linux,
    windowsOnly: !mac && !linux,
    // "Windows", "Windows and Linux", "Windows, macOS and Linux"
    names: names.length > 2 ? names.slice(0, -1).join(", ") + " and " + names.at(-1) : names.join(" and "),
    // for SoftwareApplication's operatingSystem
    schema: names.join(", "),
  };
}
// The newest release, asked for at build time. The copy in the repository is used when GitHub cannot be reached.
let release;
async function latest() {
  if (release) return release;
  const saved = JSON.parse(read("release.json"));
  try {
    const r = await fetch(`https://api.github.com/repos/${config.repo}/releases/latest`, {
      headers: {
        accept: "application/vnd.github+json",
        ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(r.status);
    const j = await r.json(),
      find = (re) => j.assets.find((a) => re.test(a.name));
    const setup = find(/Setup.*\.exe$/i),
      zip = find(/Windows.*\.zip$/i);
    if (!setup) throw new Error("no installer in the release");
    const pick = (a) => a && { name: a.name, url: a.browser_download_url, size: a.size, digest: a.digest ?? "" };
    release = sound({
      version: j.tag_name.replace(/^v/, ""),
      tag: j.tag_name,
      date: j.published_at.slice(0, 10),
      url: j.html_url,
      setup: pick(setup),
      zip: pick(zip),
      dmg: pick(find(/^PortalLauncher-macOS-.*\.dmg$/)),
      appimage: pick(find(/^PortalLauncher-Linux-x86_64\.AppImage$/)),
    });
    keep("release.json", release);
  } catch (e) {
    release = sound(saved);
    console.log(`release: using the saved ${saved.version} (${e.message ?? e})`);
    // A build that goes live may use the saved copy only while it is still the newest release.
    // GitHub's own "latest" address says which that is, without the limits its API has.
    if (process.env.VERCEL_ENV === "production") {
      const now = (
        await fetch(`https://github.com/${config.repo}/releases/latest`, { redirect: "manual", signal: AbortSignal.timeout(8000) }).catch(
          () => null,
        )
      )?.headers
        .get("location")
        ?.split("/tag/")[1];
      if (now !== release.tag)
        throw new Error(
          `GitHub could not be asked about the newest release, and the saved copy (${release.tag}) ${now ? `is not it (${now})` : "could not be confirmed"}. Build again.`,
        );
    }
  }
  return release;
}

// Every release and its notes, for /changelog. Kept in the repository too, for when GitHub cannot be reached.
async function history() {
  let list = JSON.parse(read("releases.json")),
    // /releases.json for Portal's installer and updater, for when GitHub's API turns them away: GitHub's own answer,
    // cut down to the fields they read, drafts left out, newest first (libraries/portal-update/README.md in the launcher)
    feed = JSON.parse(read("releases-feed.json"));
  try {
    // with the same token as latest(): asked without it, GitHub can turn this away while that call answers,
    // and the newest release would then be missing from /releases.json and /changelog
    const r = await fetch(`https://api.github.com/repos/${config.repo}/releases?per_page=40`, {
      headers: {
        accept: "application/vnd.github+json",
        ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(r.status);
    const all = await r.json(),
      out = all
        .filter((x) => !x.draft)
        .map((x) => ({
          tag_name: x.tag_name,
          draft: false,
          prerelease: !!x.prerelease,
          published_at: x.published_at,
          html_url: x.html_url,
          body: x.body ?? "",
          assets: (x.assets ?? []).map((a) => ({
            name: a.name,
            size: a.size,
            browser_download_url: a.browser_download_url,
            digest: a.digest ?? null,
          })),
        }));
    if (out.length) {
      feed = out;
      keep("releases-feed.json", feed);
    }
    const got = all
      .filter((x) => !x.draft && !x.prerelease && /^v?\d+\.\d+\.\d+$/.test(x.tag_name))
      .map((x) => ({
        version: x.tag_name.replace(/^v/, ""),
        tag: x.tag_name,
        date: (x.published_at ?? "").slice(0, 10),
        notes: String(x.body ?? "").slice(0, 20000),
      }));
    if (got.length) {
      list = got;
      keep("releases.json", list);
    }
  } catch (e) {
    console.log(`changelog: using the saved list (${e.message ?? e})`);
  }
  // a release's notes without the parts every release repeats: how to download, install and update
  const own = (notes) =>
    notes
      .replace(/\r/g, "")
      .replace(/<!--[^]*?-->/g, "")
      .split(/^(?=## )/m)
      .filter((s) => !/^## (Download and install|Checking for updates|Updating from an older build)\b/.test(s))
      .join("")
      .replace(/^## What's new[ \t]*\n/m, "");
  const m = safe(),
    day = longDay,
    shown = list.filter((x) => /^\d+\.\d+\.\d+$/.test(x.version) && /^\d{4}-\d\d-\d\d$/.test(x.date));
  writeFileSync(join(dist, "releases.json"), JSON.stringify(feed));
  return shown
    .map(
      (x) =>
        `<article class="rel" id="v${x.version}"><header><h2><a href="#v${x.version}">${x.version}</a></h2><time datetime="${x.date}">${day(x.date)}</time></header><div class="legal rel__notes">${m.read(own(x.notes)) || "<p>No notes.</p>"}<p class="rel__get"><a href="https://github.com/${config.repo}/releases/tag/${/^v?\d+\.\d+\.\d+$/.test(x.tag ?? "") ? x.tag : x.version}">Files and install notes for ${x.version}</a></p></div></article>`,
    )
    .join("\n");
}
// Stars on the launcher's repository, and its downloads: GitHub's own total for every file in every release, the
// number GitHub's download badge shows. It counts each file fetched, the updater's too, so it is called downloads
// and never players or installs. Kept in the repository for when GitHub cannot be reached.
async function github() {
  const saved = existsSync(join(src, "github.json")) ? JSON.parse(read("github.json")) : null;
  try {
    const ask = async (path) => {
      const r = await fetch(`https://api.github.com/repos/${config.repo}${path}`, {
        headers: {
          accept: "application/vnd.github+json",
          ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
        },
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) throw new Error(r.status);
      return r.json();
    };
    const repo = await ask(""),
      releases = [];
    for (let page = 1; page <= 5; page++) {
      const got = await ask(`/releases?per_page=100&page=${page}`);
      releases.push(...got);
      if (got.length < 100) break;
    }
    const stats = {
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      downloads: countDownloads(releases),
      date: new Date().toISOString().slice(0, 10),
    };
    keep("github.json", stats);
    return stats;
  } catch (e) {
    console.log(`github: using the saved numbers (${e.message ?? e})`);
    return saved;
  }
}
const countDownloads = (releases) =>
  releases
    .filter((r) => !r.draft)
    .flatMap((r) => r.assets ?? [])
    .reduce((n, a) => n + (a.download_count ?? 0), 0);
// 634 as "634", 1000 as "1K" and 12345 as "12K", as GitHub's badge writes them
const count = (n) => (n >= 1000 ? new Intl.NumberFormat("en-US", { notation: "compact" }).format(n) : String(n));

// What players have said about Portal, from src/testimonials.json. Each one is a real quote from a public place, with
// who said it and a link to where. The section only shows once there is at least one.
function testimonials() {
  const list = existsSync(join(src, "testimonials.json")) ? JSON.parse(read("testimonials.json")) : [];
  for (const t of list)
    if (!t.quote || !t.name || !/^https:\/\//.test(t.source ?? ""))
      throw new Error(`testimonials.json: every quote needs quote, name and a https source link (${JSON.stringify(t).slice(0, 80)})`);
  return list.length
    ? `<ul class="said__list">${list
        .map(
          (t) =>
            `<li class="said__item arrive"><blockquote cite="${esc(t.source)}"><p>${esc(t.quote)}</p></blockquote><p class="said__who"><a href="${esc(t.source)}" rel="noopener nofollow">${esc(t.name)}${t.where ? `<span>, ${esc(t.where)}</span>` : ""}</a></p></li>`,
        )
        .join("")}</ul>`
    : "";
}

// The day each page's source last changed, from git, in one call. A file git has no commit for (a shallow
// clone, or one not committed yet) gets no date rather than a wrong one.
function lastChanged() {
  const seen = {};
  try {
    let day;
    for (const l of execFileSync("git", ["log", "--format=@%cs", "--name-only", "--", "src/pages", "src/help"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      maxBuffer: 64e6,
    }).split("\n"))
      if (l.startsWith("@")) day = l.slice(1);
      else if (l.trim()) seen[l.trim()] ??= day;
  } catch {}
  return seen;
}
// The saved copies of what GitHub said, which a build falls back on when GitHub cannot be reached.
// They live with the source on purpose, and are only written when what they say has changed.
function keep(name, data) {
  const p = join(src, name),
    next = JSON.stringify(data, null, 2) + "\n";
  if (!existsSync(p) || readFileSync(p, "utf8").replace(/\r/g, "") !== next) writeFileSync(p, next);
}
// The pictures, and what each build used of them. Read again by every build, so a new picture shows without a restart.
const images = {},
  imgVer = {},
  usedImg = new Set();
function pictures() {
  for (const o of [images, imgVer]) for (const k of Object.keys(o)) delete o[k];
  usedImg.clear();
  if (existsSync(join(src, "images.json"))) Object.assign(images, JSON.parse(read("images.json")));
}
const longDay = (iso) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const stamp = (p) => {
  imgVer[p] ??= hash(readFileSync(join(src, p)));
  return `/${p}?v=${imgVer[p]}`;
};
// A launcher picture that also exists in the launcher's light theme (name-light) is put on the page
// twice, and the page's own theme decides which shows. The hidden one is never downloaded.
function picture(name, a = {}) {
  if (!images[name]) throw new Error(`no picture called ${name}`);
  if (!images[name + "-light"]) return one(name, a);
  return (
    one(name, { ...a, class: [a.class, "only-dark"].filter(Boolean).join(" ") }) +
    one(name + "-light", { ...a, eager: undefined, class: [a.class, "only-light"].filter(Boolean).join(" ") })
  );
}
function one(name, a = {}) {
  const im = images[name];
  usedImg.add(name);
  const file = (w) => stamp(`img/${name}-${w}.avif`);
  const set = im.widths.map((w) => `${file(w)} ${w}w`).join(", "),
    sizes = a.sizes ?? "100vw";
  const fall = existsSync(join(src, `img/${name}.webp`)) ? stamp(`img/${name}.webp`) : file(im.widths.at(-1));
  const load = a.eager !== undefined ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<picture${a.class ? ` class="${a.class}"` : ""}><source type="image/avif" srcset="${set}" sizes="${sizes}"><img class="p-${name}" src="${fall}" width="${im.w}" height="${im.h}" alt="${esc(a.alt ?? "")}" ${load} decoding="async"></picture>`;
}
const icon = (name, a = {}) =>
  read(`icons/${name}.svg`)
    .trim()
    .replace("<svg", `<svg class="icon${a.class ? " " + a.class : ""}" aria-hidden="true"`);
const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map((m) => [m[1], m[2] ?? ""]));
const megabytes = (n) => Math.round(n / 1e6) + " MB";
// Compares two versions such as 2.1.2 and 2.2.0 by their numbers: below 0 when a is older. A suffix (-beta.1) is left out.
const newer = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split("-")[0].split(".").map(Number));
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  return 0;
};

// {{name}} a value, {{> file}} a partial, {{img name …}}, {{icon name}}, {{#flag}}…{{/flag}}, {{^flag}}…{{/flag}}
function render(text, data) {
  text = text.replace(/\{\{([#^])([\w.]+)\}\}([^]*?)\{\{\/\2\}\}/g, (_, k, key, body) =>
    !!value(key, data) === (k === "#") ? render(body, data) : "",
  );
  return text.replace(/\{\{\s*(>|img|icon)?\s*([\w./-]+)([^}]*)\}\}/g, (_, kind, name, rest) => {
    if (kind === ">") return render(read(`partials/${name}.html`), { ...data, ...attrs(rest) });
    if (kind === "img") return picture(name, attrs(rest));
    if (kind === "icon") return icon(name, attrs(rest));
    const v = value(name, data);
    if (v === undefined) throw new Error(`nothing called ${name}`);
    return v;
  });
}
const value = (key, data) => key.split(".").reduce((o, k) => o?.[k], data);
// The first lines of a page or article: "key: value" until a line of dashes.
function parts(text) {
  const [head, ...rest] = text.replace(/\r/g, "").split(/\n---\n/);
  return [
    Object.fromEntries(
      head
        .split("\n")
        .filter(Boolean)
        .map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]),
    ),
    rest.join("\n---\n"),
  ];
}
// A page or article with "needs: accounts", "needs: shared-worlds" or "needs: signpath" in its first lines is built only while that part of
// the site is on (site.config.mjs).
const wanted = (meta) => ({ accounts: config.accounts, "shared-worlds": config.accounts && config.sharedWorlds, signpath: config.signPath })[meta.needs] ?? true;

// Fonts are kept for a year by browsers, so their address has to change when they do.
const preload = {};
const font = (f) => `/fonts/${f}?v=${hash(readFileSync(join(src, "fonts", f)))}`;
const assets = {
  name: "assets",
  setup(b) {
    b.onResolve({ filter: /^\/fonts\// }, (a) => ({ path: font(a.path.slice(7)), external: true }));
    // the shader goes out without its comments and indentation
    b.onLoad({ filter: /\.glsl$/ }, (a) => ({
      loader: "text",
      contents: readFileSync(a.path, "utf8")
        .replace(/\/\*[^]*?\*\//g, "")
        .replace(/\/\/[^\n]*/g, "")
        .split("\n")
        .map((l) => l.trim().replace(/\s+/g, " "))
        .filter(Boolean)
        .join("\n"),
    }));
  },
};
// The help articles that also go out as step-by-step guides (schema.org HowTo)
const HOWTO = ["install", "share-a-pack", "fix-a-crash"];
const ACCOUNT_ONLY = ["css/app.css", "js/account.js", "js/admin.js", "js/signin.js", "js/stats.js"];
// A stamp of each file that scripts ask for by name: sounds, skins, and the pictures the look section swaps in.
// With it in the address, those files can be kept by browsers for a year and still change.
function stamps() {
  const of = (dir, keep = () => true) =>
    existsSync(join(src, dir))
      ? Object.fromEntries(
          readdirSync(join(src, dir))
            .filter(keep)
            .map((f) => [f, hash(readFileSync(join(src, dir, f)))]),
        )
      : {};
  return { sound: of("sound"), skins: of("skins"), valley: of("valley"), look: of("img", (f) => f.startsWith("look-")) };
}
async function code() {
  const outdir = join(dist, "a");
  const r = await bundle({
    // without accounts, their pages are not built, so neither is their code
    entryPoints: [
      ...readdirSync(join(src, "css"))
        .filter((f) => !f.startsWith("_"))
        .map((f) => `css/${f}`),
      ...readdirSync(join(src, "js"))
        .filter((f) => f.endsWith(".js") && !f.startsWith("_"))
        .map((f) => `js/${f}`),
    ]
      .filter((f) => config.accounts || !ACCOUNT_ONLY.includes(f))
      .map((f) => join(src, f)),
    outdir,
    outbase: src,
    absWorkingDir: root,
    bundle: true,
    minify: !serve,
    format: "esm",
    splitting: true,
    metafile: true,
    target: ["es2022", "chrome111", "safari16.2", "firefox121"],
    entryNames: "[name]-[hash]",
    chunkNames: "chunk-[hash]",
    external: ["/img/*", "/valley/*", "/skins/*", "/static/*"],
    logLevel: "warning",
    plugins: [assets],
    define: {
      API: JSON.stringify(config.api),
      ACCOUNTS: String(config.accounts),
      MICROSOFT: String(config.accounts && config.microsoft),
      REPO: JSON.stringify(config.repo),
      FILES: JSON.stringify(stamps()),
      // true only in a --demo build, so code meant for the demo is left out of the real site
      DEMO: String(!!demo),
    },
    loader: { ".glsl": "text", ".svg": "text" },
  });
  const map = {},
    name = (file) => "/a/" + file.replace(/\\/g, "/").split("/").pop();
  // what an entry imports straight away, however deep, so the page can ask for all of it at once
  const needs = (file, seen = new Set()) => {
    for (const i of r.metafile.outputs[file]?.imports ?? [])
      if (i.kind === "import-statement" && !seen.has(i.path)) {
        seen.add(i.path);
        needs(i.path, seen);
      }
    return seen;
  };
  for (const [file, o] of Object.entries(r.metafile.outputs))
    if (o.entryPoint) {
      const key = o.entryPoint.replace(/^src\//, "").replace(/\\/g, "/");
      map[key] = name(file);
      preload[key] = [...needs(file)].map(name);
    }
  return map;
}

let built = false;
export async function run() {
  const t0 = Date.now(),
    rel = await latest();
  await installerSound(config, process.env.VERCEL_ENV === "production");
  pictures();
  // while serving, a rebuild writes over the last one, so there is never a moment with no site
  if (!built) rmSync(dist, { recursive: true, force: true, maxRetries: 8, retryDelay: 120 });
  mkdirSync(dist, { recursive: true });
  built = serve;
  for (const d of ["fonts", "sound", "skins", "static", "valley"])
    if (existsSync(join(src, d))) cpSync(join(src, d), join(dist, d), { recursive: true });
  if (existsSync(join(src, "root"))) cpSync(join(src, "root"), dist, { recursive: true });
  // a page that waits for a part of the site that is off does not have its share picture out before it
  for (const [dir, to] of [
    ["pages", (f) => f.replace(/\.html$/, "")],
    ["help", (f) => "help-" + f.replace(/^\d+-/, "").replace(/\.md$/, "")],
  ])
    for (const f of existsSync(join(src, dir)) ? readdirSync(join(src, dir)) : [])
      if (!wanted(parts(read(`${dir}/${f}`))[0])) rmSync(join(dist, "static", "og", to(f) + ".jpg"), { force: true });
  const asset = await code();
  // the account pages may only call the service the policy names: a build where the two differ would ship pages that cannot sign in
  const policy = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"))
    .headers.flatMap((h) => h.headers)
    .find((h) => h.key === "Content-Security-Policy").value;
  if (
    /^https:/.test(config.api) &&
    !policy
      .split(";")
      .find((d) => d.trim().startsWith("connect-src"))
      ?.split(/\s+/)
      .includes(new URL(config.api).origin)
  ) {
    const m = `vercel.json's connect-src does not allow ${new URL(config.api).origin}, where the account pages send their requests`;
    if (serve) console.warn(m);
    else throw new Error(m);
  }
  // while the code signing policy is off, vercel.json sends its old address (linked from release notes) to the page on
  // checking a download; with it on, that redirect would hide the page, so the two cannot go out together
  const hidden = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8")).redirects?.some((r) => r.source === "/code-signing");
  if (config.signPath && hidden) {
    const m = "vercel.json still sends /code-signing elsewhere: take that redirect out to show the code signing policy";
    if (serve) console.warn(m);
    else throw new Error(m);
  }
  const base = {
    config,
    accounts: config.accounts,
    first: "/static/first.js?v=" + hash(readFileSync(join(src, "static", "first.js"))),
    font: { display: font("Anton-Regular.woff2"), text: font("Inter.woff2") },
    release: {
      ...rel,
      setupSize: megabytes(rel.setup.size),
      zipSize: rel.zip ? megabytes(rel.zip.size) : "",
      dmgSize: rel.dmg ? megabytes(rel.dmg.size) : "",
      appimageSize: rel.appimage ? megabytes(rel.appimage.size) : "",
      dmgSum: (rel.dmg?.digest ?? "").replace(/^sha256:/, ""),
      appimageSum: (rel.appimage?.digest ?? "").replace(/^sha256:/, ""),
      day: longDay(rel.date),
      month: new Date(rel.date + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }),
      sum: (rel.setup.digest ?? "").replace(/^sha256:/, ""),
      // the small installer that fetches the newest Portal as it installs: one address that never changes, on its own release
      web: `https://github.com/${config.repo}/releases/download/installer/${config.installer.name}`,
      webSum: config.installer.sha256,
      // From 2.2.0 the installers say what a Portal account keeps and have a Play statistics switch. The pages that
      // tell people so wait for that release, and say it the moment it is out.
      asksStatistics: newer(rel.version, "2.2.0") >= 0,
      // The release after 2.2.0 asks before it sends what helps make Portal better, and keeps it apart from play
      // statistics. Until it is out, both go under the one switch, and the pages say that.
      asksHelp: newer(rel.version, "2.2.0") > 0,
    },
    os: systems(rel),
  };
  const gh = await github();
  base.github = gh && {
    ...gh,
    starsText: count(gh.stars),
    // a count is shown once it says something good
    starry: gh.stars >= 25,
    downloadsText: count(gh.downloads),
    repo: `https://github.com/${config.repo}`,
  };
  base.said = testimonials();
  // text files served at the root, such as llms.txt, may use the same values as the pages
  if (existsSync(join(src, "root")))
    for (const f of readdirSync(join(src, "root")).filter((f) => f.endsWith(".txt")))
      writeFileSync(join(dist, f), render(read(`root/${f}`).replace(/\r/g, ""), base));
  const layout = read("partials/layout.html"),
    urls = [],
    changed = {};
  const text = (h) =>
    h
      // words inside a line keep their place; a tag that breaks the line becomes a space
      .replace(/<\/?(?:strong|em|b|i|a|code|span|kbd|small)\b[^>]*>/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();
  const dates = lastChanged();
  // A share picture per page, made by tools/og.mjs. A page without one shares the site's own.
  const share = (path) => {
    const p = `static/og/${path.replace(/\//g, "-")}.jpg`;
    return stamp(existsSync(join(src, p)) ? p : "static/og.jpg");
  };
  // Structured data a page can ask for with "ld:". The version and systems come from the release, so they keep up by themselves.
  const maker = {
    "@type": "Person",
    "@id": `${config.origin}/about#maker`,
    name: "Tinsley Devers",
    alternateName: "ZambieD",
    url: `${config.origin}/about`,
    sameAs: [
      "https://github.com/TinsleyDevers",
      "https://modrinth.com/user/ZambieD",
      "https://www.curseforge.com/members/zambied/projects",
    ],
  };
  const app = {
    "@type": "SoftwareApplication",
    "@id": `${config.origin}/#app`,
    name: "Portal Launcher",
    alternateName: "Portal",
    description: `A free, open-source Minecraft: Java Edition launcher for ${base.os.names}, made for playing modpacks with friends.`,
    url: `${config.origin}/`,
    applicationCategory: "GameApplication",
    applicationSubCategory: "Minecraft launcher",
    operatingSystem: base.os.schema,
    softwareVersion: rel.version,
    dateModified: rel.date,
    downloadUrl: `${config.origin}/download`,
    softwareRequirements: "Minecraft: Java Edition, on a Microsoft account that owns it",
    // what it does, in the words a search or an answer engine can quote
    featureList: [
      "Shared modpacks that stay the same for a group of friends, through Modrinth's Shared Instances",
      "Mods and modpacks from Modrinth and CurseForge in one search",
      "Fabric, Forge, NeoForge and Quilt",
      "Downloads the right Java for each Minecraft version",
      "A friends list showing who is playing which pack, and joining a friend's world without a server",
      "Says why the game crashed, with the fix on a button, or finds the mod at fault",
      "Mod updates you can review, hold, skip and undo",
      "World backups before every launch, and a server list with ping",
      "A 3D wardrobe for skins, capes and outfits",
      "Works with a controller, on Steam Deck and from Steam Big Picture",
      "Imports instances from Prism Launcher, MultiMC, the Modrinth App, CurseForge, GDLauncher, ATLauncher and more",
      "No ads, no paid tier",
    ],
    releaseNotes: `${config.origin}/changelog`,
    softwareHelp: { "@type": "CreativeWork", url: `${config.origin}/help` },
    ...(rel.setup?.size ? { fileSize: `${Math.round(rel.setup.size / 1e6)} MB` } : {}),
    inLanguage: "en",
    image: `${config.origin}/static/brand/portal-launcher-logo-1024.png`,
    screenshot: ["home", "discover", "friends", "crash"]
      .filter((n) => existsSync(join(src, `img/${n}.webp`)))
      .map((n) => config.origin + stamp(`img/${n}.webp`)),
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    isAccessibleForFree: true,
    license: "https://www.gnu.org/licenses/gpl-3.0.html",
    isBasedOn: "https://prismlauncher.org",
    author: { "@id": maker["@id"] },
    sameAs: [`https://github.com/${config.repo}`],
    keywords:
      "Minecraft launcher, Minecraft: Java Edition, modpacks, play modpacks with friends, shared modpacks, Modrinth, CurseForge, Fabric, Forge, NeoForge, Quilt, Prism Launcher",
  };
  // The project as search engines show it, with the logo they put beside it. It is one person's project, so its
  // founder is the maker, and it has no address or phone.
  const project = {
    "@type": "Organization",
    "@id": `${config.origin}/#project`,
    name: "Portal Launcher",
    alternateName: "Portal",
    url: `${config.origin}/`,
    logo: {
      "@type": "ImageObject",
      url: `${config.origin}/static/brand/portal-launcher-logo-1024.png`,
      width: 1024,
      height: 1024,
    },
    image: `${config.origin}/static/brand/portal-launcher-logo-1024.png`,
    founder: { "@id": maker["@id"] },
    sameAs: [`https://github.com/${config.repo.split("/")[0]}`, `https://github.com/${config.repo}`, config.discord],
  };
  app.publisher = { "@id": project["@id"] };
  const site = {
    "@type": "WebSite",
    "@id": `${config.origin}/#site`,
    name: "Portal Launcher",
    alternateName: "Portal",
    url: `${config.origin}/`,
    publisher: { "@id": project["@id"] },
  };
  const facts = {
    home: [site, project, app, maker],
    app: [app, project, maker],
    person: [maker],
    brand: [project, maker],
  };
  // "Portal" alone is also a game, so every title says what this Portal is, once, and no more than it needs to
  // and stays near the 60 characters a search result shows. The brand is set off with a plain hyphen.
  const full = (t) =>
    /Portal Launcher/.test(t)
      ? t
      : /Minecraft/.test(t) || t.length > 20
        ? `${t} - Portal Launcher`
        : `${t} - Portal Launcher, a Minecraft launcher`;
  const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
  const write = (path, meta, body, extra = {}) => {
    const css = ["css/site.css", ...(meta.css ? meta.css.split(" ").map((c) => `css/${c}.css`) : [])],
      js = ["js/site.js", ...(meta.js ? meta.js.split(" ").map((c) => `js/${c}.js`) : [])];
    for (const f of [...css, ...js]) if (!asset[f]) throw new Error(`${path} asks for ${f}`);
    const data = {
      ...base,
      ...extra,
      ...meta,
      path: path === "index" ? "/" : "/" + path,
      canonical: config.origin + (path === "index" ? "/" : "/" + path),
      robots: meta.index === "no" ? '<meta name="robots" content="noindex">' : "",
      bodyClass: meta.body ?? "",
      styles: css.map((f) => `<link rel="stylesheet" href="${asset[f]}">`).join(""),
      scripts:
        [...new Set(js.flatMap((f) => preload[f] ?? []))].map((u) => `<link rel="modulepreload" href="${u}">`).join("") +
        js.map((f) => `<script type="module" src="${asset[f]}"></script>`).join(""),
      titleFull: path === "index" ? meta.title : full(meta.seo ?? meta.title),
      og: meta.og ?? share(path),
      ogAlt: esc(
        path === "index"
          ? "Portal Launcher: its pixel portal and the words Step through."
          : /^Portal Launcher/.test(meta.title)
            ? meta.title
            : `Portal Launcher: ${meta.title}`,
      ),
    };
    // the day the page itself last changed, which a guide shows under its heading and gives search engines
    const day = [meta.changed, dates[extra.source]].filter(Boolean).sort().at(-1);
    data.updated = day ? longDay(day) : "";
    data.titleFull = esc(data.titleFull);
    data.description = esc(meta.description ?? "");
    data.head = meta.head ? render(read(`partials/${meta.head}.html`), data) : "";
    // every plain heading can be linked to, and searched for
    data.content = render(body, data).replace(
      extra.guide ? /<(h[23])>(.*?)<\/h[23]>/g : /<(h2)>(.*?)<\/h2>/g,
      (m, h, t) =>
        `<${h} id="${t
          .replace(/<[^>]+>|&\w+;/g, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")}">${t}</${h}>`,
    );
    // Each cell of a comparison carries its column's name, which a phone shows beside the value once the table is stacked
    data.content = data.content.replace(/<div class="compare[^"]*"[^>]*>\s*<table>[^]*?<\/table>/g, (box) => {
      const head = box.match(/<thead>([^]*?)<\/thead>/)?.[1] ?? "",
        cols = [...head.matchAll(/<th([^>]*)>([^]*?)<\/th>/g)].map((m) => ({ name: text(m[2]), us: /compare__us/.test(m[1]) }));
      return box.replace(/<tr>([^]*?)<\/tr>/g, (row, cells) => {
        let i = 0;
        return `<tr>${cells
          .replace(/(<td[^>]*>)([^]*?)<\/td>/g, "$1<span>$2</span></td>")
          .replace(/<(td|th)([^>]*)>/g, (cell, tag, attrs) => {
            const col = cols[i++];
            if (tag !== "td" || !col?.name) return cell;
            return `<td data-label="${esc(col.name)}"${col.us ? ' class="is-us"' : ""}${attrs}>`;
          })}</tr>`;
      });
    });
    // a long page of plain text gets a list of its headings beside it
    const heads = [...data.content.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)];
    if (heads.length > 3 && data.content.includes('<div class="wrap"><div class="legal">'))
      data.content = data.content.replace(
        '<div class="wrap"><div class="legal">',
        () =>
          `<div class="wrap legal-wrap"><nav class="toc" aria-label="On this page"><p class="toc__h">On this page</p>${heads.map((m) => `<a href="#${m[1]}">${m[2].replace(/<[^>]+>/g, "")}</a>`).join("")}</nav><div class="legal">`,
      );
    // A guide's "gd" block: the headings under it in a list beside the text. A short verdict
    // ("gtop__pick") written before the block belongs beside the answer at the top.
    const pick = data.content.match(/<aside class="gtop__pick[^]*?<\/aside>\s*/)?.[0];
    if (pick)
      data.content = data.content
        .replace(pick, "")
        .replace("<!--shot-->", () => pick)
        .replace('<header class="gtop', '<header class="has-shot gtop');
    // a table of five launchers shows one rival at a time on a phone, chosen from a menu
    data.content = data.content.replace(
      '<div class="compare compare--five"',
      (m) => `<p class="cmp__pick" hidden><label for="rival">Compare Portal with</label><select id="rival"></select></p>\n${m}`,
    );
    let boxed = false;
    data.content = data.content.replace("<!--shot-->", "").replace(/<div class="gd">/, (m, at) => {
      boxed = true;
      const own = [...data.content.slice(at).matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].filter((h) => h[1] !== "keep-reading"),
        list = own.map((h) => `<a href="#${h[1]}">${h[2].replace(/<[^>]+>/g, "")}</a>`).join("");
      return `<div class="wrap gd legal-wrap"><nav class="toc" aria-label="On this page"><p class="toc__h">On this page</p>${list}</nav><div class="gd__main">`;
    });
    // the "gd" block is two boxes once built, and the page closes one of them
    if (boxed) data.content = data.content.replace('\n<section class="gend">', '</div>\n<section class="gend">');
    for (const tag of ["div", "section", "figure", "dl", "ul", "ol", "table", "aside"]) {
      const opened = data.content.split(new RegExp(`<${tag}[\\s>]`)).length,
        closed = data.content.split(`</${tag}>`).length;
      if (opened !== closed) throw new Error(`${path}: ${opened - 1} <${tag}> opened and ${closed - 1} closed`);
    }
    // a page's questions are its headings that end in a question mark, each answered by the paragraphs under it
    const kinds = (meta.ld ?? "").split(" ").filter(Boolean);
    if (kinds.includes("faq"))
      data.head += ld({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [...data.content.matchAll(/<h[23] id="[^"]+">([^<]*?\?)<\/h[23]>\s*((?:<p>.*?<\/p>\s*)+)/gs)].map((m) => ({
          "@type": "Question",
          name: text(m[1]),
          // the answer as it reads, without the "more on this" link that ends a paragraph
          acceptedAnswer: { "@type": "Answer", text: text(m[2].replace(/\s*<a class="link"[^>]*>[^<]*<\/a><\/p>/g, "</p>")) },
        })),
      });
    for (const kind of kinds.filter((k) => k !== "faq")) {
      if (!facts[kind]) throw new Error(`${path} asks for structured data called ${kind}`);
      data.head += ld({ "@context": "https://schema.org", "@graph": facts[kind] });
    }
    for (const o of extra.ld ?? []) data.head += ld({ "@context": "https://schema.org", ...o });
    // a guide is an article by the maker, so search engines can show who wrote it and when it was last checked
    if (meta.crumb === "guides" && day)
      data.head += ld({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: meta.title,
        description: meta.description,
        url: data.canonical,
        mainEntityOfPage: data.canonical,
        image: config.origin + data.og.replace(/\?.*$/, ""),
        datePublished: meta.published ?? day,
        dateModified: day,
        author: { "@type": "Person", name: maker.name, url: maker.url },
        publisher: { "@id": `${config.origin}/#project` },
        about: { "@id": `${config.origin}/#app` },
      });
    if (extra.crumbs)
      data.head += ld({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: extra.crumbs.map(([name, at], i) => ({ "@type": "ListItem", position: i + 1, name, item: config.origin + at })),
      });
    const html = render(layout, data).replace(/\n\s*\n+/g, "\n"),
      to = join(dist, path + ".html");
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, html);
    if (meta.index !== "no") {
      urls.push(data.canonical);
      // the newest of: what the page says, the release it shows, and its source's last commit
      const day = [meta.changed, extra.changed, dates[extra.source]].filter(Boolean).sort().at(-1);
      if (day) changed[data.canonical] = day;
    }
    return data.content;
  };

  // A guide as steps for search engines: its first numbered list, or else what it says before its first heading
  // and the first paragraph under each heading that starts with one.
  const howto = (a) => {
    const url = `${config.origin}/help/${a.slug}`,
      ol = a.html.match(/<ol>([^]*?)<\/ol>/);
    const plain = (h) => !/helpshot/.test(h) && text(h);
    let step = ol ? [...ol[1].matchAll(/<li>([^]*?)<\/li>/g)].map((m) => ({ text: text(m[1]) })) : [];
    if (!step.length) {
      const intro = (a.html.split(/<h2[\s>]/)[0].match(/<p>[^]*?<\/p>/g) ?? []).filter(plain).map(text).join(" ");
      step = [
        ...(intro ? [{ name: text(intro.split(/(?<=\.) /)[0]), text: intro }] : []),
        ...[...a.html.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>\s*<p>(.*?)<\/p>/g)]
          .filter((m) => plain(m[3]))
          .map((m) => ({ name: text(m[2]), text: text(m[3]), url: `${url}#${m[1]}` })),
      ];
    }
    return {
      "@type": "HowTo",
      name: a.meta.title,
      description: a.meta.description,
      url,
      step: step.map((s, i) => ({ "@type": "HowToStep", position: i + 1, ...s })),
    };
  };
  // help articles: src/help/NN-slug.md, grouped by their "section" line
  const articles = existsSync(join(src, "help"))
    ? readdirSync(join(src, "help"))
        .filter((f) => f.endsWith(".md"))
        .sort()
        .map((f) => {
          const [meta, body] = parts(render(read(`help/${f}`), base)),
            slug = f.replace(/^\d+-/, "").replace(/\.md$/, ""),
            heads = [];
          return { meta, body, slug, heads, file: f };
        })
        .filter((a) => wanted(a.meta))
    : [];
  for (const a of articles) {
    const m = new Marked(),
      seen = {};
    m.use({
      renderer: {
        html({ text }) {
          return esc(text);
        },
        image({ href, text }) {
          if (!images[href]) throw new Error(`${a.slug} asks for a picture called ${href}`);
          return `<a class="shot helpshot" href="/img/${href}.webp"${images[href + "-light"] ? ` data-light="/img/${href}-light.webp"` : ""} aria-label="Open the picture at full size">${picture(href, { alt: text, sizes: "(max-width: 900px) 92vw, 720px" })}</a>`;
        },
        link({ href, tokens }) {
          const text = this.parser.parseInline(tokens);
          return /^(\/|#|https:\/\/|mailto:[\w.+-]+@[\w.-]+$)/.test(href) && !/["<>\s]/.test(href) ? `<a href="${href}">${text}</a>` : text;
        },
        heading({ tokens, depth }) {
          const html = this.parser.parseInline(tokens),
            text = html.replace(/<[^>]+>/g, "");
          let id = text
            .toLowerCase()
            .replace(/&\w+;/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
          if (seen[id]) id += "-" + ++seen[id];
          else seen[id] = 1;
          if (depth === 2) a.heads.push({ id, text });
          return `<h${depth} id="${id}">${html}</h${depth}>\n`;
        },
        blockquote({ tokens }) {
          return `<aside class="note">${this.parser.parse(tokens)}</aside>\n`;
        },
        table(t) {
          return `<div class="table"><table><thead><tr>${t.header.map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>\n`;
        },
      },
    });
    a.html = m.parse(a.body);
  }
  const sections = [];
  for (const a of articles) {
    let s = sections.find((x) => x.name === a.meta.section);
    if (!s) sections.push((s = { name: a.meta.section, items: [] }));
    s.items.push(a);
  }
  const nav = (on) =>
    sections
      .map(
        (s) =>
          `<div class="helpnav__group"><p class="helpnav__h">${esc(s.name)}</p>${s.items.map((a) => `<a href="/help/${a.slug}"${a.slug === on ? ' aria-current="page"' : ""}>${esc(a.meta.title)}</a>`).join("")}</div>`,
      )
      .join("");
  articles.forEach((a, i) => {
    const prev = articles[i - 1],
      next = articles[i + 1];
    write(`help/${a.slug}`, { css: "help", js: "help", ...a.meta }, read("partials/article.html"), {
      source: `src/help/${a.file}`,
      ld: HOWTO.includes(a.slug) ? [howto(a)] : [],
      crumbs: [
        ["Help", "/help"],
        [a.meta.title, `/help/${a.slug}`],
      ],
      nav: nav(a.slug),
      article: a.html,
      section: esc(a.meta.section),
      heading: esc(a.meta.title),
      lead: esc(a.meta.description),
      toc:
        a.heads.length > 1
          ? `<nav class="toc" aria-label="On this page"><h2>On this page</h2>${a.heads.map((h) => `<a href="#${h.id}">${h.text}</a>`).join("")}</nav>`
          : "",
      pager: `<nav class="pager" aria-label="More help">${prev ? `<a href="/help/${prev.slug}"><span>Before this</span>${esc(prev.meta.title)}</a>` : "<span></span>"}${next ? `<a href="/help/${next.slug}" class="pager__next"><span>Next</span>${esc(next.meta.title)}</a>` : ""}</nav>`,
    });
  });
  const extra = [],
    everyPage = [];
  const strip = (h) =>
    h
      .replace(/<[^>]+>/g, " ")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();
  const index = sections
    .map(
      (s) =>
        `<section class="helpcard"><h2>${esc(s.name)}</h2><ul>${s.items.map((a) => `<li><a href="/help/${a.slug}"><strong>${esc(a.meta.title)}</strong><span>${esc(a.meta.description)}</span></a></li>`).join("")}</ul></section>`,
    )
    .join("");

  // The guides: every page with a line for its card ("say:"). Each is listed on /guides under its "group:", as a picture
  // card when it has one ("pic:"), and at the foot of the pages that name it in "next:".
  const guides = {};
  for (const f of readdirSync(join(src, "pages"))) {
    const [head] = parts(read(`pages/${f}`));
    if (head.say && wanted(head)) guides[f.replace(/\.html$/, "")] = head;
  }
  // a card is a picture with its words under it; a row is only the words, for longer lists and the foot of a guide
  const guideCard = (slug, as = "gcard") => {
    const g = guides[slug];
    if (!g) throw new Error(`no guide called ${slug}`);
    const words = `<span class="gcard__in"><strong>${esc(g.card ?? g.title)}</strong><span>${esc(g.say)}</span></span>`,
      sizes = as === "gcard" ? "(max-width: 620px) 92vw, (max-width: 1100px) 46vw, 400px" : "(max-width: 900px) 92vw, 760px";
    if (as === "grow") return `<a class="grow" href="/${slug}">${words}</a>`;
    return `<a class="${as}" href="/${slug}"><span class="gcard__pic">${picture(g.pic, { alt: g.picalt, sizes })}</span>${words}</a>`;
  };
  const guideGroup = (name) =>
    Object.keys(guides)
      .filter((s) => guides[s].group === name)
      .sort((a, b) => (guides[a].order ?? 50) - (guides[b].order ?? 50))
      .map((s, i) =>
        guideCard(s, name === "choose" || name === "versus" ? "grow" : name === "together" && i === 0 ? "gcard gcard--lead" : "gcard"),
      )
      .join("");
  base.guides = Object.fromEntries([...new Set(Object.values(guides).map((g) => g.group))].filter(Boolean).map((n) => [n, guideGroup(n)]));

  const notes = await history();
  for (const f of readdirSync(join(src, "pages"))) {
    // a page's title and description may name what the release has, such as {{os.names}}
    const [head, body] = parts(read(`pages/${f}`)),
      meta = Object.fromEntries(Object.entries(head).map(([k, v]) => [k, v.includes("{{") ? render(v, base) : v])),
      name = f.replace(/\.html$/, "");
    if (!wanted(meta)) continue;
    // a guide's top, its contents list and its foot are the same on every one, so a page holds only what it has to say
    const guide = !!meta.lead,
      next = (meta.next ?? "").split(" ").filter((s) => guides[s]);
    if (guide) meta.css ??= "pages guide";
    const html = write(name, meta, guide ? `{{> guide-top}}\n${body}\n{{> guide-end}}` : body, {
      guide,
      topShot: meta.shot
        ? `<figure class="gtop__shot">${meta.close ? `<div class="shot is-close">${picture(meta.close, { alt: meta.shotalt, sizes: "92vw" })}</div>` : ""}<div class="shot shot--${meta.shot}">${picture(meta.shot, { alt: meta.shotalt, sizes: "(max-width: 900px) 92vw, 640px", eager: "" })}</div></figure>`
        : guide
          ? "<!--shot-->"
          : "",
      goText: meta.go?.split("|")[1] ?? "",
      goTo: meta.go?.split("|")[0] ?? "",
      endText: meta.end ?? "",
      nextCards: next.map((s) => guideCard(s, "grow")).join(""),
      source: `src/pages/${f}`,
      // a guide or a comparison sits under the guides page, for the trail search results show above its title
      crumbs:
        meta.crumb === "guides"
          ? [
              ["Guides", "/guides"],
              [meta.title, `/${name}`],
            ]
          : undefined,
      helpIndex: index,
      changelog: notes,
      changed: ["index", "download", "changelog"].includes(name) ? rel.date : undefined,
    });
    if (meta.index !== "no" && name !== "changelog")
      everyPage.push({ t: meta.title, u: name === "index" ? "/" : "/" + name, d: meta.description ?? "", html });
    if (meta.index !== "no" && meta.find !== "no")
      extra.push({
        t: meta.title,
        u: name === "index" ? "/" : "/" + name,
        d: meta.description ?? "",
        k: meta.keywords ?? "",
        p: 1,
        h: name === "index" ? [] : [...html.matchAll(/<h[23] id="([^"]+)"[^>]*>(.*?)<\/h[23]>/gs)].map((m) => [strip(m[2]), m[1]]),
        x: name === "changelog" ? "" : strip(html).slice(0, 12000),
      });
  }
  writeFileSync(
    join(dist, "search.json"),
    JSON.stringify(
      articles
        .map((a) => ({
          t: a.meta.title,
          u: `/help/${a.slug}`,
          s: a.meta.section,
          d: a.meta.description,
          h: a.heads.map((h) => [strip(h.text), h.id]),
          x: strip(a.html).slice(0, 12000),
          k: a.meta.keywords ?? "",
        }))
        .concat(extra),
    ),
  );
  // llms-full.txt: llms.txt, then every guide and help article as plain text, for answer engines that read a site in one go
  const prose = (h) =>
    h
      .replace(/<(script|style|nav|picture)\b[^]*?<\/\1>/g, "")
      .replace(/<div class="step__go">[^]*?<\/div>/g, "")
      .replace(/<h2[^>]*>/g, "\n### ")
      .replace(/<li[^>]*>/g, "\n- ")
      .replace(/<\/(p|h2|h3|li|tr|ul|ol|div)>|<br\s*\/?>/g, "\n")
      .replace(/<\/t[dh]>/g, " | ")
      .replace(/<[^>]+>/g, "")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/[ \t]+/g, " ")
      .replace(/ *\n */g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  const section = (t, u, d, h) => `## ${t}\n\n${config.origin}${u}\n\n${d ? d + "\n\n" : ""}${prose(h)}\n`;
  writeFileSync(
    join(dist, "llms-full.txt"),
    [
      readFileSync(join(dist, "llms.txt"), "utf8").trim() + "\n",
      "# Every page, in full\n",
      ...everyPage.map((p) => section(p.t, p.u, p.d, p.html)),
      ...articles.map((a) => section(a.meta.title, `/help/${a.slug}`, a.meta.description, a.html)),
    ].join("\n"),
  );
  mkdirSync(join(dist, "img"), { recursive: true });
  // a picture can also be asked for by a stylesheet
  const styles = readdirSync(join(src, "css")).map((f) => readFileSync(join(src, "css", f), "utf8"));
  for (const [, name] of styles.join("\n").matchAll(/url\("?\/img\/([\w-]+?)(?:-\d+)?\.(?:avif|webp)/g)) usedImg.add(name);
  for (const f of readdirSync(join(src, "img"))) {
    const name = f.replace(/(-\d+)?\.(avif|webp)$/, "");
    if (usedImg.has(name) || name.startsWith("look-")) cpSync(join(src, "img", f), join(dist, "img", f));
  }
  writeFileSync(
    join(dist, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .sort()
      .map((u) => `  <url><loc>${u}</loc>${changed[u] ? `<lastmod>${changed[u]}</lastmod>` : ""}</url>`)
      .join("\n")}\n</urlset>\n`,
  );
  const broken = links();
  for (const u of new Set([...styles.join("\n").matchAll(/url\("?(\/(?:img|valley|skins|static)\/[^)"?]+)/g)].map((m) => m[1])))
    if (!existsSync(join(dist, u))) broken.push(`a stylesheet asks for ${u}`);
  for (const b of broken) console.warn("broken link:", b);
  if (broken.length && !serve) throw new Error(`${broken.length} broken links`);
  console.log(`built ${urls.length} pages in ${Date.now() - t0} ms`);
}

// Every link from one page of the site to another has to land: on a page that exists, and on a heading that exists.
function links() {
  const pages = new Map(),
    bad = [];
  const walk = (dir) => {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (f.endsWith(".html"))
        pages.set(
          "/" +
            p
              .slice(dist.length + 1)
              .replace(/\\/g, "/")
              .replace(/\.html$/, "")
              .replace(/(^|\/)index$/, ""),
          readFileSync(p, "utf8"),
        );
    }
  };
  walk(dist);
  const ids = new Map([...pages].map(([u, html]) => [u, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
  for (const [from, html] of pages)
    for (const m of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
      const href = m[1].replace(/&amp;/g, "&");
      if (!href.startsWith("/") && !href.startsWith("#")) continue;
      const [path, hash] = href.split("#"),
        to = path
          ? path
              .split("?")[0]
              .replace(/(.)\/$/, "$1")
              .replace(/^\/$/, "")
          : from;
      if (path && !pages.has(to) && !existsSync(join(dist, path.split("?")[0]))) bad.push(`${from || "/"} -> ${href}`);
      else if (hash && pages.has(to) && !ids.get(to).has(hash) && !hash.includes("="))
        bad.push(`${from || "/"} -> ${href} (no such heading)`);
    }
  return bad;
}

await run();
if (serve) {
  const types = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".avif": "image/avif",
    ".webp": "image/webp",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
    ".mp3": "audio/mpeg",
    ".xml": "application/xml",
    ".txt": "text/plain; charset=utf-8",
    ".webmanifest": "application/manifest+json",
  };
  const port = Number(process.env.PORT ?? 3000);
  // the same content policy the real site sends, so a page that breaks it breaks here first
  // every header vercel.json sets for an address, but for the two that only make sense over https
  const sent = (p) =>
    Object.fromEntries(
      JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"))
        .headers.filter((h) => new RegExp("^" + h.source + "$").test(p))
        .flatMap((h) => h.headers)
        .filter((h) => !["Strict-Transport-Security", "Cache-Control"].includes(h.key))
        .map((h) => [h.key.toLowerCase(), h.value.replace("; upgrade-insecure-requests", "")]),
    );
  createServer((q, s) => {
    let p;
    try {
      p = decodeURIComponent(new URL(q.url, "http://x").pathname);
    } catch {
      p = "..";
    }
    if (p.includes("..")) {
      s.writeHead(400).end();
      return;
    }
    if (demo && p.startsWith("/api/")) {
      // routes the demo service does not have yet answer from tools/demo/ahead.mjs, read fresh each time
      const early = import(pathToFileURL(join(root, "tools/demo/ahead.mjs")).href + "?" + Date.now())
        .then((m) => m.ahead(q.method, q.url.slice(4)))
        .catch(() => null);
      const body = [];
      q.on("data", (d) => body.push(d)).on("end", async () => {
        const known = await early;
        if (known) {
          s.writeHead(known[0], { "content-type": "application/json" }).end(JSON.stringify(known[1]));
          return;
        }
        try {
          const headers = { ...q.headers };
          delete headers.host;
          delete headers.connection;
          delete headers["content-length"];
          const r = await fetch(demo + q.url.slice(4), {
            method: q.method,
            headers,
            body: body.length ? Buffer.concat(body) : undefined,
            redirect: "manual",
          });
          const out = {};
          r.headers.forEach((v, k) => {
            if (!["content-encoding", "content-length", "transfer-encoding", "set-cookie"].includes(k)) out[k] = v;
          });
          const cookies = r.headers.getSetCookie();
          if (cookies.length) out["set-cookie"] = cookies;
          s.writeHead(r.status, out).end(Buffer.from(await r.arrayBuffer()));
        } catch (e) {
          s.writeHead(502, { "content-type": "application/json" }).end(
            JSON.stringify({ error: "no_service", message: "The demo service is not running." }),
          );
        }
      });
      return;
    }
    // the rewrites vercel.json gives the real site (one page for many addresses), so those addresses work here too
    for (const r of JSON.parse(readFileSync(join(root, "vercel.json"), "utf8")).rewrites ?? [])
      if (new RegExp("^" + r.source.replace(/:\w+\(([^)]*)\)/g, "($1)") + "$").test(p)) p = r.destination;
    let f = join(dist, p === "/" ? "index.html" : p),
      code = 200;
    if (!existsSync(f) || statSync(f).isDirectory()) f = join(dist, p.replace(/\/$/, "") + ".html");
    if (!existsSync(f)) {
      f = join(dist, "404.html");
      code = 404;
    }
    if (!existsSync(f)) {
      s.writeHead(404).end("building");
      return;
    }
    s.writeHead(code, {
      "content-type": types[extname(f)] ?? "application/octet-stream",
      ...sent(p),
      "cache-control": /^\/(a|img|fonts|sound)\//.test(p) ? "max-age=600" : "no-store",
    }).end(readFileSync(f));
  }).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
  // one build at a time: a change that arrives during a build starts another when it ends
  let t,
    busy = false,
    again = false;
  const go = async () => {
    if (busy) {
      again = true;
      return;
    }
    busy = true;
    try {
      await run();
    } catch (e) {
      console.log(String(e.message ?? e));
    }
    busy = false;
    if (again) {
      again = false;
      go();
    }
  };
  watch(src, { recursive: true }, (_, f) => {
    if (/releases?\.json/.test(f ?? "")) return;
    clearTimeout(t);
    t = setTimeout(go, 150);
  });
}
