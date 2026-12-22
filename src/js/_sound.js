// Sound, off until asked for. Three kinds: where you are (a river, a morning, the portal's hum, crossfaded),
// what happens (a press, a lamp being lit), and the score: five parts that start together and never stop, one
// for each lit window, so the music is always exactly who is playing. Nothing is fetched before sound is turned
// on, and a sound only when its part of the page is reached.
const PAD = 0.15, // what tools/sound.mjs adds round each loop
  BEAT = 0.8; // seconds: the score is at 75 to the minute
const BEDS = {
  tale: { hum: 2.6 },
  still: {},
  night: { river: 1.4, hum: 0.7 },
};
// each part, and where its house stands, left to right
const PARTS = { piano: 0, cello: -0.35, kalimba: 0.4, strings: 0.12, brush: -0.12 },
  // how loud each is in a part of the page that is not the story
  ELSE = { still: [0.42, 0, 0, 0.3, 0], night: [0.8, 0.6, 0.5, 0.6, 0.5] };
let story = [0, 0, 0, 0, 0],
  away = false,
  only = -1,
  score = null;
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
    l.src.start(0, PAD + Math.random() * (buf.duration - 2 * PAD));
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
  play();
}
// ---- the score ----
async function play() {
  const mix = want === "tale" ? story : (ELSE[want] ?? []);
  if (!score) {
    // behind a closed door: what your friends sound like while you are out of the game
    const door = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 16000, Q: 0.4 });
    door.connect(beds);
    score = { door, at: 0, parts: [] };
    // one after another, the piano first: yours is the first light, so its part is there when it comes on
    for (const [i, name] of Object.keys(PARTS).entries()) {
      const buffer = await load(name);
      if (!buffer) continue;
      const src = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopStart: PAD, loopEnd: buffer.duration - PAD }),
        gain = new GainNode(ctx, { gain: 0 }),
        pan = new StereoPannerNode(ctx, { pan: Object.values(PARTS)[i] });
      src
        .connect(gain)
        .connect(pan)
        .connect(i ? door : beds);
      // a part that arrives late joins the bar the others are in
      const t = ctx.currentTime + 0.12;
      score.at ||= t;
      src.start(t, PAD + ((t - score.at) % (buffer.duration - 2 * PAD)));
      score.parts[i] = gain.gain;
      play();
    }
    return;
  }
  if (!score.at) return;
  // a part comes in on the next beat, never between two
  const now = ctx.currentTime,
    beat = Math.max(now, score.at + Math.ceil((now - score.at) / BEAT) * BEAT);
  score.parts.forEach((g, i) => {
    const to = (mix[i] ?? 0) * (want === "tale" && only >= 0 ? (only === i ? 1.7 : 0.3) : 1),
      was = g.value;
    g.cancelScheduledValues(now);
    g.setValueAtTime(was, now);
    // it leaves at once, because a light that goes out does
    g.setTargetAtTime(to, to > was ? beat : now, to > was ? 0.35 : 0.22);
  });
  score.door.frequency.setTargetAtTime(want === "tale" && away ? 420 : 16000, now, 0.25);
}
// the story tells this who is on, whether you are out, and how far the night is along
export function night(on, out, time, through) {
  away = out;
  const d = time > 2.2 ? 1 : 0;
  // a part on its own is played out; each one that joins leaves it a little less to do
  const room = 1.55 - 0.13 * on.reduce((a, v) => a + v, 0);
  // the last of the group's music stays into the morning after the last lamp is off
  story = on.map((v, i) => (d ? [0.75, 0.6, 0, 0.55, 0][i] : v * [0.95, 0.9, 0.8, 0.85, 0.8][i] * room * (out && i ? 0.8 : 1)));
  BEDS.tale = !through ? { hum: 2.6 } : d ? { morning: 2 } : { river: 2.6 };
  if (want === "tale") bed("tale");
}
// one friend's part brought forward (-1: everybody)
export function solo(i) {
  only = i;
  if (on) play();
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
    out.gain.setTargetAtTime(1.2, ctx.currentTime, 0.25);
    for (const n of ["tick", "tap"]) load(n);
    bed(want);
  } else if (ctx) {
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    setTimeout(() => !on && ctx.suspend(), 500);
  }
}
export const isOn = () => on;
