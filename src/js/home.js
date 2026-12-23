import { Portal, FRAME_H } from "./_portal.js";
import { ACCENTS, look, setLook } from "./_look.js";
import { choose } from "./_choose.js";
import * as sound from "./_sound.js";
import { $, $$, tabKeys } from "./_dom.js";
import { at as address, t } from "./_say.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  part = (p, a, b) => clamp((p - a) / (b - a)),
  mix = (a, b, k) => a + (b - a) * k;
const inOut = (k) => k * k * (3 - 2 * k),
  calm = matchMedia("(prefers-reduced-motion: reduce)");

// ---- stepping through ----
// Where things are in the photograph of the home screen, measured in launcher pixels (1440 x 900):
// the card, and the picture inside it, which reaches further than the card shows.
const CARD = { x: 265, y: 77, w: 1147, h: 356, r: 18 },
  ART = { x: 241, y: -117, w: 1194, h: 672 };
const step = $("[data-step]"),
  stage = $(".step__stage"),
  back = $(".step__back"),
  world = $("[data-world]"),
  shot = $("[data-shot]"),
  copy = $("[data-copy]"),
  line = $("[data-line]"),
  canvas = $("[data-portal]"),
  picture = $("img", world);
const small = () => innerWidth <= 860;
const portal = new Portal(
  canvas,
  () => {
    const w = stage.clientWidth,
      h = Math.min(innerHeight, stage.clientHeight),
      words = [...copy.children],
      pad = 20;
    const keep = [
      Math.min(...words.map((e) => e.offsetLeft)) - pad,
      words[0].offsetTop - pad,
      Math.max(...words.map((e) => e.offsetLeft + e.offsetWidth)) + pad,
      words.at(-1).offsetTop + words.at(-1).offsetHeight + pad,
    ];
    if (small()) {
      const top = 60,
        room = Math.max(120, copy.firstElementChild.offsetTop - top);
      // the sigil stands clear of the heading under it, with room for the sparks on its rim, and never wider than
      // about two thirds of the window
      return {
        cell: Math.max(3, Math.min(Math.floor((room * 0.78) / FRAME_H), Math.floor((w * 0.7) / FRAME_H))),
        x: Math.round(w / 2),
        y: Math.round(top + room * 0.44),
        keep,
      };
    }
    return {
      cell: Math.max(4, Math.round((Math.min(h, w * 0.66) * 0.8) / FRAME_H)),
      x: Math.round(w * 0.715),
      y: Math.round(h * 0.525),
      keep,
    };
  },
  { backdrop: [0.043, 0.035, 0.067] },
);

const bar = $("[data-bar]");
// over the opening the bar keeps its dark dress in the light theme too: the stage under it is dark.
// Where the opening ends is kept, so a scroll only reads where the page is, and never asks for a layout.
let stepEnd = 0;
const reach = () => (stepEnd = step.offsetTop + step.offsetHeight),
  dress = () => bar.classList.toggle("is-night", stepEnd - scrollY > 60);
new ResizeObserver(() => {
  reach();
  dress();
}).observe(step);
reach();
addEventListener("scroll", dress, { passive: true });
dress();
let end,
  from,
  size,
  past = -1;
function measure() {
  const w = stage.clientWidth,
    h = innerHeight;
  size = { w, h, stage: stage.clientHeight, run: step.offsetHeight - h };
  // the window at rest: whole on a wide screen; on a phone, close enough to read the card
  // never wider than the page's own column, so its edges meet the bar's and the sections' under it
  let s = Math.min((w * 0.92) / 1440, (h - 60 - 48) / 900, 1.12, ($(".tour__head")?.offsetWidth || w) / 1440),
    x = (w - 1440 * s) / 2,
    y = 60 + (h - 60 - 900 * s) / 2;
  // on a phone: the window fills the height under the bar, and what shows is the card the picture became
  if (small()) {
    s = (h - 60) / 900;
    x = 14 - CARD.x * s;
    y = 60;
  }
  end = { s, x, y };
  // the world covers the whole stage, which on a phone is taller than the window while its toolbars show
  const H = Math.max(h, size.stage),
    c = Math.max(w / ART.w, H / ART.h) * 1.02;
  from = { s: c, x: (w - ART.w * c) / 2 - ART.x * c, y: (H - ART.h * c) / 2 - ART.y * c };
}
// What the opening shows is drawn from where the page is, in the same frame: a mouse wheel's glide
// (see _glide.js) moves the page and the opening together, and everything else scrolls natively.
const at = () => clamp(scrollY / size.run);
function scroll() {
  if (step.classList.contains("is-track")) draw(at());
}
// draws the opening where the page is now, even if it was drawn there before
function jump() {
  past = -1;
  scroll();
}
function draw(p) {
  if (p === past) return;
  const before = past;
  past = p;

  // 1. the opening eats the portal, then the frame goes by
  const o = part(p, 0.015, 0.3),
    reach = Math.hypot(Math.max(portal.x, size.w - portal.x), Math.max(portal.y, size.h - portal.y)) / (21 * portal.cell);
  const gone = o >= 1;
  portal.off = gone;
  canvas.style.visibility = gone ? "hidden" : "";
  back.classList.toggle("is-shown", o > 0);
  if (!gone)
    portal.set(
      o > 0 ? 1.5 + 25.5 * Math.pow(clamp(o * 1.25), 0.9) : 0,
      Math.exp(Math.log(Math.max(reach, 1.5)) * Math.pow(o, 1.7) * 1.12),
      o * o * 1.6,
    );
  if (before >= 0) {
    if (before < 0.03 && p >= 0.03) {
      sound.hit("through", 0.6);
      sound.duck();
    }
    if (before < 0.2 && p >= 0.2) {
      sound.duck(0.3, 1.8);
      sound.bed("still");
    }
    if (before > 0.2 && p <= 0.2) sound.bed("tale");
  }
  const c = part(p, 0.01, 0.11);
  copy.style.opacity = 1 - c;
  copy.style.transform = `translateY(${-c * 60}px)`;
  copy.style.visibility = c >= 1 ? "hidden" : "";

  bar.classList.toggle("is-clear", p < 0.62);

  // 2. the world, for a moment
  line.style.opacity = part(p, 0.28, 0.35) * (1 - part(p, 0.44, 0.49));
  line.style.transform = `translateY(${(1 - part(p, 0.28, 0.38)) * 24}px)`;

  move(p);
}
// 3. draw back from the picture until it is the card it hangs in
function move(p) {
  const k = inOut(part(p, 0.46, 0.8)),
    s = Math.exp(mix(Math.log(from.s), Math.log(end.s), k)),
    f = Math.abs(from.s - end.s) < 0.001 ? k : (s - from.s) / (end.s - from.s);
  const x = mix(from.x, end.x, f),
    y = mix(from.y, end.y, f),
    drift = 1 + 0.05 * (1 - part(p, 0.1, 0.46));
  shot.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  const cut = inOut(part(p, 0.47, 0.74));
  const L = mix(0, x + CARD.x * s, cut),
    T = mix(0, y + CARD.y * s, cut),
    R = mix(0, size.w - (x + (CARD.x + CARD.w) * s), cut),
    B = mix(0, size.stage - (y + (CARD.y + CARD.h) * s), cut);
  // The picture is cut down to its card by the edges of the box it sits in, with rounded corners, which the
  // graphics card does for free; a clip-path would have to be painted again on every frame.
  world.style.inset = `${T}px ${R}px ${B}px ${L}px`;
  world.style.borderRadius = cut ? `${CARD.r * s * cut}px` : "";
  picture.style.transform = `translate(${x + ART.x * s - (ART.w * s * (drift - 1)) / 2 - L}px, ${y + ART.y * s - (ART.h * s * (drift - 1)) / 2 - T}px) scale(${s * drift})`;
  const fade = 1 - part(p, 0.78, 0.86);
  world.style.opacity = fade;
  world.style.visibility = fade ? "" : "hidden";
  // while the picture still fills the window the launcher under it cannot be seen, so it is not drawn:
  // two big scaled pictures over each other are what a graphics card spends a frame on here
  shot.style.visibility = cut || fade < 1 ? "" : "hidden";
}
// The opening pins its words in the window, so they have to fit it. Where they cannot (a page zoomed
// far in, a phone on its side) the page is a plain one and they scroll like anything else.
const fits = () => {
  const had = step.classList.contains("is-track");
  step.classList.add("is-track");
  const first = copy.firstElementChild,
    last = copy.lastElementChild,
    ok = first.offsetTop >= 58 && last.offsetTop + last.offsetHeight <= copy.clientHeight + 2;
  if (!had) step.classList.remove("is-track");
  return ok;
};
const wanted = () => portal.able && !calm.matches && fits();
// Runs `go` once the first paint is on screen (or after a second and a half, where the browser does not say).
function painted(go) {
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    (window.requestIdleCallback ?? ((f) => setTimeout(f, 1)))(go, { timeout: 700 });
  };
  try {
    const seen = new PerformanceObserver((l) => {
      if (l.getEntriesByName("first-contentful-paint").length) {
        seen.disconnect();
        run();
      }
    });
    seen.observe({ type: "paint", buffered: true });
  } catch {}
  setTimeout(run, 1500);
}
// The first time through, the browser has to decode the pictures the opening goes to and set up the layers
// it draws them with, and that showed as stutter. So it does that once, unseen, before anybody scrolls.
function warm() {
  const imgs = [...back.querySelectorAll("img")].filter((i) => i.getClientRects().length);
  for (const i of imgs) i.loading = "eager";
  Promise.allSettled(imgs.map((i) => i.decode())).then(() =>
    (window.requestIdleCallback ?? setTimeout)(
      () => {
        if (scrollY > 4 || !step.classList.contains("is-track")) return;
        const at = [0.5, 0.62, 0.74];
        let i = 0;
        back.classList.add("is-warm");
        const next = () => {
          if (scrollY > 4 || i >= at.length) {
            back.classList.remove("is-warm");
            jump();
            return;
          }
          move(at[i++]);
          requestAnimationFrame(next);
        };
        requestAnimationFrame(next);
      },
      { timeout: 2500 },
    ),
  );
}
function arrange() {
  const track = wanted();
  step.classList.toggle("is-track", track);
  step.classList.toggle("is-plain", !track);
  past = -1;
  if (!track) {
    for (const e of [copy, shot, world, picture, line, back, canvas]) e.removeAttribute("style");
    portal.off = false;
    portal.set(0, 1);
    bar.classList.remove("is-clear");
  }
  portal.layout();
  measure();
  jump();
}
if (portal.able) {
  arrange();
  // the portal itself waits until the page's first paint is on screen, and then for a quiet moment: setting up
  // WebGL can hold the page up for a while. If this browser turns out not to draw it, the page is a plain one.
  painted(() =>
    portal.start().then((ok) => {
      if (ok) {
        jump();
        warm();
      } else arrange();
    }),
  );
  addEventListener("scroll", scroll, { passive: true });
  addEventListener("glide", scroll);
  new ResizeObserver(() => {
    if (wanted() !== step.classList.contains("is-track")) return arrange();
    measure();
    jump();
  }).observe(stage);
  calm.addEventListener("change", arrange);
  document.fonts.ready.then(() => {
    portal.layout();
    jump();
  });
}

// ---- the tour ----
// the picture of a view in the theme the page is in
const shown = (v) => $(`.only-${look().theme === "light" ? "light" : "dark"} img`, v) ?? $("img", v);
const view = $("#tour-view"),
  tabs = $$("[data-tour]");
// a picture that is wider than the window starts where its subject is, past the launcher's sidebar
const aim = (el, to = Number(el.dataset.pan) || 0) => {
  if (el.scrollWidth > el.clientWidth + 4 && !el.dataset.aimed) {
    el.dataset.aimed = "1";
    el.scrollLeft = (el.scrollWidth - el.clientWidth) * to;
  }
};
const aimAll = () => {
  for (const el of $$("[data-pan]")) aim(el);
  const on = $(":scope > div.is-on", view);
  if (on) aim(on, 0.27);
};
addEventListener("load", aimAll);
aimAll();
function room(name) {
  let v = $(`[data-view="${name}"]`, view);
  if (v.tagName === "TEMPLATE") {
    const d = document.createElement("div");
    d.dataset.view = name;
    d.append(v.content);
    v.replaceWith(d);
    v = d;
    shown(v).loading = "eager";
  }
  return v;
}
async function visit(name) {
  for (const t of tabs) {
    const on = t.dataset.tour === name;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    if (on) view.setAttribute("aria-labelledby", t.id);
  }
  for (const p of $$("[data-say]")) p.hidden = p.dataset.say !== name;
  const v = room(name);
  try {
    await shown(v).decode();
  } catch {}
  if ($('[data-tour][aria-selected="true"]').dataset.tour !== name) return;
  for (const o of $$(":scope > div", view)) o.classList.toggle("is-on", o === v);
  aim(v, 0.27);
}
tabs.forEach((t, i) => {
  t.tabIndex = t.getAttribute("aria-selected") === "true" ? 0 : -1;
  t.addEventListener("click", () => visit(t.dataset.tour));
  t.addEventListener("pointerenter", () => room(t.dataset.tour), { once: true });
});
tabKeys(tabs, (t) => t.click());

// ---- looks ----
const dots = $("[data-accents]"),
  names = Object.keys(ACCENTS),
  themes = $$("[data-theme-set]"),
  frame = $("[data-look] picture"),
  source = $("source", frame);
for (const k of names) {
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("role", "radio");
  b.setAttribute("aria-label", ACCENTS[k][0]);
  b.title = ACCENTS[k][0];
  b.style.setProperty("--c", ACCENTS[k][1]);
  dots.append(b);
}
const setDot = choose([...dots.children], (i) => {
  setLook({ accent: ACCENTS[names[i]][1] });
  sound.hit("chime", 0.35, 0.9 + i * 0.06);
});
const setTheme = choose(themes, (i) => setLook({ theme: themes[i].dataset.themeSet }));
// every picture's address carries a stamp of its contents (the build hands them over in FILES), so a changed one is fetched again
const plain = (s) => s.replace(/\?v=\w+/g, ""),
  first = plain(source.getAttribute("srcset"));
const stamp = (s) => s.replace(/\/img\/[^ ?,]+/g, (u) => (FILES.look[u.slice(5)] ? `${u}?v=${FILES.look[u.slice(5)]}` : u));
const ahead = new Image();
let ticket = 0,
  close = false;
const mark = (l) => {
  const at = names.findIndex((n) => ACCENTS[n][1] === l.accent);
  setDot(at, true);
  setTheme(l.theme === "light" ? 1 : 0, true);
  return at;
};
async function wear(l) {
  const at = mark(l);
  if (!close) return;
  const set = first.replaceAll("look-dark-portal", `look-${l.theme}-${names[at]}`);
  if (plain(source.getAttribute("srcset")) === set) return;
  const mine = ++ticket;
  ahead.sizes = source.sizes;
  ahead.srcset = stamp(set);
  try {
    await ahead.decode();
  } catch {}
  if (mine === ticket) {
    source.srcset = stamp(set);
    $("img", frame).src = stamp(set.split(" ")[0]);
  }
}
addEventListener("portal-look", (e) => wear(e.detail));
mark(look());
// the picture follows the look already chosen once its section is near: it is many screens down
const nearLook = new IntersectionObserver(
  ([e]) => {
    if (e.isIntersecting) {
      nearLook.disconnect();
      close = true;
      wear(look());
    }
  },
  { rootMargin: "1200px" },
);
// the picture element has no box of its own (display: contents), so it is the image that is watched
nearLook.observe($("img", frame));

// ---- the last screen ----
// The first portal again. It opens once, when somebody gets here, onto the village with every window lit.
const last = $("[data-last]");
new IntersectionObserver(
  async ([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const art = $(".last__art", last),
      words = $(".last__in", last),
      portal = new Portal(
        $("canvas", last),
        () => {
          const w = art.clientWidth,
            hh = art.clientHeight,
            // on a narrow page it stands over the words, on a wide one beside them
            room = innerWidth <= 860 ? words.offsetTop - 70 : 0;
          return room
            ? {
                cell: Math.max(3, Math.floor(Math.min(room * 0.86, w * 0.78) / FRAME_H)),
                x: Math.round(w / 2),
                y: Math.round(70 + room * 0.48),
              }
            : {
                cell: Math.max(4, Math.round((Math.min(hh, w * 0.66) * 0.8) / FRAME_H)),
                x: Math.round(w * 0.715),
                y: Math.round(hh * 0.525),
              };
        },
        { backdrop: [0.043, 0.035, 0.067] },
      );
    if (!(await portal.start())) return;
    // the village sits in the middle of the opening, whatever shape the window is
    const aim = () => {
      const img = $("img", art),
        r = 22 * portal.cell,
        wide = r * 4.4;
      Object.assign(img.style, {
        position: "absolute",
        inset: "auto",
        maxWidth: "none",
        width: wide + "px",
        height: (wide * 9) / 16 + "px",
        left: portal.x - wide * 0.655 + "px",
        top: portal.y - wide * 0.5625 * 0.46 + "px",
      });
    };
    aim();
    new ResizeObserver(aim).observe(art);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // somebody stands in front of it
    const group = (await import("./_people.js")).crew(document.createElement("canvas"));
    group.canvas.className = "tale__people";
    art.append(group.canvas);
    let near = false;
    const stand = (now) => {
      if (!near) return;
      const h = FRAME_H * portal.cell;
      group.solo(portal.x - h * 0.04, portal.y + h * 0.475, (h * 0.4) / 32, art.clientWidth, art.clientHeight, now, [1.25, 0.86, 1.5]);
      if (!calm) requestAnimationFrame(stand);
    };
    // and so may your own, if you are signed in
    if (calm) addEventListener("portal-skin", () => requestAnimationFrame(stand));
    new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      if (near) {
        requestAnimationFrame(stand);
        // its skins may still be on their way
        if (calm) setTimeout(() => requestAnimationFrame(stand), 1200);
      }
    }).observe(last);
    new IntersectionObserver(
      ([e], io) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (calm) return portal.set(24, 1);
        sound.hit("through", 0.6);
        let from = 0;
        const step = (now) => {
          from ||= now;
          const k = Math.min(1, (now - from) / 2400);
          portal.set(24 * (1 - (1 - k) ** 3), 1, 0.7 * k * (1 - k) * 4);
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.55 },
    ).observe(last);
  },
  { rootMargin: "60% 0px" },
).observe(last);

// ---- a phone cannot run it ----
// So its button hands the address to whatever sends things to the person's computer.
const phone =
  /Android|iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
if (phone && (navigator.share || navigator.clipboard))
  for (const a of $$("[data-download].btn--primary.btn--lg")) {
    const label = a.querySelector("[data-label]"),
      link = { title: "Portal Launcher", url: new URL(address("/download"), location.href).href };
    if (!label) continue;
    label.textContent = t("home.send");
    a.addEventListener("click", async (e) => {
      e.preventDefault();
      try {
        if (navigator.share) return void (await navigator.share(link));
        await navigator.clipboard.writeText(link.url);
        label.textContent = t("home.sent");
        setTimeout(() => (label.textContent = t("home.send")), 2400);
      } catch (err) {
        if (err.name !== "AbortError") location.href = address("/download");
      }
    });
  }
