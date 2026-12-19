// A small player model: six boxes and their outer layers, drawn only when something changes.
import { choose } from "./_choose.js";
const VS =
  "attribute vec3 p;attribute vec2 t;attribute float l;uniform mat4 m;varying vec2 u;varying float s;void main(){gl_Position=m*vec4(p,1.);u=t/64.;s=l;}";
const FS =
  "precision mediump float;uniform sampler2D k;varying vec2 u;varying float s;void main(){vec4 c=texture2D(k,u);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb*s,1.);}";
const SKINS = ["steve", "alex", "ari", "efe", "kai", "makena", "noor", "sunny", "zuri"];
// The ones with three-pixel arms. All nine files here are the wide-armed kind; a slim one added later goes in this set.
const SLIM = new Set();
// Each limb: forward and sideways, in radians.
const POSES = {
  Stand: {},
  Walk: { la: [0.7, 0], ra: [-0.7, 0], ll: [-0.6, 0], rl: [0.6, 0] },
  Wave: { ra: [0, -2.65], h: [0, 0.12] },
  Sneak: { b: [0.45, 0], la: [0.1, 0], ra: [0.1, 0], h: [0.1, 0], down: 1.6 },
};
const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  return o;
};
const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const turn = {
  x: (c, s) => [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1],
  y: (c, s) => [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1],
  z: (c, s) => [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
};
const rot = (axis, a) => new Float32Array(turn[axis](Math.cos(a), Math.sin(a)));

// One box with Minecraft's unwrapping. (x, y, z) is its low corner, (u, v) its place on the sheet.
function box(out, x, y, z, w, h, d, u, v, grow = 0) {
  const X = x - grow,
    Y = y - grow,
    Z = z - grow,
    P = x + w + grow,
    Q = y + h + grow,
    R = z + d + grow;
  const quad = (c, u0, v0, u1, v1, l) => {
    const t = [
      [u0, v1],
      [u1, v1],
      [u1, v0],
      [u0, v0],
    ];
    for (const i of [0, 1, 2, 0, 2, 3]) out.push(...c[i], ...t[i], l);
  };
  quad(
    [
      [X, Y, R],
      [P, Y, R],
      [P, Q, R],
      [X, Q, R],
    ],
    u + d,
    v + d,
    u + d + w,
    v + d + h,
    0.96,
  ); // front
  quad(
    [
      [P, Y, Z],
      [X, Y, Z],
      [X, Q, Z],
      [P, Q, Z],
    ],
    u + 2 * d + w,
    v + d,
    u + 2 * d + 2 * w,
    v + d + h,
    0.8,
  ); // back
  quad(
    [
      [X, Y, Z],
      [X, Y, R],
      [X, Q, R],
      [X, Q, Z],
    ],
    u,
    v + d,
    u + d,
    v + d + h,
    0.72,
  ); // the player's right
  quad(
    [
      [P, Y, R],
      [P, Y, Z],
      [P, Q, Z],
      [P, Q, R],
    ],
    u + d + w,
    v + d,
    u + 2 * d + w,
    v + d + h,
    0.72,
  ); // and left
  quad(
    [
      [X, Q, R],
      [P, Q, R],
      [P, Q, Z],
      [X, Q, Z],
    ],
    u + d,
    v,
    u + d + w,
    v + d,
    1,
  ); // top
  quad(
    [
      [X, Y, Z],
      [P, Y, Z],
      [P, Y, R],
      [X, Y, R],
    ],
    u + d + w,
    v + d,
    u + d + 2 * w,
    v,
    0.55,
  ); // underneath
}
const radio = (label, box) => {
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("role", "radio");
  b.setAttribute("aria-label", label);
  b.title = label;
  box.append(b);
  return b;
};

export default async function (stage, pick, poses) {
  const canvas = stage.querySelector("canvas"),
    hint = stage.querySelector("[data-hint]"),
    calm = matchMedia("(prefers-reduced-motion: reduce)");
  // a browser drawing in software (no graphics card to hand) gets the still page: this would be too slow there
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) {
    stage.classList.add("is-flat");
    pick.classList.add("is-off");
    poses.classList.add("is-off");
    return;
  }
  const sheets = await Promise.all(
    SKINS.map(async (n) => {
      const i = new Image();
      i.src = `/skins/${n}.png?v=${FILES.skins[n + ".png"] ?? ""}`;
      await i.decode();
      return i;
    }),
  );
  const slim = SKINS.map((name) => SLIM.has(name));
  sheets.forEach((img, i) => {
    const c = document.createElement("canvas");
    c.width = c.height = 8;
    const g = c.getContext("2d");
    g.drawImage(img, 8, 8, 8, 8, 0, 0, 8, 8);
    g.drawImage(img, 40, 8, 8, 8, 0, 0, 8, 8);
    radio(SKINS[i][0].toUpperCase() + SKINS[i].slice(1), pick).append(c);
  });
  for (const n of Object.keys(POSES)) radio(n, poses).textContent = n;

  // everything made on the graphics card, in one place, because it has to be made again if the card drops the canvas
  let um,
    lost = false,
    worn = 1;
  const setup = () => {
    const shader = (t, s) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        return o;
      },
      pr = gl.createProgram();
    gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    gl.useProgram(pr);
    um = gl.getUniformLocation(pr, "m");
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (const [n, c, o] of [
      ["p", 3, 0],
      ["t", 2, 12],
      ["l", 1, 20],
    ]) {
      const i = gl.getAttribLocation(pr, n);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, c, gl.FLOAT, false, 24, o);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
      [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  setup();
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    setup();
    dress(worn);
  });

  const limbs = {},
    full = (p) => ({ la: [0, 0.06], ra: [0, -0.06], ll: [0, 0], rl: [0, 0], h: [0, 0], b: [0, 0], down: 0, ...p });
  let yaw = -0.5,
    spin = 0,
    raf = 0,
    held = null,
    at = full(),
    was = at,
    to = at,
    t0 = 0;
  const wake = () => {
    raf ||= requestAnimationFrame(draw);
  };
  function dress(i) {
    worn = i;
    if (lost) return;
    const w = slim[i] ? 3 : 4,
      v = [],
      limb = (name, ...boxes) => {
        const s = v.length / 6;
        boxes.forEach((b) => box(v, ...b));
        limbs[name] = [s, v.length / 6 - s];
      };
    limb("h", [-4, 0, -4, 8, 8, 8, 0, 0], [-4, 0, -4, 8, 8, 8, 32, 0, 0.5]);
    limb("b", [-4, 0, -2, 8, 12, 4, 16, 16], [-4, 0, -2, 8, 12, 4, 16, 32, 0.25]);
    limb("ra", [1 - w, -10, -2, w, 12, 4, 40, 16], [1 - w, -10, -2, w, 12, 4, 40, 32, 0.25]);
    limb("la", [-1, -10, -2, w, 12, 4, 32, 48], [-1, -10, -2, w, 12, 4, 48, 48, 0.25]);
    limb("rl", [-2, -12, -2, 4, 12, 4, 0, 16], [-2, -12, -2, 4, 12, 4, 0, 32, 0.25]);
    limb("ll", [-2, -12, -2, 4, 12, 4, 16, 48], [-2, -12, -2, 4, 12, 4, 0, 48, 0.25]);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheets[i]);
    wake();
  }
  function draw(now) {
    raf = 0;
    if (lost) return;
    const d = Math.min(devicePixelRatio, 2),
      w = Math.round(canvas.clientWidth * d),
      h = Math.round(canvas.clientHeight * d);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    let k = calm.matches ? 1 : Math.min(1, Math.max(0, now - t0) / 280);
    const e = 1 - Math.pow(1 - k, 3);
    at = {};
    for (const n in to) at[n] = Array.isArray(to[n]) ? to[n].map((x, i) => was[n][i] + (x - was[n][i]) * e) : was[n] + (to[n] - was[n]) * e;
    if (held === null && spin) {
      yaw += spin;
      spin *= 0.92;
      if (Math.abs(spin) < 0.0008) spin = 0;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const f = 1 / Math.tan(0.24),
      near = 20,
      far = 260,
      dist = Math.max(80, (58 * h) / w),
      P = new Float32Array([
        (f * h) / w,
        0,
        0,
        0,
        0,
        f,
        0,
        0,
        0,
        0,
        (far + near) / (near - far),
        -1,
        0,
        0,
        (2 * far * near) / (near - far),
        0,
      ]);
    const view = mul(mul(P, move(0, 0, -dist)), mul(rot("x", 0.13), mul(rot("y", yaw), move(0, -16 - at.down, 0))));
    const part = (name, M) => {
      gl.uniformMatrix4fv(um, false, M);
      gl.drawArrays(gl.TRIANGLES, ...limbs[name]);
    };
    const hip = mul(view, mul(move(0, 12, 0), rot("x", at.b[0]))),
      on = (x, y, side, fwd) => mul(hip, mul(move(x, y, 0), mul(rot("z", side), rot("x", fwd))));
    part("b", hip);
    part("h", on(0, 12, at.h[1], at.h[0] - at.b[0]));
    part("ra", on(-5, 10, at.ra[1], at.ra[0]));
    part("la", on(5, 10, at.la[1], at.la[0]));
    for (const [n, x] of [
      ["rl", -1.95],
      ["ll", 1.95],
    ])
      part(n, mul(view, mul(move(x, 12, 0), rot("x", at[n][0]))));
    if (k < 1 || spin) wake();
  }
  const turned = () => hint.classList.add("is-gone");
  canvas.addEventListener("pointerdown", (e) => {
    held = e.clientX;
    spin = 0;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (held === null) return;
    spin = (e.clientX - held) * 0.011;
    yaw += spin;
    held = e.clientX;
    turned();
    wake();
  });
  for (const n of ["pointerup", "pointercancel"])
    canvas.addEventListener(n, () => {
      held = null;
      if (calm.matches) spin = 0;
      wake();
    });
  canvas.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) {
      e.preventDefault();
      yaw += d * 0.3;
      turned();
      wake();
    }
  });
  new ResizeObserver(wake).observe(canvas);
  choose([...pick.children], dress)(1);
  choose([...poses.children], (i) => {
    was = at;
    to = full(Object.values(POSES)[i]);
    t0 = performance.now();
    wake();
  })(0, true);
}
