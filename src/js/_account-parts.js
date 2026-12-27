// The parts a profile is made of: numbers, the years, what they play, badges, who they are elsewhere. Each is made from what
// the service sent and is left out where nothing came.
import { count, facts, h, icon } from "./_dom.js";
import { mixed, plural, t } from "./_say.js";
import pin from "../icons/map-pin.svg";
import since from "../icons/calendar.svg";
import hash from "../icons/hash.svg";
import users from "../icons/users.svg";
import checked from "../icons/badge-check.svg";
import { siteMark } from "./_site-marks.js";
import { bust } from "./_figure.js";
import { badge } from "./_badges.js";
import { packs as lookUp, pic } from "./_packs.js";
import { FIRSTS, dayOf, hoursIn, hoursLong, hoursOf, linksOf, monthOf, split, trait } from "./_life.js";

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

// ---- the numbers under the picture ----
/** `to`: where a press on each leads, on a page of your own. */
export function numbers(p, to = {}) {
  const n = p.counts ?? {},
    one = (key, words, value, shown) =>
      // friends are not in it while this player keeps them private
      value == null
        ? null
        : h(
            "li",
            {},
            h(to[key] ? "a" : "span", { class: "num", href: to[key] }, ...mixed(words(value), h("b", {}, shown ?? count(value)))),
          );
  return h(
    "ul",
    { class: "nums" },
    p.hours ? one("hours", (x) => plural("acc.c.hours", x, "%1"), hoursIn(p.hours.total), hoursOf(p.hours.total)) : null,
    one("friends", (x) => plural("acc.pro.nFriends", x, "%1"), n.friends),
    one("followers", (x) => plural("acc.pro.nFollowers", x, "%1"), n.followers),
  );
}

// ---- who they are ----
/** `more`: lines of the page's own, such as since when you are friends. */
export function about(p, more = []) {
  const line = (svg, ...kids) => h("li", {}, svg, h("span", {}, ...kids)),
    rows = [
      p.place ? line(icon(pin), before(t("acc.c.part.place")), h("span", { dir: "auto" }, p.place)) : null,
      ...more.map((text) => line(icon(users), text)),
      p.joined ? line(icon(since), t("acc.pro.joined", monthOf(p.joined))) : null,
      // as it stands in the address, with nothing between its digits
      Number.isInteger(p.number) ? line(icon(hash), t("acc.pro.number", p.number)) : null,
      ...linksOf(p.links).map((l) =>
        h(
          "li",
          {},
          siteMark(l.id),
          h(
            l.href ? "a" : "span",
            {
              // the mark is the site's own: a Partner on Twitch, a verified account on Bluesky
              title: l.title ? t("acc.pro.channel") : l.verified ? t("acc.pro.verified", l.site) : l.site,
              ...(l.href ? { href: l.href, ...away, rel: "noopener noreferrer nofollow ugc" } : {}),
            },
            before(l.site),
            h("span", { dir: "auto" }, l.name),
          ),
          l.verified
            ? h("span", { class: "abouts__checked" }, icon(checked), h("span", { class: "sr" }, " ", t("acc.pro.verified", l.site)))
            : null,
        ),
      ),
    ].filter(Boolean);
  return rows.length ? part(t("acc.pro.aboutTitle"), h("ul", { class: "abouts" }, rows)) : null;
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
/** The years as bars. Each first time stands on its year; the line below says what happened in the one you look at. */
export function years(p, { tall = false, go } = {}) {
  const byYear = p.hours?.years ?? {},
    all = Object.keys(byYear).map(Number);
  if (all.length < 2) return null;
  const from = Math.min(...all),
    to = Math.max(...all),
    most = Math.max(...Object.values(byYear)),
    best = all.find((y) => byYear[y] === most),
    span = Array.from({ length: to - from + 1 }, (_, i) => from + i),
    first = new Map();
  for (const f of firstsOf(p)) {
    const y = new Date(f.at).getUTCFullYear();
    first.set(y, [...(first.get(y) ?? []), f]);
  }
  const what = (y) => [byYear[y] ? hoursLong(byYear[y]) : t("acc.c.nothing"), ...(first.get(y) ?? []).map((f) => FIRSTS[f.key])],
    line = h("p", { class: "years__say", "aria-hidden": "true" }),
    say = (y) => line.replaceChildren(h("b", {}, y), ...what(y).map((one) => h("span", {}, one)));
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
        h(
          "span",
          { class: "years__bar" },
          y === best ? h("span", { class: "years__n" }, hoursLong(s)) : null,
          first.has(y) ? h("span", { class: "years__first" }) : null,
          h("i", {}),
        ),
        h("span", { class: "years__y" }, h("b", {}, String(y).slice(0, 2)), String(y).slice(2)),
      );
    for (const on of ["pointerenter", "focus", "click"]) b.addEventListener(on, () => say(y));
    return b;
  });
  const list = h(
    "ol",
    { class: `years${span.length > 9 ? " is-many" : ""}${tall ? " is-tall" : ""}`, "aria-label": t("acc.pro.hoursByYear") },
    bars.map((b, i) => h("li", { class: span[i] === best ? "is-best" : null }, b)),
  );
  list.addEventListener("pointerleave", () => list.contains(document.activeElement) || say(best));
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
  say(best);
  return h(
    "section",
    { class: "part" },
    h(
      "div",
      { class: "part__top" },
      h("h2", {}, t("acc.pro.hoursByYear")),
      p.hours?.since ? h("p", { class: "part__by" }, t("acc.c.since", monthOf(p.hours.since))) : null,
      go ?? null,
    ),
    list,
    line,
  );
}
const firstsOf = (p) => (p.firsts ?? []).filter((f) => Object.hasOwn(FIRSTS, f.key));
/** How much of it has a day of its own. How long it is in all stands at the top of the page. */
export function timed(p, self) {
  const parts = p.hours && split(p.hours, !self && p.relation === "none");
  return parts ? h("p", { class: "life__of" }, t("acc.pro.timed", count(parts.dated), count(parts.before))) : null;
}
/** How long in all, and since when. */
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
        hours.since
          ? plural("acc.pro.hoursSince", all, "%1", monthOf(hours.since))
          : dated.length === 1
            ? plural("acc.pro.hoursYear", all, "%1", dated[0])
            : plural("acc.c.hours", all, "%1"),
        h("b", {}, hoursOf(hours.total)),
      ),
    ),
    parts && h("p", { class: "life__of" }, t("acc.pro.timed", count(parts.dated), count(parts.before))),
  );
}
export function firsts(p) {
  const all = firstsOf(p);
  return all.length
    ? part(
        t("acc.pro.firsts"),
        h(
          "ul",
          { class: "lines" },
          all.map((f) => h("li", {}, h("strong", {}, FIRSTS[f.key]), h("span", {}, p.relation === "none" ? monthOf(f.at) : dayOf(f.at)))),
        ),
      )
    : null;
}
/** What stands out in numbers, each with what that much is like. */
export function known(p) {
  const used = {},
    all = (p.best ?? []).map((b) => trait(b.key, b.n, used)).filter(Boolean);
  return all.length
    ? part(
        t("acc.pro.top"),
        h(
          "ul",
          { class: "tops" },
          all.map((one) =>
            h("li", {}, h("b", {}, one.number), h("span", {}, h("strong", {}, one.label), one.like ? h("small", {}, one.like) : null)),
          ),
        ),
      )
    : null;
}

// ---- packs ----
const picture = (one, large) =>
  h(
    "span",
    { class: `pack__pic${one.small ? "" : " is-bare"}` },
    one.small
      ? large && one.picture
        ? [pic(one.small), pic(one.picture, "", { gone: (i) => i.remove() })]
        : pic(one.small)
      : one.icon
        ? pic(one.icon)
        : h("b", { "aria-hidden": "true" }, one.title ?? one.site),
  );
const chosen = (p, k, self) => (k.key === p.pins?.pack ? (self ? t("acc.pro.yourPick") : t("acc.pro.theirPick")) : "");
/** The first few as pictures, the first of them large. */
export function plays(p, { self, more }) {
  const packs = p.packs?.slice(0, 3);
  if (!packs?.length) return null;
  const most = Math.max(...p.packs.map((k) => k.seconds ?? 0)),
    box = h(
      "ul",
      { class: `mosaic mosaic--${packs.length}`, "aria-busy": "true" },
      packs.map(() => h("li", {}, h("span", { class: "pack" }, h("span", { class: "pack__pic" })))),
    );
  lookUp(packs.map((k) => k.key)).then((found) => {
    box.removeAttribute("aria-busy");
    box.replaceChildren(
      ...packs.map((k, i) => {
        const one = found.get(k.key);
        return h(
          "li",
          {},
          h(
            "a",
            { class: "pack", href: one.href, ...away },
            picture(one, !i),
            h(
              "span",
              { class: "pack__say" },
              h("strong", {}, nameOf(one)),
              h(
                "small",
                {},
                facts(
                  k.seconds ? hoursLong(k.seconds) : "",
                  k.seconds && k.seconds === most && p.packs.length > 1 ? t("acc.pro.mostPlayed") : "",
                  chosen(p, k, self),
                ) || one.site,
              ),
            ),
          ),
        );
      }),
    );
  });
  return h(
    "section",
    { class: "part" },
    h("div", { class: "part__top" }, h("h2", {}, self ? t("acc.c.part.packs") : t("acc.pro.theyPlay")), p.packs.length > 3 ? more : null),
    box,
  );
}
/** All of them in a list, each bar as long as its share of the one played longest. */
export function played(p, { self }) {
  if (!p.packs?.length) return null;
  const most = Math.max(...p.packs.map((k) => k.seconds ?? 0)),
    box = h("ul", { class: "plays", "aria-busy": "true" });
  lookUp(p.packs.map((k) => k.key)).then((found) => {
    box.removeAttribute("aria-busy");
    box.replaceChildren(
      ...p.packs.map((k) => {
        const one = found.get(k.key),
          pick = chosen(p, k, self);
        return h(
          "li",
          {},
          picture(one),
          h(
            "div",
            {},
            h("a", { href: one.href, ...away }, nameOf(one)),
            pick ? h("small", {}, pick[0].toLocaleUpperCase(LANG) + pick.slice(1)) : null,
            most ? h("i", { style: `--k:${Math.max(0.006, (k.seconds ?? 0) / most)}`, "aria-hidden": "true" }) : null,
          ),
          k.seconds ? h("span", { class: "plays__n" }, hoursLong(k.seconds)) : null,
        );
      }),
    );
  });
  return part(self ? t("acc.c.part.packs") : t("acc.pro.theyPlay"), box);
}
