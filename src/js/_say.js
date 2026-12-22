// What a script says, in the page's own language. The build puts the words in (build.mjs, "speaking"): t("key")
// becomes the words for key from i18n/<language>/site.json, and plural("key", n) every form of a word that changes
// with a number that the language has. So a page fetches nothing to speak, and what is left here only fills them in.
//   t(words, a, b)       the words, with a for %1 and b for %2
//   plural(forms, n)     the form for n, with n written the language's way for %1
//   at("/download")      the address of a page in this page's language, where it has one
export const t = (s, ...a) => s.replace(/%(\d)/g, (m, i) => String(a[i - 1] ?? m));
let rules;
export const plural = (forms, n) => t(forms[(rules ??= new Intl.PluralRules(LANG)).select(n)] ?? forms.other, n.toLocaleString(LANG));
export const at = (p) => AT[p] ?? p;
