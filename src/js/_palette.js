import { own } from "./_dom.js";
import { look, setLook } from "./_look.js";
import * as sound from "./_sound.js";
import { norm, prep, score } from "./_find.js";
import search from "../icons/search.svg";
import file from "../icons/file-text.svg";
import arrow from "../icons/arrow-right.svg";
import dl from "../icons/download.svg";
import sun from "../icons/sun.svg";
import vol from "../icons/volume-2.svg";
import git from "../icons/github.svg";
import info from "../icons/info.svg";
import user from "../icons/user-plus.svg";
import book from "../icons/life-buoy.svg";
const ico = (s) => s.replace("<svg", '<svg class="icon" aria-hidden="true"');
const pages = [
  ["Home", "What Portal is", "/", arrow],
  ["Download", "Windows 10 and 11", "/download", dl],
  ["Help", "Every article", "/help", book],
  ...(ACCOUNTS ? [["Your account", "Friends, stats and sign-ins", "/account", user]] : []),
  ["Privacy", "What is stored, and where", "/privacy", info],
  ["Source code", "GitHub", `https://github.com/${REPO}`, git],
].map(([t, d, u, i]) => ({ t, d, u, i, s: "Pages" }));
const acts = [
  {
    t: "Switch theme",
    d: "Dark or light",
    i: sun,
    s: "Actions",
    k: "light dark mode appearance",
    go: () => setLook({ theme: look().theme === "light" ? "dark" : "light" }),
  },
  {
    t: "Turn sound on or off",
    d: "Ambience and presses",
    i: vol,
    s: "Actions",
    k: "mute audio music",
    go: () => document.querySelector("[data-sound]").click(),
  },
];
let help = null,
  all = null,
  lost = false,
  box,
  input,
  list,
  said,
  rows = [],
  at = 0;

function gather() {
  const more = help ?? [];
  all = [
    ...pages.map((p) => prep({ ...(more.find((a) => a.p && a.u === p.u) ?? {}), ...p })),
    ...acts.map(prep),
    ...more
      .filter((a) => !a.p || !pages.some((p) => p.u === a.u))
      .sort((a, b) => (b.p ?? 0) - (a.p ?? 0))
      .map((a) => prep(a.p ? { ...a, i: arrow, s: "Pages" } : { ...a, i: file, sec: a.s, s: "Help" })),
  ];
}
function fill() {
  if (!all) gather();
  const whole = norm(input.value.trim()),
    words = whole.split(/\s+/).filter(Boolean);
  const found = words.length
    ? all
        .map((it) => [score(it, words, whole), it])
        .filter((x) => x[0])
        .sort((a, b) => b[0] - a[0])
        .slice(0, 12)
        .map((x) => x[1])
    : all.filter((it) => pages.some((p) => p.u && p.u === it.u) || it.go);
  // shown by kind, but the row that is ready to open is the best match, wherever it sits
  const best = found[0];
  if (words.length) found.sort((a, b) => ["Pages", "Help", "Actions"].indexOf(a.s) - ["Pages", "Help", "Actions"].indexOf(b.s));
  rows = found.map((it) => {
    if (it.h && words.length && !words.every((w) => it.n.t.includes(w))) {
      const i = it.n.h.findIndex((x) => words.every((w) => x.includes(w)));
      if (i >= 0) return { ...it, u: it.u + "#" + it.h[i][1], d: it.h[i][0] };
    }
    return it;
  });
  list.replaceChildren();
  let s = "",
    part = list;
  rows.forEach((it, i) => {
    if (it.s !== s) {
      s = it.s;
      part = document.createElement("div");
      part.setAttribute("role", "group");
      part.setAttribute("aria-label", s);
      const h = document.createElement("h3");
      h.textContent = s;
      h.setAttribute("aria-hidden", "true");
      part.append(h);
      list.append(part);
    }
    const r = document.createElement(it.u ? "a" : "button");
    r.className = "pal__row";
    r.id = "pal-" + i;
    r.setAttribute("role", "option");
    r.tabIndex = -1;
    if (it.u) r.href = it.u;
    else r.type = "button";
    r.innerHTML = own(ico(it.i));
    const b = document.createElement("strong"),
      d = document.createElement("span");
    b.textContent = it.t;
    d.textContent = it.d ?? "";
    r.append(b, d);
    r.addEventListener("pointermove", () => mark(i));
    r.addEventListener("click", (e) => {
      if (it.go) {
        e.preventDefault();
        it.go();
      }
      if (it.go || it.u.startsWith("/")) box.close();
    });
    part.append(r);
  });
  // without the help index only the pages and actions were searched: say so, rather than "nothing"
  const none = lost
    ? "The help pages couldn't be searched just now. Check your connection and open search again."
    : "Nothing here by that name.";
  if (!rows.length || (lost && words.length)) {
    const p = document.createElement("p");
    p.className = "pal__none";
    p.textContent = none;
    list.append(p);
  }
  said.textContent = !words.length
    ? ""
    : rows.length
      ? `${rows.length} ${rows.length === 1 ? "result" : "results"}${lost ? ". " + none : ""}`
      : none;
  mark(Math.max(0, found.indexOf(best)));
}
function mark(i) {
  at = i;
  list.querySelectorAll(".pal__row").forEach((r, k) => r.setAttribute("aria-selected", k === i));
  input.setAttribute("aria-activedescendant", rows.length ? "pal-" + i : "");
}
function make() {
  box = document.createElement("dialog");
  box.className = "pal";
  box.setAttribute("aria-label", "Search");
  box.innerHTML = own(
    `<div class="pal__head">${ico(search)}<input type="text" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="pal-list" aria-label="Search pages, help and actions" placeholder="Search pages, help and actions" autocomplete="off" spellcheck="false" enterkeyhint="go"></div><div class="pal__list" id="pal-list" role="listbox" aria-label="Results"></div><p class="sr" role="status"></p>`,
  );
  input = box.querySelector("input");
  list = box.querySelector(".pal__list");
  said = box.querySelector("[role=status]");
  document.body.append(box);
  input.addEventListener("input", fill);
  box.addEventListener("click", (e) => e.target === box && box.close());
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!rows.length) return;
      mark((at + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length);
      document.getElementById("pal-" + at).scrollIntoView({ block: "nearest" });
      sound.hit("tick", 0.4);
    } else if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      document.getElementById("pal-" + at)?.click();
    }
  });
}
// The help index, asked for once; a press near the search button starts it early.
let asking = null;
export const warm = () =>
  (asking ??= fetch("/search.json")
    .then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    .catch((e) => {
      asking = null;
      throw e;
    }));
export default async function () {
  if (!box) make();
  if (box.open) {
    box.close();
    return;
  }
  input.value = "";
  fill();
  box.showModal();
  input.focus();
  if (!help) {
    try {
      help = await warm();
      all = null;
      lost = false;
      if (input.value) fill();
    } catch {
      help = null;
      lost = true;
      if (input.value) fill();
    }
  }
}
