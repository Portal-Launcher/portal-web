import * as sound from "./_sound.js";
import { $, $$ } from "./_dom.js";
import { t, at } from "./_say.js";
import { numberIn } from "./_number.js";
import "./_glide.js";

// tells the first script that this one arrived; without it, that script shows everything it had hidden for arrivals.
// Arriving after it gave up waiting, this takes that back
document.documentElement.classList.add("js", "go");
// the bar turns solid once the page is under it
const bar = $("[data-bar]"),
  solid = () => bar.classList.toggle("is-solid", scrollY > 12);
addEventListener("scroll", solid, { passive: true });
requestAnimationFrame(solid);
for (const a of $$("[data-nav]")) {
  const p = location.pathname;
  if (
    p === a.getAttribute("href") ||
    p.startsWith(a.getAttribute("href") + "/") ||
    (a.getAttribute("href") === "/guides" && $(".gtop__trail"))
  )
    a.setAttribute("aria-current", "page");
}

// Arrivals start just before a thing comes into the window, so it is there by the time it is looked at.
// Anything already above the window counts as arrived, so scrolling back up never waits on one.
const seen = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-here");
        seen.unobserve(e.target);
      }
    }),
  { rootMargin: "100000px 0px 6% 0px" },
);
$$(".arrive").forEach((e) => seen.observe(e));

// A large picture is decoded a screen and a half before it scrolls in, so drawing it never waits on that.
const ready = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      ready.unobserve(e.target);
      e.target.decode?.().catch(() => {});
    }),
  { rootMargin: "150% 0px" },
);
$$("main img").forEach((i) => i.width >= 600 && ready.observe(i));

// A long path breaks after a slash, never inside a name.
for (const c of $$("main code")) {
  if (c.children.length || c.closest("pre")) continue;
  // a short one stays on one line
  if (c.textContent.length <= 24 && !/\s/.test(c.textContent)) c.classList.add("is-whole");
  if (!/[\\/]\w/.test(c.textContent)) continue;
  const parts = c.textContent.split(/(?<=[\\/])/);
  c.replaceChildren(...parts.flatMap((t, i) => (i ? [document.createElement("wbr"), t] : [t])));
}

// On a narrow screen a page's contents list sits folded above the text, and opens with a press.
for (const toc of $$(".legal-wrap > .toc")) {
  const b = document.createElement("button"),
    open = (on) => {
      toc.classList.toggle("is-open", on);
      b.setAttribute("aria-expanded", String(on));
    };
  b.type = "button";
  b.className = "toc__fold";
  b.textContent = toc.querySelector(".toc__h")?.textContent || t("toc.title");
  toc.prepend(b);
  open(false);
  b.addEventListener("click", () => open(!toc.classList.contains("is-open")));
  toc.addEventListener("click", (e) => e.target.closest("a") && open(false));
  // the heading being read is marked, checked once a frame at most
  const links = $$("a", toc),
    heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  let queued = 0;
  const mark = () => {
    queued = 0;
    let at = 0;
    heads.forEach((h, i) => h && h.getBoundingClientRect().top < 160 && (at = i));
    links.forEach((a, i) => a.classList.toggle("is-here", i === at));
  };
  addEventListener("scroll", () => (queued ||= requestAnimationFrame(mark)), { passive: true });
  mark();
}

// The star and download counts are filled in at build time, then brought up to date from GitHub's own API, at most
// once every six hours per visitor. If GitHub says no, as it does past its hourly limit, the built numbers stay.
const counts = $$("[data-gh]");
if (counts.length) {
  const key = "portal-gh-2",
    shown = (n) => (n >= 1000 ? new Intl.NumberFormat(LANG, { notation: "compact" }).format(n) : String(n)),
    put = (v) => {
      for (const el of counts) if (Number.isFinite(v[el.dataset.gh])) el.textContent = shown(v[el.dataset.gh]);
    };
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(key));
  } catch {}
  if (saved?.at > Date.now() - 6 * 3600e3) put(saved);
  else {
    const api = "https://api.github.com/repos/Portal-Launcher/PortalLauncher",
      ask = (p) =>
        fetch(api + p, { headers: { accept: "application/vnd.github+json" } }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
    Promise.all([ask(""), ask("/releases?per_page=100")])
      .then(([repo, releases]) => {
        const v = {
          at: Date.now(),
          stars: repo.stargazers_count,
          // GitHub's own total for every file in every release, as the build counts it
          downloads: releases
            .filter((r) => !r.draft)
            .flatMap((r) => r.assets ?? [])
            .reduce((n, a) => n + (a.download_count ?? 0), 0),
        };
        put(v);
        try {
          localStorage.setItem(key, JSON.stringify(v));
        } catch {}
      })
      .catch(() => {});
  }
}

// A wide table that scrolls sideways fades at the edge that has more to show.
for (const box of $$(".compare")) {
  const edge = () => box.classList.toggle("is-end", box.scrollLeft + box.clientWidth >= box.scrollWidth - 2);
  box.addEventListener("scroll", edge, { passive: true });
  addEventListener("resize", edge, { passive: true });
  edge();
}

// The changelog gets a list of its versions: beside the notes on a wide screen, a row above them on a narrow one.
const rels = $(".rels");
if (rels) {
  const nav = document.createElement("nav"),
    list = $$(".rel", rels);
  nav.className = "rels__index";
  nav.setAttribute("aria-label", t("rel.versions"));
  // the heading a wide screen shows above the list, which the stylesheet draws from here
  nav.dataset.label = t("rel.versions");
  for (const r of list) {
    const a = document.createElement("a");
    a.href = `#${r.id}`;
    a.textContent = r.querySelector("h2")?.textContent ?? r.id;
    nav.append(a);
  }
  rels.before(nav);
  rels.parentElement.classList.add("rels-wrap");
  // the version being read is marked, checked once a frame at most
  let queued = 0;
  const mark = () => {
    queued = 0;
    let at = 0;
    list.forEach((r, i) => r.getBoundingClientRect().top < innerHeight * 0.3 && (at = i));
    [...nav.children].forEach((a, i) => a.classList.toggle("is-here", i === at));
  };
  addEventListener("scroll", () => (queued ||= requestAnimationFrame(mark)), { passive: true });
  mark();
}

// sound
const show = () => {
  for (const b of $$("[data-sound]")) {
    b.setAttribute("aria-pressed", sound.isOn());
    b.title = sound.isOn() ? t("bar.soundOn") : t("bar.soundOff");
  }
};
// the button says so at once; the sound itself follows as soon as the browser has it ready
for (const b of $$("[data-sound]"))
  b.addEventListener("click", async () => {
    const going = sound.turn(!sound.isOn());
    show();
    await going;
    if (sound.isOn()) sound.hit("chime", 0.6);
  });
show();
// Remembered, but browsers only allow sound after a press: the first one on this page brings it back.
let kept;
try {
  kept = localStorage.getItem("portal-sound") === "1";
} catch {}
// A key counts as a press too, so somebody who never touches a mouse gets it back as well.
if (kept) {
  const back = (e) => {
    if (e.type === "keydown" && ["Tab", "Shift", "Control", "Alt", "Meta", "Escape"].includes(e.key)) return;
    removeEventListener("pointerdown", back, true);
    removeEventListener("keydown", back, true);
    if (!e.target.closest?.("[data-sound]") && !sound.isOn()) sound.turn(true).then(show);
  };
  addEventListener("pointerdown", back, true);
  addEventListener("keydown", back, true);
}
const pressable = "a, button, .pal__row, label";
addEventListener(
  "pointerdown",
  (e) => {
    if (sound.isOn() && e.target.closest?.(pressable) && !e.target.closest("[data-sound]"))
      sound.hit("tap", 0.8, 0.96 + Math.random() * 0.08);
  },
  { passive: true },
);
let over;
if (matchMedia("(hover: hover)").matches)
  addEventListener(
    "pointerover",
    (e) => {
      if (!sound.isOn()) return;
      const t = e.target.closest?.(pressable);
      if (t && t !== over) sound.hit("tick", 0.35, 0.95 + Math.random() * 0.12);
      over = t;
    },
    { passive: true },
  );
// Each part of a page names its ambience in data-bed; the one across the middle of the window plays.
const zones = $$("[data-bed]");
if (zones.length) {
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) sound.bed(e.target.dataset.bed);
      }),
    { rootMargin: "-50% 0px -50% 0px" },
  );
  zones.forEach((z) => io.observe(z));
} else sound.bed("still");

// The languages. A choice comes back with ?lang= in the address, which set the cookie that keeps it (vercel.json); the
// address is put back without it, so it is not bookmarked or passed on with somebody's choice in it.
const asked = new URLSearchParams(location.search);
if (asked.has("lang")) {
  asked.delete("lang");
  history.replaceState(history.state, "", location.pathname + (asked.size ? "?" + asked : "") + location.hash);
}
// A heading has the same id in every language, so switching keeps the place on the page. A profile has one address in all
// of them, and the choice alone goes with it.
for (const a of $$(".langs a, .bar__langs a"))
  a.addEventListener("click", () => {
    if (numberIn(location.pathname)) a.pathname = location.pathname;
    if (location.hash) a.hash = location.hash;
  });
// The list in the bar is a disclosure (details), which works with no script at all. With one, it also closes the way
// a menu does: on Escape, which gives the keyboard back to its button, on a press anywhere else, and once the
// keyboard has moved on past it.
for (const box of $$("[data-langs]")) {
  const shut = (back) => {
    if (!box.open) return;
    box.open = false;
    if (back) box.querySelector("summary").focus();
  };
  box.addEventListener("keydown", (e) => e.key === "Escape" && (e.preventDefault(), shut(true)));
  box.addEventListener("focusout", (e) => e.relatedTarget && !box.contains(e.relatedTarget) && shut());
  addEventListener("pointerdown", (e) => !box.contains(e.target) && shut(), { passive: true });
}
// The 404 page is one file for every address, so it says it in English; under a language's address (/de/…) it says
// it in that language instead, from the words it carries for each one.
const lost = $(".lost__in"),
  lostIn = lost && $(`template[data-lost="${CSS.escape(location.pathname.split("/")[1] ?? "")}"]`);
if (lostIn) {
  lost.replaceWith(lostIn.content.cloneNode(true));
  document.documentElement.lang = lostIn.lang;
  document.title = lostIn.dataset.title;
}

// Ctrl K
let palette;
const summon = async () => {
  palette ??= (await import("./_palette.js")).default;
  palette();
};
for (const b of $$("[data-palette]")) {
  b.addEventListener("click", summon);
  b.addEventListener("pointerenter", () => import("./_palette.js").then((m) => m.warm()).catch(() => {}), { once: true });
}
addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
    e.preventDefault();
    summon();
  }
});

// Not on Windows 10 or 11: the download leads to the download page, which offers the file for this system once a
// release has one (first.js tells a Mac and Linux apart), or says what there is (Windows 7 and 8, ARM Linux). A button that names Windows then names this system.
const ua = navigator.userAgent,
  windows = /Windows NT/.test(ua) && !/Xbox/.test(ua) && !document.documentElement.classList.contains("os-oldwin"),
  system = document.documentElement.classList.contains("os-mac")
    ? "mac"
    : document.documentElement.classList.contains("os-linux")
      ? "linux"
      : "";
if (!windows)
  for (const a of $$("[data-download]")) {
    a.href = at("/download");
    const label = a.querySelector("[data-label]");
    if (label && system && system in a.dataset) label.textContent = system === "mac" ? t("dl.mac") : t("dl.linux");
  }

// The bar names the account only for a browser that has signed in before; any other fetches nothing for it,
// unless somebody signs in in another tab while this page is open.
if (ACCOUNTS) {
  const meet = () => import("./_me.js").then((m) => m.default()).catch(() => {});
  let had = null;
  try {
    had = localStorage.getItem("portal-in");
  } catch {}
  if (had) meet();
  else
    addEventListener("storage", function once(e) {
      if (e.key === "portal-in" && e.newValue) {
        removeEventListener("storage", once);
        meet();
      }
    });
}

// While the page scrolls, hover fades are switched off (see _base.css), and back on once it rests.
let resting = 0;
addEventListener(
  "scroll",
  () => {
    if (!resting) document.documentElement.classList.add("is-scrolling");
    clearTimeout(resting);
    resting = setTimeout(() => {
      resting = 0;
      document.documentElement.classList.remove("is-scrolling");
    }, 160);
  },
  { passive: true },
);
