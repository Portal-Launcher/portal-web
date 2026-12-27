// The site in more languages: what the build, `npm run i18n` and the tests all need to agree on.
// The languages come from i18n/languages.json, a copy of the launcher's own list (test/i18n.test.mjs keeps the two the
// same), and each one's words from i18n/<code>/: site.json for the words every page shares, pages/ and help/ for a
// page or an article in that language. i18n/README.md says how a translator adds to them.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src"),
  i18n = join(root, "i18n");
const registry = JSON.parse(readFileSync(join(i18n, "languages.json"), "utf8"));
// scripts written right to left: none of the site's languages yet, but a page in one of them turns around by itself
const RTL = new Set(["Arab", "Hebr", "Thaa", "Syrc", "Nkoo", "Adlm", "Rohg"]);

// Every language the website speaks, English first. "prefix" is where its pages live (/de), "og" the locale Open Graph
// wants (de_DE: a language and a country), and "sheet" the stylesheet its pages load: English the plain one, every
// other language the one that adds what its script needs (src/css/site-latn.css, site-cyrl.css, site-cjk.css).
const SHEETS = { Latn: "site-latn", Cyrl: "site-cyrl", Hans: "site-cjk", Hant: "site-cjk", Jpan: "site-cjk", Kore: "site-cjk" };
// ONLY=en_US builds English alone, and ONLY=de,ja those two beside it: a quick look while a page is made. Never a build that ships.
export const ONLY = process.env.ONLY && !process.env.CI && !process.env.VERCEL ? process.env.ONLY.split(",") : null;
export const LANGS = registry.languages
  .filter((l) => l.web && (!ONLY || l.code === registry.source || ONLY.includes(l.code)))
  .map((l) => {
    const likely = new Intl.Locale(l.bcp47).maximize();
    return {
      code: l.code,
      bcp47: l.bcp47,
      name: l.name,
      english: l.english,
      script: l.script,
      also: l.also ?? [],
      path: l.path,
      prefix: l.path ? "/" + l.path : "",
      dir: RTL.has(l.script) ? "rtl" : "ltr",
      og: l.code.includes("_") ? l.code : `${likely.language}_${likely.region}`,
      // the short name the bar shows beside the globe
      short: l.bcp47.split("-")[0].toUpperCase(),
      sheet: l.code === registry.source ? "site" : (SHEETS[l.script] ?? "site"),
      source: l.code === registry.source,
    };
  })
  .sort((a, b) => b.source - a.source);
export const ENGLISH = LANGS.find((l) => l.source);
export const byCode = (code) => LANGS.find((l) => l.code === code);

// The pages whose script or server still writes whole English sentences of its own, and would answer in English under a
// translated heading: the invite page (its server puts the pack's name into the English), the status page, your year,
// and the guide that reads a crash log.
export const ENGLISH_ONLY = ["stats", "join", "status", "fix-minecraft-modpack-crash"];
// The account pages: every word on them is a key in the word files, in the page as {{t.key}} and in its scripts as
// t("key"), so there is one page file, and it is built in every language. The 404 page is made from the words too, but
// is one file for every address.
export const WORDED = ["signin", "connect", "account", "admin"];
export const FROM_WORDS = ["404", ...WORDED];
// The word files of a language, i18n/<code>/: what every page shares, the account pages, and the admin page. A key is in
// one of them, and everything reads them as one list.
export const WORD_FILES = ["site.json", "account.json", "admin.json"];
export function wordFiles(dir) {
  const out = {},
    from = {};
  for (const f of WORD_FILES) {
    if (!existsSync(join(dir, f))) continue;
    for (const [k, v] of Object.entries(JSON.parse(read(join(dir, f))))) {
      if (k in out) throw new Error(`${k} is in ${from[k]} and in ${f} of ${dir}`);
      out[k] = v;
      from[k] = f;
    }
  }
  return out;
}
// What a translation's head may change. The rest (css, js, ld, body, needs, crumb and so on) is how the page is built,
// and always comes from the English, so a change there reaches every language at once.
// The last seven are a guide's: what it says at its top, on its card, about its pictures, on its second button and
// at its foot.
export const WORDS = ["title", "seo", "description", "keywords", "section", "lead", "card", "say", "picalt", "shotalt", "go", "end"];
// A translation's head: its own words, and the rest from the English. "go:" is an address and its button's words
// (/compare|See the full comparison), so the address stays the English's whatever the translation says.
export const headOf = (en, tr) => {
  const out = { ...en };
  for (const k of WORDS) if (tr[k]) out[k] = tr[k];
  if (en.go && tr.go) out.go = `${en.go.split("|")[0]}|${tr.go.slice(tr.go.indexOf("|") + 1)}`;
  return out;
};

// The fingerprint a translation keeps of the English it was made from. Line endings are left out, so a checkout on
// Windows gets the same one.
export const fingerprint = (text) => createHash("sha256").update(text.replace(/\r/g, "")).digest("hex").slice(0, 8);

// The first lines of a page or article: "key: value" until a line of dashes.
export function parts(text) {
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
const read = (p) => readFileSync(p, "utf8").replace(/\r/g, "");
const list = (dir, ext) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith(ext))
        .sort()
    : [];
// an article's address: the number in front of its file name only sets its place
export const slugOf = (file) => file.replace(/^\d+-/, "").replace(/\.md$/, "");

// The English, and how much of it each language has. Read again on every build, so a new translation shows at once.
export function catalog() {
  const english = {
    pages: list(join(src, "pages"), ".html")
      .map((f) => f.replace(/\.html$/, ""))
      .filter((name) => !ENGLISH_ONLY.includes(name) && !FROM_WORDS.includes(name))
      .map((name) => {
        const text = read(join(src, "pages", name + ".html"));
        return { name, file: `src/pages/${name}.html`, text, hash: fingerprint(text), meta: parts(text)[0] };
      }),
    articles: list(join(src, "help"), ".md").map((f) => {
      const text = read(join(src, "help", f));
      return { slug: slugOf(f), name: f.replace(/\.md$/, ""), file: `src/help/${f}`, text, hash: fingerprint(text), meta: parts(text)[0] };
    }),
    strings: wordFiles(join(i18n, ENGLISH.code)),
  };
  const langs = {};
  for (const L of LANGS.filter((l) => !l.source)) {
    const dir = join(i18n, L.code),
      one = (kind, from, key) => {
        const found = new Map(),
          orphans = [];
        for (const f of list(join(dir, kind), kind === "pages" ? ".html" : ".md")) {
          const name = kind === "pages" ? f.replace(/\.html$/, "") : slugOf(f),
            en = from.find((x) => x[key] === name),
            text = read(join(dir, kind, f));
          const [meta, body] = parts(text);
          if (!en) {
            orphans.push(`i18n/${L.code}/${kind}/${f}`);
            continue;
          }
          found.set(name, {
            file: `i18n/${L.code}/${kind}/${f}`,
            text,
            meta,
            body,
            en,
            source: meta.source ?? "",
            current: meta.source === en.hash,
          });
        }
        return { found, orphans };
      };
    const pages = one("pages", english.pages, "name"),
      articles = one("help", english.articles, "slug");
    langs[L.code] = {
      lang: L,
      pages: pages.found,
      articles: articles.found,
      orphans: [...pages.orphans, ...articles.orphans],
      strings: wordFiles(dir),
    };
  }
  return { english, langs };
}

// ---- the words every page shares ----
// A key that ends in .one, .few, .other and so on is one form of a word that changes with a number. Which forms a
// language needs is the language's own (Russian has four, Japanese one), as Intl.PluralRules says.
const FORMS = ["zero", "one", "two", "few", "many", "other"];
export const formOf = (key) => {
  const at = key.lastIndexOf("."),
    end = key.slice(at + 1);
  return FORMS.includes(end) ? [key.slice(0, at), end] : [key, null];
};
export const forms = (L) => new Intl.PluralRules(L.bcp47).resolvedOptions().pluralCategories;

// The tags in a string, in order, and its %1, %2: a translation has to keep the same ones, though it may move them.
const tags = (s) => [...s.matchAll(/<[^>]+>/g)].map((m) => m[0]).sort();
const holes = (s) => [...new Set(s.match(/%\d/g) ?? [])].sort();
// What is wrong with one string, in words a translator can act on. English is checked by the same rules.
export function flaws(s, en) {
  const out = [];
  if (typeof s !== "string") return ["is not text"];
  if (/\{\{|\}\}/.test(s)) out.push("has a {{…}} tag: the words in site.json take %1, %2 for what the page fills in");
  const bare = s.replace(/<[^>]+>/g, "");
  if (bare.includes('"'))
    out.push("has a straight quote mark (\"), which would end the attribute it is put in: use the language's own quotes");
  if (/[<>]/.test(bare)) out.push("has a < or > that is not part of a tag: write &lt; or &gt;");
  if (/&(?!(?:[a-z]+|#\d+|#x[0-9a-f]+);)/i.test(s)) out.push("has an & on its own: write &amp;");
  if (en !== undefined) {
    if (tags(s).join() !== tags(en).join()) out.push(`does not keep the English's tags (${tags(en).join(" ") || "none"})`);
    if (holes(s).join() !== holes(en).join()) out.push(`does not keep the English's ${holes(en).join(", ") || "lack of %1"}`);
  }
  return out;
}
// One language's words, checked against the English: what is missing, what is left over, and what would break.
export function words(L, strings, english) {
  const missing = [],
    extra = [],
    broken = [],
    use = {};
  // the English, gathered into plain keys and words that change with a number
  const groups = new Map();
  for (const [k, v] of Object.entries(english)) {
    const [base, form] = formOf(k);
    if (!groups.has(base)) groups.set(base, { plural: !!form, en: {} });
    groups.get(base).en[form ?? ""] = v;
  }
  for (const [k, v] of Object.entries(strings)) {
    const [base, form] = formOf(k),
      g = groups.get(base);
    if (!g || (g.plural ? !form : form && !(form in g.en))) {
      extra.push(k);
      continue;
    }
    if (g.plural && !forms(L).includes(form)) {
      extra.push(k);
      continue;
    }
    const bad = flaws(v, g.en[form ?? ""] ?? g.en.other);
    if (bad.length) broken.push(...bad.map((b) => `${k} ${b}`));
    else use[k] = v;
  }
  for (const [base, g] of groups) {
    if (!g.plural) {
      if (!(base in use) && !broken.some((b) => b.startsWith(base + " "))) missing.push(base);
      continue;
    }
    const need = forms(L).map((f) => `${base}.${f}`);
    if (need.some((k) => !(k in strings))) missing.push(base);
  }
  return { missing, extra, broken, use, total: groups.size };
}
// The words a page in L uses: its own where it has them, the English where not. A word that changes with a number
// is taken whole: with every form L needs, or else as the English, so a page never shows half of one.
export function wordsFor(L, strings, english) {
  if (L.source) return { ...english };
  const { use } = words(L, strings, english),
    out = {},
    plurals = new Map();
  for (const [k, v] of Object.entries(english)) {
    const [base, form] = formOf(k);
    if (!form) out[k] = use[k] ?? v;
    else plurals.set(base, [...(plurals.get(base) ?? []), k]);
  }
  for (const [base, keys] of plurals) {
    const mine = forms(L).map((f) => `${base}.${f}`);
    for (const k of mine.every((k) => k in use) ? mine : keys) out[k] = (mine.every((k) => k in use) ? use : english)[k];
  }
  return out;
}
// A string with what the page fills in for %1, %2 and so on.
export const fill = (s, ...a) => s.replace(/%(\d)/g, (m, i) => String(a[i - 1] ?? m));

// A script with its words in it: t("key") and plural("key", n) with the words themselves in place of the keys. The
// words are HTML, for the pages; a script sets them as text, so &amp; and the like are read back into what they stand
// for. The build and the tests of the scripts both use this.
const unentity = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(quot|lt|gt|nbsp|amp);/g, (_, e) => ({ quot: '"', lt: "<", gt: ">", nbsp: "\u00a0", amp: "&" })[e]);
export function speak(code, said, L, file) {
  const say = (k) => {
    if (!(k in said)) throw new Error(`${file} asks for words called ${k}, which i18n/${ENGLISH.code} does not have`);
    return JSON.stringify(unentity(said[k]));
  };
  const spoken = code
    .replace(/(?<![\w.$])t\(\s*"([\w.]+)"\s*(\)|,)/g, (_, k, end) => (end === ")" ? say(k) : `t(${say(k)},`))
    .replace(/(?<![\w.$])plural\(\s*"([\w.]+)"\s*,/g, (_, k) => {
      const other = say(`${k}.other`);
      return `plural({${forms(L)
        .map((f) => `${f}:${`${k}.${f}` in said ? say(`${k}.${f}`) : other}`)
        .join(",")}},`;
    });
  // a key that stands anywhere else, as in t(a ? "one.key" : "other.key"), would be shown to people instead of its words
  for (const [, k] of spoken.matchAll(/["'`]([a-z]\w*(?:\.\w+)+)["'`]/g))
    if (k in said || `${k}.other` in said)
      throw new Error(`${file} has the key ${k} where no words can be put in: write t("${k}") for each one`);
  return spoken;
}

// ---- what a translation is made of ----
// The {{…}} tags of a page or article, each with its sign ({{#flag}}, {{/flag}} and {{flag}} are three different
// tags), and where its links go, so a translation that lost or added one can be told so.
export const templateTags = (body) =>
  [...body.matchAll(/\{\{\s*([#^/]|>|img|icon)?\s*([\w./-]+)/g)]
    .map((m) => (m[1] ? (/^[#^/]$/.test(m[1]) ? m[1] : m[1] + " ") : "") + m[2])
    .sort();
export const hrefs = (body) => [...new Set([...body.matchAll(/\bhref="([^"]+)"|\]\(([^)\s]+)/g)].map((m) => m[1] ?? m[2]))].sort();
// A Markdown article's headings, as their levels in order: a translation keeps them, so each heading can keep the
// English one's id, and a link to /help/install#on-a-mac lands in every language. A page's are its <h2> and <h3>.
export const headings = (body) => [
  ...[...body.matchAll(/<h([23])[\s>]/g)].map((m) => +m[1]),
  ...body
    .replace(/^```[^]*?^```/gm, "")
    .split("\n")
    .filter((l) => /^#{1,6} /.test(l))
    .map((l) => l.match(/^#+/)[0].length),
];
// How many of each, so "lost one of its two {{release.version}}" is seen too
const tally = (list) => list.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map());
const shown = (x) => `{{${x}}}`;
// What a translation lost or added against its English. "serious" is what would show on the page as broken (a
// {{#flag}} without its {{/flag}}, a tag the page has no value for): such a translation is not built. Neither is one
// of a guide whose head lacks words the guide shows, given both heads: its top or its card would be half in English.
export function compare(en, tr, enHead = {}, trHead = enHead) {
  const out = [],
    serious = [];
  const a = tally(templateTags(en)),
    b = tally(templateTags(tr));
  const gone = [...a].filter(([x, n]) => (b.get(x) ?? 0) < n).map(([x]) => x),
    added = [...b].filter(([x, n]) => (a.get(x) ?? 0) < n).map(([x]) => x);
  if (gone.length) (gone.some((x) => /^[#^/]/.test(x)) ? serious : out).push(`lost the tags ${gone.map(shown).join(", ")}`);
  const bare = WORDS.slice(5).filter((k) => enHead[k] && !trHead[k]);
  if (bare.length) serious.push(`has no ${bare.join(":, ")}: in its head`);
  if (added.length) serious.push(`has tags the English does not: ${added.map(shown).join(", ")}`);
  const ha = hrefs(en),
    hb = hrefs(tr);
  const lost = ha.filter((x) => !hb.includes(x));
  if (lost.length) out.push(`no longer links to ${lost.join(", ")}`);
  if (headings(en).join() !== headings(tr).join()) out.push("its headings are not the English's (one was added, lost, or changed level)");
  return { problems: [...serious, ...out], serious };
}
// An id for a heading in any language: its letters and digits, joined by dashes. English keeps the ids it always had,
// because only a-z and 0-9 are kept there.
export const slug = (text, L = ENGLISH) =>
  text
    .replace(/<[^>]+>|&\w+;/g, "")
    .toLowerCase()
    .replace(L.source ? /[^a-z0-9]+/g : /[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

// ---- sending a visitor to their language ----
// Accept-Language is a list, best first: "de-DE,de;q=0.9,en;q=0.8". Only the first one counts, and it counts when it
// names one of this language's tags: its code, its BCP 47 tag, and the others the registry lists under "also".
// A tag that is a language alone (es, pt, de) takes every country with it (es-MX, pt-PT, de-AT), as long as the
// language is written in one script wherever it is spoken. Chinese is not: Taiwan and Hong Kong write Traditional
// characters, so bare zh means only itself and only the tags named (zh-CN, zh-SG, zh-Hans) send a visitor to
// Simplified Chinese; zh-TW, zh-HK and zh-Hant stay English.
const any = (s) => [...s].map((c) => (/[a-z]/i.test(c) ? `[${c.toLowerCase()}${c.toUpperCase()}]` : c)).join("");
const REGIONS = Array.from({ length: 26 * 26 }, (_, i) => String.fromCharCode(65 + Math.floor(i / 26), 65 + (i % 26)));
const scripts = {};
const oneScript = (lang) => (scripts[lang] ??= everywhere(lang));
const everywhere = (lang) => {
  const own = new Intl.Locale(lang).maximize().script;
  return REGIONS.every((r) => {
    try {
      return new Intl.Locale(`${lang}-${r}`).maximize().script === own;
    } catch {
      return true;
    }
  });
};
export function accepts(L) {
  let tags = [...new Set([L.code, L.bcp47, ...L.also].map((t) => t.replace(/_/g, "-")))];
  // a language that takes every country makes its own countries' tags say nothing more
  const whole = tags.filter((t) => !t.includes("-") && oneScript(t));
  tags = tags.filter((t) => !t.includes("-") || !whole.includes(t.split("-")[0]));
  const alts = tags.map((t) => {
    const [lang, ...rest] = t.split("-");
    if (!rest.length) return oneScript(lang) ? `${any(lang)}(?:-[A-Za-z0-9]{1,8})*` : any(lang);
    // a script names every country after it (zh-Hans-SG); a country is the end of what counts
    return `${any(lang)}-${rest.map(any).join("-")}${/^[a-z]{4}$/i.test(rest.at(-1)) ? "(?:-[A-Za-z0-9]{1,8})*" : ""}`;
  });
  // explicit ^ and $: they hold whether the value is matched as a whole or anywhere in the header
  return `^\\s*(?:${alts.join("|")})\\s*(?:[;,].*)?$`;
}
export const COOKIE = "lang";

// The redirects and the cookie that the language picker and Accept-Language need, for vercel.json. `built` holds, for
// each language, the English paths of the pages that language was built with ("/", "/download", "/help/install").
// Only pages that are built whatever the site's settings take part, so the rules are the same in every build: a page
// that waits on a part of the site that is off (needs: accounts) is left out, and is reached by its links alone.
//
// Each language gets, in order:
//   a visitor whose first language it is, who has no lang cookie and is not choosing one (?lang=), is sent from the
//   English page to the same page in this language, if there is one;
//   a visitor who chose it (lang cookie) is sent the same way, wherever they came in;
//   an address in this language for a page that has none yet (/de/faq) goes to the English page, not to a 404.
// Search engines send no Accept-Language and keep no cookies, so they are never sent anywhere: every page stays
// where its address says, which is what the hreflang links tell them. The redirects are temporary (307), because
// who is sent where depends on who asks.
export function rules(built, every) {
  const redirects = [],
    headers = [];
  const alt = (paths) => paths.map((p) => p.slice(1)).join("|");
  // a source has a limit of 2,048 characters in one part of Vercel's documentation and 4,096 in another; a long list
  // goes out in more than one rule, well under either
  const chunks = (paths) => {
    const out = [[]];
    for (const p of paths) {
      if (alt([...out.at(-1), p]).length > 1900) out.push([]);
      out.at(-1).push(p);
    }
    return out.filter((c) => c.length);
  };
  const choosing = { type: "query", key: COOKIE };
  for (const L of LANGS) {
    const paths = built[L.code];
    if (!paths?.length) continue;
    headers.push({
      source: "/(.*)",
      has: [{ type: "query", key: COOKIE, value: `^${L.code}$` }],
      headers: [{ key: "Set-Cookie", value: `${COOKIE}=${L.code}; Path=/; Max-Age=31536000; SameSite=Lax; Secure` }],
    });
    if (L.source) continue;
    const home = paths.includes("/"),
      pages = paths.filter((p) => p !== "/").sort();
    for (const when of [
      { has: [{ type: "header", key: "accept-language", value: accepts(L) }], missing: [{ type: "cookie", key: COOKIE }, choosing] },
      { has: [{ type: "cookie", key: COOKIE, value: `^${L.code}$` }], missing: [choosing] },
    ]) {
      if (home) redirects.push({ source: "/", ...when, destination: L.prefix, permanent: false });
      for (const c of chunks(pages))
        redirects.push({ source: `/:page(${alt(c)})`, ...when, destination: `${L.prefix}/:page`, permanent: false });
    }
    const english = every.filter((p) => p !== "/" && !paths.includes(p)).sort();
    for (const c of chunks(english)) redirects.push({ source: `${L.prefix}/:page(${alt(c)})`, destination: "/:page", permanent: false });
  }
  return { redirects, headers };
}
// A rule is one of these if it is about the lang cookie, or sits under a language's prefix.
export const ours = (r) =>
  [...(r.has ?? []), ...(r.missing ?? [])].some((c) => c.key === COOKIE) ||
  LANGS.some((L) => L.prefix && r.source.startsWith(L.prefix + "/:page("));

// ---- Vercel's routing, as far as this site uses it ----
// For the dev server and the tests: a source in the shapes vercel.json uses here (/docs, /:page(a|b), /(.*)), and
// has and missing on headers, cookies and the query. The real thing is Vercel's; this is checked against what its
// documentation says (https://vercel.com/docs/project-configuration/vercel-json#redirects).
export function pattern(source) {
  // the end of a group that starts at i, counting the groups inside it
  const close = (i) => {
    for (let depth = 0, j = i; j < source.length; j++) {
      if (source[j] === "\\") j++;
      else if (source[j] === "(") depth++;
      else if (source[j] === ")" && !--depth) return j;
    }
    throw new Error(`a group in ${source} is not closed`);
  };
  let re = "";
  const names = [];
  for (let i = 0; i < source.length;) {
    const name = source.slice(i).match(/^:(\w+)/);
    if (name) {
      i += name[0].length;
      let group = "[^/]+";
      if (source[i] === "(") {
        const end = close(i);
        group = source.slice(i + 1, end);
        i = end + 1;
      }
      if (source[i] === "*") ((group = ".*"), i++);
      names.push(name[1]);
      re += `(${group})`;
    } else if (source[i] === "(") {
      const end = close(i);
      names.push(String(names.length));
      re += source.slice(i, end + 1);
      i = end + 1;
    } else re += source[i++].replace(/[.+?^${}[\]\\|*]/g, "\\$&");
  }
  return { re: new RegExp(`^${re}$`), names };
}
const cookies = (h = "") =>
  Object.fromEntries(
    h
      .split(/;\s*/)
      .filter(Boolean)
      .map((c) => [c.slice(0, c.indexOf("=")), c.slice(c.indexOf("=") + 1)]),
  );
function holds(c, q) {
  const v =
    c.type === "header"
      ? q.headers[c.key.toLowerCase()]
      : c.type === "cookie"
        ? cookies(q.headers.cookie)[c.key]
        : c.type === "query"
          ? (q.query.get(c.key) ?? undefined)
          : q.headers.host;
  if (v === undefined || v === null) return false;
  if (c.value === undefined) return true;
  return new RegExp(`^(?:${c.value})$`).test(v);
}
// Where a request goes: { to, status } for a redirect, or null. `q` is { path, headers (lower-case keys), query }.
export function route(config, q) {
  for (const r of config.redirects ?? []) {
    const { re, names } = pattern(r.source),
      m = q.path.match(re);
    if (!m || !(r.has ?? []).every((c) => holds(c, q)) || (r.missing ?? []).some((c) => holds(c, q))) continue;
    const to = r.destination.replace(/:(\w+)\*?/g, (_, n) => m[names.indexOf(n) + 1] ?? "");
    return { to: to + (q.query.size ? "?" + q.query : ""), status: r.statusCode ?? (r.permanent === false ? 307 : 308) };
  }
  return null;
}
// The headers vercel.json adds to a response, by the same rules.
export const extraHeaders = (config, q) =>
  (config.headers ?? [])
    .filter(
      (h) => pattern(h.source).re.test(q.path) && (h.has ?? []).every((c) => holds(c, q)) && !(h.missing ?? []).some((c) => holds(c, q)),
    )
    .flatMap((h) => h.headers);
