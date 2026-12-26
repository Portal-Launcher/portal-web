// What a script says, in the page's own language. The build puts the words in (build.mjs, "speaking"): t("key")
// becomes the words for key from i18n/<language>/site.json, and plural("key", n) every form of a word that changes
// with a number that the language has. So a page fetches nothing to speak, and what is left here only fills them in.
//   t(words, a, b)       the words, with a for %1 and b for %2
//   plural(forms, n)     the form for n, with n written the language's way for %1. plural(forms, n, "3,2", b) writes it so
//                        instead, and has b for %2
//   mixed(words, el)     the words as a list for h(), with an element (a bold name, a link) where the language has its %1
//   listed(names)        "Robin, Ari and Kai"
//   dated(date)          a date the browser wrote, with the first of a month as French and Portuguese write it
//   region()             whose dates and numbers: the page's language, as the reader's own country writes it
//   at("/download")      the address of a page in this page's language, where it has one
// ("23. Dez." ends in a stop already: a sentence that ends with it gets no second one)
export const t = (s, ...a) =>
  s.replace(/%(\d)(\.(?!\.))?/g, (m, i, stop = "") => {
    const words = String(a[i - 1] ?? `%${i}`);
    return stop && words.endsWith(".") ? words : words + stop;
  });
const FIRST = { fr: "1er", pt: "1º" }[LANG.slice(0, 2)];
export const dated = (date) => (FIRST ? date.replace(/(^|[\s–])1(?=[\s–])/gu, `$1${FIRST}`) : date);
let rules, ours;
export const plural = (forms, n, shown = n.toLocaleString(region()), ...more) =>
  t(forms[(rules ??= new Intl.PluralRules(LANG)).select(n)] ?? forms.other, shown, ...more);
export const mixed = (s, ...a) =>
  s
    .split(/(%\d)/)
    .map((x) => (/^%\d$/.test(x) && x[1] <= a.length ? a[x[1] - 1] : x))
    .filter((x) => x !== "");
export const listed = (names) => new Intl.ListFormat(region()).format(names);
export const region = () =>
  (ours ??=
    navigator.languages?.find((l) => {
      try {
        const [a, b] = [l, LANG].map((x) => new Intl.Locale(x).maximize());
        return a.language === b.language && a.script === b.script;
      } catch {
        // not a language's name
        return false;
      }
    }) ?? LANG);
export const at = (p) => AT[p] ?? p;
