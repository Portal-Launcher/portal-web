// The site in more languages: the list of languages, the words, every translation, and the redirects that send a
// visitor to their language (tools/_i18n.mjs). The checks on the built pages skip without a build in dist/.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  COOKIE,
  ENGLISH,
  ENGLISH_ONLY,
  LANGS,
  WORDED,
  WORDS,
  accepts,
  catalog,
  compare,
  flaws,
  forms,
  ours,
  parts,
  route,
  rules,
  slug,
  words,
  speak,
} from "../tools/_i18n.mjs";
import { inPage, inScript } from "../tools/_english.mjs";
import "../tools/_spoken.mjs";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const { english, langs } = catalog();

test(
  "the languages are the launcher's own list, byte for byte",
  { skip: existsSync(here("../../portallauncher/i18n/languages.json")) ? false : "no launcher repository beside this one" },
  () => {
    assert.ok(
      readFileSync(here("../i18n/languages.json")).equals(readFileSync(here("../../portallauncher/i18n/languages.json"))),
      "i18n/languages.json differs from the launcher's: copy it over",
    );
  },
);

test("every web language has its own address, a tag the browser knows, and a stylesheet", () => {
  assert.equal(LANGS[0], ENGLISH);
  assert.equal(ENGLISH.prefix, "");
  for (const key of ["code", "bcp47", "path", "name"]) assert.equal(new Set(LANGS.map((L) => L[key])).size, LANGS.length, key);
  for (const L of LANGS) {
    assert.doesNotThrow(() => new Intl.Locale(L.bcp47), L.code);
    if (!L.source) assert.match(L.path, /^[a-z]{2,3}(-[a-z]+)?$/, L.code);
    assert.ok(existsSync(here(`../src/css/${L.sheet}.css`)), `${L.code}: src/css/${L.sheet}.css`);
  }
});

test("the English words are sound, and each one is used", () => {
  const code = [
    ...readdirSync(here("../src/pages")).map((f) => here(`../src/pages/${f}`)),
    ...readdirSync(here("../src/partials")).map((f) => here(`../src/partials/${f}`)),
    ...readdirSync(here("../src/js")).map((f) => here(`../src/js/${f}`)),
    here("../build.mjs"),
    here("../tools/og.mjs"),
  ]
    .map((f) => readFileSync(f, "utf8"))
    .join("\n");
  for (const [k, v] of Object.entries(english.strings)) {
    assert.deepEqual(flaws(v), [], k);
    const base = k.replace(/\.(zero|one|two|few|many|other)$/, "").replace(/\.\d+$/, ".");
    assert.ok(
      code.includes(`"${base}`) || code.includes(`t.${base}`),
      `${k} is used nowhere: take it out of its word file in i18n/${ENGLISH.code}`,
    );
  }
});

// ---- English left behind in a script or a page ----
// The scripts whose English is not in the word files. Every other one is looked through, a new one too.
const STILL_ENGLISH = [[/^(stats|join|status|crash|_crash)\.js$/, "their pages are English only (ENGLISH_ONLY in tools/_i18n.mjs)"]];
const SPOKEN_PAGES = ["pages/account.html", "pages/admin.html", "pages/signin.html", "pages/connect.html", "partials/me-bar.html"];
// what looks like English to the check and is not something to translate
const FINE = [
  [/^(Portal|Portal Launcher|Minecraft|Modrinth|CurseForge|Fabric|Forge|NeoForge|Quilt|Vanilla)$/, "a name"],
  [/^(Twitch|Instagram|Bluesky|Discord|YouTube|TikTok|Reddit|GitHub|Steam)$/, "a name"],
  [/^(Product Hunt|Hacker News|Peerlist|AlternativeTo|Windows|Linux|Intel|Java|Realms)$/, "a name"],
  [/^(Tab|Shift|Control|Alt|Meta|Escape|Enter)$/, "a key, compared with what was pressed"],
  [/^(attribute|precision) /, "a shader"],
  [/^<div class="pal__head">/, "markup with its words put in"],
  [/^a, button, /, "a selector"],
];
const FINE_IN = {
  "_admin-log.js": [/^, (in place of the others|with the one-time code)$/, "what the service writes, looked for in the log"],
  "_account-reviews.js": [/^[a-z-]+( [a-z-]+)+$/, "tags by the ids the service knows them by"],
  "_find.js": [/^(data pack|sign in)$/, "words of an English search"],
  "_night.js": [/^\w+$/, "names in a drawn scene"],
  "_admin-shots.js": [/^Files$/, "what a browser calls files that are dragged in"],
};
test("no English is left in a script or on a page instead of in its word file", () => {
  const fine = (file, text) => FINE.some(([re]) => re.test(text)) || FINE_IN[file]?.[0].test(text);
  const left = readdirSync(here("../src/js"))
    .filter((f) => f.endsWith(".js") && !STILL_ENGLISH.some(([re]) => re.test(f)))
    .flatMap((f) =>
      inScript(readFileSync(here(`../src/js/${f}`), "utf8"))
        .filter((x) => !fine(f, x.text))
        .map((x) => `src/js/${f}:${x.line}: ${x.text}`),
    );
  for (const f of SPOKEN_PAGES)
    for (const text of inPage(readFileSync(here(`../src/${f}`), "utf8"))) if (!fine(f, text)) left.push(`src/${f}: ${text}`);
  assert.deepEqual(left, [], "put these into i18n/en_US and ask for them with t() or plural(), or say in FINE why not");
});
test("a key that would reach people instead of its words stops the build", () => {
  const said = { "a.one": "One", "a.two": "Two", "a.many.one": "%1 thing", "a.many.other": "%1 things" },
    put = (code) => speak(code, said, ENGLISH, "x.js");
  assert.equal(put('on ? t("a.one") : t("a.two")'), 'on ? "One" : "Two"');
  assert.throws(() => put('t(on ? "a.one" : "a.two")'), /a\.one where no words can be put in/);
  assert.throws(() => put('const ALL = [["people", "a.two"]]'), /a\.two where/);
  assert.throws(() => put('plural(on ? "a.many" : "a.many", 2)'), /a\.many where/);
  assert.equal(put('import x from "./a.one.js"; h("a.link")'), 'import x from "./a.one.js"; h("a.link")');
});
test("the check for English left behind sees it where it stands, and leaves codes alone", () => {
  const texts = (code) => inScript(code).map((x) => x.text);
  assert.deepEqual(texts('h("p", { class: "btn btn--sm", title: "Gone" }, "one", n === "two" ? "three" : t("a.b"))'), [
    "Gone",
    "one",
    "three",
  ]);
  assert.deepEqual(texts('x.textContent = `${n} left`; go("It did not work.")'), ["%1 left", "It did not work."]);
  assert.deepEqual(texts('import a from "./Some file.js"; $("[data-x] a"); box.dataset.on = "yes"; api("/me/data")'), []);
  assert.deepEqual(inPage('title: {{t.a}}\n---\n<p title="Hi there">{{t.b}} and</p>'), ["Hi there", "%1 and"]);
});

// ---- how the scripts put words together ----
test("words are filled in, counted and listed as the page's language does it", async () => {
  const { listed, mixed, plural, t } = await import("../src/js/_say.js"),
    { facts } = await import("../src/js/_dom.js"),
    { hoursLong, short } = await import("../src/js/_life.js");
  assert.equal(t("%2 before %1", "a", "%1"), "%1 before a");
  assert.equal(plural({ one: "%1 hour in %2", other: "%1 hours in %2" }, 1200, undefined, "x"), "1,200 hours in x");
  assert.deepEqual(mixed("In %1, %2", 7, "%1"), ["In ", 7, ", ", "%1"]);
  assert.equal(listed(["Robin", "Ari"]), "Robin and Ari");
  assert.equal(facts("", null, "Fabric"), "Fabric");
  assert.equal(facts("Fabric", 0, ["12 hours", "today"]), "Fabric, 12 hours, today");
  assert.equal(facts(), "");
  assert.equal(short(1_234_567), "1.2 million");
  assert.equal(hoursLong(3700), "1 hour");
});

// ---- what the account service says ----
test("a sentence of the service is looked up as it is, and in English comes out as it went in", async () => {
  const { SAYS, inWords } = await import("../src/js/_answers.js");
  for (const [k, v] of Object.entries(SAYS)) assert.equal(v, k);
  for (const same of [
    "A collection holds up to 40 projects.",
    "Put at least 3 projects in it first.",
    "50 collections are the most. Delete one first.",
    "20 people are the most.",
    "20 admins are the most.",
    "5 passkeys are the most. Remove one first.",
    "15 are the most for one week.",
    "Choose this week or one of the next 26.",
    "That is larger than the 256 KB allowed.",
    "No Minecraft account is called Robin_2.",
    "CurseForge can't be reached right now. Try again in a moment.",
  ])
    assert.equal(inWords("any", same), same);
  assert.equal(inWords("muted", "Something new."), SAYS["Portal staff turned off posting for this account."]);
  assert.equal(inWords("brand_new", "Something new."), "Something new.");
  assert.equal(inWords("constructor", "toString"), "toString");
});
const api = process.env.PORTAL_API_SRC ?? here("../../portal-api/src");
test("the service still says what is looked up", { skip: existsSync(api) ? false : "no portal-api beside this repository" }, async () => {
  const { SAYS } = await import("../src/js/_answers.js"),
    { capeSays } = await import("../src/js/_capes.js");
  const said =
    readdirSync(api, { recursive: true })
      .filter((f) => f.endsWith(".ts"))
      .map((f) => readFileSync(join(api, f), "utf8"))
      .join("\n") +
    readFileSync(here("../api/_minecraft.mjs"), "utf8") +
    ["start", "finish"].map((f) => readFileSync(here(`../api/microsoft/${f}.mjs`), "utf8"));
  assert.deepEqual(
    Object.keys(SAYS).filter((s) => !said.includes(s) && s !== "Something went wrong. Try again."),
    [],
  );
  for (const [, about] of Object.values(JSON.parse(readFileSync(join(api, "capes.json"), "utf8")))) {
    assert.equal(capeSays(about), about);
    if (!/MINECON/.test(about)) assert.ok(readFileSync(here("../src/js/_capes.js"), "utf8").includes(JSON.stringify(about)), about);
  }
});

test("every language's site.json has only the English's keys, and nothing in it would break a page", () => {
  for (const L of LANGS.filter((l) => !l.source)) {
    if (!existsSync(here(`../i18n/${L.code}/site.json`))) continue;
    const w = words(L, langs[L.code].strings, english.strings);
    assert.deepEqual(w.broken, [], `i18n/${L.code}/site.json`);
    assert.deepEqual(w.extra, [], `i18n/${L.code}/site.json`);
  }
});

test("a word that changes with a number has each form its language needs", () => {
  // which order they are listed in is the Node version's own
  assert.deepEqual(forms(LANGS.find((L) => L.code === "ru")).sort(), ["few", "many", "one", "other"]);
  assert.deepEqual(forms(LANGS.find((L) => L.code === "ja")), ["other"]);
  const ru = LANGS.find((L) => L.code === "ru");
  const w = words(ru, { "pal.results.one": "%1 результат", "pal.results.other": "%1 результата" }, english.strings);
  assert.ok(w.missing.includes("pal.results"), "a Russian plural with two of its four forms is not done");
});

test("the checks on a word catch what would break a page", () => {
  assert.deepEqual(flaws("Fine, „quoted“."), []);
  assert.match(flaws('a "straight" quote').join(), /straight quote/);
  assert.match(flaws("Tom & Jerry").join(), /&amp;/);
  assert.match(flaws("{{os.names}}").join(), /%1/);
  assert.match(flaws("Für %1", "For %1 and %2").join(), /%1, %2/);
  assert.match(flaws("<b>x</b>", '<a href="%1">x</a>').join(), /tags/);
});

test("every translation names the English it was made from, and keeps its head and its tags", () => {
  for (const [code, c] of Object.entries(langs)) {
    assert.deepEqual(c.orphans, [], `${code}: files with no English page of that name`);
    for (const t of [...c.pages.values(), ...c.articles.values()]) {
      assert.match(t.meta.source ?? "", /^[0-9a-f]{8}$/, `${t.file}: its first line is source: and the English's fingerprint`);
      const enHead = t.en.meta;
      for (const k of Object.keys(enHead))
        if (!WORDS.includes(k)) assert.equal(t.meta[k], enHead[k], `${t.file}: its ${k}: line is the English's`);
      for (const k of WORDS) if (enHead[k]) assert.ok(t.meta[k], `${t.file}: its ${k}: line`);
      assert.deepEqual(compare(parts(t.en.text)[1], t.body, enHead, t.meta).serious, [], t.file);
    }
  }
});

test("a heading's id is the same as ever in English, and made of letters in any script", () => {
  assert.equal(slug("On a Mac"), "on-a-mac");
  assert.equal(slug("Coming from 2.0.1 or earlier"), "coming-from-2-0-1-or-earlier");
  assert.equal(
    slug(
      "Größe & Speicher",
      LANGS.find((L) => L.code === "de"),
    ),
    "größe-speicher",
  );
  assert.equal(
    slug(
      "在 Mac 上",
      LANGS.find((L) => L.code === "zh_CN"),
    ),
    "在-mac-上",
  );
});

// ---- sending a visitor to their language ----
// Vercel matches a has value as a whole, as Next.js does (^value$)
const takes = (header) => LANGS.filter((L) => !L.source && new RegExp(`^(?:${accepts(L)})$`).test(header)).map((L) => L.code);
test("a browser's first language picks the page's language, and only the first", () => {
  for (const [header, want] of [
    ["de-DE,de;q=0.9,en;q=0.8", ["de"]],
    ["de", ["de"]],
    ["DE-at", ["de"]],
    ["es-MX,es;q=0.9", ["es"]],
    ["es-419", ["es"]],
    ["es-AR,es;q=0.9", ["es"]],
    ["pt-PT", ["pt_BR"]],
    ["pt", ["pt_BR"]],
    ["pt-BR,pt;q=0.9", ["pt_BR"]],
    ["fr-CA", ["fr"]],
    ["ru-RU,ru;q=0.9", ["ru"]],
    ["zh-CN,zh;q=0.9", ["zh_CN"]],
    ["zh-SG", ["zh_CN"]],
    ["zh-MY", ["zh_CN"]],
    ["zh-Hans-SG", ["zh_CN"]],
    ["zh-Hans", ["zh_CN"]],
    ["zh-Hans-CN", ["zh_CN"]],
    ["zh", ["zh_CN"]],
    ["zh-TW,zh;q=0.9", []],
    ["zh-HK", []],
    ["zh-Hant", []],
    ["zh-Hant-TW", []],
    ["ja,en-US;q=0.9", ["ja"]],
    ["ko-KR", ["ko"]],
    ["ms-MY,ms;q=0.9,en;q=0.8", ["ms"]],
    ["ms-SG", ["ms"]],
    ["ms", ["ms"]],
    ["ms-Arab", []],
    ["fil-PH,fil;q=0.9", ["fil"]],
    ["fil", ["fil"]],
    // what older browsers and phones call Filipino
    ["tl-PH", ["fil"]],
    ["en-PH,fil;q=0.9", []],
    ["en-SG,ms;q=0.8", []],
    ["en-US,de;q=0.9", []],
    ["en", []],
    ["deu", []],
    ["*", []],
    ["", []],
  ])
    assert.deepEqual(takes(header), want, JSON.stringify(header));
});

test("the redirects send a visitor only to a page there is, and leave alone anyone who chose", () => {
  const de = LANGS.find((L) => L.code === "de"),
    config = rules({ en_US: ["/", "/download", "/faq"], de: ["/", "/download"] }, ["/", "/download", "/faq"]);
  const go = (path, headers = {}, query = "") => route(config, { path, headers, query: new URLSearchParams(query) });
  assert.deepEqual(go("/download", { "accept-language": "de-DE,de" }), { to: "/de/download", status: 307 });
  assert.deepEqual(go("/", { "accept-language": "de" }), { to: "/de", status: 307 });
  // no German page, no redirect
  assert.equal(go("/faq", { "accept-language": "de" }), null);
  // a choice, made now or before, stands
  assert.equal(go("/download", { "accept-language": "de", cookie: `${COOKIE}=en_US` }), null);
  assert.equal(go("/download", { "accept-language": "de" }, "lang=en_US"), null);
  assert.deepEqual(go("/download", { cookie: `x=1; ${COOKIE}=de` }), { to: "/de/download", status: 307 });
  // search engines send no Accept-Language and keep no cookies, so every page stays where its address says
  for (const p of ["/", "/download", "/faq"]) assert.equal(go(p), null, p);
  // files, the service, the account pages and addresses already in a language are never touched
  for (const p of [
    "/a/site-X.js",
    "/img/home-800.avif",
    "/fonts/Inter.woff2",
    "/api/microsoft/start",
    "/signin",
    "/de/download",
    "/favicon.ico",
  ])
    assert.equal(go(p, { "accept-language": "de" }), null, p);
  // an address in German for a page that is not in German yet is the English page, not a 404
  assert.deepEqual(go(`${de.prefix}/faq`), { to: "/faq", status: 307 });
  // choosing keeps the choice in a cookie, for a year, for this site alone
  assert.match(
    config.headers.find((h) => h.has[0].value === "^de$").headers[0].value,
    /^lang=de; Path=\/; Max-Age=31536000; SameSite=Lax; Secure$/,
  );
  for (const r of [...config.redirects, ...config.headers]) assert.ok(ours(r), JSON.stringify(r));
  for (const r of config.redirects) assert.equal(r.permanent, false, "temporary: who goes where depends on who asks");
});

// ---- the build ----
const dist = here("../dist"),
  built = existsSync(join(dist, "index.html"));
const opt = { skip: built ? false : "no build in dist/" };
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });
const pages = built ? walk(dist).map((p) => [p.slice(dist.length + 1).replace(/\\/g, "/"), readFileSync(p, "utf8")]) : [];
const address = (file) => "/" + file.replace(/\.html$/, "").replace(/(^|\/)index$/, "");
const langOf = (file) => LANGS.find((L) => !L.source && (file === L.path + ".html" || file.startsWith(L.path + "/"))) ?? ENGLISH;

test("each page says its language, and names its other languages both ways", opt, () => {
  const alts = new Map();
  for (const [file, html] of pages) {
    const L = langOf(file);
    assert.match(html, new RegExp(`<html lang="${L.bcp47}"`), file);
    const links = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="https:\/\/portallauncher\.com([^"]*)">/g)].map((m) => [
      m[1],
      m[2],
    ]);
    if (!links.length) continue;
    const self = links.find(([h]) => h === L.bcp47);
    assert.ok(self, `${file}: names itself`);
    assert.equal(self[1], address(file), `${file}: its own hreflang is its address`);
    assert.ok(html.includes(`<link rel="canonical" href="https://portallauncher.com${address(file)}">`), `${file}: canonical`);
    assert.deepEqual(
      links.find(([h]) => h === "x-default"),
      ["x-default", links.find(([h]) => h === "en")[1]],
      `${file}: x-default is the English`,
    );
    alts.set(address(file), JSON.stringify(links));
  }
  // every page a page names as its other language names the same languages back
  for (const [path, links] of alts)
    for (const [h, u] of JSON.parse(links))
      if (h !== "x-default") assert.equal(alts.get(u), links, `${path} and ${u} do not agree on their languages`);
});

test("a translated page links to its own language's pages, and says when a link leads to English", opt, () => {
  for (const [file, html] of pages) {
    const L = langOf(file);
    if (L.source) continue;
    for (const [tag, href] of html.matchAll(/<a\s[^>]*href="(\/[^"#?]*)[^"]*"[^>]*>/g)) {
      if (/hreflang=/.test(tag) || href.startsWith(L.prefix + "/") || href === L.prefix || /\.\w+$/.test(href)) continue;
      assert.fail(`${file}: ${tag} leads to an English page without saying so`);
    }
  }
});

test("the redirects in vercel.json are the ones this build made, and each lands on a page", opt, () => {
  const config = JSON.parse(readFileSync(here("../vercel.json"), "utf8"));
  const exists = (to) => existsSync(join(dist, (to === "/" ? "index" : to.slice(1)) + ".html"));
  const englishPages = pages
    .filter(([f]) => langOf(f).source && !/name="robots" content="noindex"/.test(pages.find(([g]) => g === f)[1]))
    .map(([f]) => address(f));
  for (const L of LANGS.filter((l) => !l.source)) {
    for (const p of englishPages) {
      if (ENGLISH_ONLY.includes(p.slice(1))) continue;
      const to = route(config, { path: p, headers: { "accept-language": L.bcp47 }, query: new URLSearchParams() });
      const mine = L.prefix + (p === "/" ? "" : p);
      if (to) assert.ok(exists(to.to), `${L.code}: ${p} is sent to ${to.to}, which was not built`);
      // a page that is in this language is reached (a page that waits for a part of the site, needs:, is left to its links)
      const en = p.startsWith("/help/")
        ? english.articles.find((a) => "/help/" + a.slug === p)
        : english.pages.find((x) => address(x.name + ".html") === p);
      if (exists(mine) && en && !en.meta.needs) assert.deepEqual(to?.to, mine, `${L.code}: ${p} is not sent to ${mine}`);
    }
  }
  for (const r of config.redirects.filter(ours))
    for (const x of r.source.match(/\(([^)]*)\)/)?.[1].split("|") ?? [""]) {
      // the account pages have their redirects in a build without accounts too, which has no such pages
      if (WORDED.includes(x) && !exists("/" + x)) continue;
      const to = r.destination.replace(":page", x);
      assert.ok(exists(to), `vercel.json sends ${r.source} to ${to}, which was not built: run node build.mjs and commit vercel.json`);
    }
});

test("the sitemap names each page's languages", opt, () => {
  const map = readFileSync(join(dist, "sitemap.xml"), "utf8");
  for (const [file, html] of pages) {
    if (/name="robots" content="noindex"/.test(html)) continue;
    const url = `https://portallauncher.com${address(file)}`,
      entry = map.match(new RegExp(`<url><loc>${url.replace(/[.?]/g, "\\$&")}</loc>.*?</url>`))?.[0];
    assert.ok(entry, `${url} is not in the sitemap`);
    const inPage = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => `${m[1]} ${m[2]}`).sort(),
      inMap = [...entry.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/>/g)].map((m) => `${m[1]} ${m[2]}`).sort();
    assert.deepEqual(inMap, inPage, url);
  }
});

test("each language has its own search, over its own pages and the English it has not got yet", opt, () => {
  for (const L of LANGS) {
    const f = join(dist, L.source ? "search.json" : `${L.path}/search.json`);
    if (!existsSync(f)) continue;
    const list = JSON.parse(readFileSync(f, "utf8"));
    for (const e of list) {
      const to = e.u === "/" ? "index" : e.u.slice(1);
      assert.ok(existsSync(join(dist, to + ".html")), `${f}: ${e.u}`);
      assert.equal(
        !!e.l,
        !L.source && !(e.u === L.prefix || e.u.startsWith(L.prefix + "/")),
        `${f}: ${e.u} says it is English only if it is`,
      );
    }
  }
});
