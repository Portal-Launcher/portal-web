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
export const norm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/['\u2019]/g, "")
    .replace(/[a-z0-9]+/g, stem);
export const prep = (it) => ({
  ...it,
  n: {
    t: norm(it.t),
    d: norm((it.d ?? "") + " " + (it.sec ?? "")),
    k: String(it.k ?? "")
      .split(String(it.k ?? "").includes(",") ? "," : /\s+/)
      .map((x) => norm(x).trim())
      .filter(Boolean),
    h: (it.h ?? []).map((x) => norm(x[0])),
    x: norm(it.x),
  },
});

// Every word has to be found. A title counts for most, then a keyword, a heading, the description, the text.
// An entry whose title or keyword is the whole of what was typed goes to the top.
export function score(it, words, whole) {
  let sum = 0;
  const { t, d, k, h, x } = it.n;
  for (const w of words) {
    const at = new RegExp("(^|[^a-z0-9])" + w.replace(/[^\w]/g, "\\$&"));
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
