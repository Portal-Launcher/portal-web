// Sound, off until asked for. Two kinds: beds (a layered ambience for the part of the page
// you are in, crossfaded) and one-shots (a press, the portal opening). Nothing is fetched before
// sound is turned on, and a bed only when its part of the page is reached.
const PAD = 0.15; // what tools/sound.mjs adds round each loop
const BEDS = {
  portal: { "portal-low": 0.75, "portal-air": 0.6 },
  cherry: { cherry: 0.9, music: 0.5 },
  copper: { copper: 0.85, music: 0.32 },
  nether: { nether: 0.9 },
  winter: { winter: 0.8, fire: 0.75, music: 0.35 },
  still: { music: 0.6 },
  night: { night: 0.8, "portal-low": 0.4, "portal-air": 0.22 },
};
let ctx,
  out,
  beds,
  hits,
  on = false,
  want = null;
const data = new Map(),
  playing = new Map();
const load = (n) => {
  if (!data.has(n))
    data.set(
      n,
      fetch(`/sound/${n}.mp3?v=${FILES.sound[n + ".mp3"] ?? ""}`)
        .then((r) => r.arrayBuffer())
        .then((b) => ctx.decodeAudioData(b))
        .catch(() => {
          data.delete(n);
          return null;
        }),
    );
  return data.get(n);
};

function begin() {
  ctx = new AudioContext({ latencyHint: "interactive" });
  out = ctx.createGain();
  out.gain.value = 0;
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -10;
  limit.ratio.value = 8;
  limit.attack.value = 0.004;
  out.connect(limit).connect(ctx.destination);
  beds = ctx.createGain();
  beds.connect(out);
  hits = ctx.createGain();
  hits.connect(out);
  document.addEventListener("visibilitychange", () => {
    if (!on) return;
    document.hidden ? ctx.suspend() : ctx.resume();
  });
}
async function layer(name, gain) {
  let l = playing.get(name);
  if (!l) {
    l = { gain: ctx.createGain() };
    l.gain.gain.value = 0;
    l.gain.connect(beds);
    playing.set(name, l);
    const buf = await load(name);
    if (!buf) {
      playing.delete(name);
      return;
    }
    l.src = new AudioBufferSourceNode(ctx, { buffer: buf, loop: true, loopStart: PAD, loopEnd: buf.duration - PAD });
    l.src.connect(l.gain);
    l.src.start(0, PAD + Math.random() * (name === "music" ? 0 : buf.duration - 2 * PAD));
    l.ready = true;
    gain = (want && BEDS[want]?.[name]) || 0;
  }
  if (!l.ready) return;
  l.gain.gain.setTargetAtTime(gain, ctx.currentTime, gain ? 0.9 : 0.6);
  // Once a bed has been silent for a few seconds it stops being mixed, and its decoded sound is
  // let go; coming back to it reads the file from the browser's cache again.
  clearTimeout(l.end);
  if (!gain)
    l.end = setTimeout(() => {
      if (playing.get(name) !== l) return;
      try {
        l.src.stop();
      } catch {}
      l.src.disconnect();
      l.gain.disconnect();
      playing.delete(name);
      data.delete(name);
    }, 4000);
}
export function bed(name) {
  want = name;
  if (!on) return;
  const mix = BEDS[name] ?? {};
  for (const n of playing.keys()) if (!(n in mix)) layer(n, 0);
  for (const [n, g] of Object.entries(mix)) layer(n, g);
}
export async function hit(name, gain = 1, rate = 1) {
  if (!on) return;
  const buf = await load(name);
  if (!buf || !on) return;
  const s = new AudioBufferSourceNode(ctx, { buffer: buf, playbackRate: rate }),
    g = ctx.createGain();
  g.gain.value = gain;
  s.connect(g).connect(hits);
  s.start();
}
// The beds step back for a moment so a big one-shot has room.
export function duck(to = 0.35, hold = 1.4) {
  if (on) {
    const t = ctx.currentTime;
    beds.gain.cancelScheduledValues(t);
    beds.gain.setTargetAtTime(to, t, 0.08);
    beds.gain.setTargetAtTime(1, t + hold, 0.6);
  }
}
export async function turn(x) {
  on = x;
  try {
    localStorage.setItem("portal-sound", x ? "1" : "0");
  } catch {}
  if (x) {
    if (!ctx) begin();
    await ctx.resume();
    out.gain.setTargetAtTime(0.9, ctx.currentTime, 0.25);
    for (const n of ["tick", "tap"]) load(n);
    bed(want);
  } else if (ctx) {
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    setTimeout(() => !on && ctx.suspend(), 500);
  }
}
export const isOn = () => on;
