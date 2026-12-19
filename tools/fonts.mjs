// Latin subsets of the launcher's own fonts.   node tools/fonts.mjs <launcher repo>/launcher/qml/Portal/fonts
// Inter is the exception: the launcher ships it as one file a weight, and a page wants all three weights
// on its first screen. So the site takes Inter's variable font (the same typeface, from the
// @fontsource-variable/inter package) and keeps the weights it uses, 400 to 600, in one small file.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import subset from "subset-font";
const from = process.argv[2],
  out = join(dirname(fileURLToPath(import.meta.url)), "../src/fonts");
let text = "";
for (let i = 32; i < 127; i++) text += String.fromCharCode(i);
for (let i = 160; i < 256; i++) text += String.fromCharCode(i);
text += "–—‘’“”•…→←↑↓×·€™✓";
for (const f of ["Anton-Regular", "JetBrainsMono-Medium"]) {
  const b = await subset(
    readFileSync(join(from, f + ".ttf")),
    f.startsWith("Anton")
      ? text.slice(0, 95) + "ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜ’–…"
      : f.startsWith("Jet")
        ? text.slice(0, 95) + "·→←↑↓–…×"
        : text,
    { targetFormat: "woff2", noLayoutClosure: true },
  );
  writeFileSync(join(out, f + ".woff2"), b);
  console.log(f, b.length >> 10, "KB");
}
{
  const from = join(
    dirname(fileURLToPath(import.meta.url)),
    "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  );
  const b = await subset(readFileSync(from), text, {
    targetFormat: "woff2",
    noLayoutClosure: true,
    variationAxes: { wght: { min: 400, max: 600 } },
  });
  writeFileSync(join(out, "Inter.woff2"), b);
  console.log("Inter (400 to 600)", b.length >> 10, "KB");
}
