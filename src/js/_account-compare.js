// Two people side by side: who has more of what, and who was there first. Only what both let their friends see.
import { count, h } from "./_dom.js";
import { plural, region, t } from "./_say.js";
import { face } from "./_face.js";
import { before, nameOf } from "./_account-parts.js";
import { packs as lookUp } from "./_packs.js";
import { behind } from "./_scenes.js";
import { FIRSTS, dayOf, hoursLong, hoursOf, monthOf, split, trait } from "./_life.js";

const FAR = new Set(["walked", "flown", "sailed", "ridden", "swum"]);
// how many times as much: you or them, and whether it is hours, a distance or a number of things
const TIMES = {
  you: {
    far: (n, s) => plural("acc.vs.youFar", n, s),
    long: (n, s) => plural("acc.vs.youLong", n, s),
    many: (n, s) => plural("acc.vs.youMany", n, s),
  },
  them: {
    far: (n, s, who) => plural("acc.vs.theyFar", n, s, who),
    long: (n, s, who) => plural("acc.vs.theyLong", n, s, who),
    many: (n, s, who) => plural("acc.vs.theyMany", n, s, who),
  },
};
const EARLIER = {
  you: {
    day: (n) => plural("acc.vs.youDays", n),
    month: (n) => plural("acc.vs.youMonths", n),
    year: (n) => plural("acc.vs.youYears", n),
  },
  them: {
    day: (n, who) => plural("acc.vs.theyDays", n, count(n), who),
    month: (n, who) => plural("acc.vs.theyMonths", n, count(n), who),
    year: (n, who) => plural("acc.vs.theyYears", n, count(n), who),
  },
};
const even = (a, b) => Math.max(a, b) < Math.min(a, b) * 1.05;
function ahead(a, b, key, them) {
  const you = a > b,
    [most, least] = [Math.max(a, b), Math.min(a, b)];
  if (!least) return you ? t("acc.vs.onlyYou") : t("acc.vs.onlyThem", them);
  const r = most / least;
  if (even(a, b)) return t("acc.vs.same");
  if (r < 1.95) {
    const by = (Math.round((r - 1) * 100) / 100).toLocaleString(region(), { style: "percent" });
    return you ? t("acc.vs.youBy", by) : t("acc.vs.theyBy", them, by);
  }
  const n = r < 10 ? Math.round(r * 10) / 10 : Math.round(r);
  return TIMES[you ? "you" : "them"][FAR.has(key) ? "far" : key === "hours" ? "long" : "many"](n, n.toLocaleString(region()), them);
}
/** Who was there first, and by how long. `ms` is above nothing where it was you. */
function sooner(ms, same, them) {
  if (same) return t("acc.vs.sameDay");
  const days = Math.max(1, Math.round(Math.abs(ms) / 864e5)),
    [n, what] = days < 60 ? [days, "day"] : days < 730 ? [Math.round(days / 30.4), "month"] : [Math.round(days / 365.25), "year"];
  return EARLIER[ms > 0 ? "you" : "them"][what](n, them);
}
function tiles({ me, them }, pack) {
  const of = (side) => (pack ? { ...side.packs?.find((k) => k.key === pack) } : { seconds: side.hours?.total, stats: side.stats }),
    [a, b] = [of(me), of(them)],
    rows = [];
  if (a.seconds && b.seconds)
    rows.push(["hours", pack ? t("acc.vs.hoursPack") : t("acc.vs.hours"), a.seconds, b.seconds, hoursOf(a.seconds), hoursOf(b.seconds)]);
  for (const key of new Set([...Object.keys(a.stats ?? {}), ...Object.keys(b.stats ?? {})])) {
    const [x, y] = [a.stats?.[key] ?? 0, b.stats?.[key] ?? 0],
      say = (n) => trait(key, n)?.number ?? "0",
      label = trait(key, 1)?.label;
    if (label && a.stats && b.stats && (x || y)) rows.push([key, label[0].toLocaleUpperCase(LANG) + label.slice(1), x, y, say(x), say(y)]);
  }
  // the first times are only known for all of Minecraft, not for a pack
  if (!pack)
    for (const { key, at } of me.firsts ?? []) {
      const other = them.firsts?.find((f) => f.key === key)?.at;
      if (other && Object.hasOwn(FIRSTS, key)) rows.push([key, FIRSTS[key], other, at, dayOf(at), dayOf(other), true]);
    }
  // nobody is ahead in how often they died, and a hair's breadth is nobody's either
  const open = rows.filter((r) => r[0] !== "deaths" && (r[6] ? r[4] !== r[5] : !even(r[2], r[3])));
  return { rows, mine: open.filter((r) => r[2] > r[3]).length, theirs: open.filter((r) => r[3] > r[2]).length };
}
const tile =
  ({ me, them }) =>
  ([key, label, a, b, sayA, sayB, first]) =>
    h(
      "li",
      { class: `vs${key === "hours" ? " vs--lead" : first ? " vs--first" : ""}` },
      h("h3", {}, label),
      h(
        "p",
        { class: a >= b || key === "deaths" || (!first && even(a, b)) ? "is-more" : null },
        face(me, "s"),
        before(t("acc.c.you")),
        h("b", {}, sayA),
      ),
      h(
        "p",
        { class: b >= a || key === "deaths" || (!first && even(a, b)) ? "is-more" : null },
        face(them, "s"),
        before(them.name),
        h("b", {}, sayB),
      ),
      first ? null : h("i", { style: `--a:${a / (a + b)}`, "aria-hidden": "true" }),
      h("small", {}, first ? sooner(a - b, sayA === sayB, them.name) : ahead(a, b, key, them.name)),
    );

/**
 * The page. `two`: what the service says of both. `figure(person, side)`: somebody standing. `show` and `back`: the page
 * around it.
 */
export function side(two, { figure, up }) {
  const { me: a, them: b } = two,
    left = h("div", { class: "front__back" }),
    right = h("div", { class: "front__back front__back--b" }),
    own = a.packs?.[0]?.key,
    other = b.packs?.[0]?.key;
  behind(left, own ?? other);
  if (own !== other) behind(right, other ?? own);
  const one = (p, cls) =>
    h(
      "div",
      { class: `duo__one ${cls}` },
      h("h2", { class: "as-written", style: `--n:${Math.max(7, [...p.name].length)}` }, p.name),
      p.hours
        ? h(
            "p",
            {},
            p.hours.since && !split(p.hours)
              ? t("acc.vs.hoursSince", hoursLong(p.hours.total), monthOf(p.hours.since))
              : hoursLong(p.hours.total),
          )
        : null,
    );
  const said = h("p", { class: "duo__say" }),
    out = h("ul", { class: "tiles" }),
    show = (pack) => {
      const got = tiles(two, pack);
      said.replaceChildren(
        ...(got.rows.length ? [h("b", {}, t("acc.vs.score", count(got.mine), b.name, count(got.theirs)))] : [t("acc.vs.nothing")]),
      );
      out.replaceChildren(...got.rows.map(tile(two)));
    };
  const both = (a.packs ?? []).filter((k) => b.packs?.some((o) => o.key === k.key)),
    pick = h("select", { class: "field duo__pick", "aria-label": t("acc.vs.what") }, h("option", { value: "" }, t("acc.vs.everything")));
  pick.addEventListener("change", () => show(pick.value));
  if (both.length)
    lookUp(both.map((k) => k.key)).then((found) =>
      pick.append(...both.map((k) => h("option", { value: k.key }, nameOf(found.get(k.key))))),
    );
  show("");
  return [
    h(
      "div",
      { class: "wrap head" },
      h("div", { class: "head__over" }, up),
      h(
        "header",
        { class: "front duo night" },
        left,
        own !== other ? right : "",
        h(
          "div",
          { class: "front__wrap" },
          h("h1", { class: "sr", tabindex: -1 }, t("acc.vs.title", b.name)),
          h("div", { class: "duo__figs" }, figure(a, 1), figure(b, -1)),
          one(a, ""),
          one(b, "duo__one--b"),
        ),
      ),
    ),
    h(
      "div",
      { class: "wrap" },
      h("div", { class: "duo__bar" }, said, both.length ? pick : null),
      out,
      h("p", { class: "duo__end" }, t("acc.vs.hidden")),
    ),
  ];
}
