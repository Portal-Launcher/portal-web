// Editing your own profile: what you type stands in the picture at the top as others will see it. The service holds every
// field to its size again; this page only says so earlier.
import { h, hold, icon } from "./_dom.js";
import { packs as lookUp, pic } from "./_packs.js";
import { sceneAt } from "./_account-profile.js";
import { accounts } from "./_account-links.js";
import { LIKES, SCENES } from "./_life.js";

const LONGEST = 300,
  LINES = 4,
  MOST_LIKES = 4;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const draftOf = ({ profile: p, pins }) => ({
  as: p.as ?? "",
  pronouns: p.pronouns ?? "",
  words: p.words ?? "",
  place: p.place ?? "",
  likes: p.likes ?? [],
  // the sites, in their order: who you are there is the service's to say
  links: (p.links ?? []).map((l) => l.site),
  pack: pins?.pack ?? "",
  scene: SCENES.includes(pins?.scene) ? pins.scene : "",
});
const SAID = {
  as: "the name you go by",
  pronouns: "your pronouns",
  words: "your description",
  place: "your location",
  likes: "what you like to do",
  links: "your links",
  pack: "the picture behind you",
  scene: "the picture behind you",
};
// Kept while you look at another part of the page, with what it was begun from: only what you changed yourself is yours to send.
let unsaved = null;
/** What you typed since `was`, put onto what the account has by now. `both`: what was changed there as well. */
function onto(typed, was, is) {
  const yours = Object.keys(was).filter((k) => !same(typed[k], was[k]));
  return {
    now: { ...structuredClone(is), ...Object.fromEntries(yours.map((k) => [k, typed[k]])) },
    both: yours.filter((k) => !same(was[k], is[k]) && !same(typed[k], is[k])),
  };
}
addEventListener("beforeunload", (e) => unsaved && e.preventDefault());

/**
 * `mine`: what the service says of you now. `show(draft)`: draws the picture. `again()`: asks the service once more, for
 * what was changed on another PC meanwhile. `save(change)`, then `done()`.
 */
export function editor({ mine, show, again, save, done }) {
  let before = draftOf(mine);
  const { now, both } = unsaved ? onto(unsaved.now, unsaved.before, before) : { now: structuredClone(before), both: [] },
    shut = mine.muted;
  let n = 0;
  const said = h("p", { class: "note-line", role: "status" }),
    ok = h("button", { class: "btn btn--primary btn--lg", type: "submit" }, "Save"),
    no = h("button", { class: "btn btn--lg", type: "button" }, "Cancel");
  const changed = () => {
    const changes = !same(now, before);
    unsaved = changes ? { now: structuredClone(now), before } : null;
    ok.disabled = !changes;
    said.textContent = "";
    show(now);
  };

  const warn = (keys) => {
    said.className = "note-line is-bad";
    said.textContent = `You also changed ${new Intl.ListFormat("en").format([...new Set(keys.map((k) => SAID[k]))])} somewhere else since. Save puts what is here in its place.`;
  };
  const group = (title, about, ...kids) =>
    h("section", { class: "set__part" }, h("div", {}, h("h2", {}, title), about ? h("p", {}, about) : null), h("div", {}, ...kids));
  const labelled = (label, field, more) => {
    field.id = `e-${n++}`;
    return h("div", { class: "ed__one" }, h("label", { for: field.id }, label), field, more);
  };
  const line = (key, label, most, placeholder) => {
    const f = h("input", { class: "field", type: "text", maxlength: most, autocomplete: "off", dir: "auto", placeholder, disabled: shut });
    f.value = now[key];
    f.addEventListener("input", () => ((now[key] = f.value.trim()), changed()));
    return labelled(label, f);
  };

  // ---- the description, with what is left of it ----
  const left = h("small", { class: "ed__left" }),
    words = h("textarea", { class: "field ed__words", rows: LINES, dir: "auto", disabled: shut });
  const measure = () => {
    const long = [...words.value.trim()].length,
      lines = words.value.split("\n").filter((l) => l.trim()).length,
      over = long > LONGEST || lines > LINES;
    left.textContent = lines > LINES ? `${lines} of ${LINES} lines` : `${long} of ${LONGEST}`;
    left.classList.toggle("is-bad", over);
    words.setAttribute("aria-invalid", over);
    return !over;
  };
  words.value = now.words;
  words.addEventListener("input", () => ((now.words = words.value.trim()), measure(), changed()));
  measure();

  // ---- what you like ----
  const likes = Object.entries(LIKES).map(([key, label]) => {
    const b = h("button", { class: "ed__like", type: "button", "aria-pressed": "false" }, label[0].toUpperCase() + label.slice(1));
    b.addEventListener("click", () => {
      const on = now.likes.includes(key);
      if (!on && now.likes.length >= MOST_LIKES) return;
      now.likes = Object.keys(LIKES).filter((k) => (k === key ? !on : now.likes.includes(k)));
      liked();
      changed();
    });
    return [key, b];
  });
  const liked = () => {
    for (const [key, b] of likes) {
      const on = now.likes.includes(key);
      b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-disabled", !on && now.likes.length >= MOST_LIKES);
    }
  };
  liked();

  // ---- links ----
  const links = accounts({
    mine,
    again,
    shown: now.links,
    change: (sites) => ((now.links = sites), changed()),
    // connected or taken off while this page is open: that is saved already, so it is no change of yours
    settle: (is, sites) => {
      before = { ...before, links: (is.profile.links ?? []).map((l) => l.site) };
      now.links = sites;
      changed();
    },
  });

  // ---- the picture behind you ----
  // from what you play first, then the places Portal painted
  const own = (mine.profile.packs ?? []).slice(0, 4),
    behind = h(
      "div",
      { class: "ed__packs", role: "radiogroup", "aria-label": "The picture behind you" },
      SCENES.map((name) => {
        const pick = h("input", {
          type: "radio",
          name: "pack",
          value: name,
          "aria-label": name[0].toUpperCase() + name.slice(1).replaceAll("-", " "),
        });
        pick.checked = now.scene === name;
        pick.addEventListener("change", () => ((now.scene = name), changed()));
        return h("label", { class: "ed__pack" }, pick, h("span", { class: "pack__pic" }, pic(sceneAt(name, true))));
      }),
    );
  if (own.length)
    lookUp(own.map((k) => k.key)).then((found) =>
      behind.prepend(
        ...own.map((k, i) => {
          const one = found.get(k.key),
            pick = h("input", { type: "radio", name: "pack", value: k.key });
          pick.checked = !now.scene && (now.pack ? now.pack === k.key : i === 0);
          pick.addEventListener("change", () => ((now.pack = k.key), (now.scene = ""), changed()));
          return h(
            "label",
            { class: "ed__pack" },
            pick,
            h(
              "span",
              { class: "pack__pic" },
              one?.small
                ? pic(one.small)
                : one?.icon
                  ? pic(one.icon)
                  : h("b", { "aria-hidden": "true" }, one?.title ?? one?.site ?? "A pack"),
            ),
            h("span", {}, one?.title ?? (one?.site ? `A pack from ${one.site}` : "A pack")),
          );
        }),
      ),
    );

  const form = h(
    "form",
    { class: "ed", novalidate: true },
    shut
      ? h("p", { class: "ed__shut" }, "You can't write on your profile at the moment. What you like and the picture can still be changed.")
      : null,
    group(
      "About you",
      "Your Minecraft name always stands above it.",
      h("div", { class: "ed__two" }, line("as", "Name you go by", 24, "Robin"), line("pronouns", "Pronouns", 20, "they/them")),
      labelled("Description", words, left),
      line("place", "Location", 40, "A city, a country or a server"),
    ),
    group(
      "What you like to do",
      `Pick up to ${MOST_LIKES}.`,
      h(
        "div",
        { class: "ed__likes" },
        likes.map(([, b]) => b),
      ),
    ),
    group("Links", "Accounts you signed in to, so everybody knows they are really yours.", links.el),
    group(
      "The picture behind you",
      own.length ? "From the packs you play most, or a place Portal painted." : "A place Portal painted.",
      behind,
    ),
    h("div", { class: "ed__bar" }, said, no, ok),
  );
  no.addEventListener("click", () => ((unsaved = null), done()));
  form.addEventListener(
    "submit",
    hold(ok, async (e) => {
      e?.preventDefault();
      if (!measure()) return words.focus();
      const next = structuredClone(now),
        { pack: _, scene: __, ...change } = Object.fromEntries(Object.entries(next).filter(([k, v]) => !same(v, before[k])));
      try {
        const latest = await again(),
          is = draftOf(latest),
          also = onto(next, before, is).both;
        // what you typed goes on top of theirs only once you know; the rest of the account stays as it is there
        if (also.length) {
          for (const k of also) before = { ...before, [k]: is[k] };
          changed();
          return warn(also);
        }
        if (next.pack !== before.pack || next.scene !== before.scene) change.pins = { ...latest.pins, pack: next.pack, scene: next.scene };
        await save(change);
        unsaved = null;
        done();
      } catch (err) {
        said.className = "note-line is-bad";
        said.textContent = err.message;
      }
    }),
  );
  // the button sends the form itself; without this a press on it would load the page again
  form.addEventListener("submit", (e) => e.preventDefault(), { capture: true });
  changed();
  if (both.length) warn(both);
  return form;
}
