import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const out = join(dirname(fileURLToPath(import.meta.url)), "../src/static"),
  W = 8,
  H = 28,
  C = 12;
const b2 = (x, y) => (x * 0.5 + y * y * 0.75) % 1,
  b4 = (x, y) => b2(Math.floor(x / 2), Math.floor(y / 2)) * 0.25 + b2(x, y);
for (const [name, flip] of [
  ["dither-top", false],
  ["dither-bottom", true],
]) {
  const px = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = flip ? H - 1 - y : y,
        t = (k + 0.5) / H,
        on = b4(x, k) < t * t * 0.4 + t * 0.6;
      px[(y * W + x) * 4 + 3] = on ? 255 : 0;
    }
  await sharp(px, { raw: { width: W, height: H, channels: 4 } })
    .resize(W * C, H * C, { kernel: "nearest" })
    .png({ palette: true })
    .toFile(join(out, name + ".png"));
}
