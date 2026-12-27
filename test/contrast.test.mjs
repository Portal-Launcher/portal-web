// Every accent, in both themes, against the contrast the site promises:
//   text and the words on a filled button: 4.5 to 1
//   a filled mark that carries meaning (a chart's cells, a switch that is on, the focus ring): 3 to 1
// The numbers are worked out from src/css/_tokens.css, the same way a browser mixes them.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/css/_tokens.css", import.meta.url), "utf8");
const look = readFileSync(new URL("../src/js/_look.js", import.meta.url), "utf8");
// each accent's name is the page's words for it (t("accent.portal")), which are i18n/en_US/site.json's in English
const words = JSON.parse(readFileSync(new URL("../i18n/en_US/site.json", import.meta.url), "utf8"));
const ACCENTS = [...look.matchAll(/(\w+): \[t\("([\w.]+)"\), "(#[0-9a-f]{6})"\]/g)].map((m) => ({ name: words[m[2]], hex: m[3] }));

// ---- colour arithmetic: sRGB, OKLab, and WCAG's contrast ----
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const unlin = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
function toLab([r, g, b]) {
  [r, g, b] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function fromLab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.min(1, Math.max(0, unlin(c))));
}
// color-mix(in oklab, a, b p%): p percent of b
const mix = (a, b, p) => {
  const x = toLab(a),
    y = toLab(b);
  return fromLab(x.map((v, i) => v * (1 - p) + y[i] * p));
};
const lum = (c) => {
  const [r, g, b] = c.map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// ---- the tokens ----
const block = (from) => css.slice(css.indexOf(from)).split("\n}")[0];
const token = (text, name) => text.match(new RegExp(`--${name}: ([^;]+);`))?.[1].trim();
const dark = block(":root {"),
  light = block(':root[data-theme="light"] {');
const amount = (text, name) => {
  const m = token(text, name).match(/color-mix\(in oklab, var\(--accent\), (#[0-9a-f]{3,6}) (\d+)%\)/);
  assert.ok(m, `--${name} is no longer a mix this test can read`);
  const h = m[1].length === 4 ? "#" + [...m[1].slice(1)].map((c) => c + c).join("") : m[1];
  return [rgb(h), m[2] / 100];
};

const WHITE = [1, 1, 1];
const themes = {
  dark: {
    surfaces: ["sunken", "window", "surface", "raised"].map((n) => [n, rgb(token(dark, n))]),
    text: amount(dark, "accent-text"),
    mark: null,
  },
  light: {
    surfaces: ["sunken", "window", "surface", "raised"].map((n) => [n, n === "surface" || n === "raised" ? WHITE : rgb(token(light, n))]),
    text: amount(light, "accent-text"),
    mark: "text",
  },
};

test("there are seven accents", () => assert.equal(ACCENTS.length, 7));

for (const [theme, t] of Object.entries(themes)) {
  for (const { name, hex } of ACCENTS) {
    const accent = rgb(hex),
      text = mix(accent, ...t.text),
      mark = t.mark ? text : accent;
    test(`${theme}, ${name}: accent-coloured text reads on every surface`, () => {
      for (const [s, c] of t.surfaces) assert.ok(ratio(text, c) >= 4.5, `${s}: ${ratio(text, c).toFixed(2)}`);
    });
    test(`${theme}, ${name}: a filled mark stands out from every surface`, () => {
      for (const [s, c] of t.surfaces) assert.ok(ratio(mark, c) >= 3, `${s}: ${ratio(mark, c).toFixed(2)}`);
    });
  }
}
// A filled button is the accent as deep as white words need, or the accent itself with dark words (Theme.button in the launcher).
for (const { name, hex } of ACCENTS) {
  const own = css.indexOf(`:root[data-accent="${hex.slice(1)}"] {`),
    button = own < 0 ? dark : css.slice(own).split("}")[0];
  test(`${name}: the words on a filled button read, at rest, under the pointer and pressed`, () => {
    // only the colour the site starts with has no line of its own
    assert.equal(own < 0, hex === token(dark, "accent"));
    const ink = token(button, "btn-ink") === "#fff" ? WHITE : rgb(token(button, "btn-ink"));
    for (const s of ["btn", "btn-hover", "btn-pressed"]) {
      const r = ratio(ink, rgb(token(button, s)));
      assert.ok(r >= 4.5, `${s}: ${r.toFixed(2)}`);
    }
  });
}
