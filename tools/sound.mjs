// Masters the raw takes into what the site plays: filtered, levelled, loops made seamless.
//   node tools/sound.mjs <raw folder> <ffmpeg>
// Every loop carries a little of its own start and end past the loop points, so the
// silence an MP3 encoder adds never lands inside the loop (sound.js starts at PAD).
import { execFileSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const [raw, ff] = process.argv.slice(2),
  out = join(dirname(fileURLToPath(import.meta.url)), "../src/sound");
mkdirSync(out, { recursive: true });
const R = 44100,
  PAD = 0.15;
// name: [take, filters, loudness in LUFS, loop?, channels, kbps]
const set = {
  "portal-low": ["portal-low-3", "lowpass=f=900,highpass=f=32", -27, true, 1, 64],
  "portal-air": ["portal-air-1", "highpass=f=300,lowpass=f=9000", -33, true, 2, 72],
  cherry: ["cherry-2", "highpass=f=220,afftdn=nr=14:nf=-58,equalizer=f=4500:t=q:w=1:g=5", -31, true, 2, 80],
  copper: ["copper-3", "highpass=f=45,lowpass=f=8000", -31, true, 2, 72],
  nether: ["nether-2", "highpass=f=35,lowpass=f=5000", -30, true, 2, 64],
  winter: ["winter-3", "highpass=f=90,lowpass=f=6000", -33, true, 2, 64],
  fire: ["fire-2", "highpass=f=180,acompressor=threshold=-30dB:ratio=3:attack=1:release=60", -33, true, 1, 64],
  night: ["night-3", "highpass=f=120,lowpass=f=8500,equalizer=f=4400:t=q:w=2:g=-5", -33, true, 2, 64],
  music: [process.env.MUSIC ?? "music-1", "highpass=f=40", -27, true, 2, 72],
  open: ["open-4", "silenceremove=start_periods=1:start_threshold=-60dB,highpass=f=35", -22, false, 2, 96],
  warp: ["warp-3", "silenceremove=start_periods=1:start_threshold=-50dB,highpass=f=35", -24, false, 2, 80],
  chime: ["chime-2", "silenceremove=start_periods=1:start_threshold=-45dB", -27, false, 2, 80],
  tick: ["tick-1", "highpass=f=200,lowpass=f=7000", -36, false, 1, 64],
  tap: ["tap-4", "highpass=f=80,lowpass=f=8000", -31, false, 1, 64],
};
const run = (args, input) => execFileSync(ff, ["-v", "error", ...args], { input, maxBuffer: 1 << 30 });
let total = 0;
for (const [name, [take, filter, lufs, loop, ch, kbps]] of Object.entries(set)) {
  const b = run(["-i", join(raw, take + ".mp3"), "-af", filter, "-ac", String(ch), "-ar", String(R), "-f", "f32le", "-"]);
  let x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)),
    n = (x.length / ch) | 0;
  if (loop) {
    const fade = Math.min(R * (name === "music" ? 3 : 0.8), n / 4) | 0,
      len = n - fade,
      pad = (PAD * R) | 0;
    const body = new Float32Array(len * ch);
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
    // quiet ends, so nothing clicks
    const f = Math.min(R * 0.12, n / 3) | 0;
    for (let i = 0; i < f; i++) for (let c = 0; c < ch; c++) x[(n - 1 - i) * ch + c] *= i / f;
  }
  // plain gain from RMS over the loud half, then a ceiling, so quiet beds are not pumped
  const w = (R / 10) | 0,
    e = [];
  for (let i = 0; i + w <= n; i += w) {
    let s = 0;
    for (let k = i * ch; k < (i + w) * ch; k++) s += x[k] * x[k];
    e.push(s / (w * ch));
  }
  e.sort((a, b) => b - a);
  const loud = 10 * Math.log10(e.slice(0, Math.max(1, e.length >> 1)).reduce((a, b) => a + b, 0) / Math.max(1, e.length >> 1));
  const g = 10 ** ((lufs + 3 - loud) / 20);
  for (let i = 0; i < x.length; i++) {
    const v = x[i] * g;
    x[i] = 0.7 * Math.tanh(v / 0.7);
  }
  const file = join(out, name + ".mp3");
  run(
    ["-y", "-f", "f32le", "-ar", String(R), "-ac", String(ch), "-i", "-", "-c:a", "libmp3lame", "-b:a", kbps + "k", file],
    Buffer.from(x.buffer),
  );
  const size = statSync(file).size;
  total += size;
  console.log(
    name.padEnd(11),
    (n / R).toFixed(2) + "s",
    "gain " + (20 * Math.log10(g)).toFixed(0) + "dB",
    (size / 1024).toFixed(0) + " KB",
  );
}
console.log("total", (total / 1024).toFixed(0), "KB");
