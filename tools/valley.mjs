// Turns the matched paintings of Cherry Valley into what the home page draws from (src/valley).
//   node tools/valley.mjs <paintings> [out]
// The paintings are one view, lined up to the pixel: sunset, dusk, night, dawn (every lamp off), lit (night, every
// lamp on), depth (white is near), mask (blue water, red sky) and panes.png (white glass).
//   sunset dusk night dawn, and -tall : the valley; -tall holds only its right side, for phones
//   lamps                             : the light the lamps add (lit - night, linear, kept as its square root)
//   map                               : r depth, g water, b sky (and, at three eighths, window glass)
//   who                               : whose lamp lights a spot; left half r you, g Novaa, b KelpForest; right half r brickmason_
import { mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
sharp.concurrency(3);
const src = process.argv[2],
  out = process.argv[3] ?? join(dirname(fileURLToPath(import.meta.url)), "../src/valley"),
  W = 2880,
  H = 1620,
  TALL = [0.4, 1152, 1080]; // where it starts across the painting, and its size
mkdirSync(out, { recursive: true });
const raw = (b, channels, width = W, height = H) => sharp(b, { raw: { width, height, channels } }),
  lin = Float32Array.from({ length: 256 }, (_, v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)),
  soft = (a, b, x) => ((x = Math.min(1, Math.max(0, (x - a) / (b - a)))), x * x * (3 - 2 * x)),
  say = (f) => console.log(f, (statSync(join(out, f)).size >> 10) + "K");
async function both(name, make, quality) {
  const avif = { quality, effort: 4, chromaSubsampling: "4:4:4" };
  await make()
    .avif(avif)
    .toFile(join(out, name + ".avif"));
  say(name + ".avif");
  const big = await make()
    .resize(Math.round((TALL[2] * 16) / 9), TALL[2])
    .png({ compressionLevel: 1 })
    .toBuffer();
  await sharp(big)
    .extract({ left: Math.round(((TALL[2] * 16) / 9) * TALL[0]), top: 0, width: TALL[1], height: TALL[2] })
    .avif(avif)
    .toFile(join(out, name + "-tall.avif"));
  say(name + "-tall.avif");
}
for (const n of ["sunset", "dusk", "night", "dawn"])
  await both(n, () => sharp(join(src, n + ".jpg")).resize(W, H, { kernel: "lanczos3" }), 50);

const rgb = (n) =>
    sharp(join(src, n + ".jpg"))
      .resize(W, H, { kernel: "lanczos3" })
      .removeAlpha()
      .raw()
      .toBuffer(),
  [n, l] = [await rgb("night"), await rgb("lit")];
// light counts where it is warm over an area: leaves that only came out a little different average out to nothing
const warm = Buffer.alloc(W * H);
for (let i = 0; i < W * H; i++) {
  const d = [0, 1, 2].map((c) => lin[l[i * 3 + c]] - lin[n[i * 3 + c]]);
  warm[i] = Math.max(0, Math.min(255, 128 + 900 * (Math.min(d[0], d[1] * 1.8) - d[2] * 1.2)));
}
const gate = await raw(warm, 1)
    .blur(W / 320)
    .toColourspace("b-w")
    .raw()
    .toBuffer(),
  lamps = Buffer.alloc(W * H * 3);
for (let i = 0; i < W * H; i++) {
  const k = soft(131, 141, gate[i]);
  for (let c = 0; c < 3; c++)
    lamps[i * 3 + c] = Math.min(255, Math.round(255 * Math.sqrt(k * Math.max(0, lin[l[i * 3 + c]] - lin[n[i * 3 + c]]))));
}
await both("lamps", () => raw(lamps, 3), 62);

const mw = 1280,
  mh = 720,
  d = await sharp(join(src, "depth.jpg")).resize(mw, mh).greyscale().toColourspace("b-w").raw().toBuffer(),
  m = await sharp(join(src, "mask.jpg")).resize(mw, mh).removeAlpha().raw().toBuffer(),
  glass = await sharp(join(src, "panes.png")).resize(mw, mh).greyscale().toColourspace("b-w").raw().toBuffer(),
  map = Buffer.alloc(mw * mh * 3);
for (let i = 0; i < mw * mh; i++) {
  // depth in 64 steps is finer than anybody can see here, and packs far smaller
  map[i * 3] = Math.round(d[i] / 4) * 4;
  map[i * 3 + 1] = m[i * 3 + 2] > m[i * 3] + 100 ? 255 : 0;
  map[i * 3 + 2] = m[i * 3] > m[i * 3 + 2] + 100 ? 255 : glass[i] > 70 ? 96 : 0;
}
await raw(map, 3, mw, mh).webp({ lossless: true, effort: 6 }).toFile(join(out, "map.webp"));
say("map.webp");

// whose light is where, as boxes on a 1360 x 765 picture; the nearest box owns a spot, with a short soft border
const YOU = 0,
  NOVAA = 1,
  KELP = 2,
  BRICK = 3,
  JUNIPER = 4,
  AREAS = [
    [YOU, 806, 385, 985, 520],
    [YOU, 1050, 420, 1100, 520],
    [YOU, 790, 540, 1100, 765],
    [NOVAA, 640, 380, 780, 530],
    [NOVAA, 560, 531, 784, 765],
    [KELP, 1008, 330, 1060, 400],
    [KELP, 1095, 300, 1200, 400],
    [BRICK, 928, 230, 1002, 362],
    [JUNIPER, 880, 325, 922, 362],
  ],
  sw = 340,
  sh = 191,
  who = Buffer.alloc(sw * 2 * sh * 3);
for (let y = 0; y < sh; y++)
  for (let x = 0; x < sw; x++) {
    const px = (x + 0.5) * 4,
      py = (y + 0.5) * 4.005,
      near = [1e9, 1e9, 1e9, 1e9, 1e9];
    for (const [k, a, b, c, e] of AREAS) near[k] = Math.min(near[k], Math.hypot(Math.max(a - px, 0, px - c), Math.max(b - py, 0, py - e)));
    const min = Math.min(...near),
      ws = near.map((v) => Math.exp(-(v - min) / 3)),
      all = ws.reduce((p, q) => p + q),
      p = (y * sw * 2 + x) * 3;
    for (let c = 0; c < 3; c++) who[p + c] = Math.round((255 * ws[c]) / all);
    who[p + sw * 3] = Math.round((255 * ws[BRICK]) / all);
  }
await raw(who, 3, sw * 2, sh)
  .webp({ lossless: true })
  .toFile(join(out, "who.webp"));
say("who.webp");
