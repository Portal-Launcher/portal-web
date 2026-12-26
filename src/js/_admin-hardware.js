// What PCs, versions and settings have to do with crashes and slow starts, how far new people get, and the names of
// the parts people have. The service sends `hardware`, `pcs` and `start` for these; one from before it counted them
// sends none, and then nothing here shows.
import { bars } from "./_admin-charts.js";
import { h, loader } from "./_dom.js";
import {
  enough,
  form,
  times as inTimes,
  CROWD,
  FAILED,
  REASONS,
  TOO_FEW,
  byVersion,
  choose,
  commas,
  count,
  digits,
  empty,
  flow,
  gb,
  maker,
  movedShare,
  ofAll,
  pair,
  part,
  people,
  percent,
  say,
  secs,
  sheet,
  share,
  swing,
  system,
  tally,
  words,
} from "./_admin-kit.js";
import { dated, plural, region, t } from "./_say.js";

// why somebody's game never opened, as their launcher says it
export const STOPPED = {
  download: t("adm.stopped.download"),
  java: t("adm.stopped.java"),
  memory: t("adm.stopped.memory"),
  crash: t("adm.stopped.crash"),
  account: t("adm.stopped.account"),
  cancelled: t("adm.stopped.cancelled"),
  other: t("adm.else"),
};
// "1.21.1 fabric" as people say it
export const gameName = (key) => {
  const [version, kind] = key.split(" ");
  return kind === "vanilla" ? t("adm.hw.vanilla", version) : `${version} ${loader(kind)}`;
};
export const javaName = (k) => `Java ${k}`;
const KINDS = [
  ["gpu", t("adm.hw.gpu"), String],
  ["cpu", t("adm.hw.cpu"), String],
  ["ram", t("adm.hw.memory"), (k) => gb(k), t("adm.hw.ram"), (k) => t("adm.hw.ram.whole", gb(k))],
  ["memory", t("adm.hw.given"), (k) => gb(k), t("adm.hw.given.long"), (k) => t("adm.hw.given.whole", gb(k))],
  ["java", "Java", javaName],
  ["os", t("adm.hw.os"), system],
  ["game", "Minecraft", gameName],
  ["launcher", "Portal", (k) => `Portal ${k}`],
  ["pack", t("adm.crash.pack"), String],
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
    add = (f) => of.reduce((a, r) => a + f(r), 0),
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
      (same.notes ??= []).push(t("adm.hw.same", f.name));
      gone.add(f);
    } else if (!same) (f.notes ??= []).push(t("adm.hw.mostly", gameName(game)));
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
  const say = (day, how) => dated(new Date(`${day}T00:00Z`).toLocaleDateString(region(), { month: "long", timeZone: "UTC", ...how }));
  if (s.hardwareSince) return t("adm.hw.since", say(s.hardwareSince, { day: "numeric" }));
  const to = new Date(`${s.to.slice(0, 7)}-01T00:00Z`),
    most = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth() - 5, 1)).toISOString().slice(0, 10),
    from = `${s.from.slice(0, 7)}-01`;
  return t("adm.hw.months", say(from > most ? from : most));
}
const took = (n) => secs(n >= 10 ? count(n) : digits(n));
export const rated = (r) => percent(r.rate, 1);

const wrong = (s) => flow(t("adm.hw.wrong"), t("adm.hw.from", since(s)), t("adm.hw.capped"));
// Crashes: which PCs and versions have more trouble than the others, when some do
export function trouble(s) {
  const found = standing(s);
  if (!found.length) return null;
  return part(
    t("adm.hw.trouble"),
    wrong(s),
    h("ul", { class: "stands" }, found.slice(0, 5).map(stand)),
    found.length > 1
      ? h("p", { class: "bit__about" }, flow(t("adm.hw.overlap"), found.length > 5 && plural("adm.hw.more", found.length - 5)))
      : null,
  );
}
const fewer = (n) => h("p", { class: "bit__about" }, plural("adm.hw.few", n));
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
              head: t("adm.hw.col.wrong"),
              // one person of six is no share of anything
              value: (r) => (r.people < CROWD ? null : r.rate),
              show: (r) => (r.rate == null || r.people < CROWD ? TOO_FEW : rated(r)),
            },
            {
              head: t("adm.hw.col.hit"),
              value: (r) => r.hit / Math.max(1, r.people),
              show: (r) => ofAll(r.hit, r.people),
            },
            { head: t("adm.hw.col.starts"), value: (r) => r.starts },
            // a freeze, a power cut: no crash report tells of it
            ...((key === "cpu" || key === "gpu") && rows.some((r) => r.down)
              ? [{ head: t("adm.hw.col.off"), value: (r) => r.down ?? 0 }]
              : []),
            {
              head: t("adm.hw.col.takes"),
              value: (r) => r.seconds,
              show: (r) => (r.seconds == null ? TOO_FEW : took(r.seconds)),
            },
            // from launchers new enough to measure it
            ...(rows.some((r) => r.fps != null)
              ? [
                  {
                    head: t("adm.hw.col.fps"),
                    value: (r) => r.fps,
                    // one column for both: two more do not fit beside a card's name
                    show: (r) => (r.fps == null ? TOO_FEW : r.low == null ? count(r.fps) : t("adm.hw.fps", count(r.fps), count(r.low))),
                  },
                ]
              : []),
          ],
        }),
        few ? fewer(few) : "",
      );
    };
  draw(kinds[0][0]);
  const rates = kinds.some(([k]) => rowsOf(s, k).filter((r) => r.rate != null).length > 1);
  return part(
    t("adm.hw.compare"),
    standing(s).length ? t("adm.hw.compare.about") : wrong(s),
    standing(s).length ? null : h("p", { class: "bit__say" }, rates ? t("adm.hw.nothing") : t("adm.hw.early")),
    choose(
      t("adm.hw.by"),
      kinds.map(([k, name]) => [k, name]),
      kinds[0][0],
      draw,
    ),
    out,
  );
}
const times = (a, b) => `${digits(a / b)}×`;
const stand = (f) =>
  h(
    "li",
    {},
    h(
      "p",
      { class: "stands__n" },
      f.rate != null ? times(f.row.rate, f.rate) : times(f.row.seconds, f.seconds),
      h("small", {}, f.rate != null ? t("adm.hw.times.wrong") : t("adm.hw.times.slow")),
    ),
    h(
      "div",
      {},
      h("h3", {}, f.name),
      h(
        "p",
        {},
        flow(
          f.rate != null && say(t("adm.hw.stands"), rated(f.row), words(percent(f.rate, 1)), ofAll(f.row.hit, f.row.people)),
          f.seconds != null && say(t("adm.hw.slow"), took(f.row.seconds), words(took(f.seconds))),
          ...(f.notes ?? []),
        ),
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
      [t("adm.new.signedIn"), signedIn],
      [t("adm.new.instance"), instance],
      [t("adm.new.play"), play],
      [t("adm.new.up"), up],
    ],
    why = Object.entries(stopped).sort((a, b) => b[1] - a[1]),
    unsaid = Math.max(0, play - up - why.reduce((a, [, n]) => a + n, 0));
  return part(
    t("adm.new.title"),
    t("adm.new.about"),
    h("p", { class: "bit__say" }, ...say(!enough(signedIn) ? t("adm.new.outOf") : t("adm.new.share"), share(up, signedIn))),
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
            i ? h("small", {}, n < steps[i - 1][1] ? t("adm.new.notYet", count(steps[i - 1][1] - n)) : t("adm.new.all")) : null,
            h("i", { style: `width:${(n / signedIn) * 100}%`, "aria-hidden": "true" }),
          ),
        ),
      ),
      h(
        "div",
        {},
        h("h3", { class: "steps__why" }, t("adm.new.why")),
        why.length || unsaid
          ? tally([...why.map(([k, n]) => [STOPPED[k] ?? k, n]), ...(unsaid ? [[t("adm.new.unsaid"), unsaid]] : [])], (n) => people(n))
          : empty(t("adm.new.nothing")),
      ),
    ),
  );
}

const NONE = t("adm.hw.none");
// what kind of crash, as the launcher reads it from the log
const CRASHES = {
  memory: t("adm.kind.memory"),
  nativeMemory: t("adm.kind.nativeMemory"),
  java: "Java",
  driver: t("adm.kind.driver"),
  dependency: t("adm.kind.dependency"),
  mismatch: t("adm.kind.mismatch"),
  duplicate: t("adm.kind.duplicate"),
  mixin: t("adm.kind.mixin"),
  inside: t("adm.kind.inside"),
  exception: t("adm.kind.exception"),
  unknown: t("adm.kind.unknown"),
};
const COUNTED = t("adm.col.times"),
  PEOPLE = t("adm.col.people");
// Crashes: how many people they happened to, so one broken PC is not taken for a bad release
export function crashedPeople(s) {
  const w = s.wrong;
  if (!w?.people) return null;
  const rest = w.hit > 1 && w.most >= 5 && w.most * 2 >= w.times;
  return h(
    "p",
    { class: "bit__say" },
    ...flow(
      say(plural("adm.hit", form(w.people)), count(w.people), count(w.hit), words(since(s)), inTimes(w.times)),
      rest && say(t("adm.hitMost"), count(w.most)),
    ),
  );
}
export function crashKinds(s) {
  const rows = s.behind?.crash ?? [],
    title = t("adm.kinds");
  if (!rows.length) return null;
  return part(
    title,
    flow(t("adm.kinds.about"), t("adm.hw.from", since(s))),
    sheet({
      ...{ label: title, rows, sort: 2, line: 2 },
      cols: [
        { head: t("adm.kinds.col"), value: (r) => CRASHES[r.key] ?? r.key },
        { head: COUNTED, value: (r) => r.n },
        { head: PEOPLE, value: (r) => r.people },
      ],
    }),
  );
}
// Crashes: what else didn't work, by what it was and why
export function failures(s) {
  if (!s.behind) return null;
  const rows = (s.behind.use ?? []).filter((r) => r.key.startsWith("fail.")).map((r) => ({ ...r, of: r.key.split(".") })),
    title = t("adm.fail"),
    // one a newer launcher tells of keeps its own name, so that it is not left out
    others = [...new Set(rows.map((r) => r.of[1]))].filter((k) => !(k in FAILED));
  return part(
    title,
    flow(t("adm.fail.about"), t("adm.hw.from", since(s))),
    sheet({
      ...{ label: title, rows, sort: 2, line: 2, nothing: t("adm.fail.none") },
      group: (r) => r.of[1],
      groups: [...Object.entries(FAILED), ...others.map((k) => [k, k])],
      cols: [
        { head: t("adm.fail.why"), value: (r) => REASONS[r.of[2]] ?? r.of[2] },
        { head: COUNTED, value: (r) => r.n },
        { head: PEOPLE, value: (r) => r.people },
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
        ...{ label: title, nothing: NONE, rows },
        cols: [
          { head, value: (r) => r.key },
          { head: t("adm.col.people"), value: (r) => r.n },
          { head: t("adm.col.share"), value: (r) => r.n, show: (r) => share(r.n, all) },
        ],
      }),
      few ? fewer(few) : null,
    );
  };
  const ram = (s.pcs.ram?.rows ?? []).map((r) => ({ gb: Number(r.key), n: r.n })).sort((a, b) => a.gb - b.gb);
  return [
    pair(list(["gpu", t("adm.hw.gpus"), t("adm.hw.card")]), list(["cpu", t("adm.hw.cpus"), t("adm.hw.cpu")])),
    part(
      t("adm.hw.memory"),
      null,
      ram.length
        ? bars(
            ram.map((r) => ({ label: gb(r.gb), value: r.n, text: commas([people(r.n), share(r.n, all)]) })),
            { caption: t("adm.hw.ram"), head: t("adm.hw.memory"), height: 200 },
          )
        : empty(NONE),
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
  st.gpus?.length ? st.gpus : st.gpuName ? [{ name: st.gpuName }] : st.gpu ? [{ name: t("adm.pc.graphics", maker(st.gpu)) }] : [];
