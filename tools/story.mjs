// The pictures the opening story needs: the still for a browser that cannot draw the valley, and the
// pieces of the launcher held up in front of it, cut from one evening's captures (steps-night.json).
//   node tools/story.mjs <paintings> [captures]
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const [paint, cap] = process.argv.slice(2),
  here = dirname(fileURLToPath(import.meta.url)),
  list = join(here, "../src/images.json"),
  sizes = JSON.parse(readFileSync(list, "utf8"));
async function emit(name, img, widths, q) {
  const { data, info } = await img.png().toBuffer({ resolveWithObject: true }),
    use = widths.filter((w) => w <= info.width);
  sizes[name] = { w: info.width, h: info.height, widths: use.length ? use : [info.width] };
  for (const w of sizes[name].widths)
    await sharp(data)
      .resize(w)
      .avif({ quality: q, effort: 5, chromaSubsampling: "4:4:4" })
      .toFile(join(here, `../src/img/${name}-${w}.avif`));
  await sharp(data)
    .resize(sizes[name].widths.find((w) => w >= 1000) ?? info.width)
    .webp({ quality: 80 })
    .toFile(join(here, `../src/img/${name}.webp`));
  console.log(
    name,
    info.width + "x" + info.height,
    sizes[name].widths.map((w) => w + ":" + (statSync(join(here, `../src/img/${name}-${w}.avif`)).size >> 10) + "K").join(" "),
  );
}
// the stills are photographs of the live scene, so they are the same night: everybody in, only you, everybody but you
await emit("valley-night", sharp(join(paint, "night-all.png")), [2400, 1600, 960], 48);
await emit("valley-you", sharp(join(paint, "night-you.png")), [1600], 48);
await emit("valley-without", sharp(join(paint, "night-without.png")), [1600], 48);
// what a slow connection sees before the paintings are there
await sharp(join(paint, "sunset.jpg")).resize(960).avif({ quality: 46, effort: 6 }).toFile(join(here, "../src/img/valley-first-960.avif"));
if (cap) {
  // name: [capture, x, y, width, height] in launcher pixels; two more numbers leave out the empty middle of a row
  const cuts = JSON.parse(readFileSync(join(here, "story.json"), "utf8"));
  for (const [name, [shot, x, y, w, h, from, to]] of Object.entries(cuts)) {
    // a p- name is a cut the site already has (images.mjs), to be cut closer; its launcher width is known
    const had = { "p-import": 1048 }[shot],
      src = sharp(had ? join(here, `../src/img/${shot}-${sizes[shot].widths[0]}.avif`) : join(cap, shot + ".png")),
      k = (await src.metadata()).width / (had ?? (Number(/-(\d{3,4})$/.exec(shot)?.[1]) || 1440)); // crash-540: taken in a window 540 wide
    const part = (a, b) =>
      src
        .clone()
        .extract({ left: Math.round((x + a) * k), top: Math.round(y * k), width: Math.round((b - a) * k), height: Math.round(h * k) });
    let img = part(0, w),
      wide = w;
    if (to) {
      wide = w - (to - from);
      const [l, r] = await Promise.all([part(0, from).png().toBuffer(), part(to, w).png().toBuffer()]);
      img = sharp({
        create: { width: Math.round(from * k) + Math.round((w - to) * k), height: Math.round(h * k), channels: 3, background: "#000" },
      }).composite([
        { input: l, left: 0, top: 0 },
        { input: r, left: Math.round(from * k), top: 0 },
      ]);
    }
    await emit(name, img, [Math.round(wide * k), 1100, 640], 55);
  }
}
writeFileSync(list, JSON.stringify(sizes, null, 1) + "\n");
