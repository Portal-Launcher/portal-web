// The admin page's charts. Days stand side by side as columns; while the numbers are small enough to count, a
// column is made of blocks, one for each person, so a week with three people looks like three people. Everything is
// drawn at the width it is shown at, again when that changes, and every chart has its numbers as a table.
import { h } from "./_dom.js";
import { count } from "./_dom.js";
import { commas, colon } from "./_admin-kit.js";
import { rove, svg, table, tip } from "./_plot.js";
import { t } from "./_say.js";

const drawn = new WeakMap(),
  watch = new ResizeObserver((all) => {
    for (const { target } of all) {
      const d = drawn.get(target);
      if (d && target.clientWidth && Math.abs(target.clientWidth - d.width) > 1) paint(target);
    }
  });
function paint(box) {
  const d = drawn.get(box),
    // an opened table stays open when the chart is drawn again
    shown = box.querySelector(".plot__table");
  d.width = box.clientWidth;
  if (!d.width) return;
  box.replaceChildren(...d.draw(d.width));
  if (shown) box.querySelector(".plot__as")?.click();
}
function plot(draw) {
  const box = document.createElement("div");
  box.className = "plot plot--days";
  drawn.set(box, { draw: (w) => draw(box, w), width: 0 });
  watch.observe(box);
  return box;
}
const BLOCKS = 6,
  LEFT = 34;
// whole numbers on the axis: the top, and the middle when that is whole too
const top = (max) => {
  if (max <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(max));
  return [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].map((n) => n * p).find((n) => n >= max && Number.isInteger(n / 2)) ?? 10 * p;
};
const text = (x, y, words, anchor) => svg("text", { x, y, "text-anchor": anchor }, words);
const DAY = t("adm.charts.day"),
  // what happened on a day, and a release that came out on it
  withRelease = (what, out) => (out ? t("adm.charts.out", what, out) : what);
function axis(s, W, y, max) {
  for (const g of [0, max / 2, max])
    s.append(svg("line", { class: "grid", x1: LEFT, x2: W, y1: y(g), y2: y(g) }), text(LEFT - 8, y(g) + 4, count(g), "end"));
}
// the names under the columns: all of them when they fit, else evenly spaced ones and always the last. One that would run
// into the name after it is left out: dates are longer in some languages
const wide = (words) => [...words].reduce((sum, c) => sum + (c > "\u2fff" ? 12 : 6.5), 0);
function names(s, rows, x, W, y) {
  const every = Math.max(1, Math.ceil((rows.length * 64) / (W - LEFT)));
  let free = Infinity;
  for (let i = rows.length - 1; i >= 0; i -= every) {
    const { label } = rows[i],
      end = x(i) > W - 24,
      right = x(i) + (end ? 0 : wide(label) / 2);
    if (right + 10 > free) continue;
    free = right - wide(label);
    s.append(text(x(i), y, label, end ? "end" : "middle"));
  }
}
const frame = (W, H, label) =>
  svg("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "group", "aria-label": t("adm.charts.keys", label) });

/* rows: [{label, long, value, text, open}] - `open` is a day that is not over, drawn as an outline; a value of null is
   not known. marks: [{at, label}] - a release, on the day it came out. about(i) - everything known of a day, shown under
   the chart when that day is pressed. */
export function bars(rows, { caption, head = DAY, height = 190, marks = [], blocks = true, about }) {
  const told = about && h("p", { class: "plot__day", role: "status" }, t("adm.charts.press"));
  let picked = -1;
  const out = new Map(marks.map((m) => [m.at, m.all ?? m.label]));
  const chart = plot((box, W) => {
    const max = top(Math.max(0, ...rows.map((r) => r.value ?? 0))),
      over = marks.length ? 26 : 8,
      room = height - over - 24,
      single = blocks && max <= BLOCKS,
      u = Math.min(28, room / max),
      tall = single ? u * max : room,
      H = over + tall + 24,
      step = (W - LEFT) / rows.length,
      w = Math.max(2, Math.min(single ? 30 : 44, step - (step > 8 ? 3 : 1))),
      x = (i) => LEFT + step * (i + 0.5),
      y = (v) => over + tall - (v / max) * tall;
    const s = frame(W, H, caption);
    axis(s, W, y, max);
    let free = W + 1;
    for (const m of [...marks].reverse()) {
      if (m.at < 0) continue;
      const left = LEFT + step * m.at;
      s.append(svg("line", { class: "mark", x1: left, x2: left, y1: over - 8, y2: y(0) }));
      const from = Math.min(left, W - 32);
      if (from + 32 > free) continue;
      s.append(text(from, over - 13, m.label, "start"));
      free = from - 8;
    }
    const cells = rows.map((r, i) => {
      const g = svg("g", { class: r.open ? "is-open" : null }),
        left = x(i) - w / 2;
      g.append(svg("rect", { class: "hit", x: LEFT + step * i, y: over, width: step, height: tall }));
      if (r.value == null) g.append(svg("line", { class: "none", x1: left, x2: left + w, y1: y(0) - 3, y2: y(0) - 3 }));
      else if (single)
        for (let n = 0; n < r.value; n++)
          g.append(svg("rect", { class: "col", x: left, y: y(n + 1) + 1, width: w, height: Math.max(1, u - 2), rx: 2 }));
      else if (r.value)
        g.append(
          svg("rect", {
            class: "col",
            x: left,
            y: Math.min(y(r.value), y(0) - 2),
            width: w,
            height: Math.max(2, y(0) - y(r.value)),
            rx: Math.min(4, w / 3),
          }),
        );
      s.append(g);
      tip(box, g, () => [r.text, withRelease(r.long ?? r.label, out.get(i))]);
      if (about) {
        const pick = () => {
          cells[picked]?.classList.remove("is-picked");
          picked = i;
          g.classList.add("is-picked");
          told.replaceChildren(...about(i));
        };
        g.classList.add("is-press");
        g.addEventListener("click", pick);
        g.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick()));
      }
      return g;
    });
    cells[picked]?.classList.add("is-picked");
    // the newest day that is over stands out, as the best year does on a profile
    cells[rows.findLastIndex((r) => !r.open && r.value)]?.classList.add("is-lit");
    rove(s, cells);
    names(s, rows, x, W, H - 4);
    return [
      s,
      table(
        caption,
        [head, caption],
        rows.map((r, i) => [r.long ?? r.label, withRelease(r.text, out.get(i))]),
      ),
    ];
  });
  return about ? h("div", {}, chart, told) : chart;
}

/* Days again, each column in parts. rows: [{label, long, parts: [n]}] and series: [name], from the bottom up. The last
   series is the one the chart is about and has the accent; the others are quieter the older they are. */
export function stack(rows, series, { caption, height = 190 }) {
  return plot((box, W) => {
    const sum = (r) => r.parts.reduce((a, n) => a + n, 0),
      max = top(Math.max(0, ...rows.map(sum))),
      over = 8,
      tall = height - over - 24,
      H = height,
      step = (W - LEFT) / rows.length,
      w = Math.max(2, Math.min(44, step - (step > 8 ? 3 : 1))),
      x = (i) => LEFT + step * (i + 0.5),
      k = tall / max,
      s = frame(W, H, caption);
    axis(s, W, (v) => over + tall - v * k, max);
    const cells = rows.map((r, i) => {
      const g = svg("g", {});
      g.append(svg("rect", { class: "hit", x: LEFT + step * i, y: over, width: step, height: tall }));
      let at = over + tall;
      r.parts.forEach((n, j) => {
        if (!n) return;
        const tallness = n * k;
        g.append(
          svg("rect", {
            class: `col col--s${series.length - 1 - j}`,
            x: x(i) - w / 2,
            y: at - tallness,
            width: w,
            height: Math.max(1, tallness - (tallness > 4 ? 2 : 0)),
            rx: Math.min(2, w / 3),
          }),
        );
        at -= tallness;
      });
      s.append(g);
      tip(box, g, () => [
        r.long,
        commas(series.map((name, j) => r.parts[j] && colon(name, count(r.parts[j]))).reverse()) || t("adm.charts.nobody"),
      ]);
      return g;
    });
    rove(s, cells);
    names(s, rows, x, W, H - 4);
    return [
      s,
      table(
        caption,
        [DAY, ...series],
        rows.map((r) => [r.long, ...r.parts.map(count)]),
      ),
    ];
  });
}

/* How something is spread: bins of one width, side by side, each named by where it starts.
   marks: [{at, label}] in the unit of the bins, counted from the first. */
export function spread(bins, { caption, head, marks = [], height = 200, every = 5 }) {
  return plot((box, W) => {
    const most = Math.max(1, ...bins.map((b) => b.n)),
      over = marks.length ? 30 : 8,
      tall = height - over - 24,
      step = W / bins.length,
      base = over + tall,
      s = frame(W, height, caption);
    s.append(svg("line", { class: "grid", x1: 0, x2: W, y1: base, y2: base }));
    const cells = bins.map((b, i) => {
      const g = svg("g", {}),
        up = b.n ? Math.max(2, (b.n / most) * tall) : 0;
      g.append(svg("rect", { class: "hit", x: i * step, y: over, width: step, height: tall }));
      if (up) g.append(svg("rect", { class: "col", x: i * step + 1, y: base - up, width: Math.max(1, step - 2), height: up, rx: 2 }));
      if (i % every === 0)
        s.append(i === bins.length - 1 ? text(W, height - 4, b.label, "end") : text(i * step, height - 4, b.label, "start"));
      s.append(g);
      tip(box, g, () => [b.text, b.long]);
      return g;
    });
    rove(s, cells);
    marks.forEach((m, i) => {
      const x = Math.min(W - 1, m.at * step),
        flip = i ? x > W - 150 : x > W - 110;
      s.append(
        svg("line", { class: "mark mark--on", x1: x, x2: x, y1: over - 14, y2: base }),
        text(flip ? x - 7 : x + 7, over - 6 - (i ? 0 : 14), m.label, flip ? "end" : "start"),
      );
    });
    return [
      s,
      table(
        caption,
        [head, caption],
        bins.map((b) => [b.long, b.text]),
      ),
    ];
  });
}
