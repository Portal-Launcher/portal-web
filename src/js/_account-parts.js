// The parts a profile is made of: numbers, the years, what they play, badges, who they are elsewhere. Each is made from what
// the service sent and is left out where nothing came.
import { count, facts, h, icon } from "./_dom.js";
import { mixed, plural, t } from "./_say.js";
import pin from "../icons/map-pin.svg";
import pad from "../icons/gamepad-2.svg";
import portal from "../icons/hexagon.svg";
import hash from "../icons/hash.svg";
import users from "../icons/users.svg";
import checked from "../icons/badge-check.svg";
import { siteMark } from "./_site-marks.js";
import { bust } from "./_figure.js";
import { badge } from "./_badges.js";
import { packs as lookUp, pic } from "./_packs.js";
import { VALLEY } from "./_scenes.js";
import { FIRSTS, countsOf, dayOf, hoursIn, hoursLong, hoursOf, linksOf, monthOf, split, trait } from "./_life.js";

export const away = { target: "_blank", rel: "noopener noreferrer", referrerpolicy: "no-referrer" };
export const part = (title, ...kids) => h("section", { class: "part" }, h("h2", {}, title), ...kids);
/** What stands before a value for whoever only hears the page: "Location: ". */
export const before = (label) => h("span", { class: "sr" }, t("acc.c.before", label), " ");
export const nameOf = (one) => one.title ?? t("acc.c.packFrom", one.site);

/** Under the Minecraft name, never instead of it: the name they go by, and their pronouns. */
export const goesBy = (p) =>
  p.as || p.pronouns
    ? h(
        "p",
        { class: "front__as" },
        p.as ? h("strong", { dir: "auto" }, p.as) : null,
        p.pronouns ? h("span", { dir: "auto" }, p.pronouns) : null,
      )
    : null;
/** Everything they typed themselves, for a report about it. */
export const wrote = (p) =>
  [p.as, p.pronouns, p.words, p.place, ...linksOf(p.links).map((l) => `${l.site}: ${l.name}`)].filter(Boolean).join("\n");

// ---- how many are around them ----
/** `to`: where a press on each leads, on a page of your own. Friends are not in it while this player keeps them private. */
export function numbers(p, to = {}) {
  const n = p.counts ?? {},
    one = (key, words, value) =>
      value == null
        ? null
        : h("li", {}, h(to[key] ? "a" : "span", { class: "num", href: to[key] }, ...mixed(words(value), h("b", {}, count(value))))),
    all = [
      one("friends", (x) => plural("acc.pro.nFriends", x, "%1"), n.friends),
      one("followers", (x) => plural("acc.pro.nFollowers", x, "%1"), n.followers),
    ].filter(Boolean);
  return all.length ? h("ul", { class: "nums" }, all) : null;
}

// ---- who they are ----
/** Where they are and since when, in the picture. `shut`: with how many follow them, which stands nowhere else then. */
export function about(p, { shut = false } = {}) {
  const line = (svg, ...kids) => h("li", {}, icon(svg), h("span", {}, ...kids)),
    n = p.counts?.followers,
    rows = [
      p.place ? line(pin, before(t("acc.c.part.place")), h("span", { dir: "auto" }, p.place)) : null,
      p.minecraft ? line(pad, t("acc.pro.playing", monthOf(p.minecraft))) : null,
      p.joined ? line(portal, t("acc.pro.joined", monthOf(p.joined))) : null,
      // as it stands in the address, with nothing between its digits
      Number.isInteger(p.number) ? line(hash, t("acc.pro.number", p.number)) : null,
      p.friendsSince ? line(users, t("acc.friends.since", monthOf(p.friendsSince))) : null,
      shut && n ? line(users, plural("acc.pro.nFollowers", n, count(n))) : null,
    ].filter(Boolean);
  return rows.length ? h("ul", { class: "facts" }, rows) : null;
}
/** Their accounts elsewhere, each a way there. */
export function links(p) {
  const all = linksOf(p.links).map((l) =>
    h(
      "li",
      {},
      h(
        l.href ? "a" : "span",
        {
          class: "elsewhere",
          // the mark is the site's own: a Partner on Twitch, a verified account on Bluesky
          title: l.title ? t("acc.pro.channel") : l.verified ? t("acc.pro.verified", l.site) : l.site,
          ...(l.href ? { href: l.href, ...away, rel: "noopener noreferrer nofollow ugc" } : {}),
        },
        siteMark(l.id),
        before(l.site),
        h("span", { dir: "auto" }, l.name),
        l.verified ? [icon(checked), h("span", { class: "sr" }, " ", t("acc.pro.verified", l.site))] : null,
      ),
    ),
  );
  return all.length ? h("ul", { class: "elsewheres" }, all) : null;
}
export const badges = (p) =>
  p.badges?.length
    ? part(
        t("acc.c.part.badges"),
        h(
          "ul",
          { class: "bdgs" },
          p.badges.map((b) => h("li", {}, badge(b))),
        ),
      )
    : null;
/** People as faces, each a way to their page. */
export const faces = (people) =>
  h(
    "ul",
    { class: "faces" },
    people.map((f) => h("li", {}, h("a", { href: `#person/${f.id}`, title: f.name }, bust(f), h("span", { class: "sr" }, f.name)))),
  );

// ---- hours ----
const firstsOf = (p) => (p.firsts ?? []).filter((f) => Object.hasOwn(FIRSTS, f.key));
const yearOf = (f) => new Date(f.at).getUTCFullYear();
export const hasStats = (p) => !!(p.hours || firstsOf(p).length || p.best?.length || (p.stats && countsOf(p.stats).length));
/** The years as bars. The one that is looked at says its hours, or else the longest: `lit(year)` hears which. */
function years(p, lit) {
  const byYear = p.hours?.years ?? {},
    all = Object.keys(byYear).map(Number);
  if (all.length < 2) return null;
  const from = Math.min(...all),
    to = Math.max(...all),
    most = Math.max(...Object.values(byYear)),
    best = all.find((y) => byYear[y] === most),
    span = Array.from({ length: to - from + 1 }, (_, i) => from + i),
    first = (y) => firstsOf(p).filter((f) => yearOf(f) === y),
    what = (y) => [byYear[y] ? hoursLong(byYear[y]) : t("acc.c.nothing"), ...first(y).map((f) => FIRSTS[f.key])];
  const light = (y, pointed = true) => {
    list.querySelector(".is-lit")?.classList.remove("is-lit");
    list.children[y - from]?.classList.add("is-lit");
    lit?.(pointed ? y : 0);
  };
  const bars = span.map((y) => {
    const s = byYear[y] ?? 0,
      b = h(
        "button",
        {
          type: "button",
          tabindex: y === best ? 0 : -1,
          style: `--k:${s ? Math.max(0.02, s / most) : 0}`,
          "aria-label": t("acc.c.labelled", y, facts(what(y))),
        },
        h("span", { class: "years__bar" }, h("span", { class: "years__n" }, s ? hoursLong(s) : t("acc.c.nothing")), h("i", {})),
        h("span", { class: "years__y" }, h("b", {}, String(y).slice(0, 2)), String(y).slice(2)),
      );
    for (const on of ["pointerenter", "focus", "click"]) b.addEventListener(on, () => light(y));
    return b;
  });
  const list = h(
    "ol",
    { class: `years${span.length > 9 ? " is-many" : ""}`, "aria-label": t("acc.pro.hoursByYear") },
    bars.map((b) => h("li", {}, b)),
  );
  list.addEventListener("pointerleave", () => list.contains(document.activeElement) || light(best, false));
  // one stop for the keyboard, and the arrows from year to year
  list.addEventListener("keydown", (e) => {
    const i = bars.indexOf(document.activeElement),
      next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: bars.length - 1 }[e.key];
    if (i < 0 || !bars[next]) return;
    e.preventDefault();
    bars[i].tabIndex = -1;
    bars[next].tabIndex = 0;
    bars[next].focus();
  });
  light(best, false);
  return { el: list, light: (y) => (y ? light(y) : light(best, false)) };
}
/** The years, and beside them the first times. Pointing at one of either lights up what belongs to it. */
export function life(p) {
  const all = firstsOf(p),
    marks = all.map((f) => {
      const li = h("li", {}, h("strong", {}, FIRSTS[f.key]), h("span", {}, p.relation === "none" ? monthOf(f.at) : dayOf(f.at)));
      li.addEventListener("pointerenter", () => chart?.light(yearOf(f)));
      li.addEventListener("pointerleave", () => chart?.light(0));
      return li;
    }),
    chart = years(p, (y) => marks.forEach((li, i) => li.classList.toggle("is-lit", yearOf(all[i]) === y)));
  if (!chart && !marks.length) return null;
  return h(
    "div",
    { class: `living${chart && marks.length ? "" : " is-one"}` },
    chart?.el,
    marks.length ? h("section", { class: "firsts" }, h("h2", { class: "sr" }, t("acc.pro.firsts")), h("ul", {}, marks)) : null,
  );
}
/** How long in all, and since when; and where not all of it was timed by Portal, how much was. */
export function total(p, self) {
  const hours = p.hours;
  if (!hours) return null;
  const parts = split(hours, !self && p.relation === "none"),
    dated = Object.keys(hours.years ?? {}),
    all = hoursIn(hours.total);
  return h(
    "div",
    { class: "total" },
    h(
      "p",
      { class: "life" },
      ...mixed(
        parts
          ? plural("acc.c.hours", all, "%1")
          : hours.since
            ? plural("acc.pro.hoursSince", all, "%1", monthOf(hours.since))
            : dated.length === 1
              ? plural("acc.pro.hoursYear", all, "%1", dated[0])
              : plural("acc.c.hours", all, "%1"),
        h("b", {}, hoursOf(hours.total)),
      ),
    ),
    parts &&
      h(
        "p",
        { class: "life__of" },
        hours.since
          ? t("acc.pro.split", count(parts.dated), count(parts.before), monthOf(hours.since))
          : t("acc.pro.timed", count(parts.dated), count(parts.before)),
      ),
  );
}
/** What stands out in numbers. */
const tops = (p) => {
  const all = (p.best ?? [])
    .map((b) => trait(b.key, b.n, {}))
    .filter(Boolean)
    .slice(0, 4);
  return all.length
    ? h(
        "ul",
        { class: "tops" },
        all.map((one) => h("li", {}, h("b", {}, one.number), h("span", {}, one.label))),
      )
    : null;
};
/** The short of it, on the first page. */
export function brief(p, more) {
  const kids = [total(p, p.relation === "self"), tops(p)].filter(Boolean);
  return kids.length
    ? h("section", { class: "part" }, h("div", { class: "part__top" }, h("h2", {}, t("acc.pro.statistics")), more), ...kids)
    : null;
}
/** Everything that was counted, by what it is about. A service from before that sends only what stands out. */
export function counted(p) {
  const groups = p.stats ? countsOf(p.stats) : [];
  if (!groups.length) return tops(p);
  return h(
    "div",
    { class: "counts" },
    groups.map((group) =>
      h(
        "section",
        { class: "box" },
        h("h2", {}, group.name),
        h(
          "ul",
          {},
          group.counts.map((one) =>
            h("li", {}, icon(one.icon), h("span", {}, one.label, one.like ? h("small", {}, one.like) : null), h("b", {}, one.number)),
          ),
        ),
      ),
    ),
  );
}

// ---- packs ----
/** Its own picture, or Portal's valley behind its icon where its makers gave it none. */
export const picture = (one, large) =>
  h(
    "span",
    { class: `pack__pic${one.small ? "" : " is-bare"}` },
    one.small
      ? large && one.picture
        ? [pic(one.small), pic(one.picture, "", { gone: (i) => i.remove() })]
        : pic(one.small)
      : [pic(VALLEY(), "pack__place"), one.icon ? pic(one.icon, "pack__icon") : h("b", { "aria-hidden": "true" }, one.title ?? one.site)],
  );
const chosen = (p, k, self) => (k.key === p.pins?.pack ? (self ? t("acc.pro.yourPick") : t("acc.pro.theirPick")) : "");
/** `box` full of them, once their names and pictures are in. */
function fill(box, packs, draw) {
  lookUp(packs.map((k) => k.key)).then((found) => {
    box.removeAttribute("aria-busy");
    box.replaceChildren(...packs.map((k) => draw(k, found.get(k.key))));
  });
  return box;
}
/** The three played most, as pictures. */
const cards = (p, self) => {
  const packs = p.packs.slice(0, 3);
  return fill(
    h(
      "ul",
      { class: "most", "aria-busy": "true" },
      packs.map(() => h("li", {}, h("span", { class: "pack" }, h("span", { class: "pack__pic" })))),
    ),
    packs,
    (k, one) =>
      h(
        "li",
        {},
        h(
          "a",
          { class: "pack", href: one.href, ...away },
          picture(one, true),
          h("strong", {}, nameOf(one)),
          h("small", {}, facts(k.seconds ? hoursLong(k.seconds) : "", chosen(p, k, self)) || one.site),
        ),
      ),
  );
};
const mostPlayed = (more, ...kids) =>
  h("section", { class: "part" }, h("div", { class: "part__top" }, h("h2", {}, t("acc.pro.most")), more), ...kids);
/** On the first page. `more`: the way to all of them. */
export const plays = (p, { self, more }) => (p.packs?.length ? mostPlayed(p.packs.length > 3 ? more : null, cards(p, self)) : null);
/** All of them: the first three as pictures, the others in rows, each bar as long as its share of the one played longest. */
export function played(p, { self }) {
  if (!p.packs?.length) return null;
  const most = Math.max(...p.packs.map((k) => k.seconds ?? 0)),
    rest = p.packs.slice(3);
  return mostPlayed(
    null,
    cards(p, self),
    rest.length
      ? fill(h("ul", { class: "plays", "aria-busy": "true" }), rest, (k, one) =>
          h(
            "li",
            { class: "box" },
            picture(one),
            h(
              "div",
              {},
              h("a", { class: "whole", href: one.href, ...away }, nameOf(one)),
              h("span", { class: "plays__n" }, facts(chosen(p, k, self), k.seconds ? hoursLong(k.seconds) : "")),
              most ? h("i", { style: `--k:${Math.max(0.01, (k.seconds ?? 0) / most)}`, "aria-hidden": "true" }) : null,
            ),
          ),
        )
      : null,
  );
}
