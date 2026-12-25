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

// A line over days with a crosshair. rows: [{label, value}]. One measure, one axis.
/** A row whose value is null is not known: the line has a gap there. */
export function line(box, rows, { unit = "", height = 160 } = {}) {
  const say = (v) => (v == null ? "Not known" : `${v.toLocaleString()} ${unit}`);
  // drawn at the width it is shown at, up to 640, so its labels read at their own size on a phone
  const W = Math.round(Math.min(640, Math.max(300, box.clientWidth || 640))),
    H = W < 640 ? Math.round(height * 0.85) : height,
    pad = { l: 34, r: 8, t: 10, b: 20 },
    max = Math.max(1, ...rows.map((r) => r.value ?? 0)),
    top = niceMax(max);
  const x = (i) => pad.l + (rows.length > 1 ? (i / (rows.length - 1)) * (W - pad.l - pad.r) : (W - pad.l - pad.r) / 2),
    y = (v) => pad.t + (1 - v / top) * (H - pad.t - pad.b);
  const s = svg("svg", {
    viewBox: `0 0 ${W} ${H}`,
    class: W < 640 ? "is-fit" : null,
    role: "group",
    "aria-label": `${unit} by day. Latest: ${rows.length ? (rows.at(-1).value ?? "not known") : 0}.`,
  });
  for (const g of [0, top / 2, top]) {
    s.append(
      svg("line", { class: "grid", x1: pad.l, x2: W - pad.r, y1: y(g), y2: y(g) }),
      svg("text", { x: pad.l - 6, y: y(g) + 3, "text-anchor": "end" }, String(Math.round(g))),
    );
  }
  if (rows.length) {
    // one stretch of known days after another
    const runs = [];
    rows.forEach((r, i) => {
      if (r.value == null) return;
      if (!i || rows[i - 1].value == null) runs.push([]);
      runs.at(-1).push(i);
    });
    const along = (run) => run.map((i, n) => `${n ? "L" : "M"}${x(i).toFixed(1)} ${y(rows[i].value).toFixed(1)}`).join("");
    s.append(
      svg("path", { class: "area", d: runs.map((run) => `${along(run)}L${x(run.at(-1))} ${y(0)}L${x(run[0])} ${y(0)}Z`).join("") }),
      // a day alone is a dot
      svg("path", { class: "line", d: runs.map((run) => along(run) + (run.length > 1 ? "" : "h.01")).join("") }),
    );
    s.append(
      svg("text", { x: x(0), y: H - 4 }, rows[0].label),
      svg("text", { x: x(rows.length - 1), y: H - 4, "text-anchor": "end" }, rows.at(-1).label),
    );
    const cross = svg("line", { class: "cross", y1: pad.t, y2: H - pad.b, visibility: "hidden" }),
      pt = svg("circle", { class: "pt", r: 4, visibility: "hidden" });
    s.append(cross, pt);
    let t;
    const at = (i) => {
      t ??= box.appendChild(Object.assign(document.createElement("div"), { className: "tip" }));
      const b = document.createElement("b"),
        sp = document.createElement("span");
      const up = y(rows[i].value ?? 0);
      b.textContent = say(rows[i].value);
      sp.textContent = rows[i].label;
      t.replaceChildren(b, sp);
      cross.setAttribute("visibility", "visible");
      pt.setAttribute("visibility", rows[i].value == null ? "hidden" : "visible");
      cross.setAttribute("x1", x(i));
      cross.setAttribute("x2", x(i));
      pt.setAttribute("cx", x(i));
      pt.setAttribute("cy", up);
      const k = box.clientWidth / W,
        half = t.offsetWidth / 2;
      t.style.left = Math.min(box.clientWidth - half, Math.max(half, x(i) * k)) + "px";
      t.style.top = up * k + "px";
      t.hidden = false;
      hit.setAttribute("aria-valuenow", i);
      hit.setAttribute("aria-valuetext", `${rows[i].label}: ${say(rows[i].value)}`);
    };
    const hit = svg("rect", {
      class: "hit",
      x: pad.l,
      y: 0,
      width: W - pad.l - pad.r,
      height: H,
      tabindex: 0,
      role: "slider",
      "aria-orientation": "horizontal",
      "aria-valuemin": 0,
      "aria-valuemax": rows.length - 1,
      "aria-valuenow": rows.length - 1,
      "aria-valuetext": `${rows.at(-1).label}: ${say(rows.at(-1).value)}`,
      "aria-label": `${unit} by day`,
    });
    let cur = rows.length - 1;
    hit.addEventListener("pointermove", (e) => {
      const r = s.getBoundingClientRect(),
        px = ((e.clientX - r.left) / r.width) * W;
      cur = Math.max(0, Math.min(rows.length - 1, Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (rows.length - 1))));
      at(cur);
    });
    const off = () => {
      for (const e of [cross, pt]) e.setAttribute("visibility", "hidden");
      if (t) t.hidden = true;
    };
    hit.addEventListener("pointerleave", off);
    hit.addEventListener("blur", off);
    hit.addEventListener("focus", () => at(cur));
    hit.addEventListener("keydown", (e) => {
      const to = { ArrowLeft: cur - 1, ArrowRight: cur + 1, Home: 0, End: rows.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      cur = Math.max(0, Math.min(rows.length - 1, to));
      at(cur);
    });
    s.append(hit);
  }
  box.replaceChildren(
    s,
    table(
      `${unit} by day`,
      ["Day", unit],
      rows.map((r) => [r.label, r.value == null ? "Not known" : r.value.toLocaleString()]),
    ),
  );
}
// Columns, one per row, each with its own tooltip. rows: [{label, value, text}], where text is what the value reads as.
export function columns(box, rows, { caption = "", height = 150 } = {}) {
  const W = 640,
    H = height,
    pad = { l: 4, r: 4, t: 8, b: 20 },
    top = Math.max(1, ...rows.map((r) => r.value)),
    step = (W - pad.l - pad.r) / Math.max(1, rows.length),
    w = Math.max(4, step - 6);
  const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": caption });
  s.append(svg("line", { class: "grid", x1: pad.l, x2: W - pad.r, y1: H - pad.b, y2: H - pad.b }));
  const marks = rows.map((r, i) => {
    const x = pad.l + i * step + (step - w) / 2,
      bh = r.value ? Math.max(3, (r.value / top) * (H - pad.t - pad.b)) : 0,
      g = svg("g", {});
    // the hit area is the whole column's height, so a short one is as easy to point at as a tall one
    g.append(
      svg("rect", { class: "hit", x: x - 3, y: pad.t, width: w + 6, height: H - pad.t - pad.b }),
      svg("rect", { class: r.value ? "col" : "col col--0", x, y: H - pad.b - bh, width: w, height: bh || 0, rx: 3 }),
      svg("text", { x: x + w / 2, y: H - 4, "text-anchor": "middle" }, r.label),
    );
    s.append(g);
    tip(box, g, () => [r.text, r.long ?? r.label]);
    return g;
  });
  rove(s, marks);
  box.replaceChildren(
    s,
    table(
      caption,
      ["", caption],
      rows.map((r) => [r.long ?? r.label, r.text]),
    ),
  );
}
function niceMax(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v))),
    n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}
