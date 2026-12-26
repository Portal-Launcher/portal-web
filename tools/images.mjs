// Turns finished captures (tools/capture) into what the site serves: src/img for the English, src/img/<code> for
// every other language, and src/images.json, which says how large each one is ("home", and "de/home" in German).
//   node tools/images.mjs <captures> [code…]     every language that has a folder in <captures>, or only these
//   node tools/images.mjs --worlds <folder>      the paintings (w-*), from cherry.png, copper.png and so on
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const here = dirname(fileURLToPath(import.meta.url)),
  img = join(here, "../src/img"),
  list = join(here, "../src/images.json"),
  sizes = {},
  K = 2.5; // picture pixels per launcher pixel

// Close-ups, in launcher pixels: the capture they are cut from, and where, from the boxes the launcher gave for things
// in it. So a cut sits right in every language, however long its words are.
const grow = (b, n) => ({ x: b.x - n, y: b.y - n, w: b.w + 2 * n, h: b.h + 2 * n });
export const cuts = {
  "p-crash": ["crash", (b) => b.overviewAttention],
  "p-mods": ["content", ({ updatesStrip: s }) => ({ x: s.x - 14, y: s.y - 14, w: s.w + 28, h: 900 - s.y + 14 })],
  "p-update": ["update", (b) => b.packUpdateNow],
  "p-share": ["share", (b) => b.sharePush],
  "p-palette": ["palette", (b) => b.paletteInput],
  "c-play": ["home", ({ homeHero: h }) => ({ x: h.x + 10, y: h.y + h.h - 10 - 310, w: 620, h: 310 })],
  "c-library": ["library", ({ cardRow: r }) => ({ x: r.x - 1, y: r.y - 6, w: 898, h: 449 })],
  "c-skins": ["wardrobe", ({ skinList: s }) => ({ x: s.x + 10, y: s.y + 3, w: 492, h: 246 })],
  "c-install": ["browse", ({ discoverList: l }) => ({ x: l.x - 12, y: l.y - 176, w: l.w + 24, h: (l.w + 24) / 2 })],
  "c-rows": ["playing", ({ friendLead: l }) => ({ x: 86, y: l.y - 12, w: 860, h: 430 })],
  "c-join": ["playing", ({ friendLead: l }) => ({ x: 86, y: l.y + 86, w: 664, h: 332 })],
  "c-shared": ["shared", ({ sharedWithFriends: s }) => ({ x: s.x - 8, y: s.y + 78, w: s.w + 16, h: (s.w + 16) / 2 })],
  "c-crash": ["crash", ({ overviewAttention: a }) => ({ x: a.x - 14, y: a.y + a.h + 14 - 364, w: 728, h: 364 })],
  "c-version": ["update", (b) => grow(b.packUpdateNow, -9)],
  "c-push": ["push", (b) => b.sharePush],
  "c-create": ["create", (b) => ({ ...b.createName, h: b.createName.w / 2 })],
  "c-memory": ["slider", ({ memoryRow: m }) => ({ x: m.x - 12, y: m.y - 40, w: m.w + 24, h: (m.w + 24) / 2 })],
  "c-update": ["strip", ({ updatesStrip: s }) => ({ x: s.x - 12, y: s.y - 14, w: s.w + 24, h: 760 - s.y + 14 })],
  "c-move": ["import", ({ importList: l }) => grow(l, 6)],
};
const FULL = ["home", "library", "discover", "wardrobe", "content", "worlds", "friends", "settings", "setup", "create", "crash"],
  LARGE = ["home", "library", "discover", "wardrobe", "content", "friends"],
  LOOKS = ["dark", "light"].flatMap((t) =>
    ["portal", "cherry", "copper", "glowstone", "prismarine", "diamond", "lapis"].map((a) => `look-${t}-${a}`),
  );
// Every picture of the launcher, by name. test/pictures.test.mjs holds every language to it.
export const NAMES = [...FULL, ...Object.keys(cuts)].flatMap((n) => [n, n + "-light"]).concat(LOOKS);
// Widths and quality. The English also goes to large screens at twice the size; the others keep to what a page shows
// on an ordinary and a sharp screen, or eight more languages would be eight times as much to keep. The webp is for a
// browser without avif, and in English also what a link to the whole picture opens.
const plan = (name, english) => {
  const base = name.replace(/-light$/, ""),
    large = LARGE.includes(base);
  if (name.startsWith("look-")) return { widths: english ? [1600, 960] : [1280], q: english ? 48 : 46, webp: 0 };
  if (FULL.includes(base))
    return english
      ? { widths: large ? [2400, 1600, 960] : [1600, 960], q: 52, webp: 1600 }
      : { widths: large ? [1920, 960] : [1440, 800], q: 48, webp: 800 };
  if (base === "p-mods") return english ? { widths: [2300, 1500, 900], q: 52, webp: 1500 } : { widths: [1920, 960], q: 48, webp: 960 };
  return english ? { widths: [1600, 1000, 600], q: 52, webp: 1200 } : { widths: [1200, 640], q: 48, webp: 640 };
};
async function emit(at, name, picture, { widths, q, webp }) {
  const { data, info } = await picture.png().toBuffer({ resolveWithObject: true }),
    key = at + name;
  const fits = widths.filter((w) => w < info.width);
  // one that is smaller than the largest size is kept whole
  const use = fits.length === widths.length ? fits : [info.width, ...fits];
  sizes[key] = { w: info.width, h: info.height, widths: use };
  for (const w of use)
    await sharp(data)
      .resize(w)
      .avif({ quality: q, effort: at ? 7 : 5, chromaSubsampling: "4:4:4" })
      .toFile(join(img, `${key}-${w}.avif`));
  if (webp)
    await sharp(data)
      .resize(Math.min(webp, info.width))
      .webp({ quality: at ? 70 : 80, effort: 6 })
      .toFile(join(img, `${key}.webp`));
}
// What one language's captures hold: name-theme → file, and the boxes by the capture they belong to.
function captured(folder) {
  const shots = {},
    boxes = {};
  for (const set of readdirSync(folder)) {
    const results = join(folder, set, "results.json");
    if (!existsSync(results)) continue;
    for (const f of readdirSync(join(folder, set))) if (f.endsWith(".png")) shots[f.slice(0, -4)] = join(folder, set, f);
    for (const s of JSON.parse(readFileSync(results, "utf8")).steps ?? []) {
      if (s.cmd !== "box") continue;
      const [shot, what] = s.name.split("/");
      (boxes[shot] ??= {})[what] = JSON.parse(s.value);
    }
  }
  return { shots, boxes };
}
async function language(folder, code) {
  const at = code === "en_US" ? "" : code + "/",
    { shots, boxes } = captured(join(folder, code)),
    missing = [];
  mkdirSync(join(img, at), { recursive: true });
  // out with what was there: a picture that is gone, or at another width
  const mine = NAMES.map((n) => at + n);
  for (const f of readdirSync(join(img, at))) {
    const name = f.replace(/(-\d+)?\.(avif|webp)$/, "");
    if (at ? f.includes(".") : mine.includes(name)) rmSync(join(img, at, f));
  }
  for (const k of Object.keys(sizes)) if (at ? k.startsWith(at) : mine.includes(k)) delete sizes[k];
  let bytes = 0;
  const one = async (name) => {
    const light = name.endsWith("-light"),
      base = light ? name.slice(0, -6) : name,
      [shot, where] = name.startsWith("look-") ? [name] : [...(cuts[base] ?? [base])],
      file = shots[name.startsWith("look-") ? name : `${shot}-${light ? "light" : "dark"}`];
    if (!file) return missing.push(name);
    let picture = sharp(file);
    if (where) {
      const { width, height } = await picture.metadata(),
        b = where(boxes[shot] ?? {});
      if (!(b?.w > 0)) return missing.push(name + " (the launcher did not say where it is)");
      const left = Math.max(0, Math.round(b.x * K)),
        top = Math.max(0, Math.round(b.y * K));
      picture = picture.extract({
        left,
        top,
        width: Math.min(width - left, Math.round(b.w * K)),
        height: Math.min(height - top, Math.round(b.h * K)),
      });
    }
    await emit(at, name, picture, plan(name, !at));
  };
  for (let i = 0; i < NAMES.length; i += 4) await Promise.all(NAMES.slice(i, i + 4).map(one));
  for (const f of readdirSync(join(img, at))) {
    const p = join(img, at, f);
    if (statSync(p).isFile()) bytes += statSync(p).size;
  }
  console.log(code, NAMES.length - missing.length, "pictures,", (bytes / 1048576).toFixed(1), "MB in its folder");
  for (const m of missing) console.log("  missing:", m);
  return missing.length;
}
export async function images(folder, codes) {
  read();
  let gone = 0;
  for (const code of codes?.length ? codes : readdirSync(folder).filter((f) => statSync(join(folder, f)).isDirectory()))
    gone += await language(resolve(folder), code);
  save();
  return gone;
}
// The paintings and the English first, then each language, in one steady order.
function read() {
  for (const k of Object.keys(sizes)) delete sizes[k];
  Object.assign(sizes, JSON.parse(readFileSync(list, "utf8")));
}
function save() {
  const keys = Object.keys(sizes).sort((a, b) => a.includes("/") - b.includes("/") || (a < b ? -1 : 1));
  writeFileSync(list, JSON.stringify(Object.fromEntries(keys.map((k) => [k, sizes[k]])), null, 1) + "\n");
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [first, ...rest] = process.argv.slice(2);
  if (first === "--worlds") {
    read();
    for (const key of ["cherry", "copper", "nether", "winter", "end", "castle", "portal"])
      await emit("", "w-" + key, sharp(join(rest[0], key + ".png")), { widths: [1672, 1120, 720], q: 50, webp: 1672 });
    save();
  } else if (await images(first, rest)) process.exitCode = 1;
}
