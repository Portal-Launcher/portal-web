// The stills of the valley, for a browser that cannot draw it.
//   node tools/story.mjs <paintings>
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const [paint] = process.argv.slice(2),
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
writeFileSync(list, JSON.stringify(sizes, null, 1) + "\n");
