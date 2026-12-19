// Turns launcher captures and world pictures into what the site serves.
//   node tools/images.mjs <captures> <worlds>
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const [cap, worlds] = process.argv.slice(2),
  here = dirname(fileURLToPath(import.meta.url)),
  out = join(here, "../src/img");
// ADD=1 keeps what is there and only makes the pictures that are missing (a new capture, say).
const add = !!process.env.ADD;
if (!add) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const K = (await sharp(join(cap, "home.png")).metadata()).width / 1440; // capture pixels per launcher pixel
const sizes = add ? JSON.parse(readFileSync(join(here, "../src/images.json"), "utf8")) : {};
let total = 0;
async function emit(name, img, widths, { q = 52, effort = 5, webp = true } = {}) {
  img = await img;
  if (!img || (add && sizes[name])) return;
  const { data, info } = await img.png().toBuffer({ resolveWithObject: true });
  sizes[name] = { w: info.width, h: info.height, widths: widths.filter((w) => w <= info.width) };
  if (!sizes[name].widths.length) sizes[name].widths = [info.width];
  for (const w of sizes[name].widths) {
    const r = sharp(data).resize(w);
    const a = join(out, `${name}-${w}.avif`);
    await r.clone().avif({ quality: q, effort, chromaSubsampling: "4:4:4" }).toFile(a);
    total += statSync(a).size;
    if (webp && w === (sizes[name].widths.find((x) => x >= 1200) ?? sizes[name].widths.at(-1)))
      await r
        .clone()
        .webp({ quality: 80 })
        .toFile(join(out, `${name}.webp`));
  }
  console.log(
    name,
    info.width + "x" + info.height,
    sizes[name].widths.map((w) => w + ":" + (statSync(join(out, `${name}-${w}.avif`)).size >> 10) + "K").join(" "),
  );
}
// Nudges each side of a rough rectangle (1x pixels) onto the panel edge it is nearest to.
async function panel(shot, [x, y, w, h], slack = 9) {
  if (!existsSync(join(cap, shot + ".png"))) return null;
  const src = join(cap, shot + ".png"),
    { data, info } = await sharp(src).greyscale().raw().toBuffer({ resolveWithObject: true });
  const W = info.width,
    H = info.height,
    at = (px, py) => data[py * W + px];
  const side = (guess, from, to, vertical, inward) => {
    let best = -1,
      where = guess;
    for (let p = guess - slack * 2; p <= guess + slack * 2; p++) {
      if (p < 2 || p >= (vertical ? W : H) - 2) continue;
      let d = 0;
      for (let k = from; k < to; k += 5) d += Math.abs(vertical ? at(p, k) - at(p - 1, k) : at(k, p) - at(k, p - 1));
      if (d > best) {
        best = d;
        where = p;
      }
    }
    return where;
  };
  const x2 = Math.round((x + w) * K),
    y2 = Math.round((y + h) * K),
    my = [(y + h * 0.25) * K, (y + h * 0.75) * K],
    mx = [(x + w * 0.25) * K, (x + w * 0.75) * K];
  const l = side(Math.round(x * K), my[0] | 0, my[1] | 0, true),
    r = side(x2, my[0] | 0, my[1] | 0, true),
    t = side(Math.round(y * K), mx[0] | 0, mx[1] | 0, false),
    b = side(y2, mx[0] | 0, mx[1] | 0, false);
  return sharp(src).extract({ left: l, top: t, width: r - l, height: b - t });
}
const shot = (name, box) => {
  if (!existsSync(join(cap, name + ".png"))) return null;
  const s = sharp(join(cap, name + ".png"));
  return box
    ? s.extract({
        left: Math.round(box[0] * K),
        top: Math.round(box[1] * K),
        width: Math.round(box[2] * K),
        height: Math.round(box[3] * K),
      })
    : s;
};
const W = [2400, 1600, 960];
// each launcher picture twice: as it is in the dark theme, and (name-light) in the light one
for (const L of ["", "-light"]) {
  await emit("home" + L, shot("home" + L), W);
  await emit("library" + L, shot("library" + L), W);
  await emit("discover" + L, shot("discover" + L), W);
  await emit("wardrobe" + L, shot("wardrobe" + L), W);
  await emit("content" + L, shot("inst-content" + L), W);
  await emit("worlds" + L, shot("inst-worlds" + L), [1600, 960]);
  await emit("friends" + L, shot("friends" + L), W);
  await emit("settings" + L, shot("settings-appearance" + L), [1600, 960]);
  await emit("setup" + L, shot("setup-1" + L), [1600, 960]);
  await emit("import" + L, shot("import" + L), [1600, 960]);
  await emit("create" + L, shot("create" + L), [1600, 960]);
  await emit("crash" + L, shot("crash" + L), [1600, 960]);
}
for (const tone of ["dark", "light"])
  for (const key of ["portal", "cherry", "copper", "glowstone", "prismarine", "diamond", "lapis"])
    await emit(`look-${tone}-${key}`, shot(`home-${tone}-${key}`), [1600, 960], { q: 48, webp: false });
for (const L of ["", "-light"]) {
  await emit("p-crash" + L, await panel("crash" + L, [265, 349, 700, 262]), [1400, 800]);
  await emit("p-mods" + L, shot("inst-content" + L, [251, 432, 1175, 450]), [2300, 1500, 900]);
  await emit("p-update" + L, await panel("pack-update" + L, [400, 255, 638, 388]), [1276, 800]);
  await emit("p-share" + L, await panel("share" + L, [341, 86, 759, 726]), [1400, 800]);
  await emit("p-palette" + L, await panel("palette" + L, [411, 126, 618, 748]), [1236, 800]);
  await emit("p-friends" + L, shot("friends" + L, [250, 186, 750, 396]), [1500, 900]);
  // the import step without the empty window round it
  await emit("p-import" + L, shot("import" + L, [196, 168, 1048, 720]), [1600, 1048, 700]);
}
const W2 = [1672, 1120, 720];
for (const key of ["cherry", "copper", "nether", "winter", "end", "ocean", "castle", "sky", "jungle", "cave", "portal"])
  await emit("w-" + key, sharp(join(worlds, key + ".png")), W2, { q: 50 });
writeFileSync(join(here, "../src/images.json"), JSON.stringify(sizes, null, 1) + "\n");
console.log("avif total", (total >> 20) + " MB");
