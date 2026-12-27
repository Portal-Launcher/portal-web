// What makes a profile somebody's own place: the skins they wore, their capes and earlier names, the comments, and what
// they recommend. Wearing one of those skins and commenting happen in Portal itself; this page shows both.
import { ask, count, facts, h, hold, icon, letterOf } from "./_dom.js";
import { mixed, plural, t } from "./_say.js";
import { capeSays } from "./_capes.js";
import { choose } from "./_choose.js";
import { CAPES, bust, savePicture, stand } from "./_figure.js";
import { face } from "./_face.js";
import { packs as lookUp, pic } from "./_packs.js";
import up from "../icons/thumbs-up.svg";
import down from "../icons/thumbs-down.svg";
import turn from "../icons/refresh-cw.svg";
import { dayAgo, dayOf, hoursLong, monthOf, monthShort } from "./_life.js";

const WHY = [
  ["rude", t("acc.why.rude")],
  ["sexual", t("acc.why.sexual")],
  ["private", t("acc.why.private")],
  ["pretending", t("acc.why.pretending")],
  ["other", t("acc.why.else")],
];
/** Asks what is wrong with something, showing it once more. `send(why)` reports it. True once it went through. */
export function complain({ title, shown, after, send, back }) {
  const why = WHY.map(([k, label], i) =>
    h("label", { class: "pickone" }, h("input", { type: "radio", name: "why", value: k, checked: i === 0 }), h("span", {}, label)),
  );
  return ask({
    title,
    body: [shown, h("div", { role: "radiogroup", "aria-label": t("acc.why.what") }, why), after],
    yes: t("acc.c.report"),
    busy: t("acc.c.sending"),
    back,
    act: () => send(why.map((l) => l.firstChild).find((i) => i.checked).value),
  });
}
const quoted = (words) => h("blockquote", { class: "reported", dir: "auto" }, words);
const part = (title, ...kids) => h("section", { class: "part" }, h("h2", {}, title), ...kids);
const press = (label, run, cls = "btn btn--sm") => {
  const b = h("button", { class: cls, type: "button" }, label);
  b.addEventListener("click", hold(b, run));
  return b;
};

// ---- the wardrobe ----
/** When they wore it, by the month and as the launcher says it: a row of skins is read at a glance. */
export function worn(skin) {
  if (!skin.from) return t("acc.skin.older");
  if (!skin.until) return t("acc.c.since", monthShort(skin.from));
  if (monthOf(skin.from) === monthOf(skin.until)) return monthOf(skin.until);
  const until = new Date(skin.until).getUTCFullYear(),
    same = new Date(skin.from).getUTCFullYear() === until;
  // the year once where it is the same, and not at all while it is this one
  return t("acc.skin.fromTo", monthShort(skin.from, !same), monthShort(skin.until, !same || until !== new Date().getFullYear()));
}
const POSES = [
  ["stand", t("acc.stage.stand")],
  ["walk", t("acc.stage.walk")],
  ["wave", t("acc.stage.wave")],
];
/**
 * Everything they wore, beside a stage. A press puts a skin or a cape on whoever stands there, and both stay on together.
 * `keep(figure)`: stops it when the page is left, `behind(box)`: the picture they stand in, `api`, `note(text)`, `id`: whose
 * it is, `as`: seen as somebody else.
 */
export function wardrobe(p, { self, as = "", person, keep, behind, api, note, id }) {
  const fig = h("div", { class: "stage__fig fig" }),
    said = h("div", { class: "stage__on", role: "status" }),
    place = h("div", { class: "stage__place" }),
    figure = stand(fig, person, 1, { whole: true }),
    all = [],
    on = { look: null, cape: null };
  keep(figure);
  behind?.(place);

  // ---- the stage ----
  const poses = POSES.map(([, label]) => h("button", { type: "button", role: "radio" }, label)),
    around = h("button", { class: "btn btn--sm", type: "button", "aria-pressed": "false" }, icon(turn), t("acc.stage.turn"));
  choose(poses, (i) => figure.pose(POSES[i][0]))(0, true);
  const back = (now) => around.setAttribute("aria-pressed", String(now));
  around.addEventListener("click", () => {
    const now = around.getAttribute("aria-pressed") !== "true";
    back(now);
    figure.back(now);
  });
  /** What is on them now, and what can be done with it. */
  function wears() {
    const { look, cape } = on;
    said.replaceChildren(
      ...[
        look && h("strong", {}, look.now ? (self && !as ? t("acc.stage.now") : t("acc.stage.nowOf", p.name)) : look.when),
        cape &&
          h(
            "p",
            {},
            h("strong", {}, cape.title),
            cape.about ? h("span", {}, capeSays(cape.about)) : null,
            cape.players ? h("span", {}, plural("acc.cape.seen", cape.players, count(cape.players))) : null,
          ),
        look &&
          h(
            "div",
            { class: "stage__go" },
            press(t("acc.skin.save"), () => savePicture(look.skin.hash, `${p.name}-skin`)),
            // the one they wear is on every page about them: only an earlier one can be kept to oneself
            self && !as && !look.now ? hiding(look) : null,
            self || isStaff(p)
              ? null
              : press(t("acc.c.report"), async () => {
                  const sent = await complain({
                    title: t("acc.skin.report", p.name),
                    shown: h("div", { class: "looks__one" }, bust({ skin: look.skin.hash, slim: look.skin.slim })),
                    after: t("acc.c.reportAfter", p.name),
                    send: (why) => api(`/people/${id}/skins/${look.skin.hash}/report`, { method: "POST", body: { why } }),
                    back: look.b,
                  });
                  if (sent) note(t("acc.c.reported"));
                }),
          ),
      ].filter(Boolean),
    );
  }
  const off = (skin) => !!(skin.hidden || skin.off);
  /** Keeping an earlier skin from everybody else, and showing it again. */
  function hiding(look) {
    return press(off(look.skin) ? t("acc.c.show") : t("acc.c.hide"), async () => {
      const now = !off(look.skin);
      try {
        await api("/people/me", { method: "PATCH", body: { [now ? "hideSkin" : "showSkin"]: look.skin.hash } });
      } catch (e) {
        return note(e.message);
      }
      look.skin.hidden = false;
      look.skin.off = now;
      look.b.replaceChildren(...lookIn(look));
      wears();
      said.querySelector("button:last-child")?.focus({ preventScroll: true });
    });
  }
  const stage = h(
    "div",
    { class: "stage" },
    h("div", { class: "stage__in night" }, place, fig, said),
    h("div", { class: "stage__how" }, h("div", { class: "seg", role: "radiogroup", "aria-label": t("acc.stage.pose") }, poses), around),
    self && !as ? h("p", { class: "book__how" }, t("acc.stage.only")) : null,
  );
  /** A press puts it on them, and a second one takes it off. */
  const button = (kind, one, label, ...kids) => {
    const b = h("button", { class: kind, type: "button", "aria-pressed": "false", "aria-label": label }, ...kids);
    one.b = b;
    all.push([kind, b]);
    b.addEventListener("click", () => {
      const now = b.getAttribute("aria-pressed") !== "true";
      for (const [k, o] of all) if (k === kind) o.setAttribute("aria-pressed", String(o === b && now));
      on[kind] = now ? one : null;
      if (kind === "look") figure.skin(now ? one.skin.hash : "", one.skin.slim);
      else (figure.cape(now ? one.hash : ""), back(now));
      wears();
      // whoever pressed far down the page would not see what it did
      if (stage.getBoundingClientRect().bottom < 200)
        stage.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    return b;
  };

  // ---- skins, the latest first ----
  let now0 = null;
  const lookIn = ({ skin, when, now }) => [
    bust({ skin: skin.hash, slim: skin.slim }, "", { whole: true }),
    h("span", {}, now ? t("acc.skin.now") : when, off(skin) ? h("small", {}, t("acc.skin.onlyYou")) : null),
  ];
  const looks = (p.skins ?? []).map((skin, i) => {
    const one = { skin, when: worn(skin), now: i === 0 && !!skin.from && !skin.until };
    if (one.now) now0 = one;
    return button("look", one, one.now ? t("acc.skin.putNow") : t("acc.skin.put", one.when), ...lookIn(one));
  });
  // who stands there wears this one already
  if (now0) (now0.b.setAttribute("aria-pressed", "true"), (on.look = now0), wears());
  // ---- names: each with the day they changed to it, and yours with a way to hide it from everybody else ----
  const names = h("ul", { class: "names" });
  const line = (n) => {
    const li = named(n);
    if (self && !as) {
      const b = press(
        n.off ? t("acc.c.show") : t("acc.c.hide"),
        async () => {
          try {
            await api("/people/me", { method: "PATCH", body: { [n.off ? "showName" : "hideName"]: n.name } });
          } catch (e) {
            return note(e.message);
          }
          n.off = !n.off;
          const next = line(n);
          li.replaceWith(next);
          next.querySelector("button").focus();
        },
        "btn btn--sm btn--quiet",
      );
      b.setAttribute("aria-label", n.off ? t("acc.c.showIt", n.name) : t("acc.c.hideIt", n.name));
      li.append(b);
    }
    return li;
  };
  names.append(...(p.names ?? []).map(line));
  // ---- capes ----
  const capes = (p.capes ?? []).map((c) => {
    const title = c.name || t("acc.cape.unknown");
    return button(
      "cape",
      { hash: c.hash, title, about: c.about, players: c.players },
      t("acc.cape.put", title),
      h("span", { class: "cape__cloth", style: `background-image:url("${CAPES}${encodeURIComponent(c.hash)}")` }),
      h("span", {}, title),
    );
  });
  return h(
    "div",
    { class: "dress" },
    stage,
    h(
      "div",
      { class: "dress__all" },
      looks.length
        ? part(
            t("acc.skin.title"),
            h("div", { class: "looks" }, looks),
            self && !as ? h("p", { class: "book__how" }, t("acc.skin.how")) : null,
          )
        : null,
      capes.length ? part(t("acc.cape.title"), h("div", { class: "capes" }, capes)) : null,
      p.names?.length ? part(t("acc.names.title"), names, self && !as ? h("p", { class: "book__how" }, t("acc.names.how")) : null) : null,
    ),
  );
}
/** A previous name and the day they changed to it. */
const named = (n) =>
  h(
    "li",
    { class: n.off ? "is-off" : null },
    h("strong", { class: "as-written" }, n.name),
    n.off ? h("small", {}, t("acc.names.hidden")) : n.since ? h("small", {}, dayOf(n.since)) : null,
  );
/** Their latest previous names, to read, on the first page of a profile. They are hidden and shown in the wardrobe. */
export const namesOf = (p, { few, onAll }) =>
  p.names?.length
    ? part(
        t("acc.names.title"),
        h("ul", { class: "names" }, p.names.slice(0, few).map(named)),
        p.names.length > few ? press(t("acc.c.showAll", count(p.names.length)), onAll, "link part__go") : null,
      )
    : null;
/** Their latest skins, to look at, on the first page of a profile that shows little else. The rest is in the wardrobe. */
export const skinsOf = (p, { few, onAll }) =>
  p.skins?.length
    ? part(
        t("acc.skin.title"),
        h(
          "ul",
          { class: "looks" },
          p.skins
            .slice(0, few)
            .map((skin, i) =>
              h(
                "li",
                { class: "look is-still" },
                bust({ skin: skin.hash, slim: skin.slim }, "", { whole: true }),
                h("span", {}, i === 0 && skin.from && !skin.until ? t("acc.skin.now") : worn(skin)),
              ),
            ),
        ),
        p.skins.length > few ? press(t("acc.c.showAll", count(p.skins.length)), onAll, "link part__go") : null,
      )
    : null;
/** Portal's own staff, whom nobody reports. */
export const isStaff = (who) => (who.badges ?? []).some((one) => (one.id ?? one) === "staff");
export const hasWardrobe = (p) => !!(p.skins?.length || p.capes?.length || p.names?.length);

// ---- comments ----
/** Comments friends left. Fills itself; stays away while they are turned off. `fresh`: how many you have not read yet, `few`: how many to show at first, `off`: you keep comments to yourself. */
export function guestbook(p, { self, as = "", api, note, id, fresh = 0, few = 4, off = false }) {
  const box = h("section", { class: "part", hidden: true, "aria-label": t("acc.c.part.guests") });
  // One comment with its answers under it, the oldest first. The service leaves out an answer whose comment is gone.
  const said = (book, line) => {
    const under = line.to ? [] : book.lines.filter((one) => one.to === line.id).reverse();
    return h(
      "li",
      {},
      h("a", { class: "book__who", href: `#person/${line.by.id}`, tabindex: -1, "aria-hidden": "true" }, face(line.by, "s")),
      h(
        "div",
        {},
        h("p", { class: "book__words", dir: "auto" }, line.words),
        h(
          "small",
          {},
          ...mixed(t("acc.c.facts"), h("a", { class: "as-written", href: `#person/${line.by.id}` }, line.by.name), dayAgo(line.at)),
        ),
      ),
      as
        ? null
        : h(
            "div",
            { class: "book__go" },
            line.mayRemove
              ? press(t("acc.c.delete"), async () => show(await api(`/people/${id}/guests/${line.id}`, { method: "DELETE" })), "book__act")
              : null,
            // your own comment is yours to delete, not to report. Nobody reports Portal's own staff
            (self ? line.by.id !== id : !line.mayRemove) && !isStaff(line.by)
              ? press(
                  t("acc.c.report"),
                  async () => {
                    const sent = await complain({
                      title: t("acc.book.report", line.by.name),
                      shown: quoted(line.words),
                      after: self ? t("acc.book.reportMine", line.by.name) : t("acc.book.reportAfter", line.by.name),
                      send: (why) => api(`/people/${id}/guests/${line.id}/report`, { method: "POST", body: { why } }),
                    });
                    if (!sent) return;
                    note(t("acc.c.reported"));
                    show(await api(`/people/${id}/guests`));
                  },
                  "book__act",
                )
              : null,
          ),
      under.length
        ? h(
            "ul",
            { class: "book book--under" },
            under.map((one) => said(book, one)),
          )
        : null,
    );
  };
  const show = (book) => {
    // yours is there for you whoever may see it; to others it only is once you let them in
    box.hidden = !book.open || (as && !p.guests);
    if (box.hidden) return;
    const all = book.lines.filter((line) => !line.to);
    box.replaceChildren(
      ...[
        h("h2", {}, t("acc.c.part.guests"), fresh ? h("small", {}, t("acc.c.nNew", count(fresh))) : null),
        book.lines.length
          ? h(
              "ul",
              { class: "book" },
              all.slice(0, few).map((line) => said(book, line)),
            )
          : null,
        all.length > few ? press(t("acc.c.showAll", count(all.length)), () => ((few = Infinity), show(book)), "link part__go") : null,
        h(
          "p",
          { class: "book__how" },
          // asked of your own setting: a service from before answers never says that you may comment on your own page
          off
            ? t("acc.book.off")
            : [book.lines.length ? "" : t("acc.book.none"), book.mayWrite ? (self ? t("acc.book.bothCan") : t("acc.book.youCan")) : ""]
                .filter(Boolean)
                .join(" "),
        ),
      ].filter(Boolean),
    );
  };
  // a service from before comments, or one that is away: the page is whole without it
  api(`/people/${id}/guests${as ? "" : "?seen=1"}`).then(show, () => {});
  return box;
}

// ---- what they recommend ----
// what was on the screen for a second is counted for its writer, once, and without a word about who looked
const looked = new Set();
let waiting = [],
  sending = 0;
function counted(api, li, id) {
  if (!("IntersectionObserver" in window) || looked.has(id)) return;
  let timer = 0;
  const eyes = new IntersectionObserver(
    ([it]) => {
      clearTimeout(timer);
      if (!it.isIntersecting) return;
      timer = setTimeout(() => {
        eyes.disconnect();
        if (looked.has(id) || document.hidden) return;
        looked.add(id);
        waiting.push(id);
        clearTimeout(sending);
        sending = setTimeout(() => {
          const ids = waiting;
          waiting = [];
          api("/reviews/seen", { method: "POST", body: { ids } }).catch(() => {});
        }, 4000);
      }, 1000);
    },
    { threshold: 0.6 },
  );
  eyes.observe(li);
}
/** Liking and disliking what somebody wrote. One of the two, or neither. */
function votes(r, { api, note }) {
  const box = h("span", { class: "votes" });
  const one = (svg, word, on, n, path) => {
    const b = h(
      "button",
      { type: "button", class: "votes__one", "aria-pressed": String(!!on), "aria-label": facts(word, count(n)), title: word },
      icon(svg),
      n ? count(n) : "",
    );
    b.addEventListener(
      "click",
      hold(b, async () => {
        try {
          const got = await api(`/reviews/${r.id}/${path}`, { method: on ? "DELETE" : "PUT" });
          Object.assign(r, { helpful: got.helpful, nays: got.nays ?? 0, marked: got.marked, disliked: got.disliked });
          draw();
          box.children[path === "helpful" ? 0 : 1].focus();
        } catch (e) {
          note(e.message);
        }
      }),
    );
    return b;
  };
  const draw = () =>
    box.replaceChildren(
      one(up, t("acc.rev.like"), r.marked, r.helpful ?? 0, "helpful"),
      one(down, t("acc.rev.dislike"), r.disliked, r.nays ?? 0, "disliked"),
    );
  draw();
  return box;
}
/** How many they recommend, and how many not. */
export const sumOf = (all) => {
  const yes = all.filter((r) => r.answer > 1).length,
    no = all.length - yes;
  return !no ? t("acc.rev.sumYes", count(yes)) : !yes ? t("acc.rev.sumNo", count(no)) : t("acc.rev.sumBoth", count(yes), count(no));
};
/** The icon of what is written about, its name, whether it is recommended, and what else there is to say in one line. */
export const reviewTop = (one, r, ...said) =>
  h(
    "div",
    { class: "rev__top" },
    h("span", { class: "recs__pic" }, one.icon ? pic(one.icon) : h("b", { "aria-hidden": "true" }, letterOf(one.title ?? one.site))),
    h(
      "div",
      {},
      h(
        "h3",
        {},
        h("a", { href: one.href, target: "_blank", rel: "noopener noreferrer" }, one.title ?? t("acc.c.somethingFrom", one.site)),
      ),
      h(
        "p",
        { class: "rev__facts" },
        h(
          "span",
          { class: `rev__said${r.answer > 1 ? "" : " is-no"}` },
          icon(r.answer > 1 ? up : down),
          r.answer > 1 ? t("acc.rev.yes") : t("acc.rev.no"),
        ),
        h("span", {}, facts(...said)),
      ),
    ),
  );
/** Cards in two columns, each filled on its own, so no short one leaves a hole under it. In one where there is no room for two. */
export function inColumns(box, cards) {
  const size = (li) => 5 + Math.ceil(li.textContent.length / 60);
  let now = 0;
  const lay = (n) => {
    if (n === now) return;
    now = n;
    const had = box.contains(document.activeElement) ? document.activeElement : null,
      lists = Array.from({ length: n }, () => h("ul", {})),
      full = lists.map(() => 0);
    for (const li of cards) {
      const at = full.indexOf(Math.min(...full));
      lists[at].append(li);
      full[at] += size(li);
    }
    box.replaceChildren(...lists);
    had?.focus({ preventScroll: true });
  };
  const fits = (wide) => (wide >= 700 && cards.length > 1 ? 2 : 1);
  lay(fits(Math.min(innerWidth - 48, 1360)));
  new ResizeObserver(([it]) => it.contentRect.width && requestAnimationFrame(() => lay(fits(it.contentRect.width)))).observe(box);
}
/** `few`: only what they recommend, that many at most, their own words first. `use`: { api, note } where the reader is not the writer. */
export function reviews(all, { few = 0, onAll = null, use = null } = {}) {
  const yes = all.filter((r) => r.answer > 1),
    shown = few ? [...yes.filter((r) => r.words), ...yes.filter((r) => !r.words)].slice(0, few) : all;
  if (!shown.length) return null;
  const box = h("div", { class: "revs__all", "aria-busy": "true" });
  lookUp(shown.map((r) => r.project)).then((found) => {
    box.removeAttribute("aria-busy");
    inColumns(
      box,
      shown.map((r) => {
        const li = h(
          "li",
          { class: `rev box${few ? " is-few" : ""}` },
          reviewTop(found.get(r.project), r, r.minutes >= 60 ? plural("acc.rev.hoursPlayed", Math.floor(r.minutes / 60)) : ""),
          r.words ? h("p", { class: "rev__words", dir: "auto" }, r.words) : null,
          use && r.words ? votes(r, use) : null,
        );
        if (use) counted(use.api, li, r.id);
        return li;
      }),
    );
  });
  return h(
    "section",
    { class: "part" },
    h(
      "div",
      { class: "part__top" },
      h("h2", {}, few ? t("acc.rev.recommends") : sumOf(all)),
      few && all.length > shown.length && onAll ? press(t("acc.c.seeAll"), onAll, "link") : null,
    ),
    box,
  );
}
