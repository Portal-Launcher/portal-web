// What PCs, versions and settings have to do with crashes and slow starts, how far new people get, and the names of
// the parts people have. The service sends `hardware`, `pcs` and `start` for these; one from before it counted them
// sends none, and then nothing here shows.
import { bars } from "./_admin-charts.js";
import { h, loader } from "./_dom.js";
import { byVersion, choose, count, empty, many, maker, pair, part, people, say, sheet, share, system, tally, words } from "./_admin-kit.js";

// why somebody's game never opened, as their launcher says it
export const STOPPED = {
  download: "A download failed",
  java: "No Java that fits",
  memory: "Not enough memory",
  crash: "It crashed before its window opened",
  account: "The Minecraft sign-in failed",
  cancelled: "They stopped it themselves",
  other: "Something else",
};
// "1.21.1 fabric" as people say it
export const gameName = (key) => {
  const [version, kind] = key.split(" ");
  return `${version} ${kind === "vanilla" ? "without mods" : loader(kind)}`;
};
const KINDS = [
  ["gpu", "Graphics card", String],
  ["cpu", "Processor", String],
  ["ram", "Memory", (k) => `${k} GB`, "Memory in the PC", (k) => `PCs with ${k} GB of memory`],
  ["memory", "Memory given", (k) => `${k} GB`, "Memory given to the game", (k) => `Games given ${k} GB of memory`],
  ["java", "Java", (k) => `Java ${k}`],
  ["os", "System", system],
  ["game", "Minecraft", gameName],
  ["launcher", "Portal", (k) => `Portal ${k}`],
];
// a kind: its key, what heads its list, a name in it, what the list is called, and a name that stands on its own
const kind = (key) => KINDS.find(([k]) => k === key);
const rowsOf = (s, key) => s.hardware?.[key]?.rows ?? [];

/* How far two shares of starts are apart, in what such shares swing by on their own. The starts of one person go wrong
   together, so twenty of theirs say less than one start each of twenty people: they are weighed down by how many each
   person has. `rate` is percent. */
const ALIKE = 0.15;
const solid = (r) => r.starts / (1 + Math.max(0, r.starts / Math.max(1, r.people) - 1) * ALIKE);
// how much the gap between two rates swings by chance, in percent
function give(a, b) {
  const [x, y] = [solid(a), solid(b)],
    p = (a.rate * x + b.rate * y) / (x + y) / 100;
  return 100 * Math.sqrt(Math.max(0, p * (1 - p)) * (1 / x + 1 / y));
}
export function apart(a, b) {
  const swing = give(a, b);
  return swing ? (a.rate - b.rate) / swing : 0;
}
// everything else in the same list, as one
function rest(rows, but, field) {
  const of = rows.filter((r) => r !== but && r[field] != null),
    add = (f) => of.reduce((t, r) => t + f(r), 0),
    starts = add((r) => r.starts);
  return starts ? { starts, people: add((r) => r.people), [field]: add((r) => r[field] * r.starts) / starts } : null;
}
/* The names that crash clearly more than the others in their list, or take clearly longer to start. There are some
   hundred names, so one has to stand out by more than one alone would: three times what is chance, half as many again,
   and at least five people who met it. */
const TIMES = 1.5;
export function standing(s) {
  const out = [];
  for (const [key, , name, , whole = name] of KINDS) {
    const rows = rowsOf(s, key);
    for (const r of rows) {
      const others = r.rate != null && rest(rows, r, "rate"),
        quicker = r.seconds != null && rest(rows, r, "seconds"),
        worse = others && others.rate > 0 && r.hit >= 5 && r.rate >= others.rate * TIMES && apart(r, others) >= 3,
        slow = quicker && r.people >= 20 && r.seconds >= quicker.seconds * TIMES;
      if (worse || slow)
        out.push({
          ...{ key, name: whole(r.key), row: r, rate: worse ? others.rate : null, seconds: slow ? quicker.seconds : null },
          // the furthest from the usual first; what is only slow comes after what crashes
          times: worse ? 100 + r.rate / others.rate : r.seconds / quicker.seconds,
        });
    }
  }
  return out.sort((a, b) => b.times - a.times || b.row.people - a.row.people);
}
// these lists are kept by month, six at most: the first month they can reach back to
function since(s) {
  const to = new Date(`${s.to.slice(0, 7)}-01T00:00Z`),
    most = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth() - 5, 1)).toISOString().slice(0, 10),
    from = `${s.from.slice(0, 7)}-01`;
  return new Date(`${from > most ? from : most}T00:00Z`).toLocaleDateString(undefined, { month: "long", timeZone: "UTC" });
}
const secs = (n) => `${n >= 10 ? Math.round(n) : n.toFixed(1)} s`;
export const rated = (r) => `${r.rate.toFixed(1)}%`;

const wrong = (s) =>
  `Went wrong: the game crashed, or never opened. From people who help make Portal better, by whole months back to ${since(s)} at most. Up to 20 starts count for each person.`;
// Crashes: which PCs and versions have more trouble than the others, when some do
export function trouble(s) {
  const found = standing(s);
  if (!found.length) return null;
  return part(
    "Which PCs and versions have more trouble",
    wrong(s),
    h("ul", { class: "stands" }, found.slice(0, 5).map(stand)),
    found.length > 1
      ? h(
          "p",
          { class: "bit__about" },
          `One start counts under its card, its version and its memory, so these can be the same trouble.${found.length > 5 ? ` ${count(found.length - 5)} more stand out less.` : ""}`,
        )
      : null,
  );
}
// Crashes: every name beside the others of its kind
export function compare(s) {
  const kinds = KINDS.filter(([k]) => rowsOf(s, k).length);
  if (!kinds.length) return null;
  const out = h("div", {}),
    draw = (key) => {
      const [, head, name, label] = kind(key),
        { rows, few } = s.hardware[key];
      out.replaceChildren(
        sheet({
          ...{ label: label ?? head, rows, limit: 8 },
          cols: [
            { head, value: (r) => name(r.key) },
            {
              head: "Went wrong",
              value: (r) => r.rate,
              show: (r) => (r.rate == null ? "Too few to say" : rated(r)),
            },
            {
              head: "People it happened to",
              value: (r) => r.hit / Math.max(1, r.people),
              show: (r) => `${count(r.hit)} of ${count(r.people)}`,
            },
            { head: "Starts", value: (r) => r.starts },
            { head: "Takes to start", value: (r) => r.seconds, show: (r) => (r.seconds == null ? "Too few to say" : secs(r.seconds)) },
          ],
        }),
        few ? h("p", { class: "bit__about" }, `${many(few, "more name")} ${few === 1 ? "has" : "have"} fewer than five people each.`) : "",
      );
    };
  draw(kinds[0][0]);
  const rates = kinds.some(([k]) => rowsOf(s, k).filter((r) => r.rate != null).length > 1);
  return part(
    "Compare PCs and versions",
    standing(s).length ? "Each beside the others of its kind, counted as above." : wrong(s),
    standing(s).length
      ? null
      : h("p", { class: "bit__say" }, rates ? "Nothing stands out for certain yet." : "Too few starts to compare yet."),
    choose(
      "Compare by",
      kinds.map(([k, name]) => [k, name]),
      kinds[0][0],
      draw,
    ),
    out,
  );
}
const times = (a, b) => (a / b).toFixed(1);
const stand = (f) =>
  h(
    "li",
    {},
    h(
      "p",
      { class: "stands__n" },
      `${f.rate != null ? times(f.row.rate, f.rate) : times(f.row.seconds, f.seconds)}×`,
      h("small", {}, f.rate != null ? "as much trouble" : "as long to start"),
    ),
    h(
      "div",
      {},
      h("h3", {}, f.name),
      h(
        "p",
        {},
        ...(f.rate != null
          ? say`${rated(f.row)} of starts went wrong, and ${words(`${f.rate.toFixed(1)}%`)} with the others. It happened to ${`${count(f.row.hit)} of ${count(f.row.people)}`} people. `
          : []),
        ...(f.seconds != null ? say`It takes ${secs(f.row.seconds)} to start, and ${words(secs(f.seconds))} with the others.` : []),
      ),
    ),
  );

/* The newest release beside the one before it, from the starts each was used for: whether it really is the release.
   Null while too few people have started a game with it. */
export function release(s, version) {
  const rows = rowsOf(s, "launcher").filter((r) => r.rate != null),
    now = rows.find((r) => r.key === version),
    was = rows.filter((r) => byVersion(r.key, version) > 0).sort((a, b) => byVersion(a.key, b.key))[0];
  if (!now) return null;
  if (!was) return { now, was, way: null };
  const gap = Math.abs(now.rate - was.rate),
    swing = give(now, was),
    hair = gap < Math.max(0.5, was.rate / 10);
  // a hair's difference is none, once the starts are enough to have shown half as many again; and a wide one is only
  // told when chance would not make it. Everything else is not known yet, and says so.
  if (hair) return { now, was, way: gap + 2 * swing <= Math.max(0.5, was.rate / 2) ? 0 : "?" };
  return { now, was, way: gap > 2 * swing ? Math.sign(now.rate - was.rate) : "?" };
}

// Players: how far the people who joined in the last 30 days got
export function newcomers(s) {
  const { signedIn = 0, instance = 0, play = 0, up = 0, stopped = {} } = s.start ?? {};
  // a launcher from before it told how far somebody got says nothing, and that is not the same as having stopped
  if (!signedIn || !instance) return null;
  const steps = [
      ["Signed in", signedIn],
      ["Made an instance", instance],
      ["Pressed Play", play],
      ["Got a game to open", up],
    ],
    why = Object.entries(stopped).sort((a, b) => b[1] - a[1]),
    unsaid = Math.max(0, play - up - why.reduce((t, [, n]) => t + n, 0));
  return part(
    "Do new people get to play?",
    "People who joined in the last 30 days and share their PC, whatever the days chosen above.",
    h("p", { class: "bit__say" }, ...say`${share(up, signedIn)}${words(signedIn < 50 ? " people" : " of people")} got a game to open.`),
    h(
      "div",
      { class: "pair" },
      h(
        "ol",
        { class: "steps" },
        steps.map(([name, n], i) =>
          h(
            "li",
            {},
            h("span", {}, name),
            h("b", {}, count(n)),
            i ? h("small", {}, n < steps[i - 1][1] ? `${count(steps[i - 1][1] - n)} not yet` : "Everybody so far") : null,
            h("i", { style: `width:${(n / signedIn) * 100}%`, "aria-hidden": "true" }),
          ),
        ),
      ),
      h(
        "div",
        {},
        h("h3", { class: "steps__why" }, "Why no game opened"),
        why.length || unsaid
          ? tally([...why.map(([k, n]) => [STOPPED[k] ?? k, n]), ...(unsaid ? [["Their launcher didn't say", unsaid]] : [])], (n) =>
              people(n),
            )
          : empty("Nothing stopped anybody."),
      ),
    ),
  );
}

// PCs: what people have now, each person once
export function owned(s) {
  const all = s.pcs?.people;
  if (!all) return null;
  const list = ([k, title, head]) => {
    const { rows = [], few = 0 } = s.pcs[k] ?? {};
    return part(
      title,
      null,
      sheet({
        ...{ label: title, nothing: "None is shared by five people yet.", rows },
        cols: [
          { head, value: (r) => r.key },
          { head: "People", value: (r) => r.n },
          { head: "Share", value: (r) => r.n, show: (r) => share(r.n, all) },
        ],
      }),
      few
        ? h("p", { class: "bit__about" }, `${count(few)} more ${few === 1 ? "name has" : "names have"} fewer than five people each.`)
        : null,
    );
  };
  const ram = (s.pcs.ram?.rows ?? []).map((r) => ({ gb: Number(r.key), n: r.n })).sort((a, b) => a.gb - b.gb);
  return [
    pair(list(["gpu", "Graphics cards", "Card"]), list(["cpu", "Processors", "Processor"])),
    part(
      "Memory",
      null,
      ram.length
        ? bars(
            ram.map((r) => ({ label: `${r.gb} GB`, value: r.n, text: `${people(r.n)}, ${share(r.n, all)}` })),
            { caption: "Memory in the PC", head: "Memory", height: 200 },
          )
        : empty("None is shared by five people yet."),
    ),
  ];
}
// the games on servers that lose their numbers too often, while the helper that counts is still on in them
export const LOW = 90;
export const losing = (s, off = []) =>
  rowsOf(s, "server").filter((r) => r.rate != null && r.rate < LOW && !off.includes(r.key.split(" ").reverse().join(" ")));

// the cards of one PC, by name where its owner said yes to that
export const cardsOf = (st) =>
  st.gpus?.length ? st.gpus : st.gpuName ? [{ name: st.gpuName }] : st.gpu ? [{ name: `${maker(st.gpu)} graphics` }] : [];
