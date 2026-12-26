// What the admin page's sections share: how a number is said, how two are compared, and the few pieces a section
// is made of. One rule for small counts holds for the whole page: a share of fewer than 50 is written as "3 of 16",
// and a change is only called one when it is bigger than chance alone makes.
import { ago, count, h, loader, span } from "./_dom.js";
import { marks } from "./_badges.js";
import { bust } from "./_figure.js";
import { face } from "./_face.js";

export const DAY = 864e5;
export const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const at = (day) => new Date(day + "T12:00:00Z");
export const short = (day) => at(day).toLocaleDateString(undefined, { day: "numeric", month: "short", timeZone: "UTC" });
export const long = (day) => at(day).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
export const date = (ms) => new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
// the same without the year while it is this one, where there is little room
export const dayOnly = (ms) =>
  new Date(ms).getFullYear() === new Date().getFullYear()
    ? new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short" })
    : date(ms);
export const when = (ms) => (Date.now() - ms < 30 * DAY ? ago(ms) : date(ms));
// how long something has gone on, in the words `ago` uses
export const lasting = (ms) => ago(ms).replace(/^(.*) ago$/, "for $1");
// The service keeps the moment somebody opened Portal first on their latest day, and its days start at midnight UTC. They
// may have opened it again until that day was over, so where it spans two days on this clock, both are said.
export const LATE = "Games arrive hours later, or when the player next opens Portal, so the last days still grow.";
export const lastDay = (ms, { exact = false } = {}) => {
  const midnight = (t) => new Date(t).setHours(0, 0, 0, 0),
    ago = (t) => Math.round((midnight(Date.now()) - midnight(t)) / DAY),
    end = Math.min(Date.now(), Math.max(ms, Date.parse(iso(ms)) + DAY - 1)),
    [n, least] = [ago(ms), ago(end)],
    word = (d) => (d < 1 ? "today" : d === 1 ? "yesterday" : `${d} days ago`);
  if (least >= 14 && exact) return `on ${dayOnly(ms)}${n === least ? "" : ` or ${dayOnly(end)}`}`;
  if (least >= 60) return `about ${Math.round(least / 30)} months ago`;
  if (least >= 14) return `about ${Math.round(least / 7)} weeks ago`;
  if (n === least) return word(n);
  return least > 1 ? `${least} or ${n} days ago` : `${word(n)} or ${word(least)}`;
};
// When a UTC day starts on this clock, or nothing where that is midnight too; `today` says if the one that is running
// started after this clock's own midnight.
const utcDay = () => new Date(new Date().setUTCHours(0, 0, 0, 0));
export const dayStarts = () => {
  const at = utcDay();
  return at.getHours() || at.getMinutes() ? at.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : null;
};
// the same for a day of a chart, which has the date it has in UTC
export const eachStarts = () =>
  dayStarts() ? `A day starts at ${dayStarts()}${utcDay().getTimezoneOffset() > 0 ? " the day before" : ""} on your clock.` : "";
export const daySince = () => dayStarts() && `${dayStarts()}${utcDay().getDate() === new Date().getDate() ? "" : " yesterday"}`;
// How a game ended, by the number its process left behind. Windows' own come as they are or without their sign.
const ENDED = {
  0: "It closed normally",
  1: "Java stopped with an error",
  "-1": "Minecraft crashed and wrote a report",
  "-2": "Minecraft crashed and could not write a report",
  "-805306369": "It stopped responding, and Windows closed it",
  "-1073741819": "Java, a driver or a mod's own code broke",
  "-1073740791": "Java or the graphics driver stopped itself",
  "-1073740940": "Something damaged the game's memory",
  "-1073741571": "The game crashed with a stack overflow",
  "-1073741801": "Windows had no memory left",
  "-1073741502": "A part of Windows or a driver did not start",
  "-1073741510": "It was closed from outside the game",
  1073807364: "Windows was shutting down",
  134: "Java stopped itself",
  137: "It was ended from outside, often for lack of memory",
  139: "Java, a driver or a mod's own code broke",
  143: "It was ended from outside",
};
export const ended = (code) => (code == null ? null : (ENDED[code | 0] ?? null));
export const many = (n, one, more = `${one}s`) => `${count(n)} ${Math.round(n) === 1 ? one : more}`;
export const people = (n) => many(n, "person", "people");
export const hours = (s) => (s && s < 36_000 ? `${(s / 3600).toFixed(1)} h` : `${count(s / 3600)} h`);
export const seconds = (ms) => `${(ms / 1000).toFixed(1)} s`;
export const cap = (t) => t && t[0].toUpperCase() + t.slice(1);
export const and = (list) => (list.length < 2 ? (list[0] ?? "") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`);
export const bytes = (n) => {
  const [v, unit] = n >= 1e9 ? [n / 1e9, "GB"] : n >= 1e6 ? [n / 1e6, "MB"] : [n / 1e3, "KB"];
  return `${v >= 100 ? Math.round(v) : v.toFixed(1)} ${unit}`;
};

const ENOUGH = 50;
// Fifty games can be three people's, and then a percentage says nothing about Portal. So with fewer than this many people
// behind the numbers every share on the page is written as "3 of 16". crowdIs() is told by whoever reads the figures.
export const CROWD = 20;
let crowd = Infinity;
export const crowdIs = (people) => (crowd = people ?? Infinity);
export const enough = (all) => all >= ENOUGH && crowd >= CROWD;
export const pct = (part, all) => {
  const p = all ? (part / all) * 100 : 0;
  return `${p && p < 9.95 ? p.toFixed(1) : Math.round(p)}%`;
};
// "6 of 7" stays on one line
export const share = (part, all) => (!all ? "Not known" : !enough(all) ? `${count(part)}\u00a0of\u00a0${count(all)}` : pct(part, all));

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
    return h("span", { class: "chg" }, short ? before : way ? `${before} before, no clear change` : `about the same as before (${before})`);
  return h(
    "span",
    { class: "chg" },
    h("b", { class: better ? (way === better ? "is-good" : "is-bad") : "" }, way > 0 ? "up" : "down"),
    ` from ${before}`,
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
  const t = String(key ?? "")
    .replace(/^[\w.-]+:/, "")
    .replace(/^(story|adventure|nether|end|husbandry)\//, "")
    .replace(/[_/]+/g, " ")
    .trim();
  return cap(t) || String(key ?? "");
};
const GPU = { nvidia: "NVIDIA", amd: "AMD", intel: "Intel", other: "Other" };
export const maker = (k) => GPU[k] ?? k;
export const system = (k) =>
  ({ windows: "Windows", macos: "macOS", linux: "Linux" })[k] ??
  k
    .replace(/^windows/, "Windows")
    .replace(/^macos/, "macOS")
    .replace(/^linux/, "Linux");
export const region = (code) => {
  try {
    return new Intl.DisplayNames(undefined, { type: "region" }).of(code) ?? code;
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
  "Finding and installing": {
    "discover.open": "Opened Discover",
    "search.used": "Searched anywhere",
    "search.discover": "Searched in Discover",
    "search.library": "Searched the library",
    "search.palette": "Searched from the command palette",
    "search.settings": "Searched the settings",
    "collection.open": "Opened a collection",
    "review.write": "Wrote a review",
    "discover.install": "Installed from Discover",
    "pack.install": "Installed a modpack",
    "pack.update": "Updated a modpack",
    "mod.update": "Updated a mod",
    "import.done": "Brought over from another launcher",
  },
  "Friends and sharing": {
    "friends.join": "Joined a friend",
    "friends.add": "Added a friend",
    "share.pack": "Shared a pack",
    "world.share": "Shared a world",
    "friends.open": "Opened Friends",
    "profile.open": "Opened somebody's profile",
    "profile.edit": "Changed their profile",
    "comment.write": "Wrote a comment",
  },
  "Fixing and keeping": {
    "fix.run": "Used Fix it",
    "boost.on": "Turned on Runtime boost",
    "sync.on": "Turned on sync",
    "stats.open": "Opened their statistics",
  },
  Looks: {
    "wardrobe.open": "Opened the Wardrobe",
    "wardrobe.skin": "Changed skin",
    "wardrobe.cape": "Changed cape",
    "theme.light": "Light theme",
  },
};
// counted like a use, and shown in lists of their own: what failed and why, where in Discover an install came from, and
// searches that found nothing
export const aside = (k) => /^(fail|from|search\.none)\./.test(k);
export const FAILED = {
  install: "Installing",
  update: "Updating",
  import: "Bringing over from another launcher",
  signin: "Signing in to Minecraft",
  join: "Joining a friend's world",
};
export const REASONS = {
  network: "No connection",
  server: "The other side had a problem",
  missing: "The file is gone",
  blocked: "The author doesn't let other launchers download it",
  disk: "The PC wouldn't write the file",
  full: "The drive is full",
  damaged: "The file came damaged",
  refused: "It was refused",
  expired: "It took too long, or the sign-in ran out",
  version: "Nothing fits that version",
  other: "Something else",
};
export const SOURCES = {
  search: "A search",
  browse: "Browsing the results",
  front: "Discover's front page",
  home: "Home",
  collection: "A collection",
  related: "Another project's page",
  favorites: "Favorites",
  link: "A link or another page",
};
const USE = Object.assign({}, ...Object.values(USES));
export const used = (k) => USE[k] ?? (k.startsWith("accent.") ? `Accent: ${k.slice(7)}` : k);
export const useGroup = (k) => Object.keys(USES).find((g) => k in USES[g]) ?? (k.startsWith("accent.") ? "Looks" : "Everything else");
export const playing = (g) => (g ? [g.name || "Minecraft", [g.minecraft, loader(g.loader)].filter(Boolean).join(" ")] : null);

// ---- pieces ----
export const empty = (text) => h("p", { class: "empty" }, text);
export const part = (title, about, ...kids) =>
  h("section", { class: "bit" }, h("h2", {}, title), about && h("p", { class: "bit__about" }, about), ...kids);
export const pair = (...kids) => h("div", { class: "pair" }, ...kids);
// a sentence with its numbers standing out: say`${5} people are online`; words() is put in as it is
export const words = (text) => document.createTextNode(text);
export const say = (words, ...values) =>
  words.flatMap((w, i) => [w, i < values.length ? (values[i]?.nodeType ? values[i] : h("b", {}, values[i])) : ""]);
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
export const who = (p, size = "xs") => h("span", { class: "who" }, face(p, size), h("span", { class: "as-written" }, p.name || "No name"));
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

/* A list of things and what was counted of each.
   cols: [{head, value(row), show(row), text}] - the first is the name. A press on a heading sorts by it: most first,
   then least first; names by the alphabet. A thin line under each name shows the column in `line`, against the
   biggest. Ten rows show, and a press shows the rest; from 20 on there is a field to find one by name.
   group(row) puts rows under headings, in the order of `groups`. */
export function sheet({ label, cols, rows, sort = 1, line = 1, limit = 10, nothing = "Nothing counted yet.", group, groups = [], href }) {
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
    return h("th", { role: "columnheader", scope: "col" }, rows.length > 2 ? b : c.head);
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
        return (typeof x === "string" ? x.localeCompare(y, undefined, { numeric: true }) : x - y) * (down ? -1 : 1);
      });
    const all = list.length;
    if (!whole && !looked && !group) list = list.slice(0, limit);
    body.replaceChildren(
      ...(group
        ? groups.flatMap((g) => {
            const of = list.filter((r) => group(r) === g);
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
      body.replaceChildren(
        h("tr", { role: "row" }, h("td", { role: "cell", colspan: cols.length, class: "empty" }, "Nothing by that name.")),
      );
    head.forEach((th, i) => th.setAttribute("aria-sort", i === by ? (down ? "descending" : "ascending") : "none"));
    foot.replaceChildren(
      ...(!group && rows.length > limit && !looked
        ? [
            button(
              whole ? `Show the first ${limit}` : `Show all ${count(all)}`,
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
      placeholder: "Find by name",
      "aria-label": `Find in ${label}`,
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
export const tally = (rows, show) =>
  rows.length
    ? facts(
        rows.map(([k, n]) => [k, show(n)]),
        "facts-l--tight",
      )
    : empty("Nothing counted yet.");

export const BAD = new Set(["Suspended", "May not write"]);
// one person in a list: the whole line opens them
export const row = (p, { size = "s", words, side, tags = [], label, has = [] }) =>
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
        h("strong", { class: "as-written" }, p.name || "No name", marks(has)),
        ...tags.filter(Boolean).map((t) => h("em", { class: BAD.has(t) ? "is-bad" : null }, t)),
        words && h("span", {}, words),
      ),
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
        h("strong", { class: "as-written" }, p.name || "No name", marks(has)),
        h("span", { class: "as-written" }, words),
        more && h("small", {}, more),
        ...tags.filter(Boolean).map((t) => h("em", { class: BAD.has(t) ? "is-bad" : null }, t)),
        side && h("small", { class: "hereabout__side" }, side),
      ),
    ),
  );
export { ago, count, span };
