// What makes a profile somebody's own place: the skins they wore, their capes and earlier names, their guest book, and what
// they recommend. Wearing one of those skins and writing in a guest book happen in Portal itself; this page shows both.
import { ask, count, h, hold, icon } from "./_dom.js";
import { CAPES, bust, savePicture } from "./_figure.js";
import { face } from "./_face.js";
import { packs as lookUp, pic } from "./_packs.js";
import up from "../icons/thumbs-up.svg";
import down from "../icons/thumbs-down.svg";
import { dayAgo, dayOf, hoursLong, monthOf } from "./_life.js";

const WHY = [
  ["rude", "It is rude or hateful"],
  ["sexual", "It is sexual"],
  ["private", "It gives away somebody's private details"],
  ["pretending", "They pretend to be somebody else"],
  ["other", "Something else"],
];
/** Asks what is wrong with something, showing it once more. `send(why)` reports it. True once it went through. */
export function complain({ title, shown, after, send, back }) {
  const why = WHY.map(([k, label], i) =>
    h("label", { class: "pickone" }, h("input", { type: "radio", name: "why", value: k, checked: i === 0 }), h("span", {}, label)),
  );
  return ask({
    title,
    body: [shown, h("div", { role: "radiogroup", "aria-label": "What is wrong with it" }, why), after],
    yes: "Report",
    busy: "Sending",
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
  if (!skin.from) return "From earlier";
  // the year only where it is not this one: a row of skins is read at a glance
  const year = (ms) => new Date(ms).getFullYear() !== new Date().getFullYear(),
    say = (ms) =>
      rough
        ? monthOf(ms)
        : year(skin.from)
          ? dayOf(ms)
          : new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", timeZone: "UTC" }),
    [from, until] = [say(skin.from), skin.until ? say(skin.until) : ""];
  if (!until) return `Since ${from}`;
  return from === until ? (rough ? `In ${from}` : from) : `${from} to ${until}`;
}
/**
 * Everything they wore. A press puts it on the figure at the top. `figure()`: who stands there, `api`, `note(text)`,
 * `id`: whose it is.
 */
export function wardrobe(p, { self, figure, api, note, id }) {
  const rough = !self && p.relation === "none",
    whose = self ? "Your" : "Their",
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
        `${now ? "The skin they wear now" : `A skin, ${when}`}: put it on the figure`,
        bust({ skin: skin.hash, slim: skin.slim }),
        h("span", {}, now ? "Now" : when, skin.hidden ? h("small", {}, "Only you see it") : null),
      );
    b.addEventListener("click", () =>
      toggle(b, (on) => {
        figure()?.skin(on ? skin.hash : "", skin.slim);
        said.replaceChildren(
          ...(on
            ? [
                h("p", {}, now ? "The skin of today." : `${when}.`, " In Portal you can wear it or keep it in your wardrobe."),
                press("Save the picture", () => savePicture(skin.hash, `${p.name}-skin`)),
                self
                  ? ""
                  : press(
                      "Report",
                      async () => {
                        const sent = await complain({
                          title: `Report this skin of ${p.name}?`,
                          shown: h("div", { class: "looks__one" }, bust({ skin: skin.hash, slim: skin.slim })),
                          after: `The owner of Portal looks at every report. ${p.name} is not told about it.`,
                          send: (why) => api(`/people/${id}/skins/${skin.hash}/report`, { method: "POST", body: { why } }),
                          back: b,
                        });
                        if (sent) note("Thank you. The report is with Portal.");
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
  const capeSaid = h("p", { class: "capes__say", role: "status" }),
    capes = (p.capes ?? []).map((c) => {
      const b = button(
        "cape",
        `${c.name || "A cape"}: put it on the figure`,
        h("span", { class: "cape__cloth", style: `background-image:url("${CAPES}${encodeURIComponent(c.hash)}")` }),
        h("span", {}, c.name || "A cape"),
      );
      b.addEventListener("click", () =>
        toggle(b, (on) => {
          figure()?.cape(on ? c.hash : "");
          capeSaid.textContent = on
            ? `${self ? "You are" : `${p.name} is`} wearing ${c.name || "it"} in the picture. In the game nothing changes.`
            : "";
        }),
      );
      return b;
    });
  return [
    skins.length ? part(`${whose} skins`, h("div", { class: "looks" }, skins), said) : null,
    h(
      "div",
      { class: "two" },
      capes.length ? part(`${whose} capes`, h("div", { class: "capes" }, capes), capeSaid) : null,
      p.names?.length
        ? part(
            self ? "Names you had" : "Names they had",
            h(
              "ul",
              { class: "names" },
              p.names.map((n) =>
                h(
                  "li",
                  {},
                  h("strong", { class: "as-written" }, n.name),
                  h("small", {}, `until ${rough ? monthOf(n.until) : dayOf(n.until)}`),
                ),
              ),
            ),
          )
        : null,
    ),
  ].filter((one) => one?.childElementCount);
}
export const hasWardrobe = (p) => !!(p.skins?.length || p.capes?.length || p.names?.length);

// ---- the guest book ----
/** Lines friends left. Fills itself; stays away while the book is shut. `fresh`: how many lines you have not read yet. */
export function guestbook(p, { self, as = "", api, note, id, fresh = 0 }) {
  const box = h("section", { class: "part", hidden: true, "aria-label": "Guest book" });
  const show = (book) => {
    // yours is there for you whoever may see it; to others it only is once you let them in
    box.hidden = !book.open || (as && !p.guests);
    if (box.hidden) return;
    box.replaceChildren(
      ...[
        h("h2", {}, "Guest book", fresh ? h("small", {}, `${fresh} new`) : null),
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
                    h("small", {}, h("a", { class: "as-written", href: `#person/${line.by.id}` }, line.by.name), `, ${dayAgo(line.at)}`),
                  ),
                  as
                    ? null
                    : h(
                        "div",
                        { class: "book__go" },
                        line.mayRemove
                          ? press(
                              "Remove",
                              async () => show(await api(`/people/${id}/guests/${line.id}`, { method: "DELETE" })),
                              "book__act",
                            )
                          : null,
                        // your own line in their book is yours to take back, not to report
                        self || !line.mayRemove
                          ? press(
                              "Report",
                              async () => {
                                const sent = await complain({
                                  title: `Report what ${line.by.name} wrote?`,
                                  shown: quoted(line.words),
                                  after: self
                                    ? `The line goes from your page at once, and the owner of Portal reads the report. ${line.by.name} is not told about it.`
                                    : `The owner of Portal reads every report. ${line.by.name} is not told about it.`,
                                  send: (why) => api(`/people/${id}/guests/${line.id}/report`, { method: "POST", body: { why } }),
                                });
                                if (!sent) return;
                                note("Thank you. The report is with Portal.");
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
          book.lines.length ? "" : self ? "Nobody has written in it yet. " : "Nothing written yet. ",
          self ? "Friends write in it from Portal." : book.mayWrite ? "You can write in it from Portal." : "",
        ),
      ].filter(Boolean),
    );
  };
  // a service from before guest books, or one that is away: the page is whole without it
  api(`/people/${id}/guests${self && !as ? "?seen=1" : ""}`).then(show, () => {});
  return box;
}

// ---- what they recommend ----
const opinions = (n, yes) =>
  n === yes ? `Recommends ${yes}` : yes ? `Recommends ${yes}, doesn't recommend ${n - yes}` : `Doesn't recommend ${n}`;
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
      { type: "button", class: "votes__one", "aria-pressed": String(!!on), "aria-label": `${word}, ${n}`, title: word },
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
    box.replaceChildren(one(up, "Like", r.marked, r.helpful ?? 0, "helpful"), one(down, "Dislike", r.disliked, r.nays ?? 0, "disliked"));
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
            h("a", { href: one.href, target: "_blank", rel: "noopener noreferrer" }, one.title ?? `Something from ${one.site}`),
            h(
              "small",
              { class: r.answer > 1 ? null : "is-no" },
              [few ? "" : r.answer > 1 ? "Recommended" : "Not recommended", r.minutes >= 60 ? `${hoursLong(r.minutes * 60)} played` : ""]
                .filter(Boolean)
                .join(", "),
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
    few ? "Recommends" : opinions(all.length, yes.length),
    box,
    few && all.length > shown.length && onAll ? press("See all", onAll, "link part__go") : null,
  );
}
