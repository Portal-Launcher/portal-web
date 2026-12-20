// Makes the logo files: the press kit in src/static/brand, the favicon sizes in src/static, and src/root/favicon.ico.
// They are cut from the launcher's own banner art, so they match the app's icon exactly.
//   node tools/brand.mjs <launcher repo>
// It reads <launcher repo>/program_info/PortalLauncherBanner2.png and sends nothing anywhere.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";
import sharp from "sharp";

const repo = process.argv[2];
if (!repo) throw new Error("usage: node tools/brand.mjs <launcher repo>");
const root = join(dirname(fileURLToPath(import.meta.url)), ".."),
  stat = join(root, "src", "static"),
  kit = join(stat, "brand");
mkdirSync(kit, { recursive: true });

const night = "#0b0911",
  paper = "#f3f0f8";
const banner = join(repo, "program_info", "PortalLauncherBanner2.png");
const { data, info } = await sharp(banner).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

// The banner is the emblem, a gap with nothing in it, then the words. Find the gap to cut the emblem out.
const used = (x) => {
  for (let y = 0; y < info.height; y++) if (data[(y * info.width + x) * 4 + 3] > 8) return true;
  return false;
};
let left = 0;
while (!used(left)) left++;
let right = left;
while (used(right + 1)) right++;
const edges = (x0, x1) => {
  let top = info.height,
    bottom = 0;
  for (let y = 0; y < info.height; y++)
    for (let x = x0; x <= x1; x++)
      if (data[(y * info.width + x) * 4 + 3] > 8) {
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
  return { top, bottom };
};
const { top, bottom } = edges(left, right);
const emblem = await sharp(banner)
  .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
  .png()
  .toBuffer();

// A square with the emblem in the middle, filling it as the site's existing logo-512.png does, with a little room.
// The emblem is about 1250 pixels tall in the banner, so 1024 is the largest square that is not blown up.
const square = async (size, background, pad = 0.04) => {
  const inner = Math.round(size * (1 - pad * 2));
  const fit = await sharp(emblem).resize(inner, inner, { fit: "contain", background: "#0000" }).png().toBuffer();
  return (
    sharp({ create: { width: size, height: size, channels: 4, background: background ?? "#0000" } })
      .composite([{ input: fit, gravity: "centre" }])
      // a palette of 256 colors looks the same here at a fifth of the size
      .png({ compressionLevel: 9, palette: true, quality: 100, effort: 10 })
      .toBuffer()
  );
};
const save = (path, buf) => (writeFileSync(path, buf), console.log(path.slice(root.length + 1)));

const files = {};
const keep = (name, buf) => ((files[name] = buf), save(join(kit, name), buf));
keep("portal-launcher-logo-1024.png", await square(1024));
keep("portal-launcher-logo-512.png", await square(512));
keep("portal-launcher-logo-on-dark-1024.png", await square(1024, night, 0.12));
// The emblem and the words together, as the launcher's banner shows them. The words are dark with a black edge,
// so the filled version is on the light theme's background, where they read best.
const wide = await sharp(banner)
  .extract({ left, top: 0, width: info.width - left * 2, height: info.height })
  .resize(2400)
  .png({ compressionLevel: 9, palette: true, quality: 100, effort: 10 })
  .toBuffer();
keep("portal-launcher-wordmark.png", wide);
const wideMeta = await sharp(wide).metadata();
keep(
  "portal-launcher-wordmark-on-light.png",
  await sharp({
    create: {
      width: wideMeta.width + 160,
      height: wideMeta.height + 160,
      channels: 4,
      background: paper,
    },
  })
    .composite([{ input: wide, gravity: "centre" }])
    .png({ compressionLevel: 9, palette: true, quality: 100, effort: 10 })
    .toBuffer(),
);

// Favicon sizes: Google asks for a multiple of 48, browsers for 16 and 32
for (const s of [48, 96]) save(join(stat, `logo-${s}.png`), await square(s, null, 0));
const ico = [16, 32, 48];
const pngs = await Promise.all(ico.map((s) => square(s, null, 0)));
// An .ico is a small table of PNGs
const head = Buffer.alloc(6 + 16 * ico.length);
head.writeUInt16LE(0, 0);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(ico.length, 4);
let at = head.length;
ico.forEach((s, i) => {
  const o = 6 + 16 * i;
  head.writeUInt8(s, o);
  head.writeUInt8(s, o + 1);
  head.writeUInt16LE(1, o + 4);
  head.writeUInt16LE(32, o + 6);
  head.writeUInt32LE(pngs[i].length, o + 8);
  head.writeUInt32LE(at, o + 12);
  at += pngs[i].length;
});
save(join(root, "src", "root", "favicon.ico"), Buffer.concat([head, ...pngs]));

// Everything in the kit in one zip, for anyone writing about Portal
const zip = (entries) => {
  const local = [],
    central = [];
  let offset = 0;
  for (const [name, raw] of entries) {
    const body = deflateRawSync(raw, { level: 9 }),
      n = Buffer.from(`portal-launcher-brand/${name}`),
      crc = crc32(raw);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(8, 8);
    lh.writeUInt16LE(0x21, 12); // 1 January 1980, the zip format's first day, so the zip is the same every time
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(body.length, 18);
    lh.writeUInt32LE(raw.length, 22);
    lh.writeUInt16LE(n.length, 26);
    local.push(lh, n, body);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(8, 10);
    ch.writeUInt16LE(0x21, 14);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(body.length, 20);
    ch.writeUInt32LE(raw.length, 24);
    ch.writeUInt16LE(n.length, 28);
    ch.writeUInt32LE(offset, 42);
    central.push(ch, n);
    offset += lh.length + n.length + body.length;
  }
  const size = central.reduce((a, b) => a + b.length, 0),
    end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(size, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, ...central, end]);
};
save(join(kit, "portal-launcher-brand.zip"), zip(Object.entries(files)));
