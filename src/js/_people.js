// The group on the grass at dawn, seen from behind: real player models wearing real skins, lit by the sun coming up
// on the right, with the shadows it gives them. One of them wears what you pick, and is the one who stands before the
// last portal. It is one canvas, moved to where it is needed.
import { box, mul, move, rot, SKINS } from "./_model.js";
import { choose } from "./_choose.js";
import { hinted, me } from "./_api.js";
import { idOf, TEXTURES, wornBy } from "./_skins.js";
const VS =
    "attribute vec3 p;attribute vec2 t;attribute float l;uniform mat4 m;varying vec2 u;varying float s;void main(){gl_Position=m*vec4(p,1.);u=t/64.;s=l;}",
  // sides that face the light are lit in its colour, the others by the sky
  FS = `precision highp float;uniform sampler2D k;uniform vec4 c;uniform vec3 sun,sky;varying vec2 u;varying float s;
void main(){
  vec4 q=texture2D(k,u);
  if(q.a<.5)discard;
  if(c.a<1.){gl_FragColor=vec4(c.rgb*c.a,c.a);return;}
  gl_FragColor=vec4(sqrt(q.rgb*q.rgb*s*mix(sky,sun,smoothstep(.72,1.15,s))),1.);
}`,
  // whose skin, where their feet are on the painting, which way they face, how near the grass they stand on is (map.webp)
  STAND = [
    ["ari", 0.505, 0.875, 0.22, 0.77],
    ["kai", 0.545, 0.905, -1.15, 0.91], // turned to you, saying something
    [null, 0.592, 0.915, 0.05, 0.92],
    ["efe", 0.643, 0.9, -0.2, 0.89],
    ["alex", 0.684, 0.872, -0.32, 0.88],
  ];
const ORDER = [3, 1, 0, 2, 4];
const YOU = SKINS.indexOf("makena");
let mine = YOU,
  one = null;
// A skin as the model wears it. One from before 2014 is half as high: its left arm and leg are its right ones, mirrored.
function sheet(img) {
  const c = document.createElement("canvas"),
    g = c.getContext("2d", { willReadFrequently: true });
  c.width = c.height = 64;
  g.drawImage(img, 0, 0);
  if (img.naturalHeight === 32)
    for (const [x, to] of [
      [0, 16],
      [40, 32],
    ])
      for (const [u, v, w, h, u2] of [
        [4, 0, 4, 4, 4],
        [8, 0, 4, 4, 8],
        [0, 4, 4, 12, 8],
        [4, 4, 4, 12, 4],
        [8, 4, 4, 12, 0],
        [12, 4, 4, 12, 12],
      ]) {
        g.save();
        g.translate(to + u2 + w, 48 + v);
        g.scale(-1, 1);
        g.drawImage(img, x + u, 16 + v, w, h, 0, 0, w, h);
        g.restore();
      }
  // an old one may have its hat filled in with one colour, which the game leaves out
  const clear = (x, y, w, h) => {
    const d = g.getImageData(x, y, w, h).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] < 128) return true;
    return false;
  };
  if (img.naturalHeight === 32 && !clear(32, 0, 32, 32)) g.clearRect(32, 0, 32, 16);
  // the thin arms leave the last column of the wide ones empty
  const slim = img.naturalHeight === 64 && clear(54, 20, 1, 1);
  // under the hat and the jacket nobody is see-through: the game fills that in
  for (const [x, y, w, h] of [
    [0, 0, 32, 16],
    [0, 16, 64, 16],
    [16, 48, 32, 16],
  ]) {
    const d = g.getImageData(x, y, w, h);
    for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255;
    g.putImageData(d, x, y);
  }
  return { pic: c, slim };
}
// Whoever is signed in here is the one in the middle, in their own skin. From where their head in the bar comes from.
async function own(who) {
  const id = idOf(who?.id);
  if (!id) return null;
  const from = async (src) => {
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.referrerPolicy = "no-referrer";
    i.src = src;
    await i.decode();
    return i;
  };
  const img = await wornBy(who)
    .then((worn) => from(TEXTURES + worn.hash))
    .catch(() => from(`https://mc-heads.net/skin/${id}`));
  if (img.naturalWidth !== 64 || ![32, 64].includes(img.naturalHeight)) return null;
  return { ...sheet(img), name: who.name };
}
// { pic, slim, name } once their skin is here; until then, and wherever there is none, it is somebody else
let yours = null;
function follow(change) {
  let last = null,
    turn = 0;
  const meet = async (who) => {
    if ((who?.id ?? null) === last) return;
    last = who?.id ?? null;
    const mine = ++turn,
      got = await own(who).catch(() => null);
    if (mine !== turn || got === yours) return;
    yours = got;
    change();
  };
  addEventListener("portal-me", (e) => meet(e.detail));
  addEventListener("portal-out", () => meet(null));
  addEventListener("storage", (e) => e.key === "portal-in" && e.newValue === null && meet(null));
  if (hinted()) me().then(meet, () => {});
}
export const crew = (canvas) => (one ??= make(canvas));
function make(canvas) {
  const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      stencil: true,
      failIfMajorPerformanceCaveat: true,
    }),
    calm = matchMedia("(prefers-reduced-motion: reduce)");
  let um,
    uc,
    usun,
    usky,
    parts,
    sheets = [],
    last = 0,
    size = "",
    seen = "",
    from = 0;
  // whoever draws us is told when we look different
  const me = { changed() {} };
  const pics = SKINS.map((n) => {
    const i = new Image();
    i.src = `/skins/${n}.png?v=${FILES.skins[n + ".png"] ?? ""}`;
    return i;
  });
  if (!gl) return { pics, canvas, show() {}, solo() {}, wear() {}, faces() {} };
  // what the one in the middle wears by themselves
  const fill = () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, yours?.pic ?? pics[YOU]);
  const blades = (o) =>
    Array.from({ length: 9 }, (_, i) => {
      const r = Math.abs(Math.sin((i * 2 + o) * 12.9898) * 43758.5453) % 1;
      return [-6 + i * 1.35 + o * 0.6, -0.6, -4.2 - r * 1.4, 0.7, 1 + r * 2.1, 0.5, 9, 9];
    });
  function setup() {
    const pr = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, VS],
      [gl.FRAGMENT_SHADER, FS],
    ]) {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      gl.attachShader(pr, o);
    }
    gl.linkProgram(pr);
    gl.useProgram(pr);
    um = gl.getUniformLocation(pr, "m");
    uc = gl.getUniformLocation(pr, "c");
    usun = gl.getUniformLocation(pr, "sun");
    usky = gl.getUniformLocation(pr, "sky");
    const v = [],
      limb = (...boxes) => {
        const s = v.length / 6;
        boxes.forEach((b) => box(v, ...b));
        return [s, v.length / 6 - s];
      };
    parts = {
      h: limb([-4, 0, -4, 8, 8, 8, 0, 0], [-4, 0, -4, 8, 8, 8, 32, 0, 0.5]),
      b: limb([-4, 0, -2, 8, 12, 4, 16, 16], [-4, 0, -2, 8, 12, 4, 16, 32, 0.25]),
      ra: limb([-3, -10, -2, 4, 12, 4, 40, 16], [-3, -10, -2, 4, 12, 4, 40, 32, 0.25]),
      la: limb([-1, -10, -2, 4, 12, 4, 32, 48], [-1, -10, -2, 4, 12, 4, 48, 48, 0.25]),
      rs: limb([-2, -10, -2, 3, 12, 4, 40, 16], [-2, -10, -2, 3, 12, 4, 40, 32, 0.25]),
      ls: limb([-1, -10, -2, 3, 12, 4, 32, 48], [-1, -10, -2, 3, 12, 4, 48, 48, 0.25]),
      rl: limb([-2, -12, -2, 4, 12, 4, 0, 16], [-2, -12, -2, 4, 12, 4, 0, 32, 0.25]),
      // grass in front of their feet, in two greens
      g: limb(...blades(0)),
      d: limb(...blades(1)),
      ll: limb([-2, -12, -2, 4, 12, 4, 16, 48], [-2, -12, -2, 4, 12, 4, 0, 48, 0.25]),
    };
    // each box is front, back, right, left, top, underneath; the light comes low from ahead and to the right
    for (let i = 0; i * 6 < v.length; i++) v[i * 6 + 5] = [1.12, 0.62, 1.3, 0.5, 1.16, 0.34][Math.floor((i % 36) / 6)];
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    for (const [n, c, o] of [
      ["p", 3, 0],
      ["t", 2, 12],
      ["l", 1, 20],
    ]) {
      const i = gl.getAttribLocation(pr, n);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, c, gl.FLOAT, false, 24, o);
    }
    sheets = [];
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    Promise.all(pics.map((p) => p.decode())).then(() => {
      sheets = pics.map((img, i) => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        if (i === YOU) fill();
        else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        for (const [k, w] of [
          [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
          [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        ])
          gl.texParameteri(gl.TEXTURE_2D, k, w);
        return t;
      });
      last = 0;
      me.changed();
    });
  }
  setup();
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    sheets = [];
  });
  canvas.addEventListener("webglcontextrestored", () => {
    size = "";
    setup();
  });
  function body(P, t, i, shadow, thin, drop = 0) {
    const hop = i === 2 && !calm.matches ? Math.max(0, Math.sin(Math.min(1, (t - from / 1000) / 0.42) * Math.PI)) * 5 : 0,
      // now and then one of them turns to look at the one beside them
      turn = calm.matches ? 0 : 0.55 * Math.max(0, Math.sin(t * 0.31 + i * 1.9) - 0.55) * (i % 2 ? 1 : -1) * 2.2,
      sway = calm.matches ? 0 : Math.sin(t * 1.4 + i * 1.3) * 0.035,
      base = mul(P, shadow ? shadow : move(0, hop + drop, 0));
    const put = (name, M) => {
      gl.uniformMatrix4fv(um, false, mul(base, M));
      gl.drawArrays(gl.TRIANGLES, ...parts[name]);
    };
    put("b", move(0, 12, 0));
    put("h", mul(move(0, 24, 0), rot("y", turn)));
    put(thin ? "rs" : "ra", mul(move(-5, 22, 0), mul(rot("z", -0.05 - sway), rot("x", sway))));
    put(thin ? "ls" : "la", mul(move(5, 22, 0), mul(rot("z", 0.05 + sway), rot("x", -sway))));
    put("rl", move(-1.95, 12, 0));
    put("ll", move(1.95, 12, 0));
  }
  // draws people standing at [skin, x, y (of the window, -1 to 1), height of a pixel, facing]
  function draw(list, W, H, now, shade, sun, sky, grass) {
    const d = Math.min(devicePixelRatio, 1.5),
      w = Math.round(W * d),
      h = Math.round(H * d);
    if (size !== w + "x" + h) {
      canvas.width = w;
      canvas.height = h;
      size = w + "x" + h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clearStencil(0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.uniform3f(usun, ...sun);
    gl.uniform3f(usky, ...sky);
    for (const [skin, x, y, tall, face, i, near, drop] of list) {
      const P = new Float32Array([(tall * H) / W, 0, 0, 0, 0, tall, 0, 0, 0, 0, -0.004, 0, x, y, near, 1]),
        view3 = mul(P, mul(rot("x", 0.3), rot("y", Math.PI + face)));
      const thin = !skin && mine === YOU && !!yours?.slim;
      gl.bindTexture(gl.TEXTURE_2D, sheets[skin ? SKINS.indexOf(skin) : mine]);
      // the shadow: the same body pressed flat onto the ground, away from the light
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.EQUAL, 0, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
      gl.uniform4f(uc, 0.04, 0.05, 0.1, shade[2]);
      const c = Math.cos(face),
        s = Math.sin(face),
        [X, Z] = shade,
        flat = new Float32Array([1, 0, 0, 0, X * c - Z * s, 0.001, Z * c + X * s, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
      body(view3, now / 1000, i, flat, thin);
      gl.disable(gl.STENCIL_TEST);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.uniform4f(uc, 1.1, 1, 1, 1);
      body(view3, now / 1000, i, null, thin, drop);
      if (!grass) continue;
      // no two of them stand in the same grass
      gl.uniformMatrix4fv(
        um,
        false,
        mul(P, mul(rot("x", 0.3), mul(move((i - 2) * 0.5, -0.3 * (i % 3), 0), rot("y", Math.PI + (i * 0.83 - 1.4) * 0.34)))),
      );
      gl.uniform4f(uc, 0.44, 0.53, 0.17, 0.99);
      gl.drawArrays(gl.TRIANGLES, ...parts.g);
      gl.uniform4f(uc, 0.3, 0.4, 0.13, 0.99);
      gl.drawArrays(gl.TRIANGLES, ...parts.d);
    }
  }
  // they breathe at twenty-five pictures a second, and keep up with a moving page at whatever it runs at
  const due = (now, spot) => {
    if (!sheets.length || (now - last < 40 && last && spot === seen)) return false;
    seen = spot;
    last = now;
    return true;
  };
  if (ACCOUNTS)
    follow(() => {
      if (sheets.length) {
        gl.bindTexture(gl.TEXTURE_2D, sheets[YOU]);
        fill();
      }
      me.faces();
      if (mine === YOU) me.wear();
      dispatchEvent(new Event("portal-skin"));
    });
  return Object.assign(me, {
    pics,
    canvas,
    // the picker, once it is there, shows the same
    faces() {},
    wear() {
      from = performance.now();
      last = 0;
      me.changed();
    },
    // how much of them to show, what part of the painting is in the window, and how far the view leans: they stand on
    // the grass, so they go exactly as far as it does (valley.glsl)
    show(k, view, W, H, now, sway) {
      canvas.style.opacity = 1;
      canvas.style.visibility = k ? "visible" : "hidden";
      if (!k || !due(now, view.join() + k + sway.map((v) => v.toFixed(5)))) return;
      const [l, t0, sx, sy] = view,
        list = STAND.map(([skin, u, v, face, d], i) => [
          skin,
          ((u + sway[0] * (d - 0.3) - l) / sx) * 2 - 1,
          1 - ((v + sway[1] * (d - 0.3) - t0) / sy) * 2,
          // how tall somebody is there, from how big a block is that near
          ((0.05 + (v - 0.8) * 1.05) * 2) / sy / 32,
          face,
          i,
          (0.95 - v) * 2,
          // they turn up one after another, you first, each with a small hop
          calm.matches ? 0 : 5 * Math.max(0, 1 - (k * 6 - ORDER[i]) * 1.4) ** 2,
        ])
          .filter(([, , , , , i]) => k * 6 > ORDER[i])
          .sort((a, b) => b[2] - a[2]);
      draw(list, W, H, now, [1.05, -0.5, 0.44], [1.24, 1.06, 0.78], [0.82, 0.92, 1.16], true);
    },
    // you, alone, about to step through: feet at (x, y) in CSS pixels, `px` a skin pixel, lit by the portal ahead
    solo(x, y, px, W, H, now, glow) {
      canvas.style.opacity = 1;
      canvas.style.visibility = "visible";
      if (due(now, [x, y, px].join()))
        draw([[null, (x / W) * 2 - 1, 1 - (y / H) * 2, (px * 2) / H, 0, 2, 0]], W, H, now, [0.12, -0.75, 0.6], glow, [0.36, 0.3, 0.56]);
    },
  });
}

// the skins to pick from, as faces
export function wardrobe(pick) {
  const { pics, wear } = one;
  const faces = pics.map((img, i) => {
    const b = document.createElement("button"),
      c = document.createElement("canvas");
    b.type = "button";
    b.setAttribute("role", "radio");
    c.width = c.height = 8;
    b.append(c);
    pick.append(b);
    return () => {
      const own = i === YOU && yours,
        label = own ? own.name : SKINS[i][0].toUpperCase() + SKINS[i].slice(1);
      b.setAttribute("aria-label", label);
      b.title = label;
      img.decode().then(() => {
        const g = c.getContext("2d"),
          from = (i === YOU && yours?.pic) || img;
        g.clearRect(0, 0, 8, 8);
        g.drawImage(from, 8, 8, 8, 8, 0, 0, 8, 8);
        g.drawImage(from, 40, 8, 8, 8, 0, 0, 8, 8);
      });
    };
  });
  one.faces = () => faces.forEach((f) => f());
  one.faces();
  choose([...pick.children], (i) => {
    mine = i;
    wear();
  })(mine);
}
