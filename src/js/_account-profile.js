// A profile: who somebody is, standing beside their life in Minecraft. Yours, as you or as others see it, and other
// people's. What may be seen is decided by the service alone (src/people.ts in portal-api): what does not come is not
// there.
import { count, facts, failed, h, hold, icon } from "./_dom.js";
import { listed, mixed, plural, region, t } from "./_say.js";
import back from "../icons/arrow-right.svg";
import more from "../icons/ellipsis.svg";
import pencil from "../icons/pencil.svg";
import pin from "../icons/map-pin.svg";
import since from "../icons/calendar.svg";
import checked from "../icons/badge-check.svg";
import { siteMark } from "./_site-marks.js";
import { face } from "./_face.js";
import { bust, stand } from "./_figure.js";
import { thing } from "./_badges.js";
import { editor } from "./_account-edit.js";
import { complain, guestbook, hasWardrobe, isStaff, namesOf, reviews, wardrobe } from "./_account-looks.js";
import { known as learnt, learn, poster } from "./_poster.js";
import { packs as lookUp, pic } from "./_packs.js";
import { FIRSTS, SCENES, dayOf, hoursIn, hoursLong, hoursOf, linksOf, monthOf, split, trait } from "./_life.js";

const part = (title, ...kids) => h("section", { class: "part" }, h("h2", {}, title), ...kids);
/** What stands before a value for whoever only hears the page: "Location: ". */
const before = (label) => h("span", { class: "sr" }, t("acc.c.before", label), " ");

// ---- about them ----
/** Under the Minecraft name, never instead of it: the name they go by, and their pronouns. */
const goesBy = (p) =>
  p.as || p.pronouns
    ? h(
        "p",
        { class: "front__as" },
        p.as ? h("strong", { dir: "auto" }, p.as) : null,
        p.pronouns ? h("span", { dir: "auto" }, p.pronouns) : null,
      )
    : null;
/** Everything they typed themselves, for a report about it. */
const wrote = (p) =>
  [p.as, p.pronouns, p.words, p.place, ...linksOf(p.links).map((l) => `${l.site}: ${l.name}`)].filter(Boolean).join("\n");
function about(p, self) {
  const n = p.counts ?? {},
    one = (key, words, href) =>
      // friends are not in it while this player keeps them private
      n[key] === undefined
        ? null
        : h(self ? "a" : "span", { class: "about__n", href: self ? href : null }, ...mixed(words(n[key]), h("b", {}, count(n[key])))),
    rows = [
      [
        one("friends", (n) => plural("acc.pro.nFriends", n, "%1"), "#friends"),
        one("followers", (n) => plural("acc.pro.nFollowers", n, "%1"), "#friends"),
      ],
      [
        p.place ? h("span", { class: "about__fact" }, icon(pin), before(t("acc.c.part.place")), h("span", { dir: "auto" }, p.place)) : null,
        p.joined ? h("span", { class: "about__fact" }, icon(since), t("acc.pro.joined", monthOf(p.joined))) : null,
      ],
      linksOf(p.links).map((l) =>
        h(
          l.href ? "a" : "span",
          {
            class: "about__link",
            // the mark is the site's own: a Partner on Twitch, a verified account on Bluesky
            title: l.title ? t("acc.pro.channel") : l.verified ? t("acc.pro.verified", l.site) : l.site,
            ...(l.href ? { href: l.href, ...away, rel: "noopener noreferrer nofollow ugc" } : {}),
          },
          siteMark(l.id),
          before(l.site),
          h("span", { dir: "auto" }, l.name),
          l.verified
            ? h("span", { class: "about__checked" }, icon(checked), h("span", { class: "sr" }, " ", t("acc.pro.verified", l.site)))
            : null,
        ),
      ),
    ]
      .map((r) => r.filter(Boolean))
      .filter((r) => r.length);
  return rows.length
    ? h(
        "section",
        { class: "about", "aria-label": self ? t("acc.pro.aboutYou") : t("acc.pro.about", p.name) },
        rows.map((r) => h("div", {}, r)),
      )
    : null;
}

// ---- hours ----
function years(byYear) {
  const all = Object.keys(byYear).map(Number);
  if (all.length < 2) return null;
  const from = Math.min(...all),
    to = Math.max(...all),
    most = Math.max(...Object.values(byYear)),
    best = all.find((y) => byYear[y] === most),
    span = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return h(
    "ol",
    { class: `years${span.length > 9 ? " is-many" : ""}`, "aria-label": t("acc.pro.hoursByYear") },
    span.map((y) => {
      const s = byYear[y] ?? 0;
      return h(
        "li",
        {
          class: y === best ? "is-best" : null,
          style: `--k:${s ? Math.max(0.02, s / most) : 0}`,
          tabindex: 0,
          "aria-label": s ? t("acc.c.labelled", y, hoursLong(s)) : t("acc.pro.yearNothing", y),
        },
        h("span", { class: "years__n", "aria-hidden": "true" }, s ? hoursLong(s) : t("acc.c.nothing")),
        h("i", { "aria-hidden": "true" }),
        h("span", { class: "years__y", "aria-hidden": "true" }, h("b", {}, String(y).slice(0, 2)), String(y).slice(2)),
      );
    }),
  );
}
function life(p, { self, go }) {
  const hours = p.hours;
  if (!hours && !p.firsts?.length) return null;
  const parts = hours && split(hours, !self && p.relation === "none"),
    dated = Object.keys(hours?.years ?? {}),
    all = hoursIn(hours?.total);
  return part(
    t("acc.pro.statistics"),
    h(
      "div",
      { class: "lives" },
      h(
        "div",
        {},
        hours &&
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
        hours && years(hours.years ?? {}),
        go,
      ),
      p.firsts?.length
        ? h(
            "ul",
            { class: "firsts" },
            p.firsts
              .filter((f) => Object.hasOwn(FIRSTS, f.key))
              .map((f) =>
                h(
                  "li",
                  {},
                  h("span", {}, h("strong", {}, FIRSTS[f.key]), h("small", {}, p.relation === "none" ? monthOf(f.at) : dayOf(f.at))),
                ),
              ),
          )
        : null,
    ),
  );
}

// ---- packs ----
const away = { target: "_blank", rel: "noopener noreferrer", referrerpolicy: "no-referrer" };
const nameOf = (one) => one.title ?? t("acc.c.packFrom", one.site);
function played(p, { self, few = 0 }) {
  const packs = few ? p.packs?.slice(0, few) : p.packs;
  if (!packs?.length) return null;
  const box = h(
    "ul",
    { class: `packs packs--${Math.min(4, packs.length)}`, "aria-busy": "true" },
    packs.map(() => h("li", {}, h("span", { class: "pack" }, h("span", { class: "pack__pic" })))),
  );
  lookUp(packs.map((k) => k.key)).then((found) => {
    box.removeAttribute("aria-busy");
    box.replaceChildren(
      ...packs.map((k) => {
        const one = found.get(k.key);
        return h(
          "li",
          {},
          h(
            "a",
            { class: "pack", href: one.href, ...away },
            h(
              "span",
              { class: `pack__pic${one.small ? "" : " is-bare"}` },
              one.small ? pic(one.small) : one.icon ? pic(one.icon) : h("b", { "aria-hidden": "true" }, one.title ?? one.site),
            ),
            h("strong", {}, nameOf(one)),
            h(
              "small",
              {},
              facts(
                k.seconds ? hoursLong(k.seconds) : "",
                k.key === p.pins?.pack ? (self ? t("acc.pro.yourPick") : t("acc.pro.theirPick")) : "",
              ) || one.site,
            ),
          ),
        );
      }),
    );
  });
  return part(self ? t("acc.c.part.packs") : t("acc.pro.theyPlay"), box);
}

// ---- known for ----
function known(p, { self }) {
  const used = {},
    all = (p.best ?? []).map((b) => trait(b.key, b.n, used)).filter(Boolean);
  if (!all.length) return null;
  return part(
    self ? t("acc.pro.yourTop") : t("acc.pro.top"),
    h(
      "ul",
      { class: "known" },
      all.map((one) =>
        h("li", {}, h("p", {}, h("b", {}, one.number), " ", h("span", {}, one.label)), one.like ? h("small", {}, one.like) : null),
      ),
    ),
  );
}

// ---- side by side ----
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

const pairOf = (...two) => {
  const there = two.filter(Boolean);
  return there.length > 1 ? h("div", { class: "two" }, ...there) : there[0];
};
/** One of the launcher's painted places, by its name. */
export const sceneAt = (name, small) => {
  const file = `${name}${small ? "-s" : ""}.avif`;
  return `/scenes/${file}?v=${FILES.scenes?.[file] ?? ""}`;
};
// What stands behind somebody: a place they chose, a real picture from the pack they play most, and Portal's own valley for whoever shows none.
async function behind(box, key, caption) {
  const scene = SCENES.includes(key),
    one = key && !scene ? (await lookUp([key])).get(key) : null,
    paint = () =>
      scene ? pic(sceneAt(key), "", { eager: true }) : pic(`/valley/dusk.avif?v=${FILES.valley?.["dusk.avif"] ?? ""}`, "", { eager: true });
  // the small one is there at once, and the real one comes in over it
  if (one?.picture)
    box.replaceChildren(
      ...(one.small && one.small !== one.picture ? [pic(one.small, "is-small", { eager: true })] : []),
      pic(one.picture, "", { eager: true, gone: (i) => i.replaceWith(one.small ? "" : paint()) }),
    );
  else box.replaceChildren(paint());
  caption?.(one?.title ? one : null);
}

/**
 * The profile pages in `box`. `use`: {api, me, social(): the friends lists, on(run): called when they change, say(friend), remove(p),
 * block(p), changed(), title(text), note(text): says that something is done, year(): this year for somebody whose profile has no hours yet}.
 */
export function profiles(box, use) {
  const { api, me } = use;
  let figures = [],
    turn = 0,
    mine = null,
    supported = null,
    here = null;
  const clear = () => {
    for (const f of figures) f.stop();
    figures = [];
  };
  const figure = (person, side = -1) => {
    const out = h("div", { class: "fig" });
    figures.push(stand(out, person, side));
    return out;
  };

  /** The picture at the top: them, in what they play. What is said over it can change while they stand there. */
  function banner(person) {
    const back = h("div", { class: "front__back" }),
      above = h("p", { class: "front__in" }),
      say = h("div", { class: "front__more" }),
      things = h("div", { class: "things" }),
      name = h("h1", { class: "as-written", tabindex: -1, style: `--n:${Math.max(7, [...person.name].length)}` }, person.name);
    let at;
    return {
      el: h(
        "header",
        { class: "front night" },
        back,
        figure(person),
        h("div", { class: "front__say" }, above, h("div", { class: "front__name" }, name, things), say),
      ),
      show(p, ...more) {
        const pack = p?.packs?.find((k) => k.key === p.pins?.pack) ?? p?.packs?.[0],
          key = SCENES.includes(p?.pins?.scene) ? p.pins.scene : (pack?.key ?? "");
        things.replaceChildren(...(p?.badges ?? []).map(thing));
        say.replaceChildren(...more.flat().filter(Boolean));
        if (at === key) return;
        at = key;
        above.replaceChildren();
        behind(back, key, (one) => {
          if (one && at === key)
            above.replaceChildren(
              ...mixed(
                pack.seconds ? t("acc.pro.inPackHours") : t("acc.pro.inPack"),
                h("a", { href: one.href, ...away }, one.title),
                hoursLong(pack.seconds),
              ),
            );
        });
      },
    };
  }

  // what friends are doing: who plays first, and nothing at all when nobody is there
  const nowLine = h("div", { class: "nows" });
  function now() {
    const on = (use.social()?.friends ?? []).filter((f) => f.state && f.state !== "offline"),
      playing = on.filter((f) => f.state === "playing"),
      shown = (playing.length ? playing : on).slice(0, 4),
      others = on.length - shown.length;
    nowLine.hidden = !shown.length;
    if (!shown.length || nowLine.contains(document.activeElement)) return;
    const names = listed(shown.map((f) => f.name)),
      doing = h(
        "strong",
        {},
        playing.length === 1
          ? t("acc.now.playingIt", playing[0].name, playing[0].game?.name || "Minecraft")
          : playing.length
            ? plural("acc.now.playing", shown.length, names)
            : plural("acc.now.here", shown.length, names),
      );
    nowLine.replaceChildren(
      h(
        "span",
        { class: "nows__faces" },
        shown.map((f) => face(f, "s")),
      ),
      h("p", {}, others ? mixed(plural("acc.now.more", others, count(others), "%2"), null, doing) : doing),
      h("a", { class: "link", href: "#friends" }, t("acc.now.see")),
    );
  }
  use.on(() => here === "self" && now());

  // ---- yours ----
  // A service from before profiles has none to give: the page is about this year then.
  let asking = null,
    told;
  const settled = new Promise((ok) => (told = ok));
  const ready = () =>
    (asking ??= api("/people/me").then(
      (got) => ((mine = got), (supported = true), told()),
      (e) => {
        if (e.status !== 404) {
          asking = null;
          throw e;
        }
        supported = false;
        told();
      },
    ));
  /** Your page as others see it, one press from the settings that decide it. */
  const views = { friend: t("acc.as.friend"), everyone: t("acc.as.everyone") };
  const seenAs = (as) =>
    h(
      "div",
      { class: "seeas" },
      h("a", { class: "pro__back", href: "#visibility" }, icon(back), t("acc.nav.settings")),
      h("span", {}, t("acc.as.view")),
      h(
        "nav",
        { class: "yeartabs", "aria-label": t("acc.as.label") },
        Object.entries(views).map(([k, label]) => h("a", { href: `#as/${k}`, "aria-current": k === as ? "page" : null }, label)),
      ),
    );
  const nothing = (title, ...about) => h("div", { class: "nothing" }, h("h2", {}, title), about.length ? h("p", {}, ...about) : null);
  const plain = t("acc.pro.plain");
  const wordsIn = (p) => (p.words ? h("p", { class: "front__words", dir: "auto" }, p.words) : null);
  /** The collections somebody made for Discover, each a way into it. */
  function shelf(made) {
    const grid = h("div", { class: "posters" });
    const draw = () =>
      grid.replaceChildren(...made.map((one) => poster(one, { tag: "a", by: false, props: { href: `#collection/${one.id}` } })));
    learn(
      made
        .flatMap((one) => one.first)
        .filter((it) => it.title)
        .map(({ kind, ...it }) => it),
    );
    draw();
    learnt(made.flatMap((one) => one.first)).then(draw);
    return h("section", { class: "part" }, h("h2", {}, t("acc.nav.collections")), grid);
  }
  // ---- the places of a profile ----
  /**
   * One thing at a time: who they are first, and what they wore, played and recommend each a press away. The address
   * says which is open, so it can be sent to somebody. `base`: the address of the page itself, `open`: the place.
   */
  function places(p, u, { base, open, front, note }) {
    const id = u.self ? me.id : u.id,
      // seen as somebody else: only what they may read
      mayRead = (r) => !u.as || r.audience === "everyone" || (u.as === "friend" && r.audience !== "nobody"),
      room = h("div", { class: "place" }),
      nav = h("nav", { class: "places", "aria-label": u.self ? t("acc.c.yourProfile") : t("acc.pro.of", p.name) }),
      kept = {},
      all = [],
      made = [],
      use = u.self ? null : { api, note };
    const make = {
      overview: () => {
        const { first, last, bare } = front();
        // said only once it is sure that they recommend nothing either
        empty.append(...[bare].filter(Boolean));
        return [
          ...first,
          empty,
          said,
          u.shut || u.as === "everyone" ? null : guestbook(p, { ...u, api, note, id, fresh: u.self && !u.as ? (mine?.newLines ?? 0) : 0 }),
          names,
          ...last,
        ];
      },
      wardrobe: () => wardrobe(p, { ...u, api, note, id }),
      played: () => [played(p, u), known(p, u)],
      reviews: () => [
        u.self ? h("p", { class: "place__go" }, h("a", { class: "link", href: "#reviews" }, t("acc.pro.editReviews"))) : null,
        reviews(all, { use }),
      ],
      collections: () => [shelf(made)],
    };
    // comes in once it was asked for, without moving what is above it
    const said = h("div", {}),
      names = h("div", {}),
      empty = h("div", { hidden: true });
    const there = () =>
      [
        ["overview", t("acc.pro.overview")],
        hasWardrobe(p) && ["wardrobe", t("acc.pro.wardrobe")],
        (p.packs?.length || p.best?.length) && ["played", t("acc.pro.played")],
        all.length && ["reviews", t("acc.nav.reviews")],
        made.length && ["collections", t("acc.nav.collections")],
      ].filter(Boolean);
    const show = (to, pressed) => {
      if (!there().some(([k]) => k === to)) to = "overview";
      open = to;
      kept[to] ??= make[to]().filter(Boolean);
      // one of them may have been hidden in the wardrobe since
      if (to === "overview") names.replaceChildren(...[namesOf(p)].filter(Boolean));
      room.replaceChildren(...kept[to]);
      menu();
      if (pressed) history.replaceState(null, "", to === "overview" ? base : `${base}/${to}`);
    };
    const menu = () => {
      const list = there(),
        had = nav.contains(document.activeElement);
      nav.hidden = list.length < 2;
      nav.replaceChildren(
        ...list.map(([key, label]) => {
          const b = h("a", { href: key === "overview" ? base : `${base}/${key}`, "aria-current": key === open ? "page" : null }, label);
          b.addEventListener("click", (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
            e.preventDefault();
            show(key, true);
          });
          return b;
        }),
      );
      if (had) nav.querySelector("[aria-current]")?.focus({ preventScroll: true });
    };
    const wanted = open;
    show(open);
    // names, skins and capes are for everybody, also of a profile that is private otherwise. There is no more than that
    if (u.shut) return [nav, room];
    // a service from before reviews has none to give
    api(`/people/${id}/reviews`).then(
      (got) => {
        all.push(...(got.reviews ?? []).filter(mayRead));
        if (!all.length) return void (empty.hidden = false);
        said.replaceChildren(...[reviews(all, { few: true, use, onAll: () => show("reviews", true) })].filter(Boolean));
        wanted === "reviews" ? show("reviews") : menu();
      },
      () => void (empty.hidden = false),
    );
    // what a curator made for Discover. A service from before collections has none
    api(`/people/${id}/collections`).then(
      (got) => {
        made.push(...(got.collections ?? []));
        if (made.length) wanted === "collections" ? show("collections") : menu();
      },
      () => {},
    );
    return [nav, room];
  }
  /** Your own page. `as`: what a friend, or anybody else, sees of it. `place`: which part of it is open. */
  async function self(as = "", place = "overview") {
    here = as ? "as" : "self";
    const again = () => self(as, place);
    const my = ++turn;
    clear();
    const top = banner(me),
      body = h("div", { class: "pro__body" });
    if (!mine) {
      box.replaceChildren(top.el, body);
      try {
        await ready();
      } catch (e) {
        if (my !== turn) return;
        top.show(null, h("p", { class: "front__sub" }, plain));
        return body.replaceChildren(failed(e, again));
      }
      if (my !== turn) return;
    }
    if (!supported) {
      now();
      top.show(null, h("p", { class: "front__sub" }, plain));
      box.replaceChildren(top.el, body);
      const y = await year();
      if (my === turn) body.replaceChildren(nowLine, y);
      return;
    }
    let p = mine.profile;
    if (as) {
      box.replaceChildren(seenAs(as), top.el, body);
      try {
        p = (await api(`/people/me?as=${as}`)).profile;
      } catch (e) {
        return void (my === turn && body.replaceChildren(failed(e, again)));
      }
      if (my !== turn) return;
    }
    const you = !as,
      shut = p.shown === false;
    top.show(
      shut ? null : p,
      goesBy(p),
      wordsIn(p),
      you && !wrote(p) && !mine.muted ? h("p", { class: "front__sub" }, t("acc.pro.addSome")) : null,
      you ? h("div", { class: "front__acts" }, h("a", { class: "btn btn--lg", href: "#edit" }, icon(pencil), t("acc.pro.edit"))) : null,
      you && mine.wordsHidden ? h("p", { class: "front__note" }, t("acc.pro.hidden")) : null,
      you && mine.muted ? h("p", { class: "front__note" }, t("acc.pro.muted")) : null,
    );
    // whoever stood here before goes at once, not once everything about you is in
    if (you) box.replaceChildren(top.el, body);
    if (shut) {
      const some = nothing(as === "friend" ? t("acc.pro.shutFriends") : t("acc.pro.shutOthers"), t("acc.pro.shutBody"));
      return body.replaceChildren(
        ...places(
          { ...p, name: me.name },
          { self: true, as, shut, figure: () => figures[0] },
          { base: `#as/${as}`, open: place, front: () => ({ first: [some], last: [] }), note: use.note },
        ),
      );
    }
    const u = { self: true, as, figure: () => figures[0] },
      start = you && !p.hours ? await year() : null;
    if (my !== turn) return;
    if (you) now();
    const front = () => {
      const got = [
        life(p, {
          ...u,
          go: YEAR && you && me.prefs.stats && p.hours ? h("a", { class: "link part__go", href: "/stats" }, t("acc.pro.seeYear")) : null,
        }),
        played(p, { ...u, few: 3 }),
      ].filter(Boolean);
      const first = [about(p, true), you ? nowLine : null, ...got, start];
      const bare =
        you || got.length || hasWardrobe(p)
          ? null
          : nothing(
              as === "friend"
                ? p.badges?.length
                  ? t("acc.pro.friendsSeeBadges")
                  : t("acc.pro.friendsSee")
                : p.badges?.length
                  ? t("acc.pro.othersSeeBadges")
                  : t("acc.pro.othersSee"),
            );
      return { first, last: [], bare };
    };
    body.replaceChildren(
      ...places({ ...p, name: me.name }, u, { base: as ? `#as/${as}` : "#profile", open: place, front, note: use.note }),
    );
  }
  async function edit() {
    here = "edit";
    const my = ++turn;
    clear();
    const top = banner(me),
      body = h("div", { class: "pro__body" }, h("p", { class: "empty" }, t("acc.pro.getting")));
    top.el.classList.add("front--edit");
    box.replaceChildren(top.el, body);
    // asked anew: the launcher, or this page on another PC, may have saved something since
    const again = async () => ((asking = null), await ready(), mine);
    try {
      await again();
    } catch (e) {
      return void (my === turn && body.replaceChildren(failed(e, edit)));
    }
    if (my !== turn) return;
    if (!supported) return void (location.hash = "profile");
    body.replaceChildren(
      editor({
        mine,
        again,
        show: (d) =>
          top.show(
            { ...mine.profile, pins: { ...mine.profile.pins, pack: d.pack || undefined, scene: d.scene } },
            goesBy(d),
            wordsIn(d) ?? h("p", { class: "front__sub" }, t("acc.pro.yourWords")),
          ),
        save: async (change) => (mine = await api("/people/me", { method: "PATCH", body: change })),
        done: () => (location.hash = "profile"),
      }),
    );
  }
  // Somebody whose launcher has not sent anything yet: this year from their statistics, if they keep any
  async function year() {
    const y = await use.year().catch(() => null),
      n = y && hoursIn(y.seconds);
    if (y?.seconds)
      return part(
        t("acc.pro.soFar", y.year),
        h(
          "p",
          { class: "life" },
          ...mixed(plural("acc.pro.hoursIn", n, "%1", plural("acc.c.sessions", y.plays)), h("b", {}, hoursOf(y.seconds))),
        ),
        YEAR ? h("a", { class: "link part__go", href: "/stats" }, t("acc.pro.seeYear")) : null,
      );
    return me.prefs.stats
      ? nothing(t("acc.pro.noStats"), t("acc.pro.noStatsBody"))
      : nothing(
          t("acc.pro.statsOff"),
          ...mixed(t("acc.pro.statsOffBody"), h("a", { class: "link", href: "#settings" }, t("acc.pro.turnOn"))),
        );
  }
  // ---- somebody else's ----
  const home = (href, words) => h("a", { class: "pro__back", href }, icon(back), words);
  const nearOf = (id) => {
    const s = use.social() ?? {};
    return [...(s.friends ?? []), ...(s.incoming ?? []), ...(s.outgoing ?? [])].find((f) => f.id === id);
  };
  async function person(id, place = "overview") {
    here = id;
    const my = ++turn,
      near = nearOf(id),
      up = home("#friends", t("acc.c.part.friends"));
    clear();
    box.replaceChildren(up, h("p", { class: "empty" }, t("acc.pro.gettingTheirs")));
    let p;
    try {
      p = (await api(`/people/${id}`)).profile;
    } catch (e) {
      if (my === turn)
        box.replaceChildren(
          up,
          failed(e, () => person(id, place)),
        );
      return;
    }
    if (my !== turn) return;
    const one = { id, name: p.name ?? near?.name ?? t("acc.c.aPlayer") },
      top = banner(one),
      body = h("div", { class: "pro__body" }),
      friend = p.relation === "friend" || (p.shown === false && near?.friendsSince != null),
      wrong = h("p", { class: "front__note", role: "alert" });
    use.title(one.name);
    box.replaceChildren(up, top.el, body);
    if (p.shown === false) {
      top.show(null, h("div", { class: "front__acts" }, menu(one, friend, null)));
      const n = p.counts ?? {},
        numbers = n.followers ? plural("acc.pro.followersOnly", n.followers) : "";
      const some = [
        nothing(hasWardrobe(p) ? t("acc.pro.bare") : t("acc.pro.none"), t("acc.pro.noneBody")),
        numbers ? h("p", { class: "front__note" }, numbers) : null,
      ].filter(Boolean);
      return void body.replaceChildren(
        ...places(
          { ...p, name: one.name, relation: "none" },
          { self: false, id, shut: true, figure: () => figures[0] },
          { base: `#person/${id}`, open: place, front: () => ({ first: some, last: [] }), note: use.note },
        ),
      );
    }
    const doing = friend && near?.state && near.state !== "offline" ? use.say(near) : null;
    const act = (label, run, cls = "btn btn--lg") => {
      const b = h("button", { class: cls, type: "button" }, label);
      b.addEventListener(
        "click",
        hold(b, async () => {
          wrong.textContent = "";
          try {
            await run();
            await person(id, place);
          } catch (e) {
            wrong.textContent = e.message;
          }
        }),
      );
      return b;
    };
    const since_ = p.friendsSince ? t("acc.pro.friendsSince", monthOf(p.friendsSince)) : "";
    top.show(
      p,
      goesBy(p),
      p.words ? h("p", { class: "front__words", dir: "auto" }, p.words) : null,
      doing || since_
        ? h(
            "p",
            { class: "front__sub" },
            doing ? [...mixed(doing[1] ? t("acc.pro.doingMore") : t("acc.pro.doing"), h("strong", {}, doing[0]), doing[1]), " "] : null,
            since_,
          )
        : null,
      h(
        "div",
        { class: "front__acts" },
        p.comparing === "on" ? h("a", { class: "btn btn--primary btn--lg", href: `#compare/${id}` }, t("acc.pro.compare")) : null,
        !friend && (p.follows || p.mayFollow)
          ? p.follows
            ? act(t("acc.friends.unfollow"), () => api(`/follows/${id}`, { method: "DELETE" }))
            : act(t("acc.pro.follow"), () => api(`/follows/${id}`, { method: "PUT" }), "btn btn--primary btn--lg")
          : null,
        !friend && !use.social()?.outgoing?.some((o) => o.id === id)
          ? act(t("acc.pro.askFriends"), async () => {
              await api("/friends/requests", { method: "POST", body: { name: one.name } });
              await use.changed();
            })
          : null,
        menu(one, friend, p),
      ),
      wrong,
    );
    const u = { self: false, id, figure: () => figures[0] },
      whole = { ...p, name: one.name };
    const front = () => {
      const got = [life(p, u), played(p, { ...u, few: 3 })].filter(Boolean);
      const first = [about(whole, false), ...got],
        bare = got.length || hasWardrobe(p) ? null : nothing(t("acc.pro.bare"));
      const last = [
        p.friends?.length
          ? part(
              t("acc.pro.common"),
              h(
                "ul",
                { class: "commons" },
                p.friends.map((f) => h("li", {}, h("a", { href: `#person/${f.id}` }, bust(f), h("span", { class: "as-written" }, f.name)))),
              ),
            )
          : null,
      ];
      return { first, last, bare };
    };
    body.replaceChildren(...places(whole, u, { base: `#person/${id}`, open: place, front, note: use.note }));
  }

  async function compare(id) {
    here = "compare";
    const my = ++turn,
      up = home(`#person/${id}`, nearOf(id)?.name ?? t("acc.c.back"));
    clear();
    box.replaceChildren(up, h("p", { class: "empty" }, t("acc.vs.getting")));
    let two;
    try {
      two = await api(`/compares/${id}`);
    } catch (e) {
      if (my === turn)
        box.replaceChildren(up, e.status === 404 ? nothing(t("acc.vs.not"), t("acc.err.comparing")) : failed(e, () => compare(id)));
      return;
    }
    if (my !== turn) return;
    const { me: a, them: b } = two;
    up.lastChild.textContent = b.name;
    use.title(t("acc.vs.title", b.name));
    const left = h("div", { class: "front__back" }),
      right = h("div", { class: "front__back front__back--b" }),
      own = a.packs?.[0]?.key,
      other = b.packs?.[0]?.key;
    behind(left, own ?? other);
    if (own !== other) behind(right, other ?? own);
    const side = (p, cls) =>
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
    box.replaceChildren(
      up,
      h(
        "header",
        { class: "front duo night" },
        left,
        own !== other ? right : "",
        h("h1", { class: "sr", tabindex: -1 }, t("acc.vs.title", b.name)),
        h("div", { class: "duo__figs" }, figure(a, 1), figure(b, -1)),
        side(a, ""),
        side(b, "duo__one--b"),
      ),
      h("div", { class: "duo__bar" }, said, both.length ? pick : null),
      out,
      h("p", { class: "duo__end" }, t("acc.vs.hidden")),
    );
    show("");
  }

  function menu(one, friend, p) {
    const top = h("summary", { class: "btn btn--lg btn--icon", "aria-label": t("acc.c.moreFor", one.name) }, icon(more)),
      item = (label, run) => {
        const b = h("button", { type: "button" }, label);
        b.addEventListener("click", hold(b, run));
        return b;
      };
    const list = h(
        "div",
        { class: "more__menu" },
        item(t("acc.pro.copy"), async () => {
          await navigator.clipboard.writeText(`${location.origin}/player/${one.id}`);
          top.closest("details").open = false;
          use.note(t("acc.pro.copied"));
        }),
        friend ? item(t("acc.friends.remove"), async () => (await use.remove(one, top)) && person(one.id)) : null,
        p && wrote(p) && !isStaff(p) ? item(t("acc.pro.report"), () => report(one, p, top)) : null,
        item(t("acc.friends.block"), async () => (await use.block(one, top)) && (location.hash = "#friends")),
      ),
      box = h("details", { class: "more more--up" }, top, list);
    // it opens to the right; where the window ends before it does, it moves back in
    box.addEventListener("toggle", () => {
      list.style.translate = "";
      const over = list.getBoundingClientRect().right - (document.documentElement.clientWidth - 12);
      if (box.open && over > 0) list.style.translate = `${-Math.ceil(over)}px 0`;
    });
    return box;
  }
  async function report(one, p, top) {
    const sent = await complain({
      title: t("acc.pro.reportTitle", one.name),
      shown: h("blockquote", { class: "reported", dir: "auto" }, wrote(p)),
      after: t("acc.c.reportAfter", p.name),
      back: top,
      send: (why) => api(`/people/${one.id}/report`, { method: "POST", body: { why, version: p.version, words: p.words ?? "" } }),
    });
    if (sent) use.note(t("acc.c.reported"));
  }
  return {
    self,
    edit,
    mine: () => mine,
    /** the service said something newer of you, on another part of the page */
    heard: (it) => (mine = it),
    person,
    compare,
    /** nothing is shown any more: whoever stood there goes */
    leave() {
      here = null;
      turn++;
      clear();
      box.replaceChildren();
    },
    supported: () => supported,
    /** settles once it is known whether the service has profiles */
    known: settled,
    ready,
  };
}
