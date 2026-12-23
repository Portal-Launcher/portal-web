// The player model: boxes with Minecraft's unwrapping, the matrices that place them, and the skins the site has.
export const SKINS = ["steve", "alex", "ari", "efe", "kai", "makena", "noor", "sunny", "zuri"];
export const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  return o;
};
export const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const turn = {
  x: (c, s) => [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1],
  y: (c, s) => [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1],
  z: (c, s) => [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
};
export const rot = (axis, a) => new Float32Array(turn[axis](Math.cos(a), Math.sin(a)));

// One box with Minecraft's unwrapping. (x, y, z) is its low corner, (u, v) its place on the sheet.
export function box(out, x, y, z, w, h, d, u, v, grow = 0) {
  const X = x - grow,
    Y = y - grow,
    Z = z - grow,
    P = x + w + grow,
    Q = y + h + grow,
    R = z + d + grow;
  const quad = (c, u0, v0, u1, v1, l) => {
    // a hair inside its place on the sheet: a smoothed edge would pick up the row next to it
    const a = Math.sign(u1 - u0) * 0.12,
      b = Math.sign(v1 - v0) * 0.12;
    u0 += a;
    u1 -= a;
    v0 += b;
    v1 -= b;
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
