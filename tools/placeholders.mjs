// Writes src/css/_ph.css: one rule per picture, giving it its average color to sit on while it loads.
//   node tools/placeholders.mjs
// Run it again after pictures are added or retaken.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const here = dirname(fileURLToPath(import.meta.url)),
  img = join(here, "../src/img");
const images = JSON.parse(readFileSync(join(here, "../src/images.json"), "utf8"));
const hex = (n) => Math.round(n).toString(16).padStart(2, "0");
let css = "/* Made by tools/placeholders.mjs. Do not edit by hand. */\n",
  n = 0;
for (const [name, im] of Object.entries(images)) {
  // one in another language (de/home) wears the color of the English one
  if (name.includes("/")) continue;
  const file = join(img, `${name}-${Math.min(...im.widths)}.avif`);
  if (!existsSync(file)) {
    console.log("missing", name);
    continue;
  }
  const { data } = await sharp(file).resize(1, 1, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  css += `.p-${name}{background-color:#${hex(data[0])}${hex(data[1])}${hex(data[2])}}\n`;
  n++;
}
writeFileSync(join(here, "../src/css/_ph.css"), css);
console.log(n, "pictures");
