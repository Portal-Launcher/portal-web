// Latin subsets of the launcher's own fonts.   node tools/fonts.mjs <launcher repo>/launcher/qml/Portal/fonts
// Inter is the exception: the launcher ships it as one file a weight, and a page wants all three weights
// on its first screen. So the site takes Inter's variable font (the same typeface, from the
// @fontsource-variable/inter package) and keeps the weights it uses, 400 to 600, in one small file.
//
// Russian pages also get Cyrillic, in files of their own that only those pages load (src/css/_lang.css):
// Inter's and JetBrains Mono's own Cyrillic, and, for the headings, Oswald. Anton has no Cyrillic, and Oswald is
// the nearest typeface that does: the same designer, Vernon Adams, drew Anton from it, so at 700 it is the same
// tall, narrow gothic, a little lighter. Russian headings set all of their letters in it, Latin ones too, so a
// heading that names Minecraft is one typeface rather than two. Chinese, Japanese and Korean use the system's own
// fonts: a web font for them is megabytes.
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
// Russian, and the Cyrillic of Ukrainian and Belarusian names it may quote: U+0400 to U+045F, Ґ, Ү, and №
let cyrillic = "№ҐґҮү";
for (let i = 0x400; i < 0x460; i++) cyrillic += String.fromCharCode(i);
{
  const pkg = (p) => join(dirname(fileURLToPath(import.meta.url)), "../node_modules", p);
  for (const [name, file, chars, opts] of [
    [
      "Inter-Cyrillic",
      pkg("@fontsource-variable/inter/files/inter-cyrillic-wght-normal.woff2"),
      cyrillic,
      { variationAxes: { wght: { min: 400, max: 600 } } },
    ],
    ["JetBrainsMono-Medium-Cyrillic", join(from, "JetBrainsMono-Medium.ttf"), cyrillic, {}],
    ["Oswald-Bold-Cyrillic", pkg("@fontsource/oswald/files/oswald-cyrillic-700-normal.woff2"), cyrillic + "«»–—…", {}],
    ["Oswald-Bold-Latin", pkg("@fontsource/oswald/files/oswald-latin-700-normal.woff2"), text, {}],
  ]) {
    const b = await subset(readFileSync(file), chars, { targetFormat: "woff2", noLayoutClosure: true, ...opts });
    writeFileSync(join(out, name + ".woff2"), b);
    console.log(name, b.length >> 10, "KB");
  }
}
