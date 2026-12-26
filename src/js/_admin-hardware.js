// What PCs, versions and settings have to do with crashes and slow starts, how far new people get, and the names of
// the parts people have. The service sends `hardware`, `pcs` and `start` for these; one from before it counted them
// sends none, and then nothing here shows.
import { bars } from "./_admin-charts.js";
import { h, loader } from "./_dom.js";
import {
  CROWD,
  FAILED,
  REASONS,
  byVersion,
  choose,
  count,
  empty,
  many,
  maker,
  movedShare,
  pair,
  part,
  people,
  say,
  sheet,
  share,
  swing,
  system,
  tally,
  words,
} from "./_admin-kit.js";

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
  ["pack", "Pack", String],
];
// a kind: its key, what heads its list, a name in it, what the list is called, and a name that stands on its own
const kind = (key) => KINDS.find(([k]) => k === key);
const rowsOf = (s, key) => s.hardware?.[key]?.rows ?? [];

/* How far two shares of starts are apart, in what such shares swing by on their own. The starts of one person go wrong
   together, so twenty of theirs say less than one start each of twenty people: they are weighed down by how many each
   person has. `rate` is percent. */
const ALIKE = 0.15;
const solid = (r) => r.starts / (1 + Math.max(0, r.starts / Math.max(1, r.people) - 1) * ALIKE);
const cases = (r) => (r.rate / 100) * solid(r);
// the same without one person whose every start went wrong: what still holds then is not one broken pack. `own` is how
// many starts they had, as many as the others when left out.
function without(r, own = r.starts / Math.max(1, r.people)) {
  const starts = Math.max(1, r.starts - own);
  return { people: Math.max(1, r.people - 1), starts, rate: (100 * Math.max(0, (r.starts * r.rate) / 100 - own)) / starts };
}
const against = (a, b) => movedShare(cases(a), solid(a), cases(b), solid(b));
export const apart = (a, b) => (a.rate - b.rate) / 100 / swing(cases(a), solid(a), cases(b), solid(b));
// everything else in the same list, as one
function rest(rows, but, field) {
  const of = rows.filter((r) => r !== but && r[field] != null),
    add = (f) => of.reduce((t, r) => t + f(r), 0),
    starts = add((r) => r.starts);
  return starts ? { starts, people: add((r) => r.people), [field]: add((r) => r[field] * r.starts) / starts } : null;
}
/* A Java that stands out is often one version of Minecraft under another name: take that version away, and nothing is
   left of it. Then the version keeps the place and says so; and when only the Java stands out, it names the version. A
   Java that goes wrong with every version keeps its own place. */
function together(s, found) {
  const wrong = (r) => (r.starts * (r.rate ?? 0)) / 100,
    gone = new Set();
  for (const f of found.filter((f) => f.key === "java" && f.rate != null)) {
    const pairs = rowsOf(s, "javaGame")
        .filter((r) => r.rate != null && r.key.startsWith(`${f.row.key} `))
        .sort((a, b) => wrong(b) - wrong(a)),
      most = pairs[0];
    if (!most || wrong(most) < 0.6 * wrong(f.row)) continue;
    // its other versions by themselves; only where too few people have those, what is left of the whole
    const other = rest(pairs, most, "rate"),
      left = f.row.starts - most.starts,
      still = other?.starts >= 50 ? other.rate : left >= 50 ? (100 * (wrong(f.row) - wrong(most))) / left : 0;
    if (still >= f.rate * TIMES) continue;
    const game = most.key.slice(f.row.key.length + 1),
      same = found.find((x) => x.key === "game" && x.rate != null && x.row.key === game);
    if (same && (f.seconds == null || same.seconds != null)) {
      (same.notes ??= []).push(`${f.name} stands out for the same reason: most of its trouble is with this version.`);
      gone.add(f);
    } else if (!same) (f.notes ??= []).push(`Most of it is with ${gameName(game)}.`);
  }
  return found.filter((f) => !gone.has(f));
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
        worse = others && others.rate > 0 && r.people >= CROWD && r.hit >= 5 && r.rate >= others.rate * TIMES && apart(r, others) >= 3,
        slow = quicker && r.people >= 20 && r.seconds >= quicker.seconds * TIMES;
      if (worse || slow)
        out.push({
          ...{ key, name: r.title || whole(r.key), row: r, rate: worse ? others.rate : null, seconds: slow ? quicker.seconds : null },
          // the furthest from the usual first; what is only slow comes after what crashes
          times: worse ? 100 + r.rate / others.rate : r.seconds / quicker.seconds,
        });
    }
  }
  return together(
    s,
    out.sort((a, b) => b.times - a.times || b.row.people - a.row.people),
  );
}
// the first day these lists count from; a service that does not say keeps them by month, six at most
export function since(s) {
  if (s.hardwareSince)
    return `since ${new Date(`${s.hardwareSince}T00:00Z`).toLocaleDateString(undefined, { month: "long", day: "numeric", timeZone: "UTC" })}`;
  const to = new Date(`${s.to.slice(0, 7)}-01T00:00Z`),
    most = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth() - 5, 1)).toISOString().slice(0, 10),
    from = `${s.from.slice(0, 7)}-01`;
  return `by whole months back to ${new Date(`${from > most ? from : most}T00:00Z`).toLocaleDateString(undefined, { month: "long", timeZone: "UTC" })} at most`;
}
const secs = (n) => `${n >= 10 ? Math.round(n) : n.toFixed(1)} s`;
export const rated = (r) => `${r.rate.toFixed(1)}%`;

const wrong = (s) =>
  `Went wrong: the game crashed, or never opened. Slow: half as long again to start as the others, or more. From people who help make Portal better, ${since(s)}. Up to 20 starts count for each person.`;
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
            { head, value: (r) => r.title || name(r.key) },
            {
              head: "Went wrong",
              // one person of six is no share of anything
              value: (r) => (r.people < CROWD ? null : r.rate),
              show: (r) => (r.rate == null || r.people < CROWD ? "Too few to say" : rated(r)),
            },
            {
              head: "People it happened to",
              value: (r) => r.hit / Math.max(1, r.people),
              show: (r) => `${count(r.hit)} of ${count(r.people)}`,
            },
            { head: "Starts", value: (r) => r.starts },
            // a freeze, a power cut: no crash report tells of it
            ...((key === "cpu" || key === "gpu") && rows.some((r) => r.down)
              ? [{ head: "The PC went off", value: (r) => r.down ?? 0 }]
              : []),
            { head: "Takes to start", value: (r) => r.seconds, show: (r) => (r.seconds == null ? "Too few to say" : secs(r.seconds)) },
            // from launchers new enough to measure it
            ...(rows.some((r) => r.fps != null)
              ? [
                  {
                    head: "Frames a second",
                    value: (r) => r.fps,
                    // one column for both: two more do not fit beside a card's name
                    show: (r) =>
                      r.fps == null ? "Too few to say" : r.low == null ? count(r.fps) : `${count(r.fps)}, slowest ${count(r.low)}`,
                  },
                ]
              : []),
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
        f.notes ? ` ${f.notes.join(" ")}` : null,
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
  const way = against(now, was),
    // one person's broken pack is no news about a release, and they press Play again and again: it has to hold without
    // them, and for how many people it happened to as well
    sure = way > 0 ? against(without(now), was) : way < 0 ? against(now, without(was)) : way,
    people = movedShare(now.hit, now.people, was.hit, was.people);
  return { now, was, way: sure === way && (!way || way === "?" || people === way) ? way : "?" };
}

// Players: how far the people who joined in the last 30 days got
export function newcomers(s) {
  const { signedIn = 0, instance = 0, play = 0, up = 0, stopped = {} } = s.start ?? {};
  // only of launchers that say how far somebody got
  if (!signedIn) return null;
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
    "People who joined in the last 30 days and share their PC, whatever the days chosen above. Only from launchers new enough to say.",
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

// what kind of crash, as the launcher reads it from the log
const CRASHES = {
  memory: "The game ran out of memory",
  nativeMemory: "The PC ran out of memory",
  java: "Java",
  driver: "The graphics driver",
  dependency: "A mod that another one needs is missing",
  mismatch: "Mods that don't fit the version",
  duplicate: "The same mod twice",
  mixin: "Two mods changing the same thing",
  inside: "Inside a mod",
  exception: "Another error in the game",
  unknown: "Portal couldn't tell",
};
// Crashes: how many people they happened to, so one broken PC is not taken for a bad release
export function crashedPeople(s) {
  const w = s.wrong;
  if (!w?.people) return null;
  const rest = w.hit > 1 && w.most >= 5 && w.most * 2 >= w.times;
  return h(
    "p",
    { class: "bit__say" },
    ...say`${`${count(w.hit)} of ${people(w.people)}`} had a game crash or not open ${since(s)}, ${many(w.times, "time")} in all.`,
    ...(rest ? say` One of them had ${count(w.most)} of those, so the share above says more about their PC than about Portal.` : []),
  );
}
export function crashKinds(s) {
  const rows = s.behind?.crash ?? [];
  if (!rows.length) return null;
  return part(
    "What kind of crash",
    `As Portal reads it from the log. From people who help make Portal better, ${since(s)}.`,
    sheet({
      ...{ label: "What kind of crash", rows, sort: 2, line: 2 },
      cols: [
        { head: "Kind", value: (r) => CRASHES[r.key] ?? r.key },
        { head: "Times", value: (r) => r.n },
        { head: "People", value: (r) => r.people },
      ],
    }),
  );
}
// Crashes: what else didn't work, by what it was and why
export function failures(s) {
  const rows = (s.behind?.use ?? []).filter((r) => r.key.startsWith("fail.")).map((r) => ({ ...r, of: r.key.split(".") }));
  if (!s.behind) return null;
  return part(
    "What else didn't work",
    `Installs, updates, sign-ins and joining friends that failed. From people who help make Portal better, ${since(s)}.`,
    sheet({
      ...{ label: "What else didn't work", rows, sort: 2, line: 2, nothing: "Nothing failed, or no launcher is new enough to say." },
      group: (r) => FAILED[r.of[1]] ?? r.of[1],
      groups: Object.values(FAILED),
      cols: [
        { head: "Why", value: (r) => REASONS[r.of[2]] ?? r.of[2] },
        { head: "Times", value: (r) => r.n },
        { head: "People", value: (r) => r.people },
      ],
    }),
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
// games on servers that lose their numbers more often than one in ten, by more than chance
const low = (r) => 90 - r.rate > 200 * Math.sqrt((0.9 * 0.1) / solid(r));
export function losesCount(r) {
  if (r.rate == null || r.people < 2) return false;
  // and not by one person's games alone, of whom up to 20 count
  const lost = (r.starts * (100 - r.rate)) / 100,
    others = without({ ...r, rate: 100 - r.rate }, Math.min(20, lost));
  return low(r) && low({ ...others, rate: 100 - others.rate });
}
// those where the helper that counts is still on
export const losing = (s, off = []) =>
  rowsOf(s, "server").filter((r) => losesCount(r) && !off.includes(r.key.split(" ").reverse().join(" ")));

// the cards of one PC, by name where its owner said yes to that
export const cardsOf = (st) =>
  st.gpus?.length ? st.gpus : st.gpuName ? [{ name: st.gpuName }] : st.gpu ? [{ name: `${maker(st.gpu)} graphics` }] : [];
