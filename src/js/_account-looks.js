// What makes a profile somebody's own place: the skins they wore, their capes and earlier names, the comments, and what
// they recommend. Wearing one of those skins and commenting happen in Portal itself; this page shows both.
import { ask, count, facts, h, hold, icon } from "./_dom.js";
import { mixed, plural, region, t } from "./_say.js";
import { capeSays } from "./_capes.js";
import { CAPES, bust, savePicture } from "./_figure.js";
import { face } from "./_face.js";
import { packs as lookUp, pic } from "./_packs.js";
import up from "../icons/thumbs-up.svg";
import down from "../icons/thumbs-down.svg";
import { dayAgo, dayOf, hoursLong, monthOf } from "./_life.js";

const WHY = [
  ["rude", t("acc.why.rude")],
  ["sexual", t("acc.why.sexual")],
  ["private", t("acc.why.private")],
  ["pretending", t("acc.why.pretending")],
  ["other", t("acc.why.other")],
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
/** When they wore it, as exactly as the service says it to this reader. */
export function worn(skin, rough) {
  if (!skin.from) return t("acc.skin.earlier");
  // the year only where it is not this one: a row of skins is read at a glance
  const year = (ms) => new Date(ms).getFullYear() !== new Date().getFullYear(),
    say = (ms) =>
      rough
        ? monthOf(ms)
        : year(skin.from)
          ? dayOf(ms)
          : new Date(ms).toLocaleDateString(region(), { day: "numeric", month: "short", timeZone: "UTC" }),
    [from, until] = [say(skin.from), skin.until ? say(skin.until) : ""];
  if (!until) return t("acc.c.since", from);
  return from === until ? (rough ? t("acc.skin.in", from) : from) : t("acc.skin.fromTo", from, until);
}
/**
 * Everything they wore. A press puts it on the figure at the top. `figure()`: who stands there, `api`, `note(text)`,
 * `id`: whose it is, `as`: seen as somebody else.
 */
export function wardrobe(p, { self, as = "", figure, api, note, id }) {
  // strangers get the month of a skin, not the day
  const rough = as === "everyone" || (!self && p.relation === "none"),
    all = [],
    said = h("div", { class: "looks__say", role: "status" });
  const toggle = (b, on) => {
    const now = b.getAttribute("aria-pressed") !== "true";
    for (const o of all) if (o.dataset.kind === b.dataset.kind) o.setAttribute("aria-pressed", String(o === b && now));
    on(now);
    // whoever pressed far down the page would not see what it did
    const top = document.querySelector(".fig");
    if (now && top && top.getBoundingClientRect().bottom < 160)
      top.closest(".front").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const button = (kind, label, ...kids) => {
    const b = h("button", { class: kind, type: "button", "aria-pressed": "false", "aria-label": label, "data-kind": kind }, ...kids);
    all.push(b);
    return b;
  };

  const skins = (p.skins ?? []).map((skin, i) => {
    const when = worn(skin, rough),
      now = i === 0 && skin.from && !skin.until,
      b = button(
        "look",
        now ? t("acc.skin.putNow") : t("acc.skin.put", when),
        bust({ skin: skin.hash, slim: skin.slim }),
        h("span", {}, now ? t("acc.skin.now") : when, skin.hidden || skin.off ? h("small", {}, t("acc.skin.onlyYou")) : null),
      );
    b.addEventListener("click", () =>
      toggle(b, (on) => {
        figure()?.skin(on ? skin.hash : "", skin.slim);
        said.replaceChildren(
          ...(on
            ? [
                h("p", {}, now ? t("acc.skin.current") : t("acc.skin.worn", when)),
                press(t("acc.skin.save"), () => savePicture(skin.hash, `${p.name}-skin`)),
                self || isStaff(p)
                  ? ""
                  : press(
                      t("acc.c.report"),
                      async () => {
                        const sent = await complain({
                          title: t("acc.skin.report", p.name),
                          shown: h("div", { class: "looks__one" }, bust({ skin: skin.hash, slim: skin.slim })),
                          after: t("acc.c.reportAfter", p.name),
                          send: (why) => api(`/people/${id}/skins/${skin.hash}/report`, { method: "POST", body: { why } }),
                          back: b,
                        });
                        if (sent) note(t("acc.c.reported"));
                      },
                      "btn btn--sm btn--quiet",
                    ),
              ]
            : []),
        );
      }),
    );
    return b;
  });
  // each with the day they changed to it, and yours with a way to hide it from everybody else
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
  const capeSaid = h("p", { class: "capes__say", role: "status" }),
    capes = (p.capes ?? []).map((c) => {
      const name = c.name || t("acc.cape.unknown");
      const b = button(
        "cape",
        t("acc.cape.put", name),
        h("span", { class: "cape__cloth", style: `background-image:url("${CAPES}${encodeURIComponent(c.hash)}")` }),
        h("span", {}, name),
      );
      b.addEventListener("click", () =>
        toggle(b, (on) => {
          figure()?.cape(on ? c.hash : "");
          capeSaid.textContent = !on ? "" : c.about ? t("acc.cape.about", name, capeSays(c.about)) : name;
        }),
      );
      return b;
    });
  return [
    skins.length ? part(self ? t("acc.skin.yours") : t("acc.skin.theirs"), h("div", { class: "looks" }, skins), said) : null,
    h(
      "div",
      { class: "two" },
      capes.length ? part(self ? t("acc.cape.yours") : t("acc.cape.theirs"), h("div", { class: "capes" }, capes), capeSaid) : null,
      p.names?.length ? part(t("acc.names.title"), names, self && !as ? h("p", { class: "book__how" }, t("acc.names.how")) : null) : null,
    ),
  ].filter((one) => one?.childElementCount);
}
/** A previous name and the day they changed to it. */
const named = (n) =>
  h(
    "li",
    { class: n.off ? "is-off" : null },
    h("strong", { class: "as-written" }, n.name),
    n.off ? h("small", {}, t("acc.names.hidden")) : n.since ? h("small", {}, dayOf(n.since)) : null,
  );
/** Their previous names, to read, on the first page of a profile. They are hidden and shown in the wardrobe. */
export const namesOf = (p) => (p.names?.length ? part(t("acc.names.title"), h("ul", { class: "names" }, p.names.map(named))) : null);
/** Portal's own staff, whom nobody reports. */
export const isStaff = (who) => (who.badges ?? []).some((one) => (one.id ?? one) === "staff");
export const hasWardrobe = (p) => !!(p.skins?.length || p.capes?.length || p.names?.length);

// ---- comments ----
/** Comments friends left. Fills itself; stays away while they are turned off. `fresh`: how many you have not read yet. */
export function guestbook(p, { self, as = "", api, note, id, fresh = 0 }) {
  const box = h("section", { class: "part", hidden: true, "aria-label": t("acc.c.part.guests") });
  const show = (book) => {
    // yours is there for you whoever may see it; to others it only is once you let them in
    box.hidden = !book.open || (as && !p.guests);
    if (box.hidden) return;
    box.replaceChildren(
      ...[
        h("h2", {}, t("acc.c.part.guests"), fresh ? h("small", {}, t("acc.c.nNew", count(fresh))) : null),
        book.lines.length
          ? h(
              "ul",
              { class: "book" },
              book.lines.map((line) =>
                h(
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
                      ...mixed(
                        t("acc.c.facts"),
                        h("a", { class: "as-written", href: `#person/${line.by.id}` }, line.by.name),
                        dayAgo(line.at),
                      ),
                    ),
                  ),
                  as
                    ? null
                    : h(
                        "div",
                        { class: "book__go" },
                        line.mayRemove
                          ? press(
                              t("acc.c.delete"),
                              async () => show(await api(`/people/${id}/guests/${line.id}`, { method: "DELETE" })),
                              "book__act",
                            )
                          : null,
                        // your own comment is yours to delete, not to report. Nobody reports Portal's own staff
                        (self || !line.mayRemove) && !isStaff(line.by)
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
                ),
              ),
            )
          : null,
        h(
          "p",
          { class: "book__how" },
          book.lines.length ? "" : `${t("acc.book.none")} `,
          self ? t("acc.book.friendsCan") : book.mayWrite ? t("acc.book.youCan") : "",
        ),
      ].filter(Boolean),
    );
  };
  // a service from before comments, or one that is away: the page is whole without it
  api(`/people/${id}/guests${self && !as ? "?seen=1" : ""}`).then(show, () => {});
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
/** `few`: only what they recommend, three at most, their own words first. `use`: { api, note } where the reader is not the writer. */
export function reviews(all, { few = false, onAll = null, use = null } = {}) {
  const yes = all.filter((r) => r.answer > 1),
    shown = few ? [...yes.filter((r) => r.words), ...yes.filter((r) => !r.words)].slice(0, 3) : all;
  if (!shown.length) return null;
  const box = h("ul", { class: few ? "recs recs--few" : "recs", "aria-busy": "true" });
  lookUp(shown.map((r) => r.project)).then((found) => {
    box.removeAttribute("aria-busy");
    box.replaceChildren(
      ...shown.map((r) => {
        const one = found.get(r.project);
        const li = h(
          "li",
          {},
          h("span", { class: "recs__pic" }, one.icon ? pic(one.icon) : h("b", { "aria-hidden": "true" }, (one.title ?? one.site)[0])),
          h(
            "div",
            {},
            h("a", { href: one.href, target: "_blank", rel: "noopener noreferrer" }, one.title ?? t("acc.c.somethingFrom", one.site)),
            h(
              "small",
              { class: r.answer > 1 ? null : "is-no" },
              facts(
                few ? "" : r.answer > 1 ? t("acc.rev.yes") : t("acc.rev.no"),
                r.minutes >= 60 ? plural("acc.rev.hoursPlayed", Math.floor(r.minutes / 60)) : "",
              ),
            ),
            r.words ? h("p", { dir: "auto" }, r.words) : null,
            use && r.words ? votes(r, use) : null,
          ),
        );
        if (use) counted(use.api, li, r.id);
        return li;
      }),
    );
  });
  return part(
    few ? t("acc.rev.recommends") : t("acc.nav.reviews"),
    box,
    few && all.length > shown.length && onAll ? press(t("acc.c.seeAll"), onAll, "link part__go") : null,
  );
}
