// The opening story: one village, one night. A lit window is a friend who is playing. One list, who is on, feeds
// the windows, the river, the friends card and the music, so they can never disagree. It is worked out from where
// the page is (and which buttons were pressed), so scrolling back, jumping and reloading midway all look right.
import { Portal, FRAME_H } from "./_portal.js";
import { Valley } from "./_valley.js";
import * as sound from "./_sound.js";
import { $, $$, h } from "./_dom.js";
import { t } from "./_say.js";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  part = (p, a, b) => clamp((p - a) / (b - a)),
  mix = (a, b, k) => a + (b - a) * k,
  ease = (k) => k * k * (3 - 2 * k),
  calm = matchMedia("(prefers-reduced-motion: reduce)"),
  small = () => innerWidth <= 860;

// who, where their house is on the painting (0 to 1), how near it is (map.webp), and the light at which they step outside: their lamps go off then (_people.js brings them out)
const GROUP = [
    { name: "You", at: [0.665, 0.435], near: 0.22, dawn: 2.48 },
    { name: "Novaa", at: [0.535, 0.475], near: 0.18, dawn: 2.75 },
    { name: "KelpForest", at: [0.762, 0.43], near: 0.29, dawn: 2.56 },
    { name: "brickmason_", at: [0.708, 0.285], near: 0.25, dawn: 2.66 },
    { name: "Juniper", at: [0.664, 0.4], near: 0.1, dawn: 2.83 },
  ],
  // the camera at the middle of each part: how close, which spot of the painting, and where on the window it sits
  WIDE = {
    open: [1.5, 0.6, 0.6, 0.56, 0.56],
    home: [1.05, 0.6, 0.5, 0.6, 0.5],
    play: [1.55, 0.665, 0.6, 0.72, 0.57],
    join: [1.27, 0.68, 0.5, 0.735, 0.5],
    whole: [1.02, 0.5, 0.5, 0.5, 0.5],
    push: [1.24, 0.68, 0.52, 0.775, 0.52],
    crash: [1.45, 0.665, 0.6, 0.72, 0.58],
    dawn: [1.04, 0.55, 0.9, 0.55, 0.9],
  },
  TALL = {
    open: [1.3, 0.66, 0.6, 0.5, 0.5],
    home: [1, 0.66, 0.5, 0.5, 0.5],
    play: [1.3, 0.665, 0.58, 0.5, 0.5],
    join: [1.06, 0.65, 0.5, 0.5, 0.47],
    whole: [1, 0.65, 0.5, 0.5, 0.5],
    push: [1.06, 0.65, 0.5, 0.5, 0.47],
    crash: [1.35, 0.67, 0.56, 0.5, 0.565],
    dawn: [1, 0.605, 0.5, 0.5, 0.5],
  },
  LOW = [1.2, 0.65, 0.42, 0.5, 0.52],
  NEAR = [1.3, 0.665, 0.58, 0.5, 0.5],
  DOWN = [1.5, 0.67, 0.56, 0.5, 0.665],
  SHADE = { open: 0.2, home: 0.86, play: 0.8, join: 0.7, whole: 0.1, push: 0.95, crash: 0.9, dawn: 0.3 },
  // the rooms somebody can be seen crossing: whose, from where to where, and on which floor
  ROOMS = [
    [0, 0.612, 0.67, 0.618],
    [0, 0.698, 0.72, 0.619],
    [1, 0.53, 0.55, 0.542],
    [3, 0.694, 0.71, 0.459],
    [2, 0.78, 0.8, 0.487],
  ],
  // what a press does, said to somebody who cannot see the lights
  SAID = {
    play: t("home.saidPlay"),
    push: t("home.saidPush"),
    fix: t("home.saidFix"),
  };

export function night({ bar }) {
  const tale = $("[data-tale]"),
    stage = $("[data-stage]"),
    copy = $("[data-copy]"),
    tags = $("[data-tags]"),
    listen = $(".step__sound", tale),
    say = $("[data-said]", tale),
    beats = $$("[data-beat]", tale).map((el) => ({ el, name: el.dataset.beat, body: $(".beat__in", el) })),
    valley = new Valley($("[data-valley]")),
    // The height of the window with a phone's address bar in it. The bar comes and goes whenever the page turns round,
    // and nothing here may move with it: everything is worked out from this height, never from innerHeight.
    ruler = stage.appendChild(h("div", { class: "tale__ruler" })),
    // a phone with its bars showing is short: the houses go lower, clear of the words
    cams = () => (V <= W ? WIDE : W / V < 0.52 ? TALL : { ...TALL, join: LOW, push: LOW, play: NEAR, crash: DOWN }),
    finger = matchMedia("(pointer: coarse)");
  const portal = new Portal($("[data-portal]"), place, { backdrop: [0.043, 0.035, 0.067] });
  // what a press changed: the moment you pressed, or nothing
  const did = { play: 0, push: 0, fix: 0 };
  const presses = Object.fromEntries($$("[data-press]", tale).map((b) => [b.dataset.press, b])),
    lit = [0, 0, 0, 0, 0],
    cam = {};
  let W = innerWidth,
    H = innerHeight,
    V = innerHeight,
    end = 0,
    hz = 60,
    beatsOf = [],
    live = false,
    raf = 0,
    then = 0,
    drawn = 0,
    lastY = -1,
    shown = true,
    here = null,
    chosen = -1,
    aim = [0, 0],
    lean = [0, 0],
    mute = 0,
    before = {},
    people = null,
    held = "";

  function place() {
    const w = stage.clientWidth,
      hh = Math.min(ruler.offsetHeight || innerHeight, stage.clientHeight),
      words = [...copy.children],
      pad = 20,
      keep = [
        Math.min(...words.map((e) => e.offsetLeft)) - pad,
        words[0].offsetTop - pad,
        Math.max(...words.map((e) => e.offsetLeft + e.offsetWidth)) + pad,
        words.at(-1).offsetTop + words.at(-1).offsetHeight + pad,
      ];
    if (small()) {
      const top = 60,
        room = Math.max(120, copy.firstElementChild.offsetTop - top);
      return {
        cell: Math.max(2, Math.floor((Math.min(room * 0.86, w * 0.7) / FRAME_H) * 2) / 2),
        x: Math.round(w / 2),
        y: Math.round(top + room * 0.44),
        keep,
      };
    }
    return {
      cell: Math.max(4, Math.round((Math.min(hh, w * 0.66) * 0.8) / FRAME_H)),
      x: Math.round(w * 0.74),
      y: Math.round(hh * 0.525),
      keep,
    };
  }
  function measure() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    V = ruler.offsetHeight || innerHeight;
    const top = tale.getBoundingClientRect().top + scrollY;
    for (const b of beats) {
      // words taller than the window scroll through it before they hold still, so nothing is ever cut off
      const tall = b.body.offsetHeight;
      b.el.style.setProperty("--tall", tall + "px");
      // on a phone the words stand over the houses: names stay under them
      const lead = small() && $(".lead", b.body);
      b.low = lead ? lead.offsetTop + lead.offsetHeight : 0;
      b.high = tall;
    }
    for (const b of beats) {
      b.top = top + b.el.offsetTop;
      b.size = b.el.offsetHeight;
    }
    end = top + tale.offsetHeight;
    // the names are set in letters of one width: measured once, never while the page moves
    names.forEach((el, k) => {
      wide[k] = el.offsetWidth / 2;
      letter = (el.offsetWidth - 18) / el.textContent.length;
    });
    valley.resize(W, H);
    lastY = -1;
    wake();
  }
  // where the page is in the story: which part, and how far through it (0 as its top crosses the middle of the window)
  function where(y) {
    const mid = y + V / 2;
    let i = beats.length - 1;
    while (i > 0 && mid < beats[i].top) i--;
    const b = beats[i];
    return [i, i ? clamp((mid - b.top) / b.size) : clamp(y / (b.size - V / 2))];
  }
  // everything that is true at this moment
  function story(y, now) {
    const [i, p] = where(y),
      name = beats[i].name,
      n = (k) => beats.findIndex((b) => b.name === k),
      past = (k, at) => i > n(k) || (i === n(k) && p >= at),
      // while a button has the keyboard the page leaves the pressing to you
      turn = (k, at) => past(k, at) && !(i === n(k) && held === k),
      through = (k) => (i > n(k) ? 1 : i < n(k) ? 0 : p);
    // a press runs its part of the story by the clock; scrolling runs it by the page; whichever is further along counts
    const push = Math.max(
        turn("push", 0) ? part(through("push"), ...(small() ? [0.39, 0.58] : [0.26, 0.56])) : 0,
        did.push && i >= n("push") ? clamp((now - did.push) / 5200) : 0,
      ),
      fixed = turn("crash", small() ? 0.48 : 0.47) || (!!did.fix && i >= n("crash")),
      crashed = past("crash", 0.05) && !fixed,
      playing = turn("play", 0.46) || (!!did.play && i >= n("play")),
      // the page presses the button itself if you do not, and is seen to
      press = held
        ? ""
        : name === "play" && p > 0.38 && !playing
          ? "play"
          : name === "push" && p > (small() ? 0.32 : 0.19) && !push
            ? "push"
            : name === "crash" && p > (small() ? 0.42 : 0.38) && !fixed
              ? "fix"
              : "",
      tod = part(through("home"), 0.12, 0.95) + ease(part(through("play"), 0, 0.42)) + ease(part(through("dawn"), 0, 0.35));
    const on = GROUP.map((g, k) => {
      if (tod > g.dawn) return 0;
      if (!k) return playing && !crashed ? 1 : 0;
      if (!past("join", [0, 0.08, 0.18, 0.3, 0.42][k])) return 0;
      // they stop, and come back with the new version
      const q = push * 5 - k * 0.9;
      return q > 0 && q < 0.85 ? 0 : 1;
    });
    return { i, p, name, on, press, explained: past("crash", 0.2), push, crashed, fixed, playing, tod, through: i > 0 || p > 0.4 };
  }
  function camera(i, p) {
    const c = cams();
    // for people who asked for less movement the view never moves; the portal fades instead
    if (calm.matches) return c.home;
    const list = beats.map((b) => c[b.name]),
      // the open part flies in; after it each view holds, and moves over to the next where the two parts meet
      a = list[i],
      // (the flight in goes all the way to the first view, so nothing is left of it to do there)
      other = p < 0.5 ? (i > 1 ? list[i - 1] : a) : list[i + 1],
      k = !i ? 0 : p < 0.5 ? 0.5 - ease(clamp(p / 0.34)) / 2 : ease(clamp((p - 0.66) / 0.34)) / 2;
    if (!i) return mixCam(a, list[1], ease(clamp(p * 1.05)));
    return other ? mixCam(a, other, k) : a;
  }
  // The view eases after a finger: a flick crosses half a part between two frames. A leap to another part is made at once.
  let view = null,
    from = 0;
  function follow(to, i, dt) {
    if (!view || !finger.matches || calm.matches || Math.abs(i - from) > 1) view = to;
    else {
      const k = 1 - Math.exp(-dt / 120);
      view = to.map((v, n) => (Math.abs(v - view[n]) < 0.0004 ? v : mix(view[n], v, k)));
    }
    from = i;
    return view.some((v, n) => v !== to[n]);
  }
  const mixCam = (a, b, k) => a.map((v, i) => (i ? mix(v, b[i], k) : Math.exp(mix(Math.log(v), Math.log(b[0]), k))));
  function look([z, u, v, x, y]) {
    // never wider than the part of the paintings that is here
    valley.zoom = 1;
    valley.zoom = Math.max(z, valley.view(W, H)[2] / valley.crop[1]);
    valley.focus = [0.5, 0.5];
    const [, , sx, sy] = valley.view(W, H),
      lo = valley.crop[0],
      hi = valley.crop[0] + valley.crop[1],
      left = clamp(u - sx * x, lo, Math.max(lo, hi - sx)),
      top = clamp(v - sy * y, 0, 1 - sy);
    valley.focus = [sx < 1 ? left / (1 - sx) : 0.5, sy < 1 ? top / (1 - sy) : 0.5];
    cam.box = [left, top, sx, sy];
  }

  function frame(now) {
    raf = 0;
    if (!shown || document.hidden) return;
    const y = Math.max(0, scrollY),
      moved = y !== lastY,
      was = then,
      gap = now - was,
      dt = Math.min(100, gap || 16);
    then = now;
    // a part that has been scrolled back past has not happened yet
    const [at] = where(y);
    for (const [k, i] of beatsOf) if (at < i) did[k] = 0;
    const s = story(y, now);
    if (moved) scrolled(y, s);
    lastY = y;
    // lamps warm up and go out rather than switch; so does the distance the world keeps while you are out
    let busy = false;
    const first = !drawn || calm.matches;
    s.on.forEach((on, k) => {
      // somebody who is out for a moment to get the new version has not gone home
      const v = on || !k || !(s.push > 0 && s.push < 1) ? on : 0.16,
        d = v - lit[k];
      if (Math.abs(d) > 0.004) {
        lit[k] = first ? v : lit[k] + d * (1 - Math.exp(-dt / (d > 0 ? 210 : 110)));
        busy = true;
      } else lit[k] = v;
    });
    const md = (s.crashed ? 1 : 0) - mute;
    if (Math.abs(md) > 0.004) {
      mute = first ? mute + md : mute + md * (1 - Math.exp(-dt / 260));
      busy = true;
    } else mute = s.crashed ? 1 : 0;
    const before = lean.map((v) => v.toFixed(3)).join();
    for (const k of [0, 1]) lean[k] += ((calm.matches ? 0 : aim[k]) - lean[k]) * (1 - Math.exp(-dt / 320));
    if (lean.map((v) => v.toFixed(3)).join() !== before) busy = true;
    tell(s);
    // how dark it is behind the words, and how far down they reach on a phone, go over from one part to the next
    const next = clamp(s.i + (s.p < 0.5 ? -1 : 1), 0, beats.length - 1),
      over = Math.abs(s.p - 0.5) ** 3 * 4,
      reach = (i) => beats[i].low || 0.3 * H;
    if (follow([...camera(s.i, s.p), mix(SHADE[s.name], SHADE[beats[next].name], over), mix(reach(s.i), reach(next), over) / H], s.i, dt))
      busy = true;
    // the water needs thirty pictures a second; a moving page gets every one the screen can show
    if (moved || busy || now - drawn > 32) {
      // only the time between two frames that were both drawn says how the graphics card is doing
      if (drawn && drawn === was && gap < 200) valley.pace(gap, hz);
      else if (gap < 200) rate(gap);
      drawn = now;
      const t = now / 1000;
      look(view);
      const sway = [lean[0] * 0.014, lean[1] * 0.007];
      cam.sway = sway;
      Object.assign(valley, {
        tod: s.tod,
        mute,
        shade: view[5],
        // on a phone the houses are quieter behind the words, however far down those reach
        words: view[6],
        lean: sway,
        walk: stroll(t),
        // a flame is never quite still
        on: lit.map((v, k) =>
          calm.matches
            ? v
            : v * (0.97 + 0.03 * Math.sin(t * (5.1 + k) + 3 * Math.sin(t * 1.7 + k))) * (chosen === k ? 1.5 : chosen >= 0 ? 0.8 : 1),
        ),
      });
      valley.draw(t);
      name(s);
      people?.show(s.name === "dawn" ? part(s.p, 0.17, 0.3) : 0, cam.box, W, H, now, sway);
    }
    // with movement turned off, a picture that is finished is left alone until something changes
    if (!calm.matches || busy || (s.push > 0 && s.push < 1)) wake();
  }
  // look again, though the page has not moved
  const redo = () => {
    lastY = -1;
    wake();
  };
  const wake = () => {
    raf ||= shown && live ? requestAnimationFrame(frame) : 0;
  };
  // how often this screen can show a new picture, from the frames that had nothing to draw
  const gaps = [];
  const rate = (ms) => {
    if (gaps.push(ms) < 40) return;
    gaps.sort((a, b) => a - b);
    hz = clamp(Math.round(1000 / gaps[14]), 50, 240);
    gaps.length = 0;
  };
  // now and then somebody who is in crosses a lit room
  const stroll = (t) => {
    if (calm.matches) return [0, 0, 0];
    const n = Math.floor(t / 7),
      [k, a, b, y] = ROOMS[(n * 3 + (n >> 2)) % ROOMS.length],
      q = (t / 7 - n) * 1.5;
    return [n % 2 ? mix(a, b, q) : mix(b, a, q), y + 0.0012 * Math.abs(Math.sin(t * 6)), q < 1 && lit[k] > 0.5 ? 1 : 0];
  };

  // the morning, and who is in it
  let met = null;
  const meet = () =>
    (met ??= valley
      .load("dawn")
      .then(() => valley.rest())
      .then(() => import("./_people.js"))
      .then((m) => {
        people = m.crew($("[data-people]"));
        m.wardrobe($("[data-skins]"));
        people.changed = redo;
        redo();
      }));
  // what only changes with the page: the portal you go through, and the words
  function scrolled(y, { i, p }) {
    const o = i ? 1 : part(p, 0.02, calm.matches ? 0.5 : 0.72),
      gone = o >= 1;
    if (portal.off !== gone) {
      portal.off = gone;
      portal.canvas.style.visibility = gone ? "hidden" : "";
      if (!gone) portal.wake();
    }
    if (!gone && calm.matches) portal.canvas.style.opacity = o ? 1 - o : "";
    else if (!gone) {
      const reach = Math.hypot(Math.max(portal.x, W - portal.x), Math.max(portal.y, H - portal.y)) / (21 * portal.cell);
      portal.set(o > 0 ? 1.5 + 25.5 * clamp(o * 1.25) ** 0.9 : 0, Math.exp(Math.log(Math.max(reach, 1.5)) * o ** 1.7 * 1.12), o * o * 1.6);
      // its sparks are drawn at the size of its frame: close up they would be tiles
      portal.sparks = 1 - part(o, 0.12, 0.4);
    }
    const c = i ? 1 : part(p, 0.02, 0.24);
    copy.style.opacity = 1 - c;
    copy.style.visibility = c >= 1 ? "hidden" : "";
    listen.style.opacity = 1 - c;
    listen.style.visibility = copy.style.visibility;
    for (const b of beats.slice(1)) {
      // words come up out of the dark as they arrive, and leave the same way
      const at = (y + V - b.top) / V,
        out = (b.top + b.size - y) / V,
        v = Math.round(Math.min(part(at, 0.45, 0.8), part(out, 0.76, 0.96)) * 100) / 100;
      if (v !== b.v) {
        b.v = v;
        b.body.style.opacity = v;
      }
    }
    bar.classList.toggle("is-clear", y < end - V * 0.9 && !tale.classList.contains("is-lost"));
    const now = beats[i];
    if (here !== now) {
      here = now;
      valley.load("dusk");
      if (i >= 1) valley.load("night");
      if (i >= 4) meet();
    }
  }
  // the launcher's cards say the same as the windows
  function tell(s) {
    const key = JSON.stringify([s.on, s.playing, s.crashed, s.fixed, s.push > 0, s.through, s.tod > 2.2, s.press, s.explained, s.name]);
    if (key === before.key) return;
    const was = before.s;
    before = { key, s };
    tale.style.setProperty("--here", s.on.slice(1).filter(Boolean).length);
    $$("[data-friend]", tale).forEach((r) => r.classList.toggle("is-on", s.name !== "join" || !!s.on[r.dataset.friend]));
    const flags = { "is-playing": s.playing, "is-pushed": s.push > 0, "is-fixed": s.fixed, "is-explained": s.explained };
    for (const k in flags) tale.classList.toggle(k, flags[k]);
    tale.dataset.pressing = s.press;
    // a button that has done its work stays where the keyboard left it, and says so
    for (const [k, v] of [
      ["play", s.playing],
      ["push", s.push > 0],
      ["fix", s.fixed],
    ])
      presses[k].setAttribute("aria-pressed", v);
    sound.night(s.on, s.crashed, s.tod, s.through);
    if (!was) return;
    if (!was.through && s.through && !s.i) sound.hit("through", 0.8);
    if (was.push <= 0 && s.push > 0) sound.hit("push", 0.7);
    if (!was.crashed && s.crashed) sound.hit("drop", 0.8);
    if (was.crashed && s.fixed) sound.hit("fix", 0.8);
    s.on.forEach((v, k) => v > was.on[k] && sound.hit("lamp", 0.6, [1, 1.122, 0.943, 1.26, 1.335][k]));
  }
  // their names over their houses, while they arrive and wherever you ask
  const wide = [];
  let letter = 8.4;
  // where the words end in the window right now: they rise, hold still, and leave
  const low = ({ i }, y) => {
    const b = beats[i];
    return b.low && b.low + Math.min(Math.max(b.top - y, Math.min(0, H - b.high)), b.top + b.size - b.high - y);
  };
  const names = GROUP.map((g) => tags.appendChild(h("span", { class: "tag" }, g.name)));
  function name(s) {
    const under = low(s, lastY),
      // on a phone the words pass the houses on their way up: the names wait until they are in place
      settled = !small() || beats[s.i].top - lastY < 12,
      put = [];
    names.forEach((el, k) => {
      const pushing = s.name === "push" && k && s.p < 0.97,
        q = s.push * 5 - k * 0.9,
        got = q > 0.85,
        text = !k
          ? t("home.you")
          : !pushing
            ? GROUP[k].name
            : W < 1200
              ? `${GROUP[k].name} v${got ? 15 : 14}`
              : `${GROUP[k].name}, ${got ? t("home.version", 15) : q > 0 ? t("home.updating") : t("home.version", 14)}`;
      if (el.textContent !== text) {
        el.textContent = text;
        // a Chinese, Japanese or Korean letter takes the room of two
        wide[k] = 9 + (text.replace(/[\u1100-\u11ff\u2e80-\ud7a3\uff00-\uff60]/g, "  ").length * letter) / 2;
      }
      el.classList.toggle("is-new", !!pushing && got);
      el.classList.toggle("is-away", !!pushing && !got && q > 0);
      const show =
        (settled || chosen === k) &&
        (pushing || (s.on[k] && (chosen === k || (s.name === "play" && !k) || (s.name === "join" && k && s.p < 0.97))));
      if (el.classList.toggle("is-on", !!show) || chosen === k) {
        const [l, t, w, hh] = cam.box,
          // it goes with its house when the view leans
          [u, v] = GROUP[k].at.map((q, n) => q + cam.sway[n] * (GROUP[k].near - 0.3));
        // a house near the edge of a narrow window keeps its name inside it
        const half = wide[k] + 8,
          x = clamp(((u - l) / w) * W, half, W - half);
        put.push({ el, k, x, half, y: Math.max(under && under + 34, ((v - t) / hh) * H) });
      }
    });
    // two names that would touch: the lower one makes room
    put.sort((a, b) => a.y - b.y);
    put.forEach((a, i) => {
      for (const b of put.slice(0, i)) if (Math.abs(a.x - b.x) < a.half + b.half - 8 && a.y - b.y < 29) a.y = b.y + 29;
      a.el.style.transform = `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px) translate(-50%, -100%)`;
    });
  }
  // press a lit house: that friend's part comes forward. Nothing says so.
  const houseAt = (e) => {
    if (!cam.box || e.target.closest?.("a, button, .piece, .beat__in > *")) return -1;
    const u = cam.box[0] + (e.clientX / W) * cam.box[2],
      v = cam.box[1] + ((e.clientY - stage.getBoundingClientRect().top) / H) * cam.box[3];
    let best = -1,
      near = 0.055;
    GROUP.forEach((g, k) => {
      const d = Math.hypot(u - g.at[0], (v - g.at[1] - (k ? 0.03 : 0.09)) * 0.7);
      if (lit[k] > 0.5 && d < near) {
        near = d;
        best = k;
      }
    });
    return best;
  };
  let away = 0;
  tale.addEventListener("click", (e) => {
    const k = houseAt(e);
    clearTimeout(away);
    chosen = k === chosen ? -1 : k;
    sound.solo(chosen);
    redo();
    if (k >= 0)
      away = setTimeout(() => {
        sound.solo((chosen = -1));
        redo();
      }, 9000);
  });
  if (matchMedia("(hover: hover)").matches)
    tale.addEventListener(
      "pointermove",
      (e) => {
        aim = [(e.clientX / W) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
        tale.classList.toggle("is-window", houseAt(e) >= 0);
      },
      { passive: true },
    );
  for (const b of $$("[data-press]", tale))
    b.addEventListener("click", () => {
      const k = b.dataset.press;
      if (!did[k]) say.textContent = SAID[k];
      did[k] ||= performance.now();
      wake();
    });

  // coming back to the window gives the last thing pressed its focus again: that is not a move, so the page stays put
  let left = null;
  addEventListener("blur", () => (left = document.activeElement));
  addEventListener("focus", () => setTimeout(() => (left = null)));
  // the keyboard can land on something whose part has not arrived, or has gone by: bring the page to it
  tale.addEventListener("focusin", (e) => {
    const b = beats.findIndex(({ el }) => el.contains(e.target));
    if (!live || b < 0 || e.target === left || !e.target.matches(":focus-visible")) return;
    const k = e.target.dataset.press;
    held = k === "fix" ? "crash" : (k ?? "");
    const [i, p] = where(scrollY),
      { top, size } = beats[b];
    if (!b ? scrollY > 40 : i !== b || p < 0.4 || p > 0.6)
      requestAnimationFrame(() => scrollTo({ top: b ? top + size * 0.45 - V / 2 : 0, behavior: "instant" }));
    redo();
  });
  tale.addEventListener("focusout", (e) => {
    // the window was left, not the button: it is still the one you are on
    if (document.activeElement === e.target) return;
    held = "";
    redo();
  });

  // the opening pins its words in the window, so they have to fit it; where they cannot, it is a plain page
  const fits = () => {
      const a = copy.firstElementChild,
        z = copy.lastElementChild;
      return a.offsetTop >= 50 && z.offsetTop + z.offsetHeight <= innerHeight + 2;
    },
    plain = (why) => {
      tale.classList.add("is-plain");
      tale.classList.remove("is-live", "is-early");
      removeEventListener("scroll", early);
      copy.removeAttribute("style");
      listen.removeAttribute("style");
      for (const b of beats) b.body.removeAttribute("style");
      bar.classList.remove("is-clear");
      shown = live = false;
      if (why) tale.dataset.plain = why;
    },
    // a window that was too small and has been made bigger gets its story back
    again = () => {
      if (tale.dataset.plain !== "room" || !fits()) return;
      delete tale.dataset.plain;
      tale.classList.remove("is-plain");
      here = null;
      for (const b of beats) b.v = undefined;
      if (!begun) return start();
      tale.classList.add("is-live");
      live = true;
      measure();
      redo();
    };
  let begun = false;
  new IntersectionObserver(([e]) => {
    if (tale.classList.contains("is-plain")) return;
    shown = e.isIntersecting;
    drawn = 0;
    wake();
  }).observe(stage);
  document.addEventListener("visibilitychange", wake);
  addEventListener("scroll", wake, { passive: true });
  // the graphics card can drop everything (sleep, a new driver): the still stands in until it is back
  valley.onlost = () => {
    tale.classList.add("is-lost");
    bar.classList.remove("is-clear");
  };
  valley.onfresh = redo;
  valley.onback = () => {
    tale.classList.remove("is-lost");
    lastY = -1;
    wake();
  };
  // A window that changes shape shows the same thing afterwards, anywhere on the page: what is in its middle, and how
  // far through that the reader is. (A phone's address bar coming and going is not a change of shape.)
  const after = (el) => [...el.parentElement.children].slice([...el.parentElement.children].indexOf(el) + 1),
    parts = [...beats.map((b) => b.el), ...after(tale), ...after(tale.parentElement)];
  let shape = [innerWidth, innerHeight],
    spot = null,
    keeping = null;
  const same = () => innerWidth === shape[0] && innerHeight === shape[1],
    // noted at every step, so it is never where the reader was a moment ago
    note = () => {
      if (!same() || keeping) return;
      if (scrollY < 1) return void (spot = null);
      let near = Infinity;
      for (const el of spot ? [spot[0], ...parts] : parts) {
        const { top, bottom, height } = el.getBoundingClientRect(),
          mid = innerHeight / 2,
          off = Math.max(top - mid, mid - bottom, 0);
        if (!height || off >= near) continue;
        near = off;
        spot = [el, (mid - top) / height];
        if (!off) return;
      }
    },
    // sections that come into sight at a new width take their real height then, so it is put right for a few frames
    keep = (frames = 1) => {
      shape = [innerWidth, innerHeight];
      const to = (keeping = spot);
      if (!to) return;
      const put = () => {
        if (keeping !== to) return;
        const { top, height } = to[0].getBoundingClientRect(),
          off = top + height * to[1] - innerHeight / 2;
        if (Math.abs(off) >= 1) scrollTo({ top: scrollY + off, behavior: "instant" });
        if (--frames) requestAnimationFrame(put);
        else keeping = null;
      };
      put();
    };
  // whoever moves the page themselves has the last word
  for (const e of ["wheel", "touchmove", "keydown"]) addEventListener(e, () => (keeping = null), { passive: true });
  // and once more when the page has settled: a section only knows its real height once it has been in sight
  let settled = 0;
  addEventListener(
    "scroll",
    () => {
      note();
      clearTimeout(settled);
      // (two pictures later: on a slow computer that is when it has it)
      settled = setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(note)), 150);
    },
    { passive: true },
  );
  // whether the valley is in sight, asked once the page is where it stays
  const sight = () => {
    const { top, bottom } = tale.getBoundingClientRect();
    shown = bottom > 0 && top < innerHeight;
    wake();
  };
  addEventListener("resize", () => {
    if (same()) return;
    // only a phone's address bar: nothing has moved
    if (live && innerWidth === shape[0] && ruler.offsetHeight === V && stage.clientHeight === H)
      return void (shape = [innerWidth, innerHeight]);
    const wider = innerWidth !== shape[0];
    if (!live) again();
    // a window that has become too small for the pinned opening gets the plain page
    else if (wider && !fits()) plain("room");
    else measure();
    if (wider || !finger.matches) keep(4);
    else shape = [innerWidth, innerHeight];
    if (live) sight();
  });
  // until the paintings are here, a page that is already being read shows the still
  const early = () => tale.classList.toggle("is-early", !live && scrollY > innerHeight * 0.5);
  async function start() {
    if (!portal.able) return plain("gl");
    if (!fits()) return plain("room");
    begun = true;
    addEventListener("scroll", early, { passive: true });
    early();
    const [a, b] = await Promise.all([portal.start(), valley.start()]);
    if (!b) return plain("gl");
    if (!a) portal.off = true;
    if (!fits()) {
      begun = false;
      return plain("room");
    }
    note();
    tale.classList.add("is-live");
    live = true;
    if (tale.classList.contains("is-early")) {
      tale.classList.add("is-arriving");
      setTimeout(() => tale.classList.remove("is-arriving"), 900);
    }
    early();
    removeEventListener("scroll", early);
    beatsOf = Object.entries({ play: "play", push: "push", fix: "crash" }).map(([k, n]) => [k, beats.findIndex((b) => b.name === n)]);
    new ResizeObserver(() => live && measure()).observe(tale);
    measure();
    keep();
    sight();
    document.fonts.ready.then(() => {
      portal.layout();
      measure();
    });
    // the rest of the night, one at a time, in the page's quiet moments
    valley
      .load("dusk")
      .then(() => valley.load("night"))
      .then(meet);
  }
  return {
    start,
    // for tests and pictures: hold a moment still
    valley,
    story,
  };
}
