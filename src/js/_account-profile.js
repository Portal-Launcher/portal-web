// A profile: who somebody is, standing in front of what they play, and their life in Minecraft below. Yours, as you or as
// others see it, and other people's. What may be seen is decided by the service alone (src/people.ts in portal-api): what
// does not come is not there.
import { count, failed, h, hold, icon } from "./_dom.js";
import { listed, mixed, plural, t } from "./_say.js";
import back from "../icons/arrow-right.svg";
import more from "../icons/ellipsis.svg";
import pencil from "../icons/pencil.svg";
import eye from "../icons/eye.svg";
import send from "../icons/external-link.svg";
import scale from "../icons/scale.svg";
import lock from "../icons/lock.svg";
import users from "../icons/users.svg";
import { face } from "./_face.js";
import { bust, stand } from "./_figure.js";
import { thing } from "./_badges.js";
import { act } from "./_account-kit.js";
import { editor } from "./_account-edit.js";
import { complain, guestbook, hasWardrobe, isStaff, namesOf, reviews, skinsOf, wardrobe } from "./_account-looks.js";
import {
  about,
  away,
  badges,
  brief,
  counted,
  faces,
  goesBy,
  hasStats,
  life,
  links,
  numbers,
  part,
  played,
  plays,
  total,
  wrote,
} from "./_account-parts.js";
import { mine as ownReviews } from "./_account-reviews.js";
import { side } from "./_account-compare.js";
import { copyId, copyLink, share } from "./_account-share.js";
import { known as learnt, learn, poster } from "./_poster.js";
import { SCENES, hoursIn, hoursLong, hoursOf } from "./_life.js";
import { behind, keyOf } from "./_scenes.js";
import { inside, put } from "./_account-where.js";
import { numberIn, profileAt } from "./_number.js";

const wrap = (...kids) => h("div", { class: "wrap" }, ...kids);
const some = (...kids) => kids.flat().filter(Boolean);
const wordsIn = (p) => (p.words ? h("p", { class: "front__words", dir: "auto" }, p.words) : null);
const nothing = (title, ...about) => h("div", { class: "nothing" }, h("h2", {}, title), about.length ? h("p", {}, ...about) : null);
/** That there is more than this viewer sees, and who does see it. */
const shutTo = (svg, title, about) =>
  h("section", { class: "shut box" }, h("span", { class: "shut__mark" }, icon(svg)), h("div", {}, h("h2", {}, title), h("p", {}, about)));
/** `p.rest`: who sees the rest of somebody else's profile that shows nothing they have a choice about. */
const shutBy = (p, name) =>
  p.rest === "friends"
    ? shutTo(users, t("acc.pro.lockFriends"), t("acc.pro.lockFriendsBody", name))
    : p.rest
      ? shutTo(lock, t("acc.pro.lockNobody"), t("acc.pro.lockNobodyBody", name))
      : null;
/** Who is around them, and where else they are: what stands first beside what they play. */
const around = (...kids) => (some(...kids).length ? h("div", { class: "around" }, some(...kids)) : null);
const home = (href, words) => h("a", { class: "front__up", href }, icon(back), words);

/**
 * The profile pages in `box`. `use`: {api, me, social(): the friends lists, on(run): called when they change, say(friend), remove(p),
 * block(p), changed(), title(text), note(text): says that something is done, year(): this year for somebody whose profile has no hours yet}.
 */
export function profiles(box, use) {
  const { api, me } = use;
  let figures = [],
    watching = null,
    turn = 0,
    mine = null,
    supported = null,
    here = null;
  const clear = () => {
    for (const f of figures) f.stop();
    figures = [];
    watching?.disconnect();
  };
  const figure = (person, side = -1, how) => {
    const out = h("div", { class: "fig" });
    figures.push(stand(out, person, side, how));
    return out;
  };

  /**
   * The card at the top: them, in what they play. What is said over it can change while they stand there. `up`: the way
   * back over it. Everywhere but on the first page of a profile it is low, with their head beside their name.
   */
  function banner(person, up = null) {
    const picture = h("div", { class: "front__back" }),
      above = h("p", { class: "front__in" }),
      say = h("div", { class: "front__more" }),
      go = h("div", { class: "front__go" }),
      over = h("div", { class: "head__over" }, up),
      things = h("div", { class: "things" }),
      name = h("h1", { class: "as-written", tabindex: -1, style: `--n:${Math.max(7, [...person.name].length)}` }, person.name),
      card = h(
        "header",
        { class: "front night" },
        picture,
        h(
          "div",
          { class: "front__wrap" },
          bust(person, "front__face"),
          figure(person),
          h(
            "div",
            { class: "front__say" },
            h("div", { class: "front__top" }, above, h("div", { class: "front__name" }, name, things)),
            say,
          ),
          go,
        ),
      ),
      el = h("div", { class: "wrap head" }, over, card);
    let at;
    return {
      el,
      card,
      say,
      things,
      low: (is) => card.classList.toggle("is-low", is),
      /** What can be done here, and who sees it: `as` stands over the card, at its right. */
      ways(all, as = null) {
        go.replaceChildren(...some(...all));
        over.replaceChildren(...some(up, as));
      },
      show(p, ...more) {
        const key = keyOf(p),
          pack = p?.packs?.find((k) => k.key === key);
        // some are not theirs to choose: beside a name there is room for five
        things.replaceChildren(...(p?.badges ?? []).slice(0, 5).map(thing));
        // while it is edited, what is typed stands there and stays
        if (more.length) say.replaceChildren(...some(...more));
        card.classList.toggle("is-clear", p?.pins?.shadow === false);
        if (at === key) return;
        at = key;
        above.replaceChildren();
        behind(picture, key, (one) => {
          if (one && pack && at === key)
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

  // ---- what friends are doing: who plays, and nothing at all when nobody does ----
  const near = h("div", { class: "near" });
  function now() {
    const all = use.social()?.friends ?? [],
      order = { playing: 0, idle: 1, open: 1 },
      by = [...all].sort((a, b) => (order[a.state] ?? 2) - (order[b.state] ?? 2)),
      on = by.filter((f) => (order[f.state] ?? 2) < 2),
      playing = on.filter((f) => f.state === "playing");
    near.hidden = !all.length;
    if (!all.length || near.contains(document.activeElement)) return;
    const shown = (playing.length ? playing : on).slice(0, 2),
      others = on.length - shown.length,
      names = listed(shown.map((f) => f.name)),
      doing = !shown.length
        ? ""
        : playing.length === 1
          ? t("acc.now.playingIt", playing[0].name, playing[0].game?.name || "Minecraft")
          : playing.length
            ? plural("acc.now.playing", shown.length, names)
            : plural("acc.now.here", shown.length, names);
    near.replaceChildren(
      part(
        t("acc.c.part.friends"),
        doing ? h("p", { class: "near__say" }, others ? plural("acc.now.more", others, count(others), doing) : doing) : "",
        faces(by.slice(0, 8)),
        by.length > 8 ? h("a", { class: "link part__go", href: "#friends" }, t("acc.now.see")) : "",
      ),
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

  // ---- one thing worth doing next on your own profile ----
  const LATER = "portal-finish";
  function finish(p) {
    if (localStorage.getItem(LATER) || mine.muted) return null;
    const next = [
      [!p.words, t("acc.next.words"), "#edit"],
      [!(mine.connections ?? []).length && mine.connect?.length, t("acc.next.links"), "#accounts"],
      [!p.pins?.scene && !p.pins?.pack, t("acc.next.background"), "#edit"],
      [!mine.pins?.badges && (mine.badges ?? []).length > 1, t("acc.next.badges"), "#edit"],
    ].find(([open]) => open);
    if (!next) return null;
    const line = h(
      "p",
      { class: "finish" },
      h("span", {}, t("acc.next.title")),
      h("a", { class: "link", href: next[2] }, next[1]),
      act(
        t("acc.next.no"),
        null,
        () => {
          localStorage.setItem(LATER, "1");
          line.remove();
        },
        "finish__no",
      ),
    );
    return line;
  }

  // ---- the places of a profile ----
  /**
   * One thing at a time: who they are first, and what they wore, played and wrote each a press away. The address says which
   * is open, so it can be sent to somebody. `p`: whose it is, `u`: who looks, `base`: the address of the page itself,
   * `open`: the place, `front()`: what the first one shows.
   */
  function places(top, p, u, { base, open, front }) {
    const id = u.self ? me.id : u.id,
      note = use.note,
      yours = u.self && !u.as,
      // seen as somebody else: only what they may read
      mayRead = (r) => !u.as || r.audience === "everyone" || (u.as === "friend" && r.audience !== "nobody"),
      room = h("div", { class: "place" }),
      list = h("nav", { class: "places", "aria-label": u.self ? t("acc.c.yourProfile") : t("acc.pro.of", p.name) }),
      // once the picture is gone, this line says whose page it is
      bar = h(
        "div",
        { class: "places__bar" },
        wrap(
          list,
          h(
            "a",
            { class: "places__who", href: base, tabindex: -1, "aria-hidden": "true" },
            face({ id, name: p.name }, "s"),
            h("span", { class: "as-written" }, p.name),
          ),
        ),
      ),
      kept = {},
      all = [],
      made = [],
      reads = u.self ? null : { api, note },
      // of a player who is not on Portal the wardrobe is all there is, and what opens first
      only = u.shut && !u.self && !p.rest && hasWardrobe(p);
    const recommends = h("div", { hidden: true }),
      empty = h("div", { hidden: true });
    const make = {
      overview: () => {
        const { main = [], aside = [], bare, before: ahead } = front((to) => show(to, true));
        // said only once it is sure that they recommend nothing either
        empty.replaceChildren(...some(bare));
        const book =
          u.shut || u.as === "everyone"
            ? null
            : guestbook(p, {
                ...u,
                api,
                note,
                id,
                few: 4,
                fresh: yours ? (mine?.newLines ?? 0) : 0,
                off: yours && mine?.who?.guests === "nobody",
              });
        const names = namesOf(p, { few: 5, onAll: () => show("wardrobe", true) }),
          right = some(...aside, names && h("div", { class: "is-names" }, names));
        return some(
          ahead,
          h(
            "div",
            { class: `over${right.length ? "" : " is-one"}` },
            h("div", { class: "over__main" }, some(...main, empty, recommends, book && h("div", { class: "is-book" }, book))),
            right.length ? h("div", { class: "over__side" }, right) : null,
          ),
        );
      },
      stats: () => {
        const go = YEAR && yours && me.prefs.stats && p.hours ? h("a", { class: "link", href: "/stats" }, t("acc.pro.seeYear")) : null;
        const ways = h("div", { class: "place__go" }, some(go, u.compare?.()));
        return some(h("div", { class: "place__top" }, some(total(p, u.self), ways)), life(p), counted(p));
      },
      wardrobe: () =>
        some(
          wardrobe(p, {
            ...u,
            api,
            note,
            id,
            person: { id, name: p.name },
            keep: (f) => figures.push(f),
            behind: (to) => behind(to, keyOf(p)),
          }),
        ),
      played: () => some(played(p, u)),
      reviews: () => {
        if (!yours) return some(reviews(all, { use: reads }));
        const out = h("div", { class: "revs" });
        ownReviews(out, { api, note }).open();
        return [out];
      },
      collections: () => [shelf(made)],
    };
    const there = () =>
      [
        !only && ["overview", t("acc.pro.overview")],
        hasStats(p) && ["stats", t("acc.pro.statistics")],
        hasWardrobe(p) && ["wardrobe", t("acc.pro.wardrobe"), p.skins?.length],
        p.packs?.length && ["played", t("acc.pro.played")],
        (all.length || (yours && !u.shut)) && ["reviews", t("acc.nav.reviews"), all.length],
        made.length && ["collections", t("acc.nav.collections"), made.length],
      ].filter(Boolean);
    const show = (to, pressed) => {
      if (!there().some(([k]) => k === to)) [[to]] = there();
      open = to;
      top.low(to !== "overview" && !only);
      // names may have been hidden in the wardrobe since
      if (to === "overview" && pressed) delete kept.overview;
      kept[to] ??= make[to]();
      room.replaceChildren(...kept[to]);
      menu();
      if (!pressed) return;
      put(inside(base, to));
      // far down one place, the next is read from its start
      if (bar.classList.contains("is-stuck")) bar.nextElementSibling.scrollIntoView({ block: "start" });
    };
    const menu = () => {
      const all = there(),
        had = list.contains(document.activeElement);
      bar.hidden = all.length < 2;
      list.replaceChildren(
        ...all.map(([key, label, n]) => {
          const a = h(
            "a",
            { href: inside(base, key), "aria-current": key === open ? "page" : null },
            label,
            n ? h("small", {}, count(n)) : null,
          );
          a.addEventListener("click", (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
            e.preventDefault();
            show(key, true);
          });
          return a;
        }),
      );
      const at = list.querySelector("[aria-current]");
      if (had) at?.focus({ preventScroll: true });
      if (at && list.scrollWidth > list.clientWidth) list.scrollLeft = at.offsetLeft - 56;
    };
    const wanted = open,
      mark = h("div", { class: "places__mark" });
    box.replaceChildren(top.el, mark, bar, h("div", { class: "wrap pro__body" }, room));
    show(open);
    watching?.disconnect();
    watching = new IntersectionObserver(([it]) => bar.classList.toggle("is-stuck", !it.isIntersecting && it.boundingClientRect.top < 0));
    watching.observe(mark);
    // names, skins and capes are for everybody, also of a profile that is private otherwise. There is no more than that
    if (u.shut) return;
    // a service from before reviews has none to give
    api(`/people/${id}/reviews`).then(
      (got) => {
        all.push(...(got.reviews ?? []).filter(mayRead));
        if (!all.length) return void (empty.hidden = false);
        recommends.replaceChildren(...some(reviews(all, { few: 2, use: reads, onAll: () => show("reviews", true) })));
        recommends.hidden = !recommends.childElementCount;
        if (wanted === "reviews" && !yours) show("reviews");
        else menu();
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
  }
  /** Your page as others see it, one press from it. */
  const placeNow = () => {
    const [name, a, b] = location.hash.slice(1).split("/"),
      at = numberIn(location.pathname) ? name : name === "as" ? b : a;
    return at ? `/${at}` : "";
  };
  function views(as) {
    const one = (k, label, href) => {
      const a = h("a", { href, "aria-current": k === as ? "page" : null }, label);
      // the same part of the page stays open, whichever that is by now
      a.addEventListener("click", () => (a.href = href + placeNow()), true);
      return a;
    };
    return h(
      "div",
      { class: "head__as" },
      as
        ? h(
            "p",
            { class: "seen", role: "status" },
            icon(eye),
            h("span", {}, as === "friend" ? t("acc.as.friendLine") : t("acc.as.everyoneLine")),
          )
        : null,
      h("span", { class: "head__say", "aria-hidden": "true" }, t("acc.as.short")),
      h(
        "nav",
        { class: "seg", "aria-label": t("acc.as.view") },
        one("", t("acc.c.you"), "#profile"),
        one("friend", t("acc.as.friend"), "#as/friend"),
        one("everyone", t("acc.as.everyone"), "#as/everyone"),
      ),
    );
  }
  /** Your own page. `as`: what a friend, or anybody else, sees of it. `place`: which part of it is open. */
  async function self(as = "", place = "overview") {
    here = as ? "as" : "self";
    const again = () => self(as, place),
      my = ++turn,
      wait = (...kids) => box.replaceChildren(top.el, h("div", { class: "wrap pro__body" }, ...kids));
    clear();
    const top = banner(me);
    top.low(place !== "overview");
    if (!mine) {
      wait();
      try {
        await ready();
      } catch (e) {
        if (my !== turn) return;
        top.show(null, h("p", { class: "front__sub" }, t("acc.pro.plain")));
        return wait(failed(e, again));
      }
      if (my !== turn) return;
    }
    if (!supported) {
      now();
      top.show(null, h("p", { class: "front__sub" }, t("acc.pro.plain")));
      wait();
      const y = await year();
      if (my === turn) wait(near, y);
      return;
    }
    let p = mine.profile;
    if (as) {
      try {
        p = (await api(`/people/me?as=${as}`)).profile;
      } catch (e) {
        return void (my === turn && wait(failed(e, again)));
      }
      if (my !== turn) return;
    }
    const yours = !as,
      shut = p.shown === false,
      whole = { ...p, name: me.name };
    top.show(
      p,
      goesBy(p),
      wordsIn(p),
      about(p, { shut }),
      yours && mine.wordsHidden ? h("p", { class: "front__note" }, t("acc.pro.hidden")) : null,
      yours && mine.muted ? h("p", { class: "front__note" }, t("acc.pro.muted")) : null,
    );
    top.ways(
      yours
        ? [
            h("a", { class: "btn", href: "#edit" }, icon(pencil), h("span", {}, t("acc.pro.edit"))),
            share({ person: me, svg: send, note: use.note, open: async () => (await api("/people/me?as=everyone")).profile }),
          ]
        : [],
      views(as),
    );
    if (shut)
      return places(
        top,
        whole,
        { self: true, as, shut },
        {
          base: `#as/${as}`,
          open: place,
          front: (show) => ({
            main: some(shutTo(eye, t("acc.pro.shutOthers"), t("acc.pro.shutBody")), skinsOf(p, { few: 5, onAll: () => show("wardrobe") })),
            aside: some(badges(p)),
          }),
        },
      );
    // whoever stood here before goes at once, not once everything about you is in
    if (yours && !p.hours) wait();
    const start = yours && !p.hours ? await year() : null;
    if (my !== turn) return;
    if (yours) now();
    // opened at its number, with whatever name behind it: the page stays there, and says the name you have now
    const base = as ? `#as/${as}` : numberIn(location.pathname) ? profileAt(me) : "#profile";
    if (!base.startsWith("#")) put(inside(base, place));
    const u = { self: true, as, compare: yours ? () => versus() : null };
    places(top, whole, u, {
      base,
      open: place,
      front: (show) => {
        const all = (to) => act(t("acc.c.seeAll"), null, () => show(to), "link"),
          got = some(plays(p, { ...u, more: all("played") }), brief(p, all("stats")));
        return {
          before: yours ? finish(p) : null,
          main: some(
            p.rest && shutTo(eye, as === "friend" ? t("acc.pro.shutFriends") : t("acc.pro.shutOthers"), t("acc.pro.shutBody")),
            ...got,
            start,
          ),
          aside: some(
            around(numbers(p, yours ? { friends: "#friends", followers: "#friends/followers" } : {}), links(p)),
            yours ? near : null,
          ),
          bare:
            yours || got.length || hasWardrobe(p) || p.rest
              ? null
              : nothing(
                  as === "friend"
                    ? p.badges?.length
                      ? t("acc.pro.friendsSeeBadges")
                      : t("acc.pro.friendsSee")
                    : p.badges?.length
                      ? t("acc.pro.othersSeeBadges")
                      : t("acc.pro.othersSee"),
                ),
        };
      },
    });
  }
  /** Whom to put yourself beside: one press, one friend. */
  function versus() {
    const friends = () => (use.social()?.friends ?? []).filter((f) => f.confirmed !== false);
    const b = act(
      t("acc.vs.pick"),
      scale,
      () => {
        const box = h(
          "dialog",
          { class: "ask pickwho", "aria-labelledby": "versus-h" },
          h(
            "form",
            { method: "dialog" },
            h("h2", { id: "versus-h" }, t("acc.vs.pick")),
            h(
              "ul",
              { class: "pickwho__all" },
              friends()
                .sort((x, y) => x.name.localeCompare(y.name))
                .map((f) =>
                  h(
                    "li",
                    {},
                    h(
                      "a",
                      { href: `#compare/${f.id}`, onclick: () => box.close() },
                      face(f, "s"),
                      h("span", { class: "as-written" }, f.name),
                    ),
                  ),
                ),
            ),
            h("div", { class: "ask__go" }, h("button", { class: "btn" }, t("acc.c.cancel"))),
          ),
        );
        box.addEventListener("click", (e) => e.target === box && box.close());
        box.addEventListener("close", () => (box.remove(), b.isConnected && b.focus({ preventScroll: true })));
        document.body.append(box);
        box.showModal();
      },
      "btn",
    );
    // the list of friends may come after the page does
    const there = () => (b.hidden = !friends().length);
    there();
    use.on(there);
    return b;
  }

  /** Editing it: every part becomes a field where it stands, in the picture others will see. */
  async function edit() {
    here = "edit";
    const my = ++turn;
    clear();
    const top = banner(me, home("#profile", t("acc.c.yourProfile"))),
      body = h("div", { class: "wrap pro__body" }, h("p", { class: "empty" }, t("acc.pro.getting")));
    top.card.classList.add("front--edit");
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
    const { over, el } = editor({
      mine,
      again,
      show: (d) =>
        top.show({
          ...mine.profile,
          badges: d.shown,
          pins: {
            pack: d.pack || undefined,
            scene: SCENES.includes(d.scene) ? d.scene : undefined,
            ...(d.shadow ? {} : { shadow: false }),
          },
        }),
      save: async (change) => (mine = await api("/people/me", { method: "PATCH", body: change })),
      done: () => (location.hash = "profile"),
    });
    top.say.replaceChildren(over);
    body.replaceWith(el);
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
          ...mixed(t("acc.pro.statsOffBody"), h("a", { class: "link", href: "#privacy" }, t("acc.pro.turnOn"))),
        );
  }

  // ---- somebody else's ----
  const nearOf = (id) => {
    const s = use.social() ?? {};
    return [...(s.friends ?? []), ...(s.incoming ?? []), ...(s.outgoing ?? [])].find((f) => f.id === id);
  };
  /** Whoever has this number, whatever name stands behind it in the address. */
  async function numbered(number, place) {
    here = "number";
    const my = ++turn,
      plain = (...kids) => box.replaceChildren(h("div", { class: "wrap pro__plain" }, ...kids));
    clear();
    // nobody's figure or name is shown until it is known whose they are
    plain(h("p", { class: "empty" }, t("acc.pro.gettingTheirs")));
    let p;
    try {
      p = (await api(`/people/number/${number}`)).profile;
    } catch (e) {
      if (my !== turn) return;
      if (e.status !== 404) return plain(failed(e, () => numbered(number, place)));
      use.title(t("lost.title"));
      return plain(nothing(t("lost.title"), t("acc.err.notPlayer")));
    }
    if (my === turn) await person(p.id, place, { number: Number(number), p });
  }
  /** `number`: the one their page was opened by, and `p` what the service said then. */
  async function person(id, place = "overview", { number, p } = {}) {
    here = id;
    const my = ++turn,
      close = nearOf(id),
      up = () => home("#friends", t("acc.c.part.friends"));
    clear();
    if (!p) {
      const waiting = banner({ id, name: close?.name ?? "" }, up());
      waiting.low(place !== "overview");
      box.replaceChildren(waiting.el, wrap(h("p", { class: "empty" }, t("acc.pro.gettingTheirs"))));
      try {
        p = (await api(`/people/${id}`)).profile;
      } catch (e) {
        if (my === turn) box.replaceChildren(waiting.el, wrap(failed(e, () => person(id, place, { number }))));
        return;
      }
      if (my !== turn) return;
      clear();
    }
    // Their page is at its number, however it was opened. A player who has none, since they are not on Portal, stays where they are.
    number = p.number ?? number;
    const base = Number.isInteger(number) ? profileAt({ number, name: p.name ?? close?.name }) : `#person/${id}`;
    if (!base.startsWith("#")) put(inside(base, place));
    const one = { id, number, name: p.name ?? close?.name ?? t("acc.c.aPlayer") },
      top = banner(one, up()),
      friend = p.relation === "friend" || (p.shown === false && close?.friendsSince != null),
      wrong = h("p", { class: "front__note", role: "alert" });
    use.title(one.name);
    const press = (label, run, cls = "btn") =>
      act(
        label,
        null,
        async () => {
          wrong.textContent = "";
          try {
            await run();
            await person(id, place, { number });
          } catch (e) {
            wrong.textContent = e.message;
          }
        },
        cls,
      );
    const asking =
        !friend && !use.social()?.outgoing?.some((o) => o.id === id)
          ? press(
              t("acc.pro.askFriends"),
              async () => {
                await api("/friends/requests", { method: "POST", body: { name: one.name } });
                await use.changed();
              },
              "btn btn--primary",
            )
          : null,
      following = (may) =>
        friend || !(p.follows || may)
          ? null
          : p.follows
            ? press(t("acc.friends.unfollow"), () => api(`/follows/${id}`, { method: "DELETE" }))
            : press(t("acc.pro.follow"), () => api(`/follows/${id}`, { method: "PUT" }));
    if (p.shown === false) {
      // without an account there is nobody who could have closed it
      const why = p.rest ? null : t("acc.pro.noneBody");
      top.show(p, why && hasWardrobe(p) ? h("p", { class: "front__sub" }, why) : null, about(p, { shut: true }), wrong);
      top.ways(p.rest ? [asking, friend ? use.write(id) : null, following(true), menu(one, friend, null)] : [menu(one, friend, null)]);
      return places(
        top,
        { ...p, name: one.name, relation: "none" },
        { self: false, id, shut: true },
        {
          base,
          open: place,
          front: (show) => ({
            main: some(shutBy(p, one.name) ?? nothing(t("acc.pro.none"), why), skinsOf(p, { few: 5, onAll: () => show("wardrobe") })),
            aside: some(badges(p)),
          }),
        },
      );
    }
    const doing = friend && close?.state && close.state !== "offline" ? use.say(close) : null;
    top.show(
      p,
      goesBy(p),
      wordsIn(p),
      doing
        ? h(
            "p",
            { class: "front__sub" },
            ...mixed(doing[1] ? t("acc.pro.doingMore") : t("acc.pro.doing"), h("strong", {}, doing[0]), doing[1]),
          )
        : null,
      about(p),
      wrong,
    );
    top.ways([
      asking,
      friend ? use.write(id) : null,
      p.comparing === "on" ? h("a", { class: "btn", href: `#compare/${id}` }, icon(scale), h("span", {}, t("acc.pro.compare"))) : null,
      following(p.mayFollow),
      menu(one, friend, p),
    ]);
    const u = {
        self: false,
        id,
        compare: p.comparing === "on" ? () => h("a", { class: "btn", href: `#compare/${id}` }, icon(scale), t("acc.pro.compare")) : null,
      },
      whole = { ...p, name: one.name };
    // who their friends are, where they show it: those you both know first
    const theirs = h("div", { class: "near" }),
      both = p.friends ?? [];
    const drawTheirs = (others = []) => {
      const all = [...both, ...others.filter((f) => !both.some((b) => b.id === f.id))].slice(0, 8);
      theirs.hidden = !all.length;
      if (all.length)
        theirs.replaceChildren(
          part(
            t("acc.c.part.friends"),
            both.length ? h("p", { class: "near__say" }, plural("acc.pro.inCommon", both.length)) : "",
            faces(all),
          ),
        );
    };
    drawTheirs();
    if (p.lists?.includes("friends"))
      api(`/people/${id}/people/friends`).then(
        (got) => my === turn && got.open !== false && drawTheirs((got.people ?? []).filter((f) => f.name && f.id !== me.id)),
        () => {},
      );
    places(top, whole, u, {
      base,
      open: place,
      front: (show) => {
        const all = (to) => act(t("acc.c.seeAll"), null, () => show(to), "link"),
          got = some(plays(p, { ...u, more: all("played") }), brief(p, all("stats")));
        return {
          main: some(shutBy(p, one.name), ...got),
          aside: some(around(numbers(p), links(p)), theirs),
          bare: got.length || hasWardrobe(p) || p.rest ? null : nothing(t("acc.pro.bare")),
        };
      },
    });
  }

  async function compare(id) {
    here = "compare";
    const my = ++turn,
      up = home(`#person/${id}`, nearOf(id)?.name ?? t("acc.c.back")),
      plain = (...kids) => box.replaceChildren(h("div", { class: "wrap head" }, h("div", { class: "head__over" }, up)), wrap(...kids));
    clear();
    plain(h("p", { class: "empty" }, t("acc.vs.getting")));
    let two;
    try {
      two = await api(`/compares/${id}`);
    } catch (e) {
      if (my === turn) plain(e.status === 404 ? nothing(t("acc.vs.not"), t("acc.err.comparing")) : failed(e, () => compare(id)));
      return;
    }
    if (my !== turn) return;
    up.lastChild.textContent = two.them.name;
    use.title(t("acc.vs.title", two.them.name));
    box.replaceChildren(...side(two, { figure, up }));
  }

  function menu(one, friend, p) {
    const top = h("summary", { class: "btn btn--icon", "aria-label": t("acc.c.moreFor", one.name) }, icon(more)),
      item = (label, run) => {
        const b = h("button", { type: "button" }, label);
        b.addEventListener("click", hold(b, run));
        return b;
      };
    const list = h(
        "div",
        { class: "more__menu" },
        item(t("acc.pro.copy"), async () => {
          top.closest("details").open = false;
          await copyLink(one, use.note);
        }),
        Number.isInteger(one.number)
          ? item(t("acc.pro.copyId"), async () => {
              top.closest("details").open = false;
              await copyId(one, use.note);
            })
          : null,
        friend
          ? item(t("acc.friends.remove"), async () => (await use.remove(one, top)) && person(one.id, undefined, { number: one.number }))
          : null,
        p && wrote(p) && !isStaff(p) ? item(t("acc.pro.report"), () => report(one, p, top)) : null,
        item(t("acc.friends.block"), async () => (await use.block(one, top)) && (location.hash = "#friends")),
      ),
      box = h("details", { class: "more" }, top, list);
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
    /** asks the service for yours once more */
    async again() {
      asking = null;
      await ready();
      return mine;
    },
    person,
    numbered,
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
