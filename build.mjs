// Builds the site: src/ in, dist/ out. No framework; every page is plain HTML.
//   node build.mjs            build once
//   node build.mjs --serve    build, serve on :3000 and rebuild on change (PORT=, OUT= to run a second one)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, watch, writeFileSync } from "node:fs";
import { createServer, request } from "node:http";
import { dirname, extname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build as bundle } from "esbuild";
import { Marked } from "marked";
import { installerSound } from "./tools/installer.mjs";
import { safe } from "./tools/notes.mjs";
import {
  COOKIE,
  ENGLISH,
  LANGS,
  ONLY,
  catalog,
  compare,
  extraHeaders,
  fill,
  flaws,
  forms,
  headOf,
  ours,
  parts,
  pattern,
  route,
  rules,
  slug,
  speak,
  WORDED,
  words as wordsOf,
  wordsFor,
} from "./tools/_i18n.mjs";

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
function systems(rel, L = ENGLISH) {
  const all = process.env.PORTAL_PLATFORMS === "all",
    mac = all || rel.mac,
    linux = all || rel.linux;
  const names = ["Windows", mac && "macOS", linux && "Linux"].filter(Boolean);
  return {
    mac,
    linux,
    every: mac && linux,
    windowsOnly: !mac && !linux,
    // "Windows", "Windows and Linux", "Windows, macOS and Linux"; in another language, the way it puts a list
    names: !L.source
      ? new Intl.ListFormat(L.bcp47, { type: "conjunction" }).format(names)
      : names.length > 2
        ? names.slice(0, -1).join(", ") + " and " + names.at(-1)
        : names.join(" and "),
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
  // 2.1.0 told of the year in review: while that page is not there, nor is the word of it
  if (!config.year)
    for (const x of [...feed, ...list]) for (const k of ["body", "notes"]) if (x[k]) x[k] = x[k].replaceAll(" for your year in review", "");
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
    shown = list.filter((x) => /^\d+\.\d+\.\d+$/.test(x.version) && /^\d{4}-\d\d-\d\d$/.test(x.date)),
    notes = shown.map((x) => m.read(own(x.notes)));
  writeFileSync(join(dist, "releases.json"), JSON.stringify(feed));
  // The notes are GitHub's, in English, so in another language they say so: they are marked as English for a screen
  // reader, and the page says in one line that they are shown as they were written. Dates are the page's own.
  return (L, say) =>
    (L.source ? "" : `<p class="rels__note">${say("rel.english")}</p>\n`) +
    shown
      .map(
        (x, i) =>
          `<article class="rel" id="v${x.version}"><header><h2><a href="#v${x.version}">${x.version}</a></h2><time datetime="${x.date}">${longDay(x.date, L)}</time></header><div class="legal rel__notes"${L.source ? "" : ' lang="en"'}>${notes[i] || `<p>${say("rel.none")}</p>`}<p class="rel__get"><a href="https://github.com/${config.repo}/releases/tag/${/^v?\d+\.\d+\.\d+$/.test(x.tag ?? "") ? x.tag : x.version}">${say("rel.files", x.version)}</a></p></div></article>`,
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
// 634 as "634", 1000 as "1K" and 12345 as "12K", as GitHub's badge writes them; in another language, as it shortens a number
const count = (n, L = ENGLISH) =>
  n >= 1000 ? new Intl.NumberFormat(L.source ? "en-US" : L.bcp47, { notation: "compact" }).format(n) : String(n);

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

// The day each page's source last changed, from git, in one call, for the sitemap's lastmod and a guide's "updated".
// Vercel builds from a shallow clone: there the oldest commit it has seems to add every file, which would date every
// page to that commit. So a build first asks for the rest of the history, and a file it still only sees in that
// first commit keeps the day a full build saved for it (changed.json), or gets none rather than a wrong one.
function lastChanged() {
  const git = (...args) =>
    execFileSync("git", args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      maxBuffer: 64e6,
      timeout: 60e3,
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    });
  let edge = new Set();
  try {
    if (git("rev-parse", "--is-shallow-repository").trim() === "true") {
      try {
        git("fetch", "--quiet", "--unshallow", "origin");
      } catch {}
      if (git("rev-parse", "--is-shallow-repository").trim() === "true")
        edge = new Set(
          readFileSync(join(root, git("rev-parse", "--git-dir").trim(), "shallow"), "utf8")
            .split(/\s+/)
            .filter(Boolean),
        );
    }
  } catch {}
  const seen = {};
  try {
    let day, cut;
    for (const l of git("log", "--format=@%cs %H", "--name-only", "--", "src/pages", "src/help", "i18n").split("\n"))
      if (l.startsWith("@")) [day, cut] = [l.slice(1, 11), edge.has(l.slice(12))];
      else if (l.trim() && !cut) seen[l.trim()] ??= day;
  } catch {}
  // a build with the whole history saves what it found, for a build that could only see part of it
  const saved = existsSync(join(src, "changed.json")) ? JSON.parse(read("changed.json")) : {};
  if (!edge.size && Object.keys(seen).length) keep("changed.json", Object.fromEntries(Object.entries(seen).sort()));
  return edge.size ? { ...saved, ...seen } : Object.keys(seen).length ? seen : saved;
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
// A day as the page's language writes it: December 21, 2026; 21. Dezember 2026; 2026年12月21日
// (one formatter for each language, made once: making one is far slower than using it)
const days = {};
const longDay = (iso, L = ENGLISH) =>
  (days[L.code] ??= new Intl.DateTimeFormat(L.source ? "en-US" : L.bcp47, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })).format(new Date(iso + "T12:00:00Z"));
const stamp = (p) => {
  imgVer[p] ??= hash(readFileSync(join(src, p)));
  return `/${p}?v=${imgVer[p]}`;
};
// A launcher picture that also exists in the launcher's light theme (name-light) is put on the page
// twice, and the page's own theme decides which shows. The hidden one is never downloaded.
// A page in German shows de/name, the same picture taken in German, where there is one, and the English where not.
const inIts = (name, L) => (images[`${L.code}/${name}`] ? `${L.code}/${name}` : name);
// The whole picture, for a link to it: the English webp, or the largest one in the page's language.
const whole = (name, L) => {
  const its = inIts(name, L);
  return its === name ? `img/${name}.webp` : `img/${its}-${Math.max(...images[its].widths)}.avif`;
};
function picture(name, a = {}, L = ENGLISH) {
  if (!images[name]) throw new Error(`no picture called ${name}`);
  if (!images[name + "-light"]) return one(name, a, L);
  return (
    one(name, { ...a, class: [a.class, "only-dark"].filter(Boolean).join(" ") }, L) +
    one(name + "-light", { ...a, eager: undefined, class: [a.class, "only-light"].filter(Boolean).join(" ") }, L)
  );
}
function one(name, a = {}, L = ENGLISH) {
  const its = inIts(name, L),
    im = images[its];
  usedImg.add(its);
  const file = (w) => stamp(`img/${its}-${w}.avif`);
  const set = im.widths.map((w) => `${file(w)} ${w}w`).join(", "),
    sizes = a.sizes ?? "100vw";
  const fall = existsSync(join(src, `img/${its}.webp`)) ? stamp(`img/${its}.webp`) : file(im.widths.at(-1));
  const load = a.eager !== undefined ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<picture${a.class ? ` class="${a.class}"` : ""}><source type="image/avif" srcset="${set}" sizes="${sizes}"><img class="p-${name}" src="${fall}" width="${im.w}" height="${im.h}" alt="${esc(a.alt ?? "")}" ${load} decoding="async"></picture>`;
}
const icon = (name, a = {}) =>
  read(`icons/${name}.svg`)
    .trim()
    .replace("<svg", `<svg class="icon${a.class ? " " + a.class : ""}" aria-hidden="true"`);
const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map((m) => [m[1], m[2] ?? ""]));
// Compares two versions such as 2.1.2 and 2.2.0 by their numbers: below 0 when a is older. A suffix (-beta.1) is left out.
const newer = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split("-")[0].split(".").map(Number));
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  return 0;
};

// {{name}} a value, {{> file}} a partial, {{img name …}}, {{icon name}}, {{#flag}}…{{/flag}}, {{^flag}}…{{/flag}},
// {{t.key}} the page's words for key (i18n/<language>/site.json), and {{t.key a b}} the same with a and b for %1 and %2.
// A picture's words can be the page's too: {{img name say="key"}}.
function render(text, data) {
  text = text.replace(/\{\{([#^])([\w.]+)\}\}([^]*?)\{\{\/\2\}\}/g, (_, k, key, body) =>
    !!value(key, data) === (k === "#") ? render(body, data) : "",
  );
  return text.replace(/\{\{\s*(>|img|icon)?\s*([\w./-]+)([^}]*)\}\}/g, (_, kind, name, rest) => {
    if (kind === ">") return render(read(`partials/${name}.html`), { ...data, ...attrs(rest) });
    if (kind === "img") {
      const a = attrs(rest);
      if (a.say) a.alt = words(data, a.say);
      return picture(name, a, data.lang);
    }
    if (kind === "icon") return icon(name, attrs(rest));
    if (name.startsWith("t."))
      return words(
        data,
        name.slice(2),
        ...rest
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((p) => {
            const v = value(p, data);
            if (v === undefined) throw new Error(`nothing called ${p}, for {{${name}}}`);
            return v;
          }),
      );
    const v = value(name, data);
    if (v === undefined) throw new Error(`nothing called ${name}`);
    return v;
  });
}
const value = (key, data) => key.split(".").reduce((o, k) => o?.[k], data);
// A page's words for key, with what it fills in for %1, %2. A key the English does not have stops the build: it is a
// typo, and a page must never show one.
function words(data, key, ...a) {
  const s = data.t?.[key];
  if (s === undefined) throw new Error(`nothing called t.${key} in i18n/${ENGLISH.code}`);
  return fill(s, ...a);
}
// A page or article with "needs: accounts", "needs: year", "needs: shared-worlds" or "needs: signpath" in its first lines is built only while that part of
// the site is on (site.config.mjs).
const wanted = (meta) =>
  ({
    accounts: config.accounts,
    year: config.accounts && config.year,
    "shared-worlds": config.accounts && config.sharedWorlds,
    signpath: config.signPath,
  })[meta.needs] ?? true;

// Fonts are kept for a year by browsers, so their address has to change when they do.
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
const ACCOUNT_ONLY = ["css/app.css", "css/account.css", "js/account.js", "js/admin.js", "js/connect.js", "js/signin.js", "js/stats.js"];
// the one of them that is English only
const ENGLISH_CODE = ["js/stats.js"];
// A stamp of each file that scripts ask for by name: sounds, skins, and the pictures the look section swaps in.
// With it in the address, those files can be kept by browsers for a year and still change.
function stamps(L) {
  const of = (dir, keep = () => true, at = "") =>
    existsSync(join(src, dir))
      ? Object.fromEntries(
          readdirSync(join(src, dir))
            .filter(keep)
            .map((f) => [at + f, hash(readFileSync(join(src, dir, f)))]),
        )
      : {};
  return {
    sound: of("sound"),
    skins: of("skins"),
    valley: of("valley"),
    scenes: of("scenes"),
    // the looks in the page's own language, by the address the page has them at
    look: images[`${L.code}/look-dark-portal`]
      ? of(`img/${L.code}`, (f) => f.startsWith("look-"), L.code + "/")
      : of("img", (f) => f.startsWith("look-")),
  };
}
// The words a script shows are put in as it is built: t("key") becomes the words for key in the page's own language,
// t("key", a) the same with a for %1, and plural("key", n) every form of a word that changes with a number that the
// language has (src/js/_say.js). So a page asks for nothing more to say anything, and each chunk carries only its own
// words. The words in site.json are HTML, for the pages; a script sets them as text, so &amp; and the like are read
// back into what they stand for. A key that i18n/en_US does not have stops the build.
// MARK_WORDS=1 node build.mjs: every word that comes from a word file stands in ⟦⟧, so that English written straight into a
// page or a script shows at once.
const marked = (s) => s.replace(/(<[^>]*>|&#?\w+;|%\d)|[^\s<&%]+/g, (w, not) => (not ? w : `⟦${w}⟧`));
const speaking = (L, said) => ({
  name: "words",
  setup(b) {
    b.onLoad({ filter: /[\\/]src[\\/]js[\\/][^\\/]+\.js$/ }, (a) => {
      // the one file that fills the words in, and names t() and plural() in its own notes
      if (/[\\/]_say\.js$/.test(a.path)) return undefined;
      return { contents: speak(readFileSync(a.path, "utf8"), said, L, a.path.split(/[\\/]/).pop()), loader: "js" };
    });
  },
});
// The addresses the scripts name, in the page's language where it has them: the palette's pages, the download page a
// Mac is sent to, and the search index.
const NAMED = ["/", "/download", "/help", "/help/badges", "/account", "/admin", "/signin", "/connect", "/privacy"];
// One set of scripts for each language a page is built in, each with its own words in it. The stylesheets are the same
// in every language (a language's own needs are in a stylesheet of its own, which every language can name), so they
// are built once, with the English.
async function code(langs, here, said) {
  const outdir = join(dist, "a");
  const one = async (L) => {
    const r = await bundle({
      // without accounts, their pages are not built, so neither is their code
      entryPoints: [
        ...(L.source
          ? readdirSync(join(src, "css"))
              .filter((f) => !f.startsWith("_"))
              .map((f) => `css/${f}`)
          : []),
        ...readdirSync(join(src, "js"))
          .filter((f) => f.endsWith(".js") && !f.startsWith("_"))
          .map((f) => `js/${f}`),
      ]
        .filter((f) => config.accounts || !ACCOUNT_ONLY.includes(f))
        .filter((f) => L.source || !ENGLISH_CODE.includes(f))
        .filter((f) => config.year || f !== "js/stats.js")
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
      external: ["/img/*", "/valley/*", "/scenes/*", "/skins/*", "/static/*"],
      logLevel: "warning",
      plugins: [assets, speaking(L, said[L.code])],
      define: {
        API: JSON.stringify(config.api),
        ACCOUNTS: String(config.accounts),
        MICROSOFT: String(config.accounts && config.microsoft),
        YEAR: String(config.year),
        REPO: JSON.stringify(config.repo),
        FILES: JSON.stringify(stamps(L)),
        // true only in a --demo build, so code meant for the demo is left out of the real site
        DEMO: String(!!demo),
        // the page's language, for numbers and plurals, and where its pages are (an English page's are where they are)
        LANG: JSON.stringify(L.bcp47),
        AT: JSON.stringify(
          Object.fromEntries(
            [...NAMED.map((p) => [p, here(L, p)]), ["/search.json", L.prefix + "/search.json"]].filter(([p, to]) => p !== to),
          ),
        ),
      },
      loader: { ".glsl": "text", ".svg": "text" },
    });
    const map = {},
      ahead = {},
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
        ahead[key] = [...needs(file)].map(name);
      }
    return [L.code, { map, ahead }];
  };
  const done = Object.fromEntries(await Promise.all(langs.map(one)));
  for (const L of langs) for (const [k, v] of Object.entries(done[ENGLISH.code].map)) if (k.startsWith("css/")) done[L.code].map[k] = v;
  return done;
}
// A size in megabytes, as the page's language writes one: 55 MB, 55 Mo, 55 МБ
const megabytes = (n, L = ENGLISH) =>
  new Intl.NumberFormat(L.source ? "en-US" : L.bcp47, { style: "unit", unit: "megabyte", maximumFractionDigits: 0 }).format(
    Math.round(n / 1e6),
  );
// How wide a title reads in a search result: a Chinese, Japanese or Korean character takes the room of two letters
const width = (s) =>
  [...s].reduce((n, c) => n + (/[\u1100-\u11ff\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\uff00-\uff60]/.test(c) ? 2 : 1), 0);

let built = false;
export async function run() {
  const t0 = Date.now(),
    rel = await latest();
  // Worlds friends keep going together came with the release after 2.2.0: their pages show from that release on.
  if (process.env.PORTAL_SHARED_WORLDS !== "0" && newer(rel.version, "2.2.0") > 0) config.sharedWorlds = true;
  // Messages between friends came with the release after 2.3.2: what the pages say about them shows from then on.
  if (process.env.PORTAL_MESSAGES !== "0" && newer(rel.version, "2.3.2") > 0) config.messages = true;
  await installerSound(config, process.env.VERCEL_ENV === "production");
  pictures();
  // while serving, a rebuild writes over the last one, so there is never a moment with no site
  if (!built) rmSync(dist, { recursive: true, force: true, maxRetries: 8, retryDelay: 120 });
  mkdirSync(dist, { recursive: true });
  built = serve;
  for (const d of ["fonts", "sound", "skins", "static", "valley", "scenes"])
    if (existsSync(join(src, d))) cpSync(join(src, d), join(dist, d), { recursive: true });
  if (existsSync(join(src, "root"))) cpSync(join(src, "root"), dist, { recursive: true });
  // a page that waits for a part of the site that is off does not have its share picture out before it
  for (const [dir, to] of [
    ["pages", (f) => f.replace(/\.html$/, "")],
    ["help", (f) => "help-" + f.replace(/^\d+-/, "").replace(/\.md$/, "")],
  ])
    for (const f of existsSync(join(src, dir)) ? readdirSync(join(src, dir)) : [])
      if (!wanted(parts(read(`${dir}/${f}`))[0])) rmSync(join(dist, "static", "og", to(f) + ".jpg"), { force: true });

  // ---- which pages are built in which language ----
  // Settled before anything is written: every page names its other languages, and its scripts name their pages.
  // A translation goes out when its English does (needs: and all). One that would show broken (a {{#flag}} without
  // its end, a tag the page has nothing for) is left out with a warning, and its page stays English in that language;
  // one with a smaller problem, or made from older English, still goes out, and is named here so it gets fixed.
  const cat = catalog(),
    english = cat.english;
  for (const [k, v] of Object.entries(english.strings)) {
    const bad = flaws(v);
    if (bad.length) throw new Error(`i18n/${ENGLISH.code}: ${k} ${bad.join(", ")}`);
  }
  const pagePath = (name) => (name === "index" ? "/" : "/" + name);
  const enPages = readdirSync(join(src, "pages"))
      .filter((f) => f.endsWith(".html"))
      .map((f) => {
        const [head, body] = parts(read(`pages/${f}`));
        return { name: f.replace(/\.html$/, ""), file: f, head, body };
      })
      .filter((p) => wanted(p.head)),
    enArticles = (existsSync(join(src, "help")) ? readdirSync(join(src, "help")) : [])
      .filter((f) => f.endsWith(".md"))
      .sort()
      .map((f) => ({ file: f, slug: f.replace(/^\d+-/, "").replace(/\.md$/, ""), text: read(`help/${f}`) }))
      .filter((a) => wanted(parts(a.text)[0]));
  const plan = {},
    warnings = [],
    stale = {};
  for (const L of LANGS.filter((l) => !l.source)) {
    const c = cat.langs[L.code],
      take = (found) =>
        new Map(
          [...found].filter(([, tr]) => {
            if (!wanted(tr.en.meta)) return false;
            const { problems, serious } = compare(parts(tr.en.text)[1], tr.body, tr.en.meta, tr.meta);
            if (serious.length) warnings.push(`${tr.file} is not built: it ${serious.join("; ")}`);
            else if (problems.length) warnings.push(`${tr.file} ${problems.join("; ")}`);
            if (!tr.current) (stale[L.code] ??= []).push(tr.file.split("/").slice(2).join("/"));
            return !serious.length;
          }),
        );
    plan[L.code] = { pages: take(c.pages), articles: take(c.articles) };
    for (const o of c.orphans) warnings.push(`${o} has no English page of that name, so it is not built`);
  }
  // each language's pages by their English address: "/", "/download", "/help/install"
  const has = {
    [ENGLISH.code]: new Set([...enPages.map((p) => pagePath(p.name)), ...enArticles.map((a) => "/help/" + a.slug)]),
  };
  for (const L of LANGS.filter((l) => !l.source))
    has[L.code] = new Set([
      ...[...plan[L.code].pages.keys()].map(pagePath),
      ...[...plan[L.code].articles.keys()].map((s) => "/help/" + s),
      // the account pages are made of the words alone, so they are in every language that has any page
      ...(plan[L.code].pages.size ? enPages.filter((p) => WORDED.includes(p.name)).map((p) => pagePath(p.name)) : []),
    ]);
  // the languages with a page to show; a language with none is not offered anywhere yet
  const live = LANGS.filter((L) => L.source || has[L.code].size);
  // where a page is in a language: there if it has been translated, the English page if not
  const here = (L, p) => (L.source || !has[L.code].has(p) ? p : L.prefix + (p === "/" ? "" : p));
  const there = (L, p) => L.source || has[L.code].has(p);
  // each language's words, the English standing in for any it does not have yet
  const said = {};
  for (const L of live) {
    const mine = cat.langs[L.code]?.strings ?? {};
    said[L.code] = wordsFor(L, mine, english.strings);
    if (process.env.MARK_WORDS) for (const [k, v] of Object.entries(said[L.code])) said[L.code][k] = marked(v);
    if (!L.source) {
      const w = wordsOf(L, mine, english.strings);
      for (const b of w.broken) warnings.push(`i18n/${L.code}: ${b}, so the English is used`);
      for (const k of w.extra) warnings.push(`i18n/${L.code}: ${k} is not a key the English has, or a form ${L.english} does not use`);
    }
  }
  const sayer =
    (L) =>
    (k, ...a) => {
      if (!(k in said[L.code])) throw new Error(`nothing called ${k} in i18n/${ENGLISH.code}`);
      return fill(said[L.code][k], ...a);
    };

  const asset = await code(live, here, said);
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
  // the same for your year: while it is kept back, its address goes to the settings
  if (config.year && JSON.parse(readFileSync(join(root, "vercel.json"), "utf8")).redirects?.some((r) => r.source === "/stats")) {
    const m = "vercel.json still sends /stats elsewhere: take that redirect out to show your year";
    if (serve) console.warn(m);
    else throw new Error(m);
  }
  const preload = (f) => `<link rel="preload" href="${font(f)}" as="font" type="font/woff2" crossorigin>`;
  const base = {
    config,
    // addresses the shared words fill in, as in {{t.art.wrong links.issues}}
    links: { issues: `https://github.com/${config.repo}/issues` },
    accounts: config.accounts,
    year: config.year,
    first: "/static/first.js?v=" + hash(readFileSync(join(src, "static", "first.js"))),
    font: { display: font("Anton-Regular.woff2"), text: font("Inter.woff2"), more: "" },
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
      // The release after 2.3.2 has "Help make Portal better" ticked in setup, and sends more with it.
      helpsFromStart: newer(rel.version, "2.3.2") > 0,
    },
    os: systems(rel),
    lang: ENGLISH,
    htmlDir: "",
    t: said[ENGLISH.code],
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
  // the same, in another language: its words, and the release's sizes, dates, counts and systems written its way
  const bases = { [ENGLISH.code]: base };
  for (const L of live.filter((l) => !l.source))
    bases[L.code] = {
      ...base,
      lang: L,
      htmlDir: L.dir === "rtl" ? ' dir="rtl"' : "",
      t: said[L.code],
      os: systems(rel, L),
      // a Russian page's headings and text need their Cyrillic at once, as an English page needs its Latin
      font: { ...base.font, more: L.script === "Cyrl" ? preload("Inter-Cyrillic.woff2") + preload("Oswald-Bold-Cyrillic.woff2") : "" },
      release: {
        ...base.release,
        setupSize: megabytes(rel.setup.size, L),
        zipSize: rel.zip ? megabytes(rel.zip.size, L) : "",
        dmgSize: rel.dmg ? megabytes(rel.dmg.size, L) : "",
        appimageSize: rel.appimage ? megabytes(rel.appimage.size, L) : "",
        day: longDay(rel.date, L),
      },
      github: base.github && { ...base.github, starsText: count(gh.stars, L), downloadsText: count(gh.downloads, L) },
      // what players said, in the words they said it in
      said: base.said.replace('<ul class="said__list"', '<ul class="said__list" lang="en"'),
    };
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
  // A share picture per page, made by tools/og.mjs, in the page's language where one was made (de-download.jpg).
  // A page without one shares the site's own.
  const share = (L, path) => {
    const own = `static/og/${(L.source ? "" : L.path + "-") + path.replace(/\//g, "-")}.jpg`;
    return stamp(existsSync(join(src, own)) ? own : "static/og.jpg");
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
  // The app as one language describes it: the same app, so the same @id, in that language's words and at its pages
  const appIn = (L) => {
    const say = sayer(L);
    return {
      "@type": "SoftwareApplication",
      "@id": `${config.origin}/#app`,
      name: "Portal Launcher",
      alternateName: "Portal",
      description: say("ld.app", bases[L.code].os.names),
      url: `${config.origin}${here(L, "/")}`,
      applicationCategory: "GameApplication",
      applicationSubCategory: "Minecraft launcher",
      operatingSystem: base.os.schema,
      softwareVersion: rel.version,
      dateModified: rel.date,
      downloadUrl: `${config.origin}${here(L, "/download")}`,
      softwareRequirements: say("ld.requirements"),
      // what it does, in the words a search or an answer engine can quote
      featureList: Object.keys(english.strings)
        .filter((k) => k.startsWith("ld.feature."))
        .map((k) => say(k)),
      releaseNotes: `${config.origin}${here(L, "/changelog")}`,
      softwareHelp: { "@type": "CreativeWork", url: `${config.origin}${here(L, "/help")}` },
      ...(rel.setup?.size ? { fileSize: `${Math.round(rel.setup.size / 1e6)} MB` } : {}),
      inLanguage: L.bcp47,
      image: `${config.origin}/static/brand/portal-launcher-logo-1024.png`,
      screenshot: ["home", "discover", "friends", "crash"]
        .filter((n) => existsSync(join(src, `img/${n}.webp`)))
        .map((n) => config.origin + stamp(whole(n, L))),
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      isAccessibleForFree: true,
      license: "https://www.gnu.org/licenses/gpl-3.0.html",
      isBasedOn: "https://prismlauncher.org",
      author: { "@id": maker["@id"] },
      sameAs: [`https://github.com/${config.repo}`],
      keywords: say("ld.keywords"),
      publisher: { "@id": `${config.origin}/#project` },
    };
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
  const site = {
    "@type": "WebSite",
    "@id": `${config.origin}/#site`,
    name: "Portal Launcher",
    alternateName: "Portal",
    url: `${config.origin}/`,
    publisher: { "@id": project["@id"] },
  };
  const facts = (L) => {
    const app = appIn(L);
    return { home: [site, project, app, maker], app: [app, project, maker], person: [maker], brand: [project, maker] };
  };
  // "Portal" alone is also a game, so every title says what this Portal is, once, and no more than it needs to
  // and stays near the 60 characters a search result shows. The brand is set off with a plain hyphen.
  const full = (t, L) => (/Portal Launcher/.test(t) ? t : sayer(L)(/Minecraft/.test(t) || width(t) > 20 ? "title.short" : "title.long", t));
  const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;

  // A translated page's own links go to its language's pages where there are some, and to the English ones where
  // not, which then say so (hreflang="en"), so a reader, a screen reader and a search engine all know where the link
  // goes. A link that already says which language it leads to (the language picker, the note on a translated legal
  // page) is left as it is. Only the addresses of pages are touched, never a file's.
  const localize = (html, L) =>
    html.replace(/<a\s[^>]*>/g, (tag) => {
      // a link to a picture leads to the one in the page's language, at the largest size there is
      if (/="\/img\//.test(tag)) return tag.replace(/(="\/)img\/([\w-]+)\.webp/g, (_, to, name) => to + whole(name, L));
      if (/\shreflang="/.test(tag)) return tag;
      const m = tag.match(/\shref="(\/[^"#?]*)([^"]*)"/);
      if (!m || !has[ENGLISH.code].has(m[1] || "/")) return tag;
      return there(L, m[1]) ? tag.replace(m[0], ` href="${here(L, m[1])}${m[2]}"`) : tag.replace(/>$/, ` hreflang="${ENGLISH.bcp47}">`);
    });
  // The language picker. Every name is in its own language (lang=), and leads to this page in that language, or, where
  // the page is not in it yet, to this page in English, which its name says quietly. Its ?lang= sets the cookie that
  // keeps the choice (vercel.json, from rules() in tools/_i18n.mjs), so a choice works without a script, and once
  // made, the site no longer goes by the browser's language. A script takes ?lang= back out of the address bar.
  const picker = (L, p, where) => {
    if (live.length < 2) return "";
    const say = sayer(L);
    const items = live.map((K) => {
      const in_ = there(K, p),
        // the page being read keeps its own address, which an invite (/join/…) has and this file cannot know
        href = esc(`${K === L || (L.source && !in_) ? "" : in_ ? here(K, p) : p}?${COOKIE}=${K.code}`);
      return {
        K,
        in_,
        a: `<a href="${href}" hreflang="${in_ ? K.bcp47 : ENGLISH.bcp47}" lang="${K.bcp47}"${K === L ? ' aria-current="true"' : ""}${in_ ? "" : ` class="is-later" title="${esc(sayer(K)("lang.later"))}"`}>`,
      };
    });
    if (where === "foot")
      return `<nav class="langs" aria-label="${esc(say("lang.label"))}"><p class="langs__h" aria-hidden="true">${say("lang.label")}</p><ul>${items.map((i) => `<li>${i.a}${esc(i.K.name)}</a></li>`).join("")}</ul></nav>`;
    return `<details class="bar__lang" data-langs><summary class="bar__tool" aria-label="${esc(say("lang.button", L.name))}" title="${esc(say("lang.label"))}">${icon("globe")}<span>${L.short}</span></summary><div class="bar__langs">${items.map((i) => `${i.a}<span>${esc(i.K.name)}</span>${i.in_ ? "" : `<small aria-hidden="true">${ENGLISH.short}</small>`}</a>`).join("")}</div></details>`;
  };
  // the ids of the headings on each English page, in order, which its translations take for their own headings, so
  // a link to /help/install#on-a-mac lands in every language
  const h2ids = {},
    alternates = {};
  const write = (L, path, meta, body, extra = {}) => {
    const A = asset[L.code],
      say = sayer(L),
      p = pagePath(path);
    const css = [`css/${L.sheet}.css`, ...(meta.css ? meta.css.split(" ").map((c) => `css/${c}.css`) : [])],
      js = ["js/site.js", ...(meta.js ? meta.js.split(" ").map((c) => `js/${c}.js`) : [])];
    for (const f of [...css, ...js]) if (!A.map[f]) throw new Error(`${path} asks for ${f}`);
    // every language this page is in, English first, and x-default, the page for anybody whose language is not one
    const langs = live.filter((K) => there(K, p));
    const data = {
      ...bases[L.code],
      ...extra,
      ...meta,
      path: here(L, p),
      canonical: config.origin + here(L, p),
      alternates:
        langs.length > 1
          ? [...langs.map((K) => [K.bcp47, here(K, p)]), ["x-default", p]]
              .map(([h, u]) => `<link rel="alternate" hreflang="${h}" href="${config.origin}${u}">`)
              .join("")
          : "",
      ogLocales: langs
        .filter((K) => K !== L)
        .map((K) => `<meta property="og:locale:alternate" content="${K.og}">`)
        .join(""),
      langs: "<!--langs-->",
      langMenu: "<!--langmenu-->",
      robots: meta.index === "no" ? '<meta name="robots" content="noindex">' : "",
      // Vercel counts visits on the real site only. Pages kept out of search are left out: the addresses of an invite, a
      // sign-in or an account can say who somebody is, and the script sends the address.
      counter:
        process.env.VERCEL_ENV === "production" && meta.index !== "no" ? '<script defer src="/_vercel/insights/script.js"></script>' : "",
      bodyClass: meta.body ?? "",
      styles: css.map((f) => `<link rel="stylesheet" href="${A.map[f]}">`).join(""),
      scripts:
        [...new Set(js.flatMap((f) => A.ahead[f] ?? []))].map((u) => `<link rel="modulepreload" href="${u}">`).join("") +
        js.map((f) => `<script type="module" src="${A.map[f]}"></script>`).join(""),
      titleFull: path === "index" ? meta.title : full(meta.seo ?? meta.title, L),
      og: meta.og ?? share(L, path),
      ogAlt: esc(path === "index" ? say("og.home") : /^Portal Launcher/.test(meta.title) ? meta.title : say("og.page", meta.title)),
    };
    // the day the page itself last changed, which a guide shows under its heading and gives search engines
    const day = [meta.changed, dates[extra.source] ?? dates[extra.english]].filter(Boolean).sort().at(-1);
    data.updated = day ? longDay(day, L) : "";
    data.titleFull = esc(data.titleFull);
    data.description = esc(meta.description ?? "");
    data.head = meta.head ? render(read(`partials/${meta.head}.html`), data) : "";
    // every plain heading can be linked to, and searched for; a translation's take the English ones' ids
    const ids = [];
    data.content = render(body, data).replace(extra.guide ? /<(h[23])>(.*?)<\/h[23]>/g : /<(h2)>(.*?)<\/h2>/g, (m, h, t) => {
      const id = (!L.source && h2ids[path]?.[ids.length]) || slug(t, L);
      ids.push(id);
      return `<${h} id="${id}">${t}</${h}>`;
    });
    if (L.source) h2ids[path] = ids;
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
          `<div class="wrap legal-wrap"><nav class="toc" aria-label="${esc(say("toc.title"))}"><p class="toc__h">${say("toc.title")}</p>${heads.map((m) => `<a href="#${m[1]}">${m[2].replace(/<[^>]+>/g, "")}</a>`).join("")}</nav><div class="legal">`,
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
      (m) => `<p class="cmp__pick" hidden><label for="rival">${say("guide.rival")}</label><select id="rival"></select></p>\n${m}`,
    );
    let boxed = false;
    data.content = data.content.replace("<!--shot-->", "").replace(/<div class="gd">/, (m, at) => {
      boxed = true;
      const own = [...data.content.slice(at).matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].filter((h) => h[1] !== "keep-reading"),
        list = own.map((h) => `<a href="#${h[1]}">${h[2].replace(/<[^>]+>/g, "")}</a>`).join("");
      return `<div class="wrap gd legal-wrap"><nav class="toc" aria-label="${esc(say("toc.title"))}"><p class="toc__h">${say("toc.title")}</p>${list}</nav><div class="gd__main">`;
    });
    // the "gd" block is two boxes once built, and the page closes one of them
    if (boxed) data.content = data.content.replace('\n<section class="gend">', '</div>\n<section class="gend">');
    for (const tag of ["div", "section", "figure", "dl", "ul", "ol", "table", "aside"]) {
      const opened = data.content.split(new RegExp(`<${tag}[\\s>]`)).length,
        closed = data.content.split(`</${tag}>`).length;
      if (opened !== closed)
        throw new Error(`${L.source ? "" : L.code + " "}${path}: ${opened - 1} <${tag}> opened and ${closed - 1} closed`);
    }
    // a page's questions are its headings that end in a question mark (？ in Chinese and Japanese), each answered by
    // the paragraphs under it
    const kinds = (meta.ld ?? "").split(" ").filter(Boolean);
    if (kinds.includes("faq"))
      data.head += ld({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        ...(L.source ? {} : { inLanguage: L.bcp47 }),
        mainEntity: [...data.content.matchAll(/<h[23] id="[^"]+">([^<]*?[?？])<\/h[23]>\s*((?:<p>.*?<\/p>\s*)+)/gs)].map((m) => ({
          "@type": "Question",
          name: text(m[1]),
          // the answer as it reads, without the "more on this" link that ends a paragraph
          acceptedAnswer: { "@type": "Answer", text: text(m[2].replace(/\s*<a class="link"[^>]*>[^<]*<\/a><\/p>/g, "</p>")) },
        })),
      });
    const known = facts(L);
    for (const kind of kinds.filter((k) => k !== "faq")) {
      if (!known[kind]) throw new Error(`${path} asks for structured data called ${kind}`);
      data.head += ld({ "@context": "https://schema.org", "@graph": known[kind] });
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
        ...(L.source ? {} : { inLanguage: L.bcp47 }),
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
    let html = render(layout, data);
    if (!L.source) html = localize(html, L);
    html = html
      .replace("<!--langs-->", () => picker(L, p, "foot"))
      .replace("<!--langmenu-->", () => picker(L, p, "bar"))
      .replace(/\n\s*\n+/g, "\n");
    const to = join(dist, (L.source ? path : path === "index" ? L.path : `${L.path}/${path}`) + ".html");
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, html);
    if (meta.index !== "no") {
      urls.push(data.canonical);
      (alternates[p] ??= []).push([L, data.canonical]);
      // the newest of: what the page says (the day it was published or changed), the release it shows, and its source's
      // last commit (a translation not committed yet goes by its English)
      const day = [meta.published, meta.changed, extra.changed, dates[extra.source] ?? dates[extra.english]].filter(Boolean).sort().at(-1);
      if (day) changed[data.canonical] = day;
    }
    return data.content;
  };

  // A guide as steps for search engines: its first numbered list, or else what it says before its first heading
  // and the first paragraph under each heading that starts with one.
  const howto = (a, L) => {
    const url = `${config.origin}${here(L, "/help/" + a.slug)}`,
      ol = a.html.match(/<ol>([^]*?)<\/ol>/);
    const plain = (h) => !/helpshot/.test(h) && text(h);
    let step = ol ? [...ol[1].matchAll(/<li>([^]*?)<\/li>/g)].map((m) => ({ text: text(m[1]) })) : [];
    if (!step.length) {
      const intro = (a.html.split(/<h2[\s>]/)[0].match(/<p>[^]*?<\/p>/g) ?? []).filter(plain).map(text).join(" ");
      step = [
        ...(intro ? [{ name: text(intro.split(/(?<=[.。]) ?/)[0]), text: intro }] : []),
        ...[...a.html.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>\s*<p>(.*?)<\/p>/g)]
          .filter((m) => plain(m[3]))
          .map((m) => ({ name: text(m[2]), text: text(m[3]), url: `${url}#${m[1]}` })),
      ];
    }
    return {
      "@type": "HowTo",
      name: a.meta.title,
      description: a.meta.description,
      ...(L.source ? {} : { inLanguage: L.bcp47 }),
      url,
      step: step.map((s, i) => ({ "@type": "HowToStep", position: i + 1, ...s })),
    };
  };
  // A help article in one language: src/help/NN-slug.md, or its translation. A translation's head gives its words
  // (title, description, section…) and the English's the rest, and its headings take the English ones' ids.
  const artIds = {};
  const article = (L, en, tr) => {
    const enMeta = parts(render(en.text, bases[L.code]))[0];
    const [trMeta, body] = parts(render(tr ? tr.text : en.text, bases[L.code]));
    const meta = tr ? headOf(enMeta, trMeta) : enMeta;
    const a = { meta, body, slug: en.slug, heads: [], file: en.file, tr, L },
      m = new Marked(),
      seen = {},
      ids = [];
    m.use({
      renderer: {
        html({ text }) {
          return esc(text);
        },
        image({ href, title, text }) {
          // a badge, in a table of them: pressing it turns it round (src/js/help.js)
          const badge = href.match(/^badge:([\w-]+)$/)?.[1];
          if (badge) {
            if (!existsSync(join(src, `static/badges/${badge}-turn.webp`))) throw new Error(`${a.slug} asks for a badge called ${badge}`);
            // the same one in another state, small beside the words
            if (title === "small")
              return `<img class="bdg__more" src="/static/badges/${badge}.webp" alt="${esc(text)}" width="240" height="240" loading="lazy" decoding="async">`;
            return `<button class="bdg__art" type="button" data-badge="${badge}" aria-label="${esc(text)}"><img src="/static/badges/${badge}.webp" alt="${esc(text)}" width="240" height="240" draggable="false" loading="lazy" decoding="async"></button>`;
          }
          if (!images[href]) throw new Error(`${a.slug} asks for a picture called ${href}`);
          return `<a class="shot helpshot" href="/img/${href}.webp"${images[href + "-light"] ? ` data-light="/img/${href}-light.webp"` : ""} aria-label="${esc(sayer(L)("help.full"))}">${picture(href, { alt: text, sizes: "(max-width: 900px) 92vw, 720px" }, L)}</a>`;
        },
        link({ href, tokens }) {
          const text = this.parser.parseInline(tokens);
          return /^(\/|#|https:\/\/|mailto:[\w.+-]+@[\w.-]+$)/.test(href) && !/["<>\s]/.test(href) ? `<a href="${href}">${text}</a>` : text;
        },
        heading({ tokens, depth }) {
          const html = this.parser.parseInline(tokens),
            text = html.replace(/<[^>]+>/g, "");
          let id = (!L.source && artIds[a.slug]?.[ids.length]) || slug(text, L);
          if (L.source || !artIds[a.slug]?.[ids.length]) {
            if (seen[id]) id += "-" + ++seen[id];
            else seen[id] = 1;
          }
          ids.push(id);
          if (depth === 2) a.heads.push({ id, text });
          return `<h${depth} id="${id}">${html}</h${depth}>\n`;
        },
        blockquote({ tokens }) {
          return `<aside class="note">${this.parser.parse(tokens)}</aside>\n`;
        },
        table(t) {
          // badges are a list to look at: the picture, its name, what it is for, how it is had
          const badge = t.rows[0]?.[0].tokens[0]?.href?.match(/^badge:/);
          if (badge)
            return `<ul class="bdgs">${t.rows
              .map((r) => {
                const [art, name, what, how] = r.map((c) => this.parser.parseInline(c.tokens));
                return `<li class="bdg" id="${r[0].tokens[0].href.slice(6)}">${art}<div><h3>${name}</h3><p class="bdg__for">${what}</p><p class="bdg__how"><span class="sr">${this.parser.parseInline(t.header[3].tokens)}: </span>${how}</p></div></li>`;
              })
              .join("")}</ul>\n`;
          return `<div class="table"><table><thead><tr>${t.header.map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>\n`;
        },
      },
    });
    a.html = m.parse(a.body);
    if (L.source) artIds[a.slug] = ids;
    return a;
  };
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
  // What the search box looks through, per language: that language's pages, and the English ones it has not got yet,
  // marked as English (l), so they are listed and matched as such.
  const found = {};
  const notes = await history();
  const everyPage = [];
  let englishArticles = [];
  // a section is called what its translated articles call it; one with none translated yet keeps its English name
  const grouped = (list) => {
    const sections = [];
    for (const a of list) {
      let s = sections.find((x) => x.en === a.en.meta.section);
      if (!s) sections.push((s = { en: a.en.meta.section, name: a.en.meta.section, english: true, items: [] }));
      if (a.tr && s.english) Object.assign(s, { name: a.meta.section, english: false });
      else if (a.tr && a.meta.section !== s.name)
        warnings.push(`${a.tr.file} calls its section ${a.meta.section}, and an article before it calls the same one ${s.name}`);
      s.items.push(a);
    }
    return sections;
  };
  const en = (a) => (a.tr || a.L.source ? "" : ` lang="${ENGLISH.bcp47}"`);
  for (const L of live) {
    const say = sayer(L),
      plan_ = plan[L.code];
    // the articles in this language: its own where translated, the English where not
    const list = enArticles.map((e, i) => {
      const tr = L.source ? null : plan_.articles.get(e.slug);
      const a = L.source || !tr ? (L.source ? article(L, e, null) : { ...englishArticles[i], tr: null, L }) : article(L, e, tr);
      a.en = englishArticles[i] ?? a;
      return a;
    });
    if (L.source) englishArticles = list;
    const sections = grouped(list);
    const nav = (on) =>
      sections
        .map(
          (s) =>
            `<div class="helpnav__group"><p class="helpnav__h"${s.english && !L.source ? ` lang="${ENGLISH.bcp47}"` : ""}>${esc(s.name)}</p>${s.items.map((a) => `<a href="/help/${a.slug}"${en(a)}${a.slug === on ? ' aria-current="page"' : ""}>${esc(a.meta.title)}</a>`).join("")}</div>`,
        )
        .join("");
    list.forEach((a, i) => {
      if (!L.source && !a.tr) return;
      const prev = list[i - 1],
        next = list[i + 1];
      write(L, `help/${a.slug}`, { css: "help", js: "help", ...a.meta }, read("partials/article.html"), {
        source: a.tr ? a.tr.file : `src/help/${a.file}`,
        english: `src/help/${a.file}`,
        ld: HOWTO.includes(a.slug) ? [howto(a, L)] : [],
        crumbs: [
          [say("bar.help"), here(L, "/help")],
          [a.meta.title, here(L, `/help/${a.slug}`)],
        ],
        nav: nav(a.slug),
        article: a.html,
        section: esc(a.meta.section),
        heading: esc(a.meta.title),
        lead: esc(a.meta.description),
        toc:
          a.heads.length > 1
            ? `<nav class="toc" aria-label="${esc(say("toc.title"))}"><h2>${say("toc.title")}</h2>${a.heads.map((h) => `<a href="#${h.id}">${h.text}</a>`).join("")}</nav>`
            : "",
        pager: `<nav class="pager" aria-label="${esc(say("pager.label"))}">${prev ? `<a href="/help/${prev.slug}"${en(prev)}><span>${say("pager.prev")}</span>${esc(prev.meta.title)}</a>` : "<span></span>"}${next ? `<a href="/help/${next.slug}" class="pager__next"${en(next)}><span>${say("pager.next")}</span>${esc(next.meta.title)}</a>` : ""}</nav>`,
      });
    });
    const extra = [];
    const index = sections
      .map(
        (s) =>
          `<section class="helpcard"><h2${s.english && !L.source ? ` lang="${ENGLISH.bcp47}"` : ""}>${esc(s.name)}</h2><ul>${s.items.map((a) => `<li><a href="/help/${a.slug}"${en(a)}><strong>${esc(a.meta.title)}</strong><span>${esc(a.meta.description)}</span></a></li>`).join("")}</ul></section>`,
      )
      .join("");
    // The guides: every page with a line for its card ("say:"), in this language's words where it is translated. Each is
    // listed on /guides under its "group:", as a picture card when it has one ("pic:"), and at the foot of the pages
    // that name it in "next:".
    const guides = {};
    for (const pg of enPages)
      if (pg.head.say) {
        const tr = L.source ? null : plan_.pages.get(pg.name);
        guides[pg.name] = { ...(tr ? headOf(pg.head, tr.meta) : pg.head), english: !L.source && !tr };
      }
    // a card is a picture with its words under it; a row is only the words, for longer lists and the foot of a guide
    const guideCard = (slug, as = "gcard") => {
      const g = guides[slug];
      if (!g) throw new Error(`no guide called ${slug}`);
      const words = `<span class="gcard__in"><strong>${esc(g.card ?? g.title)}</strong><span>${esc(g.say)}</span></span>`,
        lang = g.english ? ` lang="${ENGLISH.bcp47}"` : "",
        sizes = as === "gcard" ? "(max-width: 620px) 92vw, (max-width: 1100px) 46vw, 400px" : "(max-width: 900px) 92vw, 760px";
      if (as === "grow") return `<a class="grow" href="/${slug}"${lang}>${words}</a>`;
      return `<a class="${as}" href="/${slug}"${lang}><span class="gcard__pic">${picture(g.pic, { alt: g.picalt, sizes }, L)}</span>${words}</a>`;
    };
    const guideGroup = (name) =>
      Object.keys(guides)
        .filter((s) => guides[s].group === name)
        .sort((a, b) => (guides[a].order ?? 50) - (guides[b].order ?? 50))
        .map((s, i) =>
          guideCard(
            s,
            ["choose", "versus", "packs"].includes(name) ? "grow" : name === "together" && i === 0 ? "gcard gcard--lead" : "gcard",
          ),
        )
        .join("");
    bases[L.code].guides = Object.fromEntries(
      [...new Set(Object.values(guides).map((g) => g.group))].filter(Boolean).map((n) => [n, guideGroup(n)]),
    );
    for (const pg of enPages) {
      const name = pg.name,
        tr = L.source ? null : plan_.pages.get(name);
      if (!L.source && !tr && !(WORDED.includes(name) && there(L, pagePath(name)))) continue;
      // a page's title and description may name what the release has, such as {{os.names}}
      const B = bases[L.code],
        filled = (head) => Object.fromEntries(Object.entries(head).map(([k, v]) => [k, v.includes("{{") ? render(v, B) : v]));
      const meta = filled(tr ? headOf(pg.head, tr.meta) : pg.head);
      let body = tr ? tr.body : pg.body;
      // a guide's top, its contents list and its foot are the same on every one, so a page holds only what it has to say
      const guide = !!meta.lead,
        next = (meta.next ?? "").split(" ").filter((s) => guides[s]);
      if (guide) {
        meta.css ??= "pages guide";
        body = `{{> guide-top}}\n${body}\n{{> guide-end}}`;
      }
      // A translated legal page says, at its head, that the English is the one that applies, whether or not its
      // translator wrote that line where TRANSLATE.md asks.
      if (tr && name === "privacy") {
        const note =
          body.match(/<p class="legal-note">[^]*?<\/p>/)?.[0] ?? `<p class="legal-note">${say("privacy.english", "/privacy")}</p>`;
        body = body
          .replace(/\s*<p class="legal-note">[^]*?<\/p>/, "")
          .replace(/(<div class="wrap page-head">[^]*?)(\n?<\/div>)/, `$1\n${note}$2`);
      }
      // The 404 page is one file for every address, and Vercel sends it as it is. It carries the words of each
      // language that has them, which its script puts in for an address under that language (/de/…).
      if (L.source && name === "404")
        body += live
          .filter(
            (K) =>
              !K.source && ["lost.title", "lost.heading", "lost.lead", "lost.home"].every((k) => said[K.code][k] !== english.strings[k]),
          )
          .map((K) => {
            const inner = localize(render(read("partials/lost.html"), bases[K.code]), K).match(
              /<div class="wrap lost__in">[^]*<\/div>(?=\s*<\/section>)/,
            )[0];
            return `<template data-lost="${K.path}" data-title="${esc(full(sayer(K)("lost.title"), K))}" lang="${K.bcp47}">${inner}</template>`;
          })
          .join("");
      const html = write(L, name, meta, body, {
        guide,
        topShot: meta.shot
          ? `<figure class="gtop__shot">${meta.close ? `<div class="shot is-close">${picture(meta.close, { alt: meta.shotalt, sizes: "92vw" }, L)}</div>` : ""}<div class="shot shot--${meta.shot}">${picture(meta.shot, { alt: meta.shotalt, sizes: "(max-width: 900px) 92vw, 640px", eager: "" }, L)}</div></figure>`
          : guide
            ? "<!--shot-->"
            : "",
        goText: meta.go?.split("|")[1] ?? "",
        goTo: meta.go?.split("|")[0] ?? "",
        endText: meta.end ?? "",
        nextCards: next.map((s) => guideCard(s, "grow")).join(""),
        source: tr ? tr.file : `src/pages/${pg.file}`,
        english: `src/pages/${pg.file}`,
        // a guide or a comparison sits under the guides page, for the trail search results show above its title
        crumbs:
          meta.crumb === "guides"
            ? [
                [say("bar.guides"), here(L, "/guides")],
                [meta.title, here(L, `/${name}`)],
              ]
            : undefined,
        helpIndex: index,
        changelog: name === "changelog" ? notes(L, say) : "",
        changed: ["index", "download", "changelog"].includes(name) ? rel.date : undefined,
      });
      if (L.source && meta.index !== "no" && name !== "changelog")
        everyPage.push({ t: meta.title, u: pagePath(name), d: meta.description ?? "", html });
      if (meta.index !== "no" && meta.find !== "no")
        extra.push({
          t: meta.title,
          u: here(L, pagePath(name)),
          d: meta.description ?? "",
          k: meta.keywords ?? "",
          p: 1,
          h: name === "index" ? [] : [...html.matchAll(/<h[23] id="([^"]+)"[^>]*>(.*?)<\/h[23]>/gs)].map((m) => [strip(m[2]), m[1]]),
          x: name === "changelog" ? "" : strip(html).slice(0, 12000),
        });
    }
    const entry = (a) => ({
      t: a.meta.title,
      u: here(L, `/help/${a.slug}`),
      s: a.meta.section,
      d: a.meta.description,
      h: a.heads.map((h) => [strip(h.text), h.id]),
      x: strip(a.html).slice(0, 12000),
      k: a.meta.keywords ?? "",
    });
    found[L.code] = {
      articles: list.map((a) => (L.source || a.tr ? entry(a) : { ...found[ENGLISH.code].articles[list.indexOf(a)], l: ENGLISH.bcp47 })),
      pages: extra,
    };
    // the English pages this language does not have yet, after its own
    if (!L.source)
      for (const e of found[ENGLISH.code].pages) if (!extra.some((x) => x.u === here(L, e.u))) extra.push({ ...e, l: ENGLISH.bcp47 });
    writeFileSync(join(dist, (L.prefix ? L.path + "/" : "") + "search.json"), JSON.stringify(found[L.code].articles.concat(extra)));
  }
  const articles = englishArticles;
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
  for (const at of ["", ...LANGS.filter((L) => !L.source).map((L) => L.code + "/")]) {
    if (!existsSync(join(src, "img", at))) continue;
    for (const f of readdirSync(join(src, "img", at), { withFileTypes: true }).filter((f) => f.isFile())) {
      const name = f.name.replace(/(-\d+)?\.(avif|webp)$/, "");
      if (usedImg.has(at + name) || name.startsWith("look-")) cpSync(join(src, "img", at, f.name), join(dist, "img", at, f.name));
    }
  }
  // The sitemap names, for each page that is in more than one language, all of them and x-default (the English),
  // which is how a search engine learns which page to show to whom.
  const alts = Object.fromEntries(
    Object.values(alternates)
      .filter((l) => l.length > 1)
      .flatMap((l) => {
        const links = [...l.map(([K, u]) => [K.bcp47, u]), ["x-default", l.find(([K]) => K.source)?.[1]]]
          .filter(([, u]) => u)
          .map(([h, u]) => `<xhtml:link rel="alternate" hreflang="${h}" href="${u}"/>`)
          .join("");
        return l.map(([, u]) => [u, links]);
      }),
  );
  writeFileSync(
    join(dist, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${Object.keys(alts).length ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ""}>\n${urls
      .sort()
      .map((u) => `  <url><loc>${u}</loc>${changed[u] ? `<lastmod>${changed[u]}</lastmod>` : ""}${alts[u] ?? ""}</url>`)
      .join("\n")}\n</urlset>\n`,
  );
  // The redirects that send a visitor to their language, and the cookie that keeps a choice, from what this build
  // made (tools/_i18n.mjs, rules()). Vercel reads vercel.json before it builds, so they live there: a build on this PC
  // writes them in, to be committed with the translation, and a build on Vercel checks them. Only pages that are built
  // whatever the site's settings take part, so the rules are the same in every build.
  const steady = (L) =>
    [...has[L.code]].filter((p) => {
      const pg = enPages.find((x) => pagePath(x.name) === p),
        art = enArticles.find((a) => "/help/" + a.slug === p);
      const head = pg ? pg.head : art ? parts(art.text)[0] : { needs: "?" };
      return !head.needs && head.index !== "no";
    });
  // The account pages take part whether or not this build has them: where accounts are off their English address leads
  // nowhere either, and where they are on everybody lands in their own language, from the launcher's links too.
  const guided = (L) => [...steady(L), ...(live.includes(L) ? WORDED.map(pagePath) : [])];
  const made =
      live.length > 1 ? rules(Object.fromEntries(live.map((L) => [L.code, guided(L)])), guided(ENGLISH)) : { redirects: [], headers: [] },
    vercel = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8")),
    next = {
      ...vercel,
      redirects: [...(vercel.redirects ?? []).filter((r) => !ours(r)), ...made.redirects],
      headers: [...(vercel.headers ?? []).filter((h) => !ours(h)), ...made.headers],
    };
  if (!ONLY && JSON.stringify(next) !== JSON.stringify(vercel)) {
    // a check on GitHub builds what was pushed, so there a vercel.json that is behind is a mistake to fix
    if (process.env.CI && !process.env.VERCEL)
      throw new Error("vercel.json's language redirects are not the ones the translations make: run node build.mjs and commit vercel.json");
    if (!process.env.VERCEL) {
      writeFileSync(join(root, "vercel.json"), JSON.stringify(next, null, 2) + "\n");
      console.log("vercel.json: the language redirects are brought up to date; commit it with the translations");
    } else {
      // on Vercel the rules in force are the committed ones: never let one send a visitor to a page this build lacks
      const missing = (vercel.redirects ?? [])
        .filter(ours)
        .flatMap((r) => (r.source.match(/\(([^)]*)\)/)?.[1].split("|") ?? [""]).map((x) => r.destination.replace(":page", x)))
        .filter((d) => config.accounts || !WORDED.includes(d.split("/").pop()))
        .filter((d) => !existsSync(join(dist, (d === "/" ? "index" : d.slice(1)) + ".html")));
      if (missing.length) throw new Error(`vercel.json sends visitors to pages this build does not have: ${missing.join(", ")}`);
      console.warn("vercel.json's language redirects are behind the translations: build on your PC and commit vercel.json");
    }
  }
  const broken = links();
  for (const u of new Set([...styles.join("\n").matchAll(/url\("?(\/(?:img|valley|skins|static)\/[^)"?]+)/g)].map((m) => m[1])))
    if (!existsSync(join(dist, u))) broken.push(`a stylesheet asks for ${u}`);
  for (const b of broken) console.warn("broken link:", b);
  if (broken.length && !serve) throw new Error(`${broken.length} broken links`);
  for (const w of warnings) console.warn("i18n:", w);
  for (const [code, files] of Object.entries(stale))
    console.warn(`i18n: ${code}: made from older English, so out of date: ${files.join(", ")} (npm run i18n)`);
  const per = live.map((L) => `${L.code} ${Object.values(alternates).filter((l) => l.some(([K]) => K === L)).length}`);
  console.log(`built ${urls.length} pages in ${Date.now() - t0} ms${live.length > 1 ? ` (${per.join(", ")})` : ""}`);
}

// Every link from one page of the site to another has to land: on a page that exists, and on a heading that exists.
const DRAWN = ["profile", "edit", "friends", "settings", "reviews", "collections"];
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
  // the parts of the account page are shown by its script, each at an address of its own
  for (const L of LANGS) for (const part of DRAWN) ids.get(L.prefix + "/account")?.add(part);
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
      // the account page's own parts are drawn by its script (src/js/account.js)
      else if (hash && pages.has(to) && !(to.endsWith("/account") && DRAWN.includes(hash)) && !ids.get(to).has(hash) && !hash.includes("="))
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
  // the same content policy the real site sends, so a page that breaks it breaks here first: every header vercel.json
  // sets for an address (by the same rules Vercel goes by, has and missing too), but for the two that only make
  // sense over https
  const vercel = () => JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
  const sent = (config, q) => {
    const out = {};
    for (const h of extraHeaders(config, q))
      if (!["Strict-Transport-Security", "Cache-Control"].includes(h.key))
        out[h.key.toLowerCase()] = h.value.replace("; upgrade-insecure-requests", "");
    return out;
  };
  const server = createServer((q, s) => {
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
    // vercel.json's redirects, the ones that send a visitor to their language among them, as Vercel would answer
    const config = vercel(),
      ask = { path: p, headers: q.headers, query: new URL(q.url, "http://x").searchParams };
    const away = route(config, ask);
    if (away) {
      s.writeHead(away.status, { location: away.to }).end();
      return;
    }
    // the rewrites vercel.json gives the real site (one page for many addresses), so those addresses work here too
    for (const r of config.rewrites ?? []) {
      const { re, names } = pattern(r.source),
        m = p.match(re);
      if (!m) continue;
      p = r.destination.replace(/:(\w+)/g, (_, n) => m[names.indexOf(n) + 1]);
      break;
    }
    // A profile at its number is answered by a function, which runs here as it does on Vercel and asks the demo's service.
    // The other functions are left out: they would count a visit, or ask somebody else's server.
    if (p.startsWith("/api/person?")) {
      if (demo || !process.env.PORTAL_API) process.env.PORTAL_API = demo || "http://127.0.0.1:9";
      const query = new URLSearchParams([...ask.query, ...new URLSearchParams(p.split("?")[1])]);
      import("./api/person.mjs")
        .then((m) => m.GET(new Request(`http://localhost/api/person?${query}`, { headers: { ...q.headers } })))
        .then(async (r) => s.writeHead(r.status, { ...Object.fromEntries(r.headers), ...sent(config, ask) }).end(await r.text()))
        .catch((e) => s.writeHead(500).end(String(e)));
      return;
    }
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
      ...sent(config, ask),
      "cache-control": /^\/(a|img|fonts|sound)\//.test(p) ? "max-age=600" : "no-store",
    }).end(readFileSync(f));
  });
  // the account page's live line (friends coming and going, and messages between them), handed on to the demo service
  server.on("upgrade", (q, near, head) => {
    if (!demo || !q.url.startsWith("/api/live")) return near.destroy();
    const to = new URL(demo + q.url.slice(4)),
      ask = request({ host: to.hostname, port: to.port, path: to.pathname + to.search, headers: { ...q.headers, host: to.host } });
    const over = () => near.destroy();
    near.on("error", over);
    ask.on("error", over).on("response", over);
    ask.on("upgrade", (r, far, first) => {
      const said = [];
      for (let i = 0; i < r.rawHeaders.length; i += 2) said.push(`${r.rawHeaders[i]}: ${r.rawHeaders[i + 1]}`);
      near.write(`HTTP/1.1 101 Switching Protocols\r\n${said.join("\r\n")}\r\n\r\n`);
      far.on("error", over).on("close", over);
      near.on("close", () => far.destroy());
      if (head.length) far.write(head);
      if (first.length) near.write(first);
      near.pipe(far).pipe(near);
    });
    ask.end();
  });
  server.listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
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
  // the site's own files and its translations
  for (const dir of [src, join(root, "i18n")])
    watch(dir, { recursive: true }, (_, f) => {
      if (/releases?\.json/.test(f ?? "")) return;
      clearTimeout(t);
      t = setTimeout(go, 150);
    });
}
