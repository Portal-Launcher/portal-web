// Masters the raw takes into what the site plays: filtered, levelled, loops made seamless.
//   node tools/sound.mjs <raw folder> <ffmpeg> [name or name=take ...]
// With SOUND_OUT set, writes there under each take's name instead (for trying takes out).
// Every loop carries a little of its own start and end past the loop points, so the
// silence an MP3 encoder adds never lands inside the loop (sound.js starts at PAD).
// Loudness is measured the way EBU R128 / BS.1770 does it (K-weighted, gated), so a
// sound lands on its target; peaks are then held under -3 dBFS by a soft knee that
// leaves everything below -6 dBFS untouched.
import { execFileSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const [raw, ff, ...pick] = process.argv.slice(2),
  trial = process.env.SOUND_OUT,
  out = trial ?? join(dirname(fileURLToPath(import.meta.url)), "../src/sound"),
  only = pick.map((a) => a.split("="));
mkdirSync(out, { recursive: true });
const R = 44100,
  PAD = 0.15;
// name: [take, filters, loudness in LUFS, loop?, channels, kbps, { max: longest one-shot in s }]
// No blanket lowpass: the encoder's own band limit is the top. Filters only shape.
const set = {
  "portal-low": ["portal-low-a2", "highpass=f=28", -27, true, 1, 56],
  "portal-air": ["portal-air-a1", "highpass=f=250", -33, true, 2, 64],
  cherry: ["cherry-a1", "highpass=f=150", -31, true, 2, 64],
  copper: ["copper-a1", "highpass=f=40", -31, true, 2, 64],
  nether: ["nether-a3", "highpass=f=30", -30, true, 2, 64],
  winter: ["winter-a3", "highpass=f=80", -33, true, 2, 64],
  fire: ["fire-a1", "highpass=f=120", -33, true, 1, 64],
  night: ["night-a2", "highpass=f=100", -33, true, 2, 64],
  music: [process.env.MUSIC ?? "music-shipped", "anull", -27, true, 2, 72, { asis: true }],
  open: ["open-a2", "highpass=f=35", -22, false, 2, 96, { max: 2.6 }],
  warp: ["warp-a2", "highpass=f=35", -24, false, 2, 80, { max: 1.6 }],
  chime: ["chime-a2", "highpass=f=120", -27, false, 2, 80, { max: 1.6 }],
  tick: ["tick-a2", "highpass=f=150", -36, false, 1, 64, { max: 0.25 }],
  tap: ["tap-a2", "highpass=f=70", -31, false, 1, 64, { max: 0.35 }],
};
const run = (args, input) => execFileSync(ff, ["-v", "error", ...args], { input, maxBuffer: 1 << 30 });

// BS.1770 K-weighting (the same biquads pyloudnorm builds) and gated integrated loudness.
function biquad(x, ch, [b0, b1, b2, a1, a2]) {
  const y = new Float32Array(x.length);
  for (let c = 0; c < ch; c++) {
    let x1 = 0,
      x2 = 0,
      y1 = 0,
      y2 = 0;
    for (let i = c; i < x.length; i += ch) {
      const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x[i];
      y2 = y1;
      y1 = v;
      y[i] = v;
    }
  }
  return y;
}
function kweights(rate) {
  const shelf = (() => {
    const A = 10 ** (4 / 40),
      w = (2 * Math.PI * 1500) / rate,
      al = Math.sin(w) / (2 / Math.SQRT2),
      c = Math.cos(w),
      s = 2 * Math.sqrt(A) * al;
    const a0 = A + 1 - (A - 1) * c + s;
    return [
      A * (A + 1 + (A - 1) * c + s),
      -2 * A * (A - 1 + (A + 1) * c),
      A * (A + 1 + (A - 1) * c - s),
      2 * (A - 1 - (A + 1) * c),
      A + 1 - (A - 1) * c - s,
    ].map((v) => v / a0);
  })();
  const hp = (() => {
    const w = (2 * Math.PI * 38) / rate,
      al = Math.sin(w) / (2 * 0.5),
      c = Math.cos(w),
      a0 = 1 + al;
    return [(1 + c) / 2, -(1 + c), (1 + c) / 2, -2 * c, 1 - al].map((v) => v / a0);
  })();
  return [shelf, hp];
}
function loudness(x, ch) {
  const [s, h] = kweights(R),
    y = biquad(biquad(x, ch, s), ch, h),
    n = y.length / ch,
    T = n / R,
    Tg = Math.min(0.4, Math.max(T / 2, 0.05)),
    blocks = Math.round((T - Tg) / (Tg * 0.25)) + 1,
    z = [];
  for (let j = 0; j < blocks; j++) {
    const l = (Tg * j * 0.25 * R) | 0,
      u = Math.min(n, (Tg * (j * 0.25 + 1) * R) | 0);
    let e = 0;
    for (let i = l * ch; i < u * ch; i++) e += y[i] * y[i];
    z.push(e / (Tg * R));
  }
  const L = (v) => -0.691 + 10 * Math.log10(v),
    mean = (a) => a.reduce((p, q) => p + q, 0) / Math.max(1, a.length),
    abs = z.filter((v) => L(v) >= -70),
    rel = L(mean(abs)) - 10;
  return L(mean(z.filter((v) => L(v) > rel && L(v) >= -70)));
}
const rms = (x, ch, a, b) => {
  let e = 0;
  for (let i = a * ch; i < b * ch; i++) e += x[i] * x[i];
  return Math.sqrt(e / Math.max(1, (b - a) * ch)) + 1e-9;
};
const peak = (x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

let total = 0;
for (const [name, [first, filter, lufs, loop, ch, kbps, opt = {}]] of Object.entries(set)) {
  const asked = only.filter(([n]) => n === name);
  if (only.length && !asked.length) continue;
  for (const take of asked.length ? asked.map(([, t]) => t ?? first) : [first]) {
    const b = run(["-i", join(raw, take + ".mp3"), "-af", filter, "-ac", String(ch), "-ar", String(R), "-f", "f32le", "-"]);
    let x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)),
      n = (x.length / ch) | 0;
    if (loop) {
      // Cut where the sound's level runs on evenly (no crackle or swell either side of the cut),
      // then crossfade what is left over the start, equal power.
      const w = (R * 0.05) | 0,
        min = (R * (opt.xf ?? 0.8)) | 0,
        span = Math.min((R * 2) | 0, (n / 4) | 0);
      let len = n - min,
        best = Infinity;
      // a take that is already one of these masters: drop its padding and keep its loop as it is
      if (opt.asis) {
        const p = (PAD * R) | 0;
        x = x.slice(p * ch, (n - p) * ch);
        n = len = n - 2 * p;
      }
      for (let c = n - min; !opt.asis && c > n - min - span; c -= 64) {
        const d = Math.abs(20 * Math.log10(rms(x, ch, c - w, c) / rms(x, ch, c, c + w)));
        if (d < best) [best, len] = [d, c];
      }
      const fade = n - len,
        pad = (PAD * R) | 0,
        body = new Float32Array(len * ch);
      for (let i = 0; i < len; i++)
        for (let c = 0; c < ch; c++) {
          let v = x[i * ch + c];
          if (i < fade) {
            const t = ((i / fade) * Math.PI) / 2;
            v = v * Math.sin(t) + x[(len + i) * ch + c] * Math.cos(t);
          }
          body[i * ch + c] = v;
        }
      const ext = new Float32Array((len + 2 * pad) * ch);
      for (let i = 0; i < len + 2 * pad; i++) for (let c = 0; c < ch; c++) ext[i * ch + c] = body[((i - pad + len) % len) * ch + c];
      x = ext;
      n = len + 2 * pad;
    } else {
      // Start right on the sound (3 ms of run-up, faded in, so it neither clicks nor feels late),
      // stop once it has died away, and fade the last of it so nothing is cut off.
      const p = peak(x),
        frame = (R * 0.001) | 0;
      let on = 0;
      while (on < n - frame && rms(x, ch, on, on + frame) < p * 0.01) on += frame;
      on = Math.max(0, on - ((R * 0.003) | 0));
      let end = n;
      while (end > on + frame && rms(x, ch, end - frame * 10, end) < p * 0.0015) end -= frame * 10;
      end = Math.min(end, on + ((R * (opt.max ?? 9)) | 0));
      x = x.slice(on * ch, end * ch);
      n = end - on;
      const fi = Math.min((R * 0.004) | 0, n >> 2);
      for (let i = 0; i < fi; i++) for (let c = 0; c < ch; c++) x[i * ch + c] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / fi);
      const fo = Math.min((R * (opt.max ? Math.min(0.6, opt.max / 3) : 0.12)) | 0, n >> 1);
      for (let i = 0; i < fo; i++)
        for (let c = 0; c < ch; c++) x[(n - 1 - i) * ch + c] *= (0.5 - 0.5 * Math.cos((Math.PI * i) / fo)) ** 1.5;
    }
    // gain to the target loudness, a soft knee over -6 dBFS that tops out at -3 dBFS, then once more
    let g = 1;
    for (let pass = 0; pass < 3; pass++) {
      const now = loudness(x, ch);
      g = 10 ** ((lufs - now) / 20);
      for (let i = 0; i < x.length; i++) {
        const v = x[i] * g,
          a = Math.abs(v);
        x[i] = a <= 0.5 ? v : Math.sign(v) * (0.5 + 0.2 * Math.tanh((a - 0.5) / 0.2));
      }
      if (Math.abs(lufs - loudness(x, ch)) < 0.2) break;
    }
    const file = join(out, (trial ? take : name) + ".mp3");
    run(
      [
        "-y",
        "-f",
        "f32le",
        "-ar",
        String(R),
        "-ac",
        String(ch),
        "-i",
        "-",
        "-c:a",
        "libmp3lame",
        "-compression_level",
        "0",
        "-b:a",
        kbps + "k",
        file,
      ],
      Buffer.from(x.buffer),
    );
    const size = statSync(file).size;
    total += size;
    console.log(
      (trial ? take : name).padEnd(14),
      (n / R).toFixed(2) + "s",
      loudness(x, ch).toFixed(1) + " LUFS",
      (size / 1024).toFixed(0) + " KB",
    );
  }
}
console.log("total", (total / 1024).toFixed(0), "KB");
