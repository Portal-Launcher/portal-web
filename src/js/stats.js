import { api, me, shaped } from "./_api.js";
import { $, $$, ask, count, h, hold, icon, loader, span, stuck } from "./_dom.js";
import { rove, svg, table, tip } from "./_plot.js";
import pick from "../icons/pickaxe.svg";
import swords from "../icons/swords.svg";
import skull from "../icons/skull.svg";
import feet from "../icons/footprints.svg";
import send from "../icons/send.svg";
import up from "../icons/arrow-up.svg";
import { face } from "./_face.js";
import { meAt, meBar } from "./_me-bar.js";

const app = $("[data-app]"),
  who = await me(true).catch(stuck);
meBar(who);
meAt("year");
$("[data-face]").replaceWith(face(who, "", { eager: true }));
const show = (name) => {
  for (const v of $$("[data-view]")) v.hidden = v.dataset.view !== name;
  app.removeAttribute("aria-busy");
};
const put = (key, ...kids) => $(`[data-n="${key}"]`).replaceChildren(...kids.filter((k) => k != null));
const big = (n, unit) => [count(n), unit ? h("small", {}, unit) : null];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const hour = (n) => new Date(2000, 0, 1, n).toLocaleTimeString(undefined, { hour: "numeric" });
const dayName = (iso, opt = { day: "numeric", month: "long" }) => new Date(iso + "T12:00:00").toLocaleDateString(undefined, opt);
// "minecraft:diamond_ore" -> "Diamond ore"
const nice = (id) => {
  const s = String(id).replace(/^.*:/, "").replace(/_/g, " ");
  return s[0].toUpperCase() + s.slice(1);
};
const sum = (o) => Object.values(o ?? {}).reduce((a, b) => a + b, 0),
  top = (o) => Object.entries(o ?? {}).sort((a, b) => b[1] - a[1])[0];

/** Play statistics on or off, and helping make Portal better left as it stands at the service: `stats` alone means both. */
const keep = (on) => api("/me", { method: "PATCH", body: { stats: on, ...(who.prefs.help === undefined ? {} : { help: null }) } });

async function stop() {
  if (
    !(await ask({
      title: "Turn statistics off?",
      body: "Portal stops recording when and what you play. What was gathered so far is kept until you delete it.",
      yes: "Turn off",
    }))
  )
    return;
  try {
    await keep(false);
    location.reload();
  } catch (e) {
    $("[data-keep-note]").textContent = e.message;
  }
}
for (const b of $$("[data-stop]")) b.addEventListener("click", stop);
$("[data-on]").addEventListener("click", async (e) => {
  e.currentTarget.disabled = true;
  try {
    await keep(true);
    location.reload();
  } catch (err) {
    $("[data-off-note]").textContent = err.message;
    e.currentTarget.disabled = false;
  }
});
$("[data-wipe]").addEventListener(
  "click",
  hold($("[data-wipe]"), async () => {
    if (
      !(await ask({
        title: "Delete your statistics?",
        body: "This deletes your statistics for every year and can't be undone. Statistics stay on and start again from zero.",
        yes: "Delete",
        danger: true,
      }))
    )
      return;
    try {
      await api("/stats", { method: "DELETE" });
      location.reload();
    } catch (e) {
      $("[data-keep-note]").textContent = e.message;
    }
  }),
);

function ranks(key, rows, name = (x) => x) {
  const max = Math.max(1, ...rows.map((r) => r.seconds));
  $(`[data-ranks="${key}"]`).replaceChildren(
    ...(rows.length
      ? rows
          .slice(0, 6)
          .map((r) =>
            h(
              "div",
              { class: "rank" },
              h("strong", {}, name(r.name) || "No name"),
              h("span", {}, `${span(r.seconds)} · ${count(r.plays)} ${r.plays === 1 ? "session" : "sessions"}`),
              h("i", {}, h("b", { style: `width:${(r.seconds / max) * 100}%` })),
            ),
          )
      : [h("p", { class: "empty" }, "Nothing yet.")]),
  );
}

// One square a day, a column a week, like a wall calendar turned on its side.
// On a narrow screen the year is cut into two halves, one above the other, so a square stays big enough to touch.
const narrow = matchMedia("(max-width: 640px)");
let shown;
narrow.addEventListener("change", () => shown && calendar(shown));
function calendar(y) {
  shown = y;
  const box = $('[data-plot="days"]'),
    by = new Map(y.days.map((d) => [d.day, d])),
    max = Math.max(1, ...y.days.map((d) => d.seconds));
  const C = 13,
    G = 3,
    // on a phone the labels are drawn larger, so they get more room
    left = narrow.matches ? 46 : 30,
    topPad = narrow.matches ? 26 : 16,
    offset = new Date(Date.UTC(y.year, 0, 1)).getUTCDay(),
    n = new Date(Date.UTC(y.year, 1, 29)).getUTCMonth() === 1 ? 366 : 365;
  const weeks = Math.ceil((n + offset) / 7),
    cut = narrow.matches ? Math.ceil(weeks / 2) : weeks,
    parts = [];
  for (let from = 0; from < weeks; from += cut) {
    const cols = Math.min(cut, weeks - from),
      W = left + cut * (C + G),
      H = topPad + 7 * (C + G);
    const s = svg("svg", {
        viewBox: `0 0 ${W} ${H}`,
        role: "group",
        "aria-label": `Time played on each day of ${y.year}${cut < weeks ? (from ? ", second half" : ", first half") : ""}. The arrow keys move from day to day.`,
      }),
      cells = [];
    for (const [i, label] of [
      [1, "Mon"],
      [3, "Wed"],
      [5, "Fri"],
    ])
      s.append(svg("text", { x: 0, y: topPad + i * (C + G) + C - 3 }, label));
    for (let i = 0; i < n; i++) {
      const col = Math.floor((i + offset) / 7) - from;
      if (col < 0 || col >= cols) continue;
      const d = new Date(Date.UTC(y.year, 0, 1 + i)),
        iso = d.toISOString().slice(0, 10),
        got = by.get(iso),
        x = left + col * (C + G),
        yy = topPad + d.getUTCDay() * (C + G);
      // a month is named over the first week that starts in it, so a half that begins mid-month still names it
      if (d.getUTCDay() === 0 && d.getUTCDate() <= 7 && col < cols - 1)
        s.append(svg("text", { x, y: topPad - 7 }, d.toLocaleDateString(undefined, { month: "short", timeZone: "UTC" })));
      const cell = svg("rect", {
        class: got ? "cell" : "cell cell--0",
        x,
        y: yy,
        width: C,
        height: C,
        rx: 3,
        "fill-opacity": got ? (0.3 + 0.7 * Math.sqrt(got.seconds / max)).toFixed(2) : 1,
      });
      tip(box, cell, () => [
        dayName(iso, { weekday: "long", day: "numeric", month: "long" }),
        got ? `${span(got.seconds)} in ${got.plays} ${got.plays === 1 ? "session" : "sessions"}` : "Didn't play",
      ]);
      s.append(cell);
      cells.push(cell);
    }
    rove(s, cells, { across: 7, down: 1 });
    parts.push(s);
  }
  box.replaceChildren(
    ...parts,
    table(
      `Time played on each day of ${y.year}`,
      ["Day", "Time played", "Sessions"],
      [...y.days].sort((a, b) => a.day.localeCompare(b.day)).map((d) => [dayName(d.day), span(d.seconds), String(d.plays)]),
    ),
  );
  const best = [...y.days].sort((a, b) => b.seconds - a.seconds)[0];
  $('[data-say="days"]').replaceChildren(
    ...(best
      ? [
          "You played on ",
          h("b", {}, `${count(y.days.length)} days`),
          ". You played most on ",
          h("b", {}, dayName(best.day)),
          `, with ${span(best.seconds)}.`,
        ]
      : ["No days yet."]),
  );
}

// Weekday down, hour across.
function clockGrid(y) {
  const box = $('[data-plot="hours"]'),
    max = Math.max(1, ...y.hours.flat()),
    C = 15,
    G = 3,
    left = narrow.matches ? 46 : 30,
    topPad = narrow.matches ? 26 : 14,
    W = left + 24 * (C + G),
    H = topPad + 7 * (C + G);
  const s = svg("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "group",
      "aria-label": "Time played by weekday and hour. The arrow keys move from hour to hour.",
    }),
    order = [1, 2, 3, 4, 5, 6, 0],
    cells = [];
  for (const t of [0, 6, 12, 18]) s.append(svg("text", { x: left + t * (C + G), y: topPad - 5 }, hour(t)));
  order.forEach((wd, r) => {
    // every other day is named, as on the calendar, so the names have room
    if (r % 2 === 0) s.append(svg("text", { x: 0, y: topPad + r * (C + G) + C - 4 }, DAYS[wd].slice(0, 3)));
    for (let hr = 0; hr < 24; hr++) {
      const v = y.hours[wd]?.[hr] ?? 0,
        cell = svg("rect", {
          class: v ? "cell" : "cell cell--0",
          x: left + hr * (C + G),
          y: topPad + r * (C + G),
          width: C,
          height: C,
          rx: 3,
          "fill-opacity": v ? (0.3 + 0.7 * Math.sqrt(v / max)).toFixed(2) : 1,
        });
      tip(box, cell, () => [`${DAYS[wd]}s, ${hour(hr)} to ${hour((hr + 1) % 24)}`, v ? `${span(v)} over the year` : "Never"]);
      s.append(cell);
      cells.push(cell);
    }
  });
  rove(s, cells, { across: 1, down: 24 });
  box.replaceChildren(
    s,
    table(
      "Time played by weekday and hour",
      ["Weekday", ...Array.from({ length: 24 }, (_, i) => hour(i))],
      order.map((wd) => [DAYS[wd], ...Array.from({ length: 24 }, (_, i) => (y.hours[wd]?.[i] ? span(y.hours[wd][i]) : "0"))]),
    ),
  );
  const perDay = y.hours.map((d) => d.reduce((a, b) => a + b, 0)),
    bestDay = perDay.indexOf(Math.max(...perDay)),
    perHour = Array.from({ length: 24 }, (_, i) => y.hours.reduce((a, d) => a + (d[i] ?? 0), 0)),
    bestHour = perHour.indexOf(Math.max(...perHour));
  $('[data-say="hours"]').replaceChildren(
    ...(Math.max(...perDay)
      ? ["Mostly on ", h("b", {}, `${DAYS[bestDay]}s`), ", and most often around ", h("b", {}, hour(bestHour)), "."]
      : ["Nothing yet."]),
  );
}

function game(y) {
  const g = y.game ?? {},
    c = g["minecraft:custom"] ?? {},
    facts = [];
  const add = (svgIcon, label, value, unit, noteText) =>
    facts.push(
      h(
        "div",
        { class: "fact" },
        h("dt", {}, icon(svgIcon), label),
        h("dd", {}, ...big(value, unit)),
        h("dd", { class: "note" }, noteText ?? ""),
      ),
    );
  const mined = top(g["minecraft:mined"]),
    killed = top(g["minecraft:killed"]),
    by = top(g["minecraft:killed_by"]);
  if (sum(g["minecraft:mined"]))
    add(pick, "Blocks mined", sum(g["minecraft:mined"]), "", `Mostly ${nice(mined[0]).toLowerCase()}: ${count(mined[1])}`);
  if (sum(g["minecraft:killed"]))
    add(swords, "Mobs defeated", sum(g["minecraft:killed"]), "", `Mostly ${nice(killed[0]).toLowerCase()}: ${count(killed[1])}`);
  if (c["minecraft:deaths"] !== undefined)
    add(skull, "Deaths", c["minecraft:deaths"], "", by ? `Most often to a ${nice(by[0]).toLowerCase()}: ${count(by[1])}` : "");
  // distances are counted in centimetres
  const walked = (c["minecraft:walk_one_cm"] ?? 0) + (c["minecraft:sprint_one_cm"] ?? 0) + (c["minecraft:crouch_one_cm"] ?? 0);
  if (walked) add(feet, "On foot", walked / 100000, "km", "Walking, sprinting and sneaking");
  if (c["minecraft:aviate_one_cm"]) add(send, "By elytra", c["minecraft:aviate_one_cm"] / 100000, "km", "");
  if (c["minecraft:jump"]) add(up, "Jumps", c["minecraft:jump"], "", "");
  $("[data-game]").hidden = !facts.length;
  $("[data-facts]").replaceChildren(...facts);
}

let wanted;
async function year(n) {
  wanted = n;
  const y = shaped(await api(`/stats/${n}`), "year:number", "days:list", "hours:list", "packs:list", "versions:list", "loaders:list");
  if (wanted !== n) return;
  $("[data-who]").textContent = `${who.name}'s`;
  $("[data-year]").textContent = y.year;
  document.title = `${who.name}'s ${y.year} - Portal Launcher`;
  $("[data-first]").textContent = y.first
    ? `It started on ${dayName(new Date(y.first.start).toLocaleDateString("en-CA"))}, in ${y.first.pack || "Minecraft " + y.first.minecraft}.`
    : "";
  const hours = y.seconds / 3600;
  put("hours", ...big(hours < 10 ? Math.round(hours * 10) / 10 : hours, "hours"));
  put("hours-note", hours >= 24 ? `That is ${(hours / 24).toFixed(1)} whole days` : "");
  put("plays", ...big(y.plays));
  // how a session ended is only kept of somebody who helps make Portal better: "none" is said when all of them say
  const knows = Object.values(y.ended ?? {}).reduce((sum, n) => sum + n, 0) >= y.plays;
  put("plays-note", y.crashes ? `${count(y.crashes)} ended in a crash` : knows ? "None ended in a crash" : "");
  put("longest", ...(y.longest >= 3600 ? [(y.longest / 3600).toFixed(1), h("small", {}, "hours")] : big(y.longest / 60, "min")));
  put("longest-note", "Without closing the game");
  put("streak", ...big(y.streak?.days ?? 0, (y.streak?.days ?? 0) === 1 ? "day" : "days"));
  put(
    "streak-note",
    y.streak?.days > 1
      ? `${dayName(y.streak.from, { day: "numeric", month: "short" })} to ${dayName(y.streak.to, { day: "numeric", month: "short" })}`
      : "Days in a row",
  );
  calendar(y);
  clockGrid(y);
  ranks("packs", y.packs);
  ranks("versions", y.versions);
  ranks("loaders", y.loaders, loader);
  game(y);
  for (const b of $$("[data-years] button")) b.setAttribute("aria-pressed", +b.textContent === y.year);
}

try {
  const s = shaped(await api("/stats"), "years:list");
  if (!s.on) show("off");
  else if (!s.years.length) show("none");
  else {
    const tabs = $("[data-years]");
    tabs.hidden = s.years.length < 2;
    for (const n of s.years)
      tabs.append(
        h(
          "button",
          {
            type: "button",
            onclick: () =>
              year(n).then(
                () => {
                  $("[data-keep-note]").textContent = "";
                },
                (e) => {
                  $("[data-keep-note]").textContent = `${n} could not be fetched. ${e.message}`;
                },
              ),
          },
          String(n),
        ),
      );
    await year(s.years[0]);
    show("year");
  }
} catch (e) {
  if (e.status !== 401) console.error(e);
  stuck(e.status === undefined ? null : e);
}
