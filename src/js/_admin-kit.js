// What the admin page's sections share: how a number is said, how two are compared, and the few pieces a section
// is made of. One rule for small counts holds for the whole page: a share of fewer than 50 is written as "3 of 16",
// and a change is only called one when it is bigger than chance alone makes.
import { ago, count, h, icon, loader, span } from "./_dom.js";
import { dated, plural, region, t } from "./_say.js";
import { marks } from "./_badges.js";
import { bust } from "./_figure.js";
import { face } from "./_face.js";
import dots from "../icons/ellipsis.svg";

export const DAY = 864e5;
export const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const at = (day) => new Date(day + "T12:00:00Z");
const DAYS = { day: "numeric", month: "short", timeZone: "UTC" };
export const short = (day) => dated(at(day).toLocaleDateString(region(), DAYS));
/** "Dec 21 – 27", from one day to another, as the language writes it. */
export const range = (from, to, how = DAYS) => dated(new Intl.DateTimeFormat(region(), how).formatRange(at(from), at(to)));
export const long = (day) =>
  dated(at(day).toLocaleDateString(region(), { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }));
export const date = (ms) => dated(new Date(ms).toLocaleDateString(region(), { day: "numeric", month: "short", year: "numeric" }));
// When something happened, to the second, on the clock of whoever reads it. With `day` only the day of it is known.
const DATE = { day: "numeric", month: "short", year: "numeric" },
  TIME = { hour: "numeric", minute: "2-digit", second: "2-digit" };
export const exact = ({ at, day }) =>
  dated(
    day
      ? new Date(at).toLocaleDateString(region(), { ...DATE, timeZone: "UTC" })
      : new Date(at).toLocaleString(region(), { ...DATE, ...TIME }),
  );
/** The same in two parts for a list, the time with its zone; held under the mouse it says the moment in UTC. */
export const moment = ({ at, day }) =>
  h(
    "time",
    {
      class: "moment",
      datetime: day ? iso(at) : new Date(at).toISOString(),
      title: day ? null : dated(new Date(at).toLocaleString(region(), { ...DATE, ...TIME, timeZone: "UTC", timeZoneName: "short" })),
    },
    h("span", {}, day ? exact({ at, day }) : date(at)),
    " ",
    h("small", {}, day ? t("adm.badge.noTime") : new Date(at).toLocaleTimeString(region(), { ...TIME, timeZoneName: "short" })),
  );
// the same without the year while it is this one, where there is little room
export const dayOnly = (ms) =>
  new Date(ms).getFullYear() === new Date().getFullYear()
    ? dated(new Date(ms).toLocaleDateString(region(), { day: "numeric", month: "short" }))
    : date(ms);
// how long something has gone on: "5 minutes", or null while it has only just begun
export const lasting = (ms) => {
  const s = Math.max(0, (Date.now() - ms) / 1000);
  if (s < 90) return null;
  const [n, unit] = s < 3600 ? [s / 60, "minute"] : s < 86400 * 1.5 ? [s / 3600, "hour"] : [s / 86400, "day"];
  return new Intl.NumberFormat(region(), { style: "unit", unit, unitDisplay: "long" }).format(Math.round(n));
};
// The service keeps the moment somebody opened Portal first on their latest day, and its days start at midnight UTC. They
// may have opened it again until that day was over, so where it spans two days on this clock, both are said.
export const LATE = t("adm.late");
// "today", "yesterday", "5 days ago"
const daysAgo = (n) => new Intl.RelativeTimeFormat(region(), { numeric: "auto" }).format(-Math.max(0, n), "day");
export const lastDay = (ms, { exact = false } = {}) => {
  const midnight = (t) => new Date(t).setHours(0, 0, 0, 0),
    ago = (t) => Math.round((midnight(Date.now()) - midnight(t)) / DAY),
    end = Math.min(Date.now(), Math.max(ms, Date.parse(iso(ms)) + DAY - 1)),
    [n, least] = [ago(ms), ago(end)];
  if (least >= 14 && exact) return n === least ? t("adm.ago.on", dayOnly(ms)) : t("adm.ago.onEither", dayOnly(ms), dayOnly(end));
  if (least >= 60) return plural("adm.ago.months", Math.round(least / 30));
  if (least >= 14) return plural("adm.ago.weeks", Math.round(least / 7));
  if (n === least) return daysAgo(n);
  if (least > 1) return t(plural("adm.ago.days", n), null, count(least));
  return t("adm.ago.either", daysAgo(n), daysAgo(least));
};
// When a UTC day starts on this clock, or nothing where that is midnight too; `today` says if the one that is running
// started after this clock's own midnight.
const utcDay = () => new Date(new Date().setUTCHours(0, 0, 0, 0));
export const dayStarts = () => {
  const at = utcDay();
  return at.getHours() || at.getMinutes() ? at.toLocaleTimeString(region(), { hour: "numeric", minute: "2-digit" }) : null;
};
// the same for a day of a chart, which has the date it has in UTC
export const eachStarts = () => {
  const time = dayStarts();
  if (!time) return "";
  return utcDay().getTimezoneOffset() > 0 ? t("adm.dayStarts.before", time) : t("adm.dayStarts", time);
};
/** Whether the UTC day that is running started yesterday on this clock. */
export const sinceYesterday = () => utcDay().getDate() !== new Date().getDate();
// How a game ended, by the number its process left behind. Windows' own come as they are or without their sign.
const ENDED = {
  0: t("adm.ended.normal"),
  1: t("adm.ended.javaError"),
  "-1": t("adm.ended.report"),
  "-2": t("adm.ended.noReport"),
  "-805306369": t("adm.ended.hung"),
  "-1073741819": t("adm.ended.native"),
  "-1073740791": t("adm.ended.driver"),
  "-1073740940": t("adm.ended.heap"),
  "-1073741571": t("adm.ended.stack"),
  "-1073741801": t("adm.ended.noMemory"),
  "-1073741502": t("adm.ended.noStart"),
  "-1073741510": t("adm.ended.closed"),
  1073807364: t("adm.ended.shutdown"),
  134: t("adm.ended.java"),
  137: t("adm.ended.killed"),
  139: t("adm.ended.native"),
  143: t("adm.ended.outside"),
};
export const ended = (code) => (code == null ? null : (ENDED[code | 0] ?? null));
export const people = (n) => plural("adm.n.people", Math.round(n));
export const days = (n) => plural("adm.n.days", Math.round(n));
export const times = (n) => plural("adm.n.times", Math.round(n));
export const games = (n) => plural("adm.n.games", Math.round(n));
export const sessions = (n) => plural("adm.n.sessions", Math.round(n));
// a number with exactly so many digits behind the point
export const digits = (n, d = 1) => n.toLocaleString(region(), { minimumFractionDigits: d, maximumFractionDigits: d });
export const hours = (s) => t("adm.unit.h", s && s < 36_000 ? digits(s / 3600) : count(s / 3600));
export const secs = (text) => t("adm.unit.s", text);
export const seconds = (ms) => secs(digits(ms / 1000));
export const minutes = (n) => t("adm.unit.min", count(n));
const inUnit = (n, unit, d = 0) =>
  n.toLocaleString(region(), { style: "unit", unit, unitDisplay: "short", minimumFractionDigits: d, maximumFractionDigits: d });
export const gb = (n, d = 0) => inUnit(Number(n), "gigabyte", d);
export const km = (n) => inUnit(n, "kilometer");
export const bytes = (n) => {
  const [v, unit] = n >= 1e9 ? [n / 1e9, "gigabyte"] : n >= 1e6 ? [n / 1e6, "megabyte"] : [n / 1e3, "kilobyte"];
  return inUnit(v, unit, v >= 100 ? 0 : 1);
};
export const cap = (text) => text && text[0].toUpperCase() + text.slice(1);

const ENOUGH = 50;
export const percent = (p, d = 0, most = d) =>
  (p / 100).toLocaleString(region(), { style: "percent", minimumFractionDigits: d, maximumFractionDigits: most });
// Fifty games can be three people's, and then a percentage says nothing about Portal. So with fewer than this many people
// behind the numbers every share on the page is written as "3 of 16". crowdIs() is told by whoever reads the figures.
export const CROWD = 20;
let crowd = Infinity;
export const crowdIs = (people) => (crowd = people ?? Infinity);
export const enough = (all) => all >= ENOUGH && crowd >= CROWD;
export const pct = (part, all) => {
  const p = all ? (part / all) * 100 : 0;
  return percent(p, p && p < 9.95 ? 1 : 0);
};
export const UNKNOWN = t("adm.unknown");
export const TOO_FEW = t("adm.tooFew");
// "6 of 7" stays on one line
export const ofAll = (part, all) => t("adm.of", count(part), count(all));
export const share = (part, all) => (!all ? UNKNOWN : !enough(all) ? ofAll(part, all) : pct(part, all));

// How a count or a share moved: 1 or -1 when it went up or down by a tenth or more and by more than such numbers swing
// on their own, 0 when it moved by less than a tenth, and "?" when it moved but there is too little to tell by.
const A_TENTH = 0.1;
// Two counts from spans of the same length. `n` and `was` are what was counted, when the numbers shown are something
// else (hours, from so many games): how far counts swing by themselves depends on how many there are. `slack`: when one
// of the two spans may hold a little more than the other, this much more is no news.
export function moved(now, before, { n = now, was = before, slack = 0 } = {}) {
  if (before == null || now === before) return 0;
  const gap = Math.abs(now - before);
  if (before && gap / before < A_TENTH + slack) return 0;
  if (gap / ((now + before) / 2) <= 4 / Math.sqrt(Math.max(1, n + was))) return "?";
  return now > before ? 1 : -1;
}
/* Two shares, `a` of `of` now and `b` of `before` then: the one rule by which this page says that something went wrong
   more often, less often or just as often. With few cases nearly everything is chance, and then the answer is "?": as
   much for "the same", which is only said once half as many again would have shown. For how far chance goes, half a
   case is added to each side, so that none at all is never certain. */
export function swing(a, of, b, before) {
  const p = (a + b + 1) / (of + before + 2);
  return Math.sqrt(Math.max(0, p * (1 - p)) * (1 / of + 1 / before));
}
export function movedShare(a, of, b, before) {
  if (!of || !before) return "?";
  const now = a / of,
    was = b / before,
    gap = Math.abs(now - was),
    chance = 2 * swing(a, of, b, before);
  if (gap <= was * A_TENTH) return gap + chance <= Math.min(was, 1 - was) / 2 ? 0 : "?";
  return a + b < 5 || gap <= chance ? "?" : Math.sign(now - was);
}
// The change as words; in a list (`short`) a number that did not clearly move is only itself. Color sits on the word
// that says which way it went, and only when that is good or bad news.
export function change(way, before, { better = 1, short = false } = {}) {
  if (before == null) return null;
  if (way !== 1 && way !== -1)
    return h("span", { class: "chg" }, short ? before : way ? t("adm.chg.unclear", before) : t("adm.chg.same", before));
  return h(
    "span",
    { class: "chg" },
    ...put(
      way > 0 ? t("adm.chg.up") : t("adm.chg.down"),
      (word) => h("b", { class: better ? (way === better ? "is-good" : "is-bad") : "" }, word),
      words(before),
    ),
  );
}

// the highest version number in a list, as Portal numbers its releases
export const byVersion = (a, b) => {
  const [x, y] = [a, b].map((k) => k.split(/[.-]/).map((n) => Number(n) || 0));
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (y[i] ?? 0) - (x[i] ?? 0);
  return 0;
};

// ---- names, as people say them ----
// "minecraft:deepslate_iron_ore" is "Deepslate iron ore"
export const nice = (key) => {
  const name = String(key ?? "")
    .replace(/^[\w.-]+:/, "")
    .replace(/^(story|adventure|nether|end|husbandry)\//, "")
    .replace(/[_/]+/g, " ")
    .trim();
  return cap(name) || String(key ?? "");
};
const GPU = { nvidia: "NVIDIA", amd: "AMD", intel: "Intel", other: t("adm.gpu.else") };
export const maker = (k) => GPU[k] ?? k;
export const system = (k) =>
  ({ windows: "Windows", macos: "macOS", linux: "Linux" })[k] ??
  k
    .replace(/^windows/, "Windows")
    .replace(/^macos/, "macOS")
    .replace(/^linux/, "Linux");
export const country = (code) => {
  try {
    return new Intl.DisplayNames(LANG, { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};
const SITE = {
  modrinth: (id) => `https://modrinth.com/project/${id}`,
  curseforge: (id) => `https://www.curseforge.com/projects/${id}`,
};
export const siteOf = (site, id) => SITE[site]?.(id);
export const projectOf = (r) => siteOf(...r.key.split(":"));
// What Portal counts being used, under the four things people come to it for
export const USES = {
  find: {
    "discover.open": t("adm.use.discover"),
    "search.used": t("adm.use.search"),
    "search.discover": t("adm.use.searchDiscover"),
    "search.library": t("adm.use.searchLibrary"),
    "search.palette": t("adm.use.searchPalette"),
    "search.settings": t("adm.use.searchSettings"),
    "collection.open": t("adm.use.collection"),
    "review.write": t("adm.use.review"),
    "discover.install": t("adm.use.install"),
    "pack.install": t("adm.use.packInstall"),
    "pack.update": t("adm.use.packUpdate"),
    "mod.update": t("adm.use.modUpdate"),
    "import.done": t("adm.use.import"),
  },
  friends: {
    "friends.join": t("adm.use.join"),
    "friends.add": t("adm.use.friend"),
    "share.pack": t("adm.use.share"),
    "world.share": t("adm.use.world"),
    "friends.open": t("adm.use.friends"),
    "profile.open": t("adm.use.profile"),
    "profile.edit": t("adm.use.profileEdit"),
    "comment.write": t("adm.use.comment"),
  },
  keep: {
    "fix.run": t("adm.use.fix"),
    "boost.on": t("adm.use.boost"),
    "sync.on": t("adm.use.sync"),
    "stats.open": t("adm.use.stats"),
  },
  looks: {
    "wardrobe.open": t("adm.use.wardrobe"),
    "wardrobe.skin": t("adm.use.skin"),
    "wardrobe.cape": t("adm.use.cape"),
    "theme.light": t("adm.use.light"),
  },
};
// counted like a use, and shown in lists of their own: what failed and why, where in Discover an install came from, and
// searches that found nothing
export const aside = (k) => /^(fail|from|search\.none)\./.test(k);
export const FAILED = {
  install: t("adm.fail.install"),
  update: t("adm.fail.update"),
  import: t("adm.fail.import"),
  signin: t("adm.fail.signin"),
  join: t("adm.fail.join"),
};
export const REASONS = {
  network: t("adm.why.network"),
  server: t("adm.why.server"),
  missing: t("adm.why.missing"),
  blocked: t("adm.why.blocked"),
  disk: t("adm.why.disk"),
  full: t("adm.why.full"),
  damaged: t("adm.why.damaged"),
  refused: t("adm.why.refused"),
  expired: t("adm.why.expired"),
  version: t("adm.why.version"),
  other: t("adm.why.else"),
};
export const SOURCES = {
  search: t("adm.from.search"),
  browse: t("adm.from.browse"),
  front: t("adm.from.front"),
  home: t("adm.from.home"),
  collection: t("adm.from.collection"),
  related: t("adm.from.related"),
  favorites: t("adm.from.favorites"),
  link: t("adm.from.link"),
};
/** The headings they stand under, in order: [[id, name]]. */
export const USE_GROUPS = [
  ["find", t("adm.use.group.find")],
  ["friends", t("adm.use.group.friends")],
  ["keep", t("adm.use.group.keep")],
  ["looks", t("adm.use.group.looks")],
  ["rest", t("adm.use.group.rest")],
];
const USE = Object.assign({}, ...Object.values(USES));
const ACCENTS = {
  portal: t("accent.portal"),
  cherry: t("accent.cherry"),
  copper: t("accent.copper"),
  glowstone: t("accent.glowstone"),
  prismarine: t("accent.prismarine"),
  diamond: t("accent.diamond"),
  lapis: t("accent.lapis"),
};
const accentOf = (k) => (k.startsWith("accent.") ? k.slice(7) : "");
export const used = (k) => USE[k] ?? (accentOf(k) ? t("adm.use.accent", ACCENTS[accentOf(k)] ?? accentOf(k)) : k);
export const useGroup = (k) => Object.keys(USES).find((g) => k in USES[g]) ?? (accentOf(k) ? "looks" : "rest");
export const playing = (g) => (g ? [g.name || "Minecraft", [g.minecraft, loader(g.loader)].filter(Boolean).join(" ")] : null);

// ---- sentences ----
// A translated sentence may put its %1 and %2 in any order, so what goes in there is only named here and never joined on.
// `tag` makes something of what stands between <b> and </b>; a value may be text, a node or a list of them.
export const put = (text, tag, ...values) =>
  text.split(/(%\d|<b>.*?<\/b>)/).flatMap((w) => {
    if (/^%\d$/.test(w)) return values[w[1] - 1] ?? [];
    return w.startsWith("<b>") ? tag(w.slice(3, -4)) : w ? [w] : [];
  });
export const words = (text) => document.createTextNode(text);
// A sentence with its numbers standing out: say("%1 people are online", 5). words() keeps one plain, as
// any other node or a list of them is.
export const say = (text, ...values) =>
  put(text, (w) => h("b", {}, w), ...values.map((v) => (v == null || typeof v === "object" ? v : h("b", {}, v))));
// form(n) in place of n gives the plural for n with its %1 still in it, for say() to fill
export const form = (n) => ({ valueOf: () => Math.round(n), toLocaleString: () => "%1" });
/** Sentences, one after the other; what is empty is left out. Text gives text, and anything else a list for h(). */
export const flow = (...all) => {
  const some = all.filter((s) => s && s.length !== 0);
  if (!some.length) return "";
  const text = some.every((s) => typeof s === "string");
  return some.reduce((a, b) => (text ? t("adm.sentences", a, b) : put(t("adm.sentences"), null, a, b)));
};
/** Short things in a row, "1.21.1, Fabric": facts beside each other, and no sentence. */
export const commas = (list) => list.filter(Boolean).reduce((a, b) => (a ? t("adm.comma", a, b) : b), "");
/** What stands between two sentences: nothing in Japanese, where they are put beside each other as nodes. */
export const GAP = t("adm.sentences", "", "");
/** Of games that may still arrive for a day. */
export const coming = (text, late) => (late ? t("adm.coming", text) : text);
/** Of the day that is running. */
export const soFar = (text) => t("adm.soFar", text);
/** "a, b and c", as the language writes a list. */
export const and = (list) => new Intl.ListFormat(region()).format(list);
export const colon = (a, b) => t("adm.colon", a, b);

/** For a question whose answer goes into the log. */
export const written = (text) => flow(text, t("adm.logged"));
/** Somebody without an account now, within a sentence and at the start of a line. */
export const LEFT = t("adm.left");
export const GONE = t("adm.leftAlone");

// ---- pieces ----
export const empty = (text) => h("p", { class: "empty" }, text);
export const part = (title, about, ...kids) =>
  h("section", { class: "bit" }, h("h2", {}, title), about && h("p", { class: "bit__about" }, about), ...kids);
/** What is needed less often, behind the three dots. Closed by a click beside it and by Escape. */
export function menu(label, ...items) {
  const box = h(
      "details",
      { class: "more" },
      h("summary", { class: "btn btn--icon btn--sm", "aria-label": label }, icon(dots)),
      h("div", { class: "more__menu" }, ...items),
    ),
    beside = (e) => {
      if (!box.contains(e.target)) box.open = false;
    };
  box.addEventListener("toggle", () => document[box.open ? "addEventListener" : "removeEventListener"]("click", beside));
  box.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !box.open) return;
    box.open = false;
    box.firstChild.focus();
  });
  return box;
}
export const pair = (...kids) => h("div", { class: "pair" }, ...kids);

export const lead = (number, unit, ...words) =>
  h(
    "div",
    { class: "lead-n" },
    h("p", { class: "lead-n__n" }, number, unit && h("small", {}, unit)),
    h("p", { class: "saying" }, ...words),
  );
// name and value, one line each
export const facts = (rows, cls = "") =>
  h(
    "dl",
    { class: `facts-l ${cls}`.trim() },
    ...rows.filter(Boolean).map(([k, v, more]) => h("div", {}, h("dt", {}, k), h("dd", {}, v, more && h("small", {}, more)))),
  );
export const fold = (title, ...kids) => h("details", { class: "fold" }, h("summary", {}, title), ...kids);
export const NO_NAME = t("adm.noName");
export const who = (p, size = "xs") => h("span", { class: "who" }, face(p, size), h("span", { class: "as-written" }, p.name || NO_NAME));
export const button = (text, run, cls = "btn btn--sm") => {
  const b = h("button", { class: cls, type: "button" }, text);
  b.addEventListener("click", run);
  return b;
};
// A row of choices, one of them on. `items` is [[key, name]].
export function choose(label, items, on, pick) {
  const box = h("div", { class: "yeartabs", role: "group", "aria-label": label });
  box.append(
    ...items.map(([key, name]) => {
      const b = h("button", { type: "button", "aria-pressed": String(key === on) }, name);
      b.addEventListener("click", () => {
        if (b.getAttribute("aria-pressed") === "true") return;
        for (const o of box.children) o.setAttribute("aria-pressed", String(o === b));
        pick(key);
      });
      return b;
    }),
  );
  return box;
}
// the parts of a section, each with an address of its own
export const parts = (label, items, on) =>
  h(
    "nav",
    { class: "parts", "aria-label": label },
    ...items.map(([href, name, n]) =>
      h("a", { href, "aria-current": href === on ? "page" : null }, name, n != null && h("small", {}, count(n))),
    ),
  );

export const NOTHING = t("adm.nothing");
/* A list of things and what was counted of each.
   cols: [{head, value(row), show(row), text}] - the first is the name. A press on a heading sorts by it: most first,
   then least first; names by the alphabet. A thin line under each name shows the column in `line`, against the
   biggest. Ten rows show, and a press shows the rest; from 20 on there is a field to find one by name.
   group(row) puts rows under headings, in the order of `groups`: [[id, name]]. */
export function sheet({ label, cols, rows, sort = 1, line = 1, limit = 10, nothing = NOTHING, group, groups = [], href }) {
  if (!rows.length) return empty(nothing);
  const box = h("div", { class: "sheet" });
  let by = sort,
    down = true,
    whole = false,
    looked = "";
  const max = Math.max(1e-9, ...rows.map((r) => cols[line].value(r) ?? 0)),
    name = (r) => String(cols[0].value(r));
  const row = (r) =>
    h(
      "tr",
      { role: "row" },
      ...cols.map((c, i) => {
        if (i)
          return h(
            "td",
            { role: "cell", class: i === line ? "is-lead" : null, "data-head": c.head },
            c.show ? c.show(r) : count(c.value(r) ?? 0),
          );
        const to = href?.(r),
          words = c.show ? c.show(r) : name(r);
        return h(
          "td",
          { role: "cell" },
          to ? h("a", { href: to, target: "_blank", rel: "noopener", title: name(r) }, words) : h("span", { title: name(r) }, words),
          h("i", { class: "sheet__line", style: `width:${((cols[line].value(r) ?? 0) / max) * 100}%` }),
        );
      }),
    );
  const head = cols.map((c, i) => {
    const b = h("button", { type: "button" }, c.head);
    b.addEventListener("click", () => {
      down = by === i ? !down : i > 0;
      by = i;
      draw();
    });
    return h("th", { role: "columnheader", scope: "col", class: c.quiet ? "is-quiet" : null }, rows.length > 2 ? b : c.head);
  });
  const body = h("tbody", { role: "rowgroup" }),
    foot = h("div", { class: "sheet__foot" });
  function draw() {
    const v = cols[by].value;
    let list = rows
      .filter((r) => name(r).toLowerCase().includes(looked))
      .sort((a, b) => {
        const [x, y] = [v(a), v(b)];
        // what is not known goes last, whichever way the list runs
        if (x == null || y == null) return (x == null) - (y == null);
        return (typeof x === "string" ? x.localeCompare(y, region(), { numeric: true }) : x - y) * (down ? -1 : 1);
      });
    const all = list.length;
    if (!whole && !looked && !group) list = list.slice(0, limit);
    body.replaceChildren(
      ...(group
        ? groups.flatMap(([id, g]) => {
            const of = list.filter((r) => group(r) === id);
            return of.length
              ? [
                  h(
                    "tr",
                    { role: "row", class: "sheet__group" },
                    h("th", { role: "rowheader", scope: "rowgroup", colspan: cols.length }, g),
                  ),
                  ...of.map(row),
                ]
              : [];
          })
        : list.map(row)),
    );
    if (!list.length)
      body.replaceChildren(h("tr", { role: "row" }, h("td", { role: "cell", colspan: cols.length, class: "empty" }, t("adm.sheet.none"))));
    head.forEach((th, i) => th.setAttribute("aria-sort", i === by ? (down ? "descending" : "ascending") : "none"));
    foot.replaceChildren(
      ...(!group && rows.length > limit && !looked
        ? [
            button(
              whole ? t("adm.sheet.first", count(limit)) : t("adm.showAll", count(all)),
              () => ((whole = !whole), draw(), foot.querySelector("button")?.focus({ preventScroll: true })),
              "link",
            ),
          ]
        : []),
    );
  }
  const find =
    rows.length >= 20 &&
    h("input", {
      class: "field sheet__find",
      type: "search",
      placeholder: t("adm.sheet.find"),
      "aria-label": t("adm.sheet.findIn", label),
      autocomplete: "off",
      spellcheck: "false",
      oninput: (e) => ((looked = e.target.value.trim().toLowerCase()), draw()),
    });
  draw();
  box.append(
    ...(find ? [find] : []),
    h("table", { role: "table", "aria-label": label }, h("thead", { role: "rowgroup" }, h("tr", { role: "row" }, ...head)), body),
    foot,
  );
  return box;
}
// names with a count each, for the lists where a line under every name would say nothing more
export function tally(rows, show, limit = Infinity) {
  if (!rows.length) return empty(NOTHING);
  const list = facts(
    rows.map(([k, n]) => [k, show(n)]),
    "facts-l--tight",
  );
  if (rows.length <= limit) return list;
  const more = [...list.children].slice(limit);
  more.forEach((one) => (one.hidden = true));
  const all = button(
    t("adm.showAll", count(rows.length)),
    () => {
      more.forEach((one) => (one.hidden = false));
      all.remove();
    },
    "link",
  );
  return h("div", {}, list, all);
}

// Short words about somebody: text, or [text, true] for one that is bad news.
export const SUSPENDED = [t("adm.tag.suspended"), true];
export const MUTED = [t("adm.tag.muted"), true];
export const tag = (one) => h("em", { class: Array.isArray(one) && one[1] ? "is-bad" : null }, [one].flat()[0]);
// one person in a list: the whole line opens them
export const row = (p, { size = "s", words, more, side, tags = [], label, has = [] }) =>
  h(
    "li",
    {},
    h(
      "a",
      { class: "prow", href: `#person/${p.id}`, "aria-label": label },
      face(p, size),
      h(
        "span",
        { class: "prow__main" },
        h("strong", { class: "as-written" }, p.name || NO_NAME, marks(has)),
        ...tags.filter(Boolean).map(tag),
        words && h("span", {}, words),
      ),
      more && h("span", { class: "prow__side" }, more),
      side && h("span", { class: "prow__side" }, side),
    ),
  );
// somebody as a picture with what they are doing: for the few who are here now
export const card = (p, { words, more, side, tags = [], has = [] }) =>
  h(
    "li",
    {},
    h(
      "a",
      { class: "hereabout", href: `#person/${p.id}` },
      bust(p),
      h(
        "span",
        { class: "hereabout__say" },
        h("strong", { class: "as-written" }, p.name || NO_NAME, marks(has)),
        h("span", { class: "as-written" }, words),
        more && h("small", {}, more),
        ...tags.filter(Boolean).map(tag),
        side && h("small", { class: "hereabout__side" }, side),
      ),
    ),
  );
export { ago, count, span };
