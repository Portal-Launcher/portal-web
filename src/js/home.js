import { night } from "./_night.js";
import { ACCENTS, look, setLook } from "./_look.js";
import { choose } from "./_choose.js";
import * as sound from "./_sound.js";
import { $, $$, tabKeys } from "./_dom.js";
import { at as address, t } from "./_say.js";

// ---- the opening story ----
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
const bar = $("[data-bar]"),
  tale = $("[data-tale]");
// over the story the bar keeps its dark dress in the light theme too: the stage under it is dark.
// Where the story ends is kept, so a scroll only reads where the page is, and never asks for a layout.
let taleEnd = 0;
const dress = () => bar.classList.toggle("is-night", taleEnd - scrollY > 60);
new ResizeObserver(() => {
  taleEnd = tale.offsetTop + tale.offsetHeight;
  dress();
}).observe(tale);
addEventListener("scroll", dress, { passive: true });
// Its two canvases wait until the page's first paint is on screen, and then for a quiet moment: setting up
// WebGL can hold the page up for a while. If this browser cannot draw them, the story is a plain page.
const story = night({ bar });
painted(() => story.start());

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
    const { Portal, FRAME_H } = await import("./_portal.js"),
      art = $(".last__art", last),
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
    // somebody stands in front of it, in the skin that was picked at dawn; the group's canvas comes down here for that
    const home = $("[data-stage]"),
      group = (await import("./_people.js")).crew($("[data-people]"));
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
        art.append(group.canvas);
        requestAnimationFrame(stand);
        // its skins may still be on their way
        if (calm) setTimeout(() => requestAnimationFrame(stand), 1200);
      } else home.insertBefore(group.canvas, $("[data-portal]"));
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
