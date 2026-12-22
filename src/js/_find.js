// How the search box matches what was typed against a page. No page, no browser: only text in, a number out,
// so it can be tested on its own (test/find.test.mjs).
// People type "crashing", "won't start" and "colour": words are compared without their endings and
// apostrophes, and a few British spellings read as the American ones the site uses.
const SAME = {
  colour: "color",
  licence: "license",
  centre: "center",
  grey: "gray",
  favourite: "favorite",
  datapack: "data pack",
  login: "sign in",
  signin: "sign in",
};
const stem = (w) => {
  w = SAME[w] ?? w;
  if (w.length > 4 && /(sh|ch|x|ss)es$/.test(w)) w = w.slice(0, -2);
  else if (w.length > 4 && w.endsWith("ies")) w = w.slice(0, -3) + "y";
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith("ing")) {
    w = w.slice(0, -3);
    if (/(nn|tt|pp|gg|mm|rr)$/.test(w)) w = w.slice(0, -1);
  }
  return w;
};
// In another language the endings are its own, so they are left alone, but accents are not needed to find a word:
// "telecharger" finds "télécharger", "strasse" finds "Straße" and "еще" finds "ещё". Only Latin letters lose their
// accents. Japanese and Korean marks are part of the letter (が is not か), so those scripts are left as they are.
const plain = (s) =>
  s
    .replace(/ß/g, "ss")
    .replace(/ё/g, "е")
    .normalize("NFD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .normalize("NFC");
export const norm = (s, lang = "en") => {
  s = String(s ?? "")
    .toLowerCase()
    .replace(/['\u2019]/g, "");
  return lang === "en" ? s.replace(/[a-z0-9]+/g, stem) : plain(s);
};
export const prep = (it, lang = "en") => {
  // a page that is not in this language yet is listed in English, and matched the English way
  const n = (s) => norm(s, it.l ?? lang);
  return {
    ...it,
    n: {
      t: n(it.t),
      d: n((it.d ?? "") + " " + (it.sec ?? "")),
      k: String(it.k ?? "")
        .split(/[,\u3001\uff0c\u060c]/.test(String(it.k ?? "")) ? /[,\u3001\uff0c\u060c]/ : /\s+/)
        .map((x) => n(x).trim())
        .filter(Boolean),
      h: (it.h ?? []).map((x) => n(x[0])),
      x: n(it.x),
    },
  };
};

// Every word has to be found. A title counts for most, then a keyword, a heading, the description, the text.
// An entry whose title or keyword is the whole of what was typed goes to the top.
export function score(it, words, whole) {
  let sum = 0;
  const { t, d, k, h, x } = it.n;
  for (const w of words) {
    // where a word starts: after anything that is not a letter or a digit, in any script
    const at = new RegExp("(^|[^\\p{L}\\p{N}])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "u");
    const s = t.startsWith(w)
      ? 14
      : at.test(t)
        ? 10
        : k.includes(w)
          ? 9
          : h.some((y) => at.test(y))
            ? 6
            : at.test(d) || k.some((y) => at.test(y))
              ? 5
              : t.includes(w)
                ? 4
                : at.test(x)
                  ? 2
                  : w.length > 3 && (d.includes(w) || x.includes(w))
                    ? 1
                    : 0;
    if (!s) return 0;
    sum += s;
  }
  return sum + (t === whole || k.includes(whole) ? 20 : 0);
}
