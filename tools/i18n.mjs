// How far each language of the website has got.   npm run i18n           every language, one line each
//                                                   npm run i18n -- de     one language, file by file
// For each language: its pages and help articles that are translated, how many of those were made from older English
// (they still go out, and are mostly right), what is missing, the words in site.json it lacks, and how much of the
// site that comes to, counted in English words, so a long article counts for more than a short page. Only
// translations made from today's English count towards the percentage. It ends with anything that would show broken,
// and exits with 1 if a translation is not built because of it.
import { LANGS, catalog, compare, parts, words } from "./_i18n.mjs";

const one = process.argv[2];
const { english, langs } = catalog();
// a page's words: its visible text and its head's words, without tags or template tags
const count = (text) =>
  text
    .replace(/<(script|style)\b[^]*?<\/\1>/g, "")
    .replace(/\{\{[^}]*\}\}|<[^>]+>|&\w+;|[#*`[\]()>|-]/g, " ")
    .split(/\s+/)
    .filter((w) => /\p{L}/u.test(w)).length;
const pageWords = (e) => count(Object.values(e.meta).join(" ")) + count(parts(e.text)[1]);
const keyWords = Object.fromEntries(Object.entries(english.strings).map(([k, v]) => [k, count(v)]));
const total =
  english.pages.reduce((n, e) => n + pageWords(e), 0) +
  english.articles.reduce((n, e) => n + pageWords(e), 0) +
  Object.values(keyWords).reduce((a, b) => a + b, 0);

const rows = [],
  serious = [];
for (const L of LANGS.filter((l) => !l.source)) {
  const c = langs[L.code],
    w = words(L, c.strings, english.strings);
  const side = (kind, list, found) => {
    const tr = list.filter((e) => found.has(kind === "pages" ? e.name : e.slug));
    const old = tr.filter((e) => !found.get(kind === "pages" ? e.name : e.slug).current);
    return { tr, old, missing: list.filter((e) => !tr.includes(e)) };
  };
  const pages = side("pages", english.pages, c.pages),
    articles = side("articles", english.articles, c.articles);
  const problems = [];
  for (const found of [c.pages, c.articles])
    for (const t of found.values()) {
      const r = compare(parts(t.en.text)[1], t.body, t.en.meta, t.meta);
      for (const p of r.problems) problems.push(`${t.file} ${p}${r.serious.includes(p) ? " (so it is not built)" : ""}`);
      if (r.serious.length) serious.push(t.file);
    }
  for (const b of w.broken) problems.push(`i18n/${L.code}/site.json: ${b} (the English is used)`);
  for (const k of w.extra)
    problems.push(`i18n/${L.code}/site.json: ${k} is not a key the English has, or a form ${L.english} does not use`);
  for (const o of c.orphans) problems.push(`${o} has no English page of that name`);
  // the words done: current pages and articles, and the keys translated without a flaw (a word that changes with a
  // number counts once it has every form the language needs)
  const brokenKeys = new Set(w.broken.map((b) => b.split(" ")[0]));
  const doneKeys = Object.keys(english.strings).filter((k) => {
    const base = k.replace(/\.(zero|one|two|few|many|other)$/, "");
    return !w.missing.includes(base) && !brokenKeys.has(k) && !w.missing.includes(k);
  });
  const done =
    [...pages.tr, ...articles.tr].filter((e) => !pages.old.includes(e) && !articles.old.includes(e)).reduce((n, e) => n + pageWords(e), 0) +
    doneKeys.reduce((n, k) => n + keyWords[k], 0);
  rows.push({ L, pages, articles, w, problems, share: done / total });
}

const pct = (x) => (x >= 1 ? "100%" : x > 0 && x < 0.01 ? "<1%" : Math.floor(x * 100) + "%");
const of = (s, all) => `${s.tr.length}/${all}${s.old.length ? ` (${s.old.length} old)` : ""}`;
if (!one) {
  const table = [
    ["", "pages", "articles", "site.json", "done"],
    ...rows.map((r) => [
      `${r.L.code}  ${r.L.english}`,
      of(r.pages, english.pages.length),
      of(r.articles, english.articles.length),
      `${r.w.total - r.w.missing.length - new Set(r.w.broken.map((b) => b.split(" ")[0])).size}/${r.w.total}`,
      pct(r.share),
    ]),
  ];
  const widths = table[0].map((_, i) => Math.max(...table.map((r) => r[i].length)));
  for (const r of table) console.log(r.map((c, i) => (i ? c.padStart(widths[i]) : c.padEnd(widths[i]))).join("   "));
  console.log("\n(old: made from English that has changed since. They still go out. npm run i18n -- <code> lists them.)");
} else {
  const r = rows.find((x) => x.L.code === one || x.L.path === one || x.L.bcp47 === one);
  if (!r) throw new Error(`no web language called ${one}: ${rows.map((x) => x.L.code).join(", ")}`);
  const list = (title, items) => items.length && console.log(`\n${title} (${items.length}):\n${items.map((x) => "  " + x).join("\n")}`);
  console.log(`${r.L.english}, ${r.L.name}: ${pct(r.share)} of the site's words`);
  list(
    "Out of date: the English changed since they were made",
    [...r.pages.old, ...r.articles.old].map((e) => e.file),
  );
  list(
    "Pages not translated yet",
    r.pages.missing.map((e) => e.file),
  );
  list(
    "Articles not translated yet",
    r.articles.missing.map((e) => e.file),
  );
  list("Words in site.json not translated yet", r.w.missing);
  list("Problems", r.problems);
}
if (!one) {
  const all = rows.flatMap((r) => r.problems);
  if (all.length) console.log(`\nProblems (${all.length}):\n${all.map((x) => "  " + x).join("\n")}`);
}
process.exitCode = serious.length ? 1 : 0;
