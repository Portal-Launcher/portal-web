// Editing your own profile: what you type stands in the picture at the top as others will see it. The service holds every
// field to its size again; this page only says so earlier.
import { h, hold, icon } from "./_dom.js";
import { listed, t } from "./_say.js";
import { packs as lookUp, pic } from "./_packs.js";
import { sceneAt } from "./_account-profile.js";
import { accounts } from "./_account-links.js";
import { SCENES } from "./_life.js";

const LONGEST = 300,
  LINES = 4;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const draftOf = ({ profile: p, pins }) => ({
  as: p.as ?? "",
  pronouns: p.pronouns ?? "",
  words: p.words ?? "",
  place: p.place ?? "",
  // the sites, in their order: who you are there is the service's to say
  links: (p.links ?? []).map((l) => l.site),
  pack: pins?.pack ?? "",
  scene: SCENES.includes(pins?.scene) ? pins.scene : "",
});
const SAID = {
  as: t("acc.edit.itAs"),
  pronouns: t("acc.edit.itPronouns"),
  words: t("acc.edit.itWords"),
  place: t("acc.edit.itPlace"),
  links: t("acc.edit.itLinks"),
  pack: t("acc.edit.itBackground"),
  scene: t("acc.edit.itBackground"),
};
const PLACES = {
  "river-dusk": t("acc.scene.riverDusk"),
  "meadow-noon": t("acc.scene.meadowNoon"),
  "amethyst-cave": t("acc.scene.amethystCave"),
  "red-canyon": t("acc.scene.redCanyon"),
  "snow-peaks": t("acc.scene.snowPeaks"),
  "autumn-morning": t("acc.scene.autumnMorning"),
  "glowing-reef": t("acc.scene.glowingReef"),
  "village-evening": t("acc.scene.villageEvening"),
  "ember-hall": t("acc.scene.emberHall"),
  "cherry-spring": t("acc.scene.cherrySpring"),
  "desert-night": t("acc.scene.desertNight"),
  "blue-fungus": t("acc.scene.blueFungus"),
  "brass-works": t("acc.scene.brassWorks"),
  "hollow-woods": t("acc.scene.hollowWoods"),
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
    ok = h("button", { class: "btn btn--primary btn--lg", type: "submit" }, t("acc.c.save")),
    no = h("button", { class: "btn btn--lg", type: "button" }, t("acc.c.cancel"));
  const changed = () => {
    const changes = !same(now, before);
    unsaved = changes ? { now: structuredClone(now), before } : null;
    ok.disabled = !changes;
    said.textContent = "";
    show(now);
  };

  const warn = (keys) => {
    said.className = "note-line is-bad";
    said.textContent = t("acc.edit.both", listed([...new Set(keys.map((k) => SAID[k]))]));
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
    left.textContent = lines > LINES ? t("acc.edit.lines", lines, LINES) : t("acc.edit.letters", long, LONGEST);
    left.classList.toggle("is-bad", over);
    words.setAttribute("aria-invalid", over);
    return !over;
  };
  words.value = now.words;
  words.addEventListener("input", () => ((now.words = words.value.trim()), measure(), changed()));
  measure();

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

  // ---- the background ----
  // from what you play first, then the places Portal painted
  const own = (mine.profile.packs ?? []).slice(0, 4),
    behind = h(
      "div",
      { class: "ed__packs", role: "radiogroup", "aria-label": t("acc.edit.background") },
      SCENES.map((name) => {
        const pick = h("input", {
          type: "radio",
          name: "pack",
          value: name,
          "aria-label": PLACES[name],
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
                  : h("b", { "aria-hidden": "true" }, one?.title ?? one?.site ?? t("acc.edit.aPack")),
            ),
            h("span", {}, one?.title ?? (one?.site ? t("acc.c.packFrom", one.site) : t("acc.edit.aPack"))),
          );
        }),
      ),
    );

  const form = h(
    "form",
    { class: "ed", novalidate: true },
    shut ? h("p", { class: "ed__shut" }, t("acc.edit.shut")) : null,
    group(
      t("acc.pro.aboutYou"),
      t("acc.edit.aboutBody"),
      h(
        "div",
        { class: "ed__two" },
        line("as", t("acc.edit.nickname"), 24, t("acc.edit.nicknameEg")),
        line("pronouns", t("acc.edit.pronouns"), 20, t("acc.edit.pronounsEg")),
      ),
      labelled(t("acc.c.part.words"), words, left),
      line("place", t("acc.c.part.place"), 40, t("acc.edit.placeEg")),
    ),
    group(t("acc.c.part.links"), t("acc.edit.linksBody"), links.el),
    group(t("acc.edit.background"), own.length ? t("acc.edit.backgroundBody") : t("acc.edit.sceneBody"), behind),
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
