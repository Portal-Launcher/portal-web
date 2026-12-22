// Cherry Valley, relit live. The same view was painted at four times of day with every lamp off, and once more
// with every lamp on; the difference between the two nights is the light the lamps really add, on the walls, the
// grass and the river. Each lamp belongs to somebody (who), so each house can be lit on its own.
precision highp float;
uniform sampler2D skyA, skyB, lamps, halo, map, who;
uniform float any, blend, time, shade, calm, deep, zoom, mute, on5, words;   // words: how far down a tall window they reach
uniform vec4 on;
uniform vec3 walk;       // somebody crossing a room: where, on which floor, and how solid
uniform vec2 size, focus, lean, crop;   // crop: where the pictures start across the painting, and how much of it they hold
const float ART = 16. / 9.;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 lin(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }
vec3 srgb(vec3 c) { return max(1.055 * pow(max(c, 0.), vec3(.416666667)) - .055, 0.); }
// a slowly changing number along one row of the river, 0 to 1
float ripple(float x, float row, float t) {
  float i = floor(x), f = fract(x), n = floor(t), g = fract(t);
  f = f * f * (3. - 2. * f);
  g = g * g * (3. - 2. * g);
  vec2 a = vec2(i, row * 7. + n), b = vec2(i, row * 7. + n + 1.), e = vec2(1., 0.);
  return mix(mix(hash(a), hash(a + e), f), mix(hash(b), hash(b + e), f), g);
}
vec2 at(vec2 p) { return vec2((p.x - crop.x) / crop.y, p.y); }
// how much of the light at this spot is on, for whoever is in
float home(vec2 p) {
  vec3 a = texture2D(who, vec2(p.x * .5, p.y)).rgb;
  float b = texture2D(who, vec2(.5 + p.x * .5, p.y)).r;
  return dot(a, on.rgb) + b * on.a + max(0., 1. - a.r - a.g - a.b - b) * on5;
}
void main() {
  vec2 s = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size;
  float a = size.x / size.y, t = time;
  vec2 span = (a > ART ? vec2(1., ART / a) : vec2(a / ART, 1.)) / zoom;
  vec2 uv = focus * (1. - span) + s * span;
  // near things slide more than far ones when the head moves; asked twice, so edges follow the nearer thing
  float d = texture2D(map, uv).r;
  d = texture2D(map, uv - lean * (d - .3) * .5).r;
  vec2 p = uv - lean * (d - .3);
  vec3 m = texture2D(map, p).rgb;
  // how close the river is comes from the height on the view: the depth map has steps, and ripples would show them
  float water = m.g, far = mix(1.4, .45, smoothstep(.52, 1., p.y));
  // the river: long low ripples, tighter with distance
  vec2 w = vec2(sin(p.y * 420. * far + t * 1.3 + sin(p.x * 60. + t * .5) * 1.6) + .6 * sin(p.y * 690. * far - t * 1.9 + p.x * 90.),
                sin(p.x * 130. + t * .8 + p.y * 300.)) * vec2(.0011, .0006) * calm * water;
  // most of the time it is one time of day, and then only one painting is read
  vec2 sky = at(p + w);
  vec3 c = blend <= 0. ? texture2D(skyA, sky).rgb : blend >= 1. ? texture2D(skyB, sky).rgb : mix(texture2D(skyA, sky).rgb, texture2D(skyB, sky).rgb, blend);
  c = lin(c);
  c *= mix(vec3(1.), vec3(.42, .44, .56), deep);
  // stars where the sky is clear of cloud, square like everything else here (on a phone, none behind the bar)
  if (deep > 0. && m.b > .5) {
    vec2 g = vec2(p.x * 480., p.y * 270.);
    float h = hash(floor(g)), l = dot(c, vec3(.3, .5, .2)), tw = .65 + .35 * calm * sin(t * (.4 + fract(h * 40.)) + h * 900.);
    c += step(.9958, h) * deep * tw * smoothstep(.55, .1, p.y) * smoothstep(.0135, .008, l) * (size.x > size.y ? 1. : smoothstep(.15, .2, (size.y - gl_FragCoord.y) / size.x)) * vec3(.62, .66, .95) * (.35 + .65 * fract(h * 7919.));
  }
  // leaves the moon cannot reach are nearly grey
  if (deep > 0.) c = mix(c, vec3(dot(c, vec3(.3, .5, .2))) * vec3(.74, .62, .95), smoothstep(.004, .035, min(c.r, c.b) - c.g) * .62 * deep);
  // you have dropped out: the world goes on, a little further away, but their lamps keep their colour
  c = mix(c, dot(c, vec3(.3, .59, .11)) * vec3(.72, .74, 1.), mute * .5) * (1. - mute * .42);
  if (any > 0.) {
  // on water the light is soft: a mirror of it would show every plank of the dock
  vec3 L = water > .5 ? texture2D(halo, at(p + w), 3.).rgb : texture2D(lamps, at(p)).rgb, H = texture2D(halo, at(p), 3.5).rgb, F = texture2D(halo, at(p), 5.).rgb;
  vec3 glow = L * L * (1.55 - water * .8) + (H * H * .45 + F * F * .7) * (1. - water * .5);
  float glass = step(.2, m.b) * step(m.b, .5);
  // a head and shoulders between the lamp and the glass
  vec2 who2 = abs(vec2(p.x - walk.x, p.y - walk.y)) * vec2(ART, 1.);
  float body = step(who2.x, p.y > walk.y - .004 ? .0052 : .0032) * step(-.0125, p.y - walk.y) * step(who2.y, .03);
  glow *= 1. - .86 * glass * body * walk.z;
  if (glow.r + glow.g + glow.b > .002) c += glow * home(p);
  // on moving water a lamp becomes a path of short bright dashes towards whoever is looking, row by row
  if (water > .02 && p.x > .3) {
    vec3 path = vec3(0.);
    float row = floor(p.y * 330.), bend = (ripple(row * 3.7, row, t * .8 * calm) - .5) * .0085;
    for (int k = 0; k < 7; k++) {
      vec2 q = vec2(p.x + bend, .690 - float(k) * .034);
      vec3 h = texture2D(halo, at(q), 2.).rgb;
      path += h * h * home(q);
    }
    float dash = smoothstep(.34, .74, ripple(p.x * 95. + row * 5.3, row, t * .9 * calm));
    c += path * (.1 + 1.25 * dash) * water * .62 * exp(-max(0., p.y - .70) * 9.);
  }
  }
  // quiet room for the words: the left on a wide window, the top and bottom on a tall one
  float room = a > 1. ? smoothstep(.62, .0, s.x) : max(1. - smoothstep(words - .12, words + .07, s.y), smoothstep(.62, 1., s.y));
  c *= 1. - shade * room * .74;
  // petals off the big tree, falling across the view; each is lit by whatever light it is passing through
  for (int k = 0; k < 3; k++) {
    float n = 5. + float(k) * 4., v = t * (.26 - float(k) * .045);
    vec2 g = vec2(uv.x * ART * n + v * .9, uv.y * n - v), id = floor(g);
    float h = hash(id + float(k) * 37.);
    if (h < .74 + .17 * deep) continue;
    float turn = t * (.7 + h) + h * 90.;
    vec2 o = fract(g) - vec2(.25 + .5 * fract(h * 57.) + .14 * sin(turn), .25 + .5 * fract(h * 131.));
    float r = .017 + .012 * fract(h * 311.);
    o.x /= .45 + .55 * abs(cos(turn * 1.3));
    c = mix(c, vec3(1., .5, .68) * (.1 + 1.25 * dot(c, vec3(.3, .55, .15))) + vec3(.02, .008, .016), step(max(abs(o.x), abs(o.y)), r) * (1. - shade * room) * .92);
  }
  gl_FragColor = vec4(srgb(c) + (hash(gl_FragCoord.xy + fract(t) * 61.) - .5) / 255., 1.);
}
