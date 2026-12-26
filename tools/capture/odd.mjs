// Finds a picture that looks different from the same one in the other languages: art that had not loaded yet, a panel
// that stayed empty. Words differ in every language, so only something much larger than a line of them counts.
import sharp from "sharp";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const small = (file) => sharp(file).resize(30, 19, { fit: "fill" }).removeAlpha().raw().toBuffer();

// the names of the odd ones, as "de pages/home-dark"
export async function odd(shots, codes) {
  const found = [];
  if (codes.length < 3) return found;
  const [first] = codes;
  for (const set of readdirSync(join(shots, first)))
    for (const file of readdirSync(join(shots, first, set)).filter((f) => f.endsWith(".png"))) {
      const seen = {};
      for (const c of codes) {
        const path = join(shots, c, set, file);
        if (existsSync(path)) seen[c] = await small(path);
      }
      const all = Object.values(seen);
      const middle = all[0].map((_, i) => all.map((b) => b[i]).sort((a, b) => a - b)[all.length >> 1]);
      for (const [c, b] of Object.entries(seen)) {
        const off = b.map((v, i) => Math.abs(v - middle[i]));
        const cells = Array.from({ length: off.length / 3 }, (_, i) => Math.max(off[3 * i], off[3 * i + 1], off[3 * i + 2]));
        if (cells.filter((v) => v > 28).length > 6 || Math.max(...cells) > 90) found.push(`${c} ${set}/${file.slice(0, -4)}`);
      }
    }
  return found;
}
