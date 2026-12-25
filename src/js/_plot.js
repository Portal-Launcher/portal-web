// What the charts share: SVG elements, and one tooltip per plot that follows the pointer or keyboard focus.
import { t } from "./_say.js";

const NS = "http://www.w3.org/2000/svg";
export function svg(tag, attrs = {}, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
  e.append(...kids);
  return e;
}

// One tab stop for a whole chart. Tab reaches the chart; the arrow keys, Home and End move from mark to mark.
// `across` and `down` say how many marks along the list one press of an arrow key goes.
export function rove(chart, marks, { across = 1, down = 0 } = {}) {
  if (!marks.length) return;
  let cur = 0;
  const hold = (i) => {
    marks[cur].setAttribute("tabindex", "-1");
    cur = i;
    marks[cur].setAttribute("tabindex", "0");
  };
  for (const m of marks) m.setAttribute("tabindex", "-1");
  hold(0);
  chart.addEventListener("keydown", (e) => {
    const to = {
      ArrowRight: cur + across,
      ArrowLeft: cur - across,
      ArrowDown: cur + down,
      ArrowUp: cur - down,
      Home: 0,
      End: marks.length - 1,
    }[e.key];
    if (to === undefined || (!down && (e.key === "ArrowDown" || e.key === "ArrowUp"))) return;
    e.preventDefault();
    if (to < 0 || to >= marks.length || to === cur) return;
    hold(to);
    marks[cur].focus();
  });
  marks.forEach((m, i) => m.addEventListener("pointerdown", () => hold(i)));
}

// Shows [title, detail] above `mark` while it is hovered or focused. `box` is the positioned .plot it sits in.
// The same two lines are the mark's name, for a screen reader moving through the chart.
export function tip(box, mark, text) {
  mark.setAttribute("role", "img");
  mark.setAttribute(
    "aria-label",
    text()
      .filter(Boolean)
      .reduce((a, b) => t("adm.colon", a, b)),
  );
  const on = () => {
    let shown = box.querySelector(".tip");
    if (!shown) {
      shown = document.createElement("div");
      shown.className = "tip";
      shown.setAttribute("role", "status");
      box.append(shown);
    }
    const [title, detail] = text(),
      b = document.createElement("b"),
      s = document.createElement("span");
    b.textContent = title;
    s.textContent = detail ?? "";
    shown.replaceChildren(b, s);
    const m = mark.getBoundingClientRect(),
      r = box.getBoundingClientRect(),
      half = shown.offsetWidth / 2;
    shown.style.left = Math.min(r.width - half, Math.max(half, m.left + m.width / 2 - r.left)) + "px";
    shown.style.top = m.top - r.top + "px";
    shown.hidden = false;
    mark.classList.add("is-on");
  };
  const off = () => {
    const shown = box.querySelector(".tip");
    if (shown) shown.hidden = true;
    mark.classList.remove("is-on");
  };
  mark.addEventListener("pointerenter", on);
  mark.addEventListener("pointerleave", off);
  mark.addEventListener("focus", on);
  mark.addEventListener("blur", off);
}

// The same numbers as a table. A screen reader, which cannot read a drawing, always has it;
// anybody else gets it with the button under the chart.
export function table(caption, heads, rows) {
  const el = (tag, text, attrs = {}) => {
    const e = document.createElement(tag);
    e.textContent = text;
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  };
  const all = document.createElement("table"),
    head = document.createElement("tr"),
    body = document.createElement("tbody");
  all.append(el("caption", caption));
  head.append(...heads.map((x) => el("th", x, { scope: "col" })));
  all.createTHead().append(head);
  for (const r of rows) {
    const tr = document.createElement("tr");
    tr.append(el("th", r[0], { scope: "row" }), ...r.slice(1).map((c) => el("td", c)));
    body.append(tr);
  }
  all.append(body);
  // hidden by its wrapper, not by itself: some browsers stop treating a table as one when its own display changes
  const wrap = document.createElement("div"),
    b = document.createElement("button"),
    out = document.createDocumentFragment();
  wrap.className = "sr";
  wrap.append(all);
  b.type = "button";
  b.className = "link plot__as";
  b.textContent = t("adm.plot.show");
  b.setAttribute("aria-expanded", "false");
  b.addEventListener("click", () => {
    const shown = wrap.classList.toggle("plot__table");
    wrap.classList.toggle("sr", !shown);
    b.setAttribute("aria-expanded", String(shown));
    b.textContent = shown ? t("adm.plot.hide") : t("adm.plot.show");
  });
  out.append(b, wrap);
  return out;
}
