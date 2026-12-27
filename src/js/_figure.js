// A player in their own skin, from the knees up, lit from the side they look to. The skin is the one
// the service knows (_skins.js), or else comes from mc-heads.net, like the heads (_face.js).
//
// One canvas on the graphics card draws everybody and hands each picture over, however many there are. Nothing is drawn
// while nothing moves: a figure that is not looked at costs nothing.
import { h } from "./_dom.js";
import { box, move, mul, rot } from "./_model.js";
import { t } from "./_say.js";
import { HASH, idOf, pictureAt as load, TEXTURES as CAPES, wornBy } from "./_skins.js";

export const SKINS = "https://mc-heads.net/skin/";
export { CAPES };
const VS =
  "attribute vec3 p;attribute vec2 t;attribute vec3 n;uniform mat4 m;uniform mat4 w;varying vec2 u;varying vec3 N;varying vec3 q;void main(){vec4 a=w*vec4(p,1.);gl_Position=m*a;u=t;N=(w*vec4(n,0.)).xyz;q=a.xyz;}";
const FS = `precision mediump float;uniform sampler2D k;uniform vec3 fill;uniform float side;varying vec2 u;varying vec3 N;varying vec3 q;
void main(){vec4 c=texture2D(k,u);if(c.a<.5)discard;
vec3 n=normalize(N);n.x*=side;float a=max(dot(n,normalize(vec3(.66,.46,.7))),0.),b=max(dot(n,normalize(vec3(-.95,.2,.12))),0.);
vec3 l=vec3(.46,.45,.53)+vec3(.74,.71,.66)*a+fill*b*.42;l*=mix(.6,1.,smoothstep(4.,24.,q.y));gl_FragColor=vec4(min(c.rgb*l,1.),1.);}`;
const FACES = [
  [0, 0, 1],
  [0, 0, -1],
  [-1, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
];

// ---- the graphics card, once for the page ----
let gl,
  prog,
  at,
  parts,
  tried = 0;
function card() {
  // a phone takes the card back from a page nobody looks at: the next picture starts over, a few times
  if (gl?.isContextLost()) gl = null;
  if (gl || tried > 4) return gl;
  tried++;
  gl = document.createElement("canvas").getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl || gl.isContextLost()) return (gl = null);
  prog = gl.createProgram();
  for (const [type, text] of [
    [gl.VERTEX_SHADER, VS],
    [gl.FRAGMENT_SHADER, FS],
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  gl.useProgram(prog);
  at = Object.fromEntries(["m", "w", "fill", "side"].map((n) => [n, gl.getUniformLocation(prog, n)]));
  const v = [],
    limb = (tall, ...boxes) => {
      const raw = [];
      for (const b of boxes) box(raw, ...b);
      const from = v.length / 8;
      for (let i = 0; i < raw.length; i += 6)
        v.push(raw[i], raw[i + 1], raw[i + 2], raw[i + 3] / 64, raw[i + 4] / tall, ...FACES[Math.floor((i / 6 / 6) % 6)]);
      return [from, v.length / 8 - from];
    };
  // each limb hangs from its joint; an arm is four pixels wide, or three
  const arms = (w) => ({
    [`ra${w}`]: limb(64, [1 - w, -10, -2, w, 12, 4, 40, 16], [1 - w, -10, -2, w, 12, 4, 40, 32, 0.25]),
    [`la${w}`]: limb(64, [-1, -10, -2, w, 12, 4, 32, 48], [-1, -10, -2, w, 12, 4, 48, 48, 0.25]),
  });
  parts = {
    h: limb(64, [-4, 0, -4, 8, 8, 8, 0, 0], [-4, 0, -4, 8, 8, 8, 32, 0, 0.5]),
    b: limb(64, [-4, 0, -2, 8, 12, 4, 16, 16], [-4, 0, -2, 8, 12, 4, 16, 32, 0.25]),
    ...arms(3),
    ...arms(4),
    rl: limb(64, [-2, -12, -2, 4, 12, 4, 0, 16], [-2, -12, -2, 4, 12, 4, 0, 32, 0.25]),
    ll: limb(64, [-2, -12, -2, 4, 12, 4, 16, 48], [-2, -12, -2, 4, 12, 4, 0, 48, 0.25]),
    cape: limb(32, [-5, -16, 0, 10, 16, 1, 0, 0]),
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  for (const [n, c, o] of [
    ["p", 3, 0],
    ["t", 2, 12],
    ["n", 3, 20],
  ]) {
    const i = gl.getAttribLocation(prog, n);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, c, gl.FLOAT, false, 32, o);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, w] of [
    [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
    [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, w);
  return gl;
}

// ---- skins ----
const PLAIN = { key: [180, 108, 255], fill: [122, 96, 190] };
/** A sheet of today's shape, whatever shape the picture has: one from before 2014 has one arm and one leg for both sides. */
function sheetOf(img) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.imageSmoothingEnabled = false;
  if (!img) {
    g.fillStyle = "#5b4d78";
    for (const r of [
      [0, 0, 32, 16],
      [0, 16, 56, 16],
      [16, 48, 32, 16],
    ])
      g.fillRect(...r);
    return { sheet: c, slim: false, ...PLAIN };
  }
  const old = img.height * 2 === img.width;
  g.drawImage(img, 0, 0, 64, old ? 32 : 64);
  if (old) {
    g.drawImage(c, 0, 16, 16, 16, 16, 48, 16, 16);
    g.drawImage(c, 40, 16, 16, 16, 32, 48, 16, 16);
  }
  const px = g.getImageData(0, 0, 64, 64).data,
    solid = (x, y) => px[(y * 64 + x) * 4 + 3] > 127;
  // a hat with no hole in it is how an old picture says there is none
  if (old && ![...Array(256).keys()].some((i) => !solid(32 + (i % 32), i >> 4))) g.clearRect(32, 0, 32, 16);
  return { sheet: c, slim: !solid(54, 24) && !solid(55, 30), ...lights(px) };
}
/** The two colours a skin has most to say with: one from the hair, chest and sleeves, one from the legs. */
function lights(px) {
  const strongest = (rects, not) => {
    const bins = new Map();
    for (const [x0, y0, w, t] of rects)
      for (let y = y0; y < y0 + t; y++)
        for (let x = x0; x < x0 + w; x++) {
          const i = (y * 64 + x) * 4,
            [r, g, b, a] = px.slice(i, i + 4),
            top = Math.max(r, g, b),
            d = top - Math.min(r, g, b);
          if (a < 128 || top < 40) continue;
          const hue = !d ? 0 : top === r ? ((g - b) / d + 6) % 6 : top === g ? (b - r) / d + 2 : (r - g) / d + 4,
            bin = Math.floor(hue * 2);
          if (bin === not) continue;
          const one = bins.get(bin) ?? { s: 0, r: 0, g: 0, b: 0, bin },
            s = (d / top) * top;
          one.s += s;
          one.r += r * s;
          one.g += g * s;
          one.b += b * s;
          bins.set(bin, one);
        }
    const best = [...bins.values()].sort((a, b) => b.s - a.s)[0];
    if (!best || best.s < 900) return null;
    // as bright as a lamp: its colour, not how dark the cloth is
    const c = [best.r, best.g, best.b].map((x) => x / best.s),
      up = 235 / Math.max(...c);
    return { bin: best.bin, c: c.map((x) => Math.round(Math.min(255, x * up))) };
  };
  const key = strongest([
      [0, 0, 32, 8],
      [16, 16, 24, 16],
      [40, 16, 16, 16],
      [16, 32, 24, 16],
    ]),
    fill = strongest([[0, 16, 16, 16]], key?.bin);
  return { key: key?.c ?? PLAIN.key, fill: fill?.c ?? key?.c ?? PLAIN.fill };
}
const skins = new Map();
/** Somebody in plain violet: until their skin is there, and in its place when it cannot be had. */
let plainOne;
const plain = () => (plainOne ??= { ...sheetOf(null), missing: true });
export function skinOf(id) {
  const clean = idOf(id);
  if (!skins.has(clean))
    skins.set(
      clean,
      wornBy({ id: clean })
        .then(async (worn) => ({ ...sheetOf(await load(CAPES + worn.hash)), slim: worn.slim }))
        .catch(() => (clean ? load(SKINS + clean).then(sheetOf) : Promise.reject()))
        .catch(() => (skins.delete(clean), clean ? plain() : sheetOf(null))),
    );
  return skins.get(clean);
}
/** A skin by the name Mojang's picture host has for it. `slim`: what the service knows of its arms. */
export function skinAt(hash, slim) {
  const key = `at ${hash}`;
  if (!skins.has(key))
    skins.set(
      key,
      (HASH.test(hash) ? load(CAPES + hash) : Promise.reject()).then(
        (img) => ({ ...sheetOf(img), ...(slim == null ? {} : { slim: !!slim }) }),
        () => (skins.delete(key), HASH.test(hash) ? plain() : sheetOf(null)),
      ),
    );
  return skins.get(key);
}
const AGAIN = [6_000, 30_000, 120_000];
/**
 * Has `wear` put the skin that `from` gets on whoever stands in `el`, and the plain one after `soon` milliseconds without
 * it, so nobody is an empty square. One that could not be had is asked for again while they are on the page.
 */
function dress(el, from, wear, soon) {
  let came = false,
    asks = 0;
  const ask = async () => {
    const skin = await from();
    came = true;
    wear(skin);
    if (skin.missing && asks < AGAIN.length) setTimeout(() => el.isConnected && ask(), AGAIN[asks++]);
  };
  ask();
  setTimeout(() => came || wear(plain()), soon);
}
/** Saves the picture of a skin as it is, under that name. */
export async function savePicture(hash, name) {
  if (!HASH.test(hash)) return;
  const img = await load(CAPES + hash),
    c = document.createElement("canvas");
  ((c.width = img.width), (c.height = img.height));
  c.getContext("2d").drawImage(img, 0, 0);
  const blob = await new Promise((ok) => c.toBlob(ok, "image/png")),
    a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${name}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

// ---- one picture ----
// how the arms and legs hang: forward and back, and for the arms out to the side
const POSES = {
  stand: { ra: 0.1, la: -0.12, rl: -0.09, ll: 0.11, ro: -0.07, lo: 0.07 },
  walk: { ra: 0.72, la: -0.72, rl: -0.6, ll: 0.6, ro: -0.07, lo: 0.07 },
  wave: { ra: 0.1, la: -0.12, rl: -0.09, ll: 0.11, ro: -2.66, lo: 0.1 },
};
const rest = (side) => ({ yaw: 0.46 * side, pitch: 0.06, hy: 0.08 * side, hp: 0, turn: 0, ...POSES.stand });
// what of them is in the picture: from the knees up beside a name, all of them on a stage
const KNEES = { tall: 27.5, wide: 22, cy: 20.2 },
  WHOLE = { tall: 39, wide: 27, cy: 16.8 };
/** Draws `skin` into a canvas. `tall`, `wide`: how many of their pixels fit; `cy`: which one is in the middle; `side`: 1 when they look to the right. */
function paint(skin, me, { tall, wide, cy, side = 1, cape = null }, s) {
  if (!card()) return false;
  const W = me.width,
    H = me.height,
    c = gl.canvas;
  if (!W || !H) return true;
  if (c.width < W || c.height < H) ((c.width = Math.max(c.width, W)), (c.height = Math.max(c.height, H)));
  gl.viewport(0, c.height - H, W, H);
  const f = 4,
    dist = Math.max((tall * f) / 2, (((wide * f) / 2) * H) / W),
    near = 10,
    far = 400,
    view = mul(
      new Float32Array([(f * H) / W, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]),
      mul(move(0, 0, -dist), mul(rot("x", s.pitch), move(0, -cy, 0))),
    ),
    turned = rot("y", s.yaw + s.turn),
    arm = skin.slim ? 3 : 4;
  gl.uniform3f(at.fill, ...skin.fill.map((x) => x / 255));
  const body = (world) => {
    const put = (name, m) => {
      gl.uniformMatrix4fv(at.w, false, mul(world, m));
      gl.drawArrays(gl.TRIANGLES, ...parts[name]);
    };
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, skin.sheet);
    put("b", move(0, 12, 0));
    put("h", mul(move(0, 24, 0), mul(rot("y", s.hy), rot("x", s.hp))));
    put(`ra${arm}`, mul(move(-5, 22, 0), mul(rot("z", s.ro), rot("x", s.ra))));
    put(`la${arm}`, mul(move(5, 22, 0), mul(rot("z", s.lo), rot("x", s.la))));
    put("rl", mul(move(-1.95, 12, 0), rot("x", s.rl)));
    put("ll", mul(move(1.95, 12, 0), rot("x", s.ll)));
    if (!cape) return;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cape);
    put("cape", mul(move(0, 24, -2.1), mul(rot("x", 0.14), rot("y", Math.PI))));
  };
  gl.uniformMatrix4fv(at.m, false, view);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniform1f(at.side, side);
  body(turned);
  const g = me.getContext("2d");
  g.clearRect(0, 0, W, H);
  g.drawImage(c, 0, 0, W, H, 0, 0, W, H);
  return true;
}
/** Head and shoulders from the front, flat: for a page that gets no graphics card to draw with. */
function flat({ sheet, slim }, me, whole = false) {
  const g = me.getContext("2d"),
    u = whole ? Math.min(me.width / 18, me.height / 35) : me.width / 14,
    left = me.width / 2 - 4 * u,
    neck = whole ? me.height / 2 - 8 * u : me.height * 0.72,
    arm = slim ? 3 : 4;
  g.clearRect(0, 0, me.width, me.height);
  g.imageSmoothingEnabled = false;
  for (const [x, y, w, t, to, down] of [
    [4, 20, 4, 12, 0, 12],
    [20, 52, 4, 12, 4, 12],
    [4, 36, 4, 12, 0, 12],
    [4, 52, 4, 12, 4, 12],
    [44, 20, arm, 12, -arm, 0],
    [36, 52, arm, 12, 8, 0],
    [20, 20, 8, 12, 0, 0],
    [44, 36, arm, 12, -arm, 0],
    [52, 52, arm, 12, 8, 0],
    [20, 36, 8, 12, 0, 0],
    [8, 8, 8, 8, 0, -8],
    [40, 8, 8, 8, 0, -8],
  ])
    g.drawImage(sheet, x, y, w, t, left + to * u, neck + down * u, w * u, t * u);
}
const glow = (el, skin) => {
  el.style.setProperty("--key", `rgb(${skin.key})`);
  el.style.setProperty("--fill", `rgb(${skin.fill})`);
};
const fit = (canvas, to = canvas) => {
  const d = Math.min(devicePixelRatio || 1, 2),
    w = Math.round(to.clientWidth * d),
    t = Math.round(to.clientHeight * d);
  if (canvas.width !== w || canvas.height !== t) ((canvas.width = w), (canvas.height = t));
};

/** Somebody from the knees up as a picture of its own, `W` by `H`, to be drawn into another. Null without a graphics card. */
export async function still(id, W, H, side = -1) {
  const canvas = document.createElement("canvas");
  ((canvas.width = W), (canvas.height = H));
  return paint(await skinOf(id), canvas, { ...KNEES, side }, rest(side)) ? canvas : null;
}
/**
 * Head and shoulders of somebody, once: a picture in a list. Colours what it stands in after their skin. `{skin, slim}` in
 * place of an `id` is a skin by itself. With `whole` all of them, down to the feet.
 */
export function bust(person, cls = "", { whole = false } = {}) {
  const canvas = h("canvas", { class: "bust__me" }),
    out = h("span", { class: `bust ${cls}`, "aria-hidden": "true" }, canvas);
  let skin;
  const draw = () => {
    if (!skin || !canvas.clientWidth) return;
    fit(canvas);
    if (!paint(skin, canvas, whole ? { tall: 36, wide: 20, cy: 16 } : { tall: 17, wide: 17, cy: 24.6 }, rest(1))) flat(skin, canvas, whole);
    out.classList.add("is-there");
  };
  dress(
    out,
    () => (person?.skin ? skinAt(person.skin, person.slim) : skinOf(person?.id)),
    (got) => {
      skin = got;
      glow(out, skin);
      draw();
    },
    400,
  );
  new ResizeObserver(draw).observe(canvas);
  return out;
}

/**
 * Somebody standing in `out`, looking to the right (`side` 1) or the left (-1). They look at the pointer, turn when they are dragged or with Left and Right, and stand
 * still otherwise. `cape(hash)` puts a cape on them and turns them round to show it; `cape("")` turns them back.
 * `skin(hash, slim)` puts another skin on them; `skin("")` is their own again. With `whole` all of them is in the picture, down
 * to the feet, and a cape stays on while they are turned: `pose("stand" | "walk" | "wave")`, and `back(true)` shows their back.
 */
export function stand(out, person, side = -1, { whole = false } = {}) {
  const me = h("canvas", {
      class: "fig__me",
      tabindex: 0,
      role: "img",
      "aria-label": t("acc.fig.turn", person.name),
    }),
    calm = matchMedia("(prefers-reduced-motion: reduce)"),
    home = rest(side),
    now = { ...home, yaw: home.yaw - 0.7 * side },
    to = { ...home };
  let skin,
    cape = null,
    raf = 0,
    last = 0,
    held = null,
    tries = 0,
    gone = false;
  out.replaceChildren(me);
  out.classList.remove("is-there");
  const draw = (time) => {
    raf = 0;
    if (gone || !skin || !me.clientWidth) return;
    const dt = Math.min(50, time - last || 16);
    last = time;
    let moving = false;
    for (const k in to) {
      const left = to[k] - now[k];
      if (calm.matches || Math.abs(left) < 0.002) now[k] = to[k];
      else {
        now[k] += left * (1 - Math.exp(-dt / (k === "turn" || k === "yaw" ? 150 : 110)));
        moving = true;
      }
    }
    fit(me);
    if (!paint(skin, me, { ...(whole ? WHOLE : KNEES), side, cape }, now)) {
      // no graphics card to draw with: mc-heads has a picture of them standing
      out.replaceChildren(
        h("img", {
          class: "fig__still",
          src: `https://mc-heads.net/body/${person.id}/600`,
          alt: t("acc.fig.alt", person.name),
          referrerpolicy: "no-referrer",
        }),
      );
      gone = true;
    }
    out.classList.add("is-there");
    if (moving) wake();
  };
  const wake = () => {
    raf ||= requestAnimationFrame(draw);
  };
  dress(
    me,
    () => skinOf(person.id),
    (got) => {
      if (gone || tries) return;
      skin = got;
      glow(out, skin);
      last = performance.now();
      wake();
    },
    1500,
  );
  const size = new ResizeObserver(wake);
  size.observe(me);
  // where they look
  const look = (e) => {
    if (held !== null || e.pointerType !== "mouse" || (whole ? to.turn : cape)) return;
    const r = me.getBoundingClientRect();
    if (r.bottom < 0 || !r.width) return;
    const x = (e.clientX - r.left - r.width / 2) / innerWidth,
      y = (e.clientY - r.top - r.height * 0.2) / innerHeight;
    to.hy = Math.max(-0.7, Math.min(0.7, x * 1.4 - to.yaw * 0.7));
    to.hp = Math.max(-0.3, Math.min(0.4, y * 0.6));
    wake();
  };
  const away = () => {
    ((to.hy = home.hy), (to.hp = home.hp));
    wake();
  };
  addEventListener("pointermove", look, { passive: true });
  document.documentElement.addEventListener("pointerleave", away);
  me.addEventListener("pointerdown", (e) => {
    held = e.clientX;
    me.setPointerCapture(e.pointerId);
  });
  me.addEventListener("pointermove", (e) => {
    if (held === null) return;
    to.yaw += (e.clientX - held) * 0.011;
    now.yaw = to.yaw;
    held = e.clientX;
    wake();
  });
  for (const n of ["pointerup", "pointercancel"]) me.addEventListener(n, () => (held = null));
  me.addEventListener("keydown", (e) => {
    const by = { ArrowLeft: -0.35, ArrowRight: 0.35 }[e.key];
    if (!by) return;
    e.preventDefault();
    to.yaw += by;
    wake();
  });
  return {
    async skin(hash, slim) {
      const turn = ++tries,
        got = await (hash ? skinAt(hash, slim) : skinOf(person.id));
      if (gone || turn !== tries) return;
      skin = got;
      glow(out, skin);
      // half a turn, so it is seen from more than one side
      if (!calm.matches) now.yaw = to.yaw - 1.1 * side;
      wake();
    },
    async cape(hash) {
      if (!hash) {
        to.turn = 0;
        cape = null;
        return wake();
      }
      const img = await load(CAPES + hash).catch(() => null);
      if (!img) return;
      cape = img;
      // with their back to you, looking over the shoulder
      to.yaw = home.yaw;
      to.turn = (Math.PI - 0.95) * side;
      ((to.hy = -0.6 * side), (to.hp = 0));
      wake();
    },
    pose(name) {
      Object.assign(to, POSES[name] ?? POSES.stand);
      wake();
    },
    back(on) {
      to.yaw = home.yaw;
      to.turn = on ? (Math.PI - 0.95) * side : 0;
      [to.hy, to.hp] = on ? [-0.6 * side, 0] : [home.hy, home.hp];
      wake();
    },
    stop() {
      gone = true;
      size.disconnect();
      removeEventListener("pointermove", look);
      document.documentElement.removeEventListener("pointerleave", away);
    },
  };
}
