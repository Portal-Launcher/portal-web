// Editing your own profile, where it stands: the words are typed in the picture itself, and what you choose shows in it at
// once. The service holds every field to its size again; this page only says so earlier.
import { h, hold, icon } from "./_dom.js";
import { listed, t } from "./_say.js";
import { packs as lookUp, pic } from "./_packs.js";
import { sceneAt } from "./_scenes.js";
import { art } from "./_badges.js";
import { accounts } from "./_account-links.js";
import { SCENES, badgeOf } from "./_life.js";

const LONGEST = 300,
  LINES = 4,
  WORN = 5;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** The badges somebody can choose from: the staff one always shows and is not one of them. */
const choices = (mine) => (mine.badges ?? []).filter((b) => b.id !== "staff");
const wornOf = (mine) => {
  const have = choices(mine);
  return (mine.pins?.badges?.filter((id) => have.some((b) => b.id === id)) ?? have.filter((b) => b.on).map((b) => b.id)).slice(0, WORN);
};
const draftOf = (mine) => {
  const { profile: p, pins } = mine;
  return {
    as: p.as ?? "",
    pronouns: p.pronouns ?? "",
    words: p.words ?? "",
    place: p.place ?? "",
    // the sites, in their order: who you are there is the service's to say
    links: (p.links ?? []).map((l) => l.site),
    pack: pins?.pack ?? "",
    scene: SCENES.includes(pins?.scene) ? pins.scene : "",
    shadow: pins?.shadow !== false,
    badges: wornOf(mine),
  };
};
const SAID = {
  as: t("acc.edit.itAs"),
  pronouns: t("acc.edit.itPronouns"),
  words: t("acc.edit.itWords"),
  place: t("acc.edit.itPlace"),
  links: t("acc.edit.itLinks"),
  pack: t("acc.edit.itBackground"),
  scene: t("acc.edit.itBackground"),
  shadow: t("acc.edit.itBackground"),
  badges: t("acc.edit.itBadges"),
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
const FORM = "edit-profile";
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
 * what was changed on another PC meanwhile. `save(change)`, then `done()`. Gives `over`, the fields for the picture, and
 * `el`, what stands below it.
 */
export function editor({ mine, show, again, save, done }) {
  let before = draftOf(mine);
  const { now, both } = unsaved ? onto(unsaved.now, unsaved.before, before) : { now: structuredClone(before), both: [] },
    shut = mine.muted;
  let n = 0;
  const said = h("p", { class: "note-line", role: "status" }),
    ok = h("button", { class: "btn btn--primary btn--lg", type: "submit", form: FORM }, t("acc.c.save")),
    no = h("button", { class: "btn btn--lg", type: "button" }, t("acc.c.cancel"));
  const changed = () => {
    const changes = !same(now, before);
    unsaved = changes ? { now: structuredClone(now), before } : null;
    ok.disabled = !changes;
    said.textContent = "";
    show({
      ...now,
      shown: [
        ...(mine.badges ?? []).filter((b) => b.id === "staff"),
        ...now.badges.map((id) => mine.badges.find((b) => b.id === id)).filter(Boolean),
      ],
    });
  };

  const warn = (keys) => {
    said.className = "note-line is-bad";
    said.textContent = t("acc.edit.both", listed([...new Set(keys.map((k) => SAID[k]))]));
  };
  const group = (title, about, ...kids) =>
    h("section", { class: "part" }, h("h2", {}, title), about ? h("p", { class: "part__about" }, about) : null, ...kids);
  const labelled = (label, field, more) => {
    field.id = `e-${n++}`;
    return h("div", { class: "ed__one" }, h("label", { for: field.id }, label), field, more);
  };
  const line = (key, label, most, placeholder) => {
    const f = h("input", {
      ...{ class: "field", type: "text", form: FORM, maxlength: most, autocomplete: "off" },
      ...{ dir: "auto", placeholder, disabled: shut },
    });
    f.value = now[key];
    f.addEventListener("input", () => ((now[key] = f.value.trim()), changed()));
    return labelled(label, f);
  };

  // ---- the description, with what is left of it ----
  const left = h("small", { class: "ed__left" }),
    words = h("textarea", { class: "field ed__words", form: FORM, rows: 2, dir: "auto", disabled: shut });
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
    few: true,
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
      { class: "ed__packs", role: "radiogroup", tabindex: -1, "aria-label": t("acc.edit.background") },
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

  // six are enough to begin with
  const rest = h("button", { class: "link ed__rest", type: "button" }, t("acc.c.showAll", SCENES.length + own.length));
  rest.addEventListener("click", () => {
    behind.classList.add("is-all");
    rest.remove();
    behind.children[6]?.querySelector("input")?.focus();
  });

  const shade = h("button", {
    class: "switch",
    type: "button",
    role: "switch",
    "aria-labelledby": "e-shade",
    "aria-checked": String(now.shadow),
  });
  shade.addEventListener("click", () => {
    now.shadow = !now.shadow;
    shade.setAttribute("aria-checked", String(now.shadow));
    changed();
  });

  // ---- badges: a press puts one on or takes it off, and the order of the presses is the order they stand in ----
  const have = choices(mine),
    worn = h("ul", { class: "ed__badges" }),
    full = h("p", { class: "note-line", role: "status" });
  const drawBadges = (focus) => {
    const order = [
      ...now.badges.map((id) => have.find((b) => b.id === id)).filter(Boolean),
      ...have.filter((b) => !now.badges.includes(b.id)),
    ];
    worn.replaceChildren(
      ...order.map((b) => {
        const on = now.badges.includes(b.id),
          press = h(
            "button",
            { type: "button", "aria-pressed": String(on) },
            art(b.id, 56, "", b.n),
            h("span", {}, badgeOf(b.id, b.n).name),
          );
        press.addEventListener("click", () => {
          if (!on && now.badges.length >= WORN) return void (full.textContent = t("acc.edit.badgesFull", WORN));
          full.textContent = "";
          now.badges = on ? now.badges.filter((id) => id !== b.id) : [...now.badges, b.id];
          drawBadges(b.id);
          changed();
        });
        if (b.id === focus) queueMicrotask(() => press.focus({ preventScroll: true }));
        return h("li", {}, press);
      }),
    );
  };
  drawBadges();

  const over = h(
    "div",
    { class: "ed__over" },
    shut ? h("p", { class: "ed__shut" }, t("acc.edit.shut")) : null,
    h(
      "div",
      { class: "ed__two" },
      line("as", t("acc.edit.nickname"), 24, t("acc.edit.nicknameEg")),
      line("pronouns", t("acc.edit.pronouns"), 20, t("acc.edit.pronounsEg")),
    ),
    labelled(t("acc.c.part.words"), words, left),
  );
  const form = h(
    "form",
    { class: "ed", id: FORM, novalidate: true },
    h(
      "div",
      { class: "wrap ed__cols" },
      h(
        "div",
        {},
        group(
          t("acc.edit.background"),
          own.length ? t("acc.edit.backgroundBody") : t("acc.edit.sceneBody"),
          behind,
          rest,
          h(
            "div",
            { class: "opt" },
            h("div", {}, h("strong", { id: "e-shade" }, t("acc.edit.shadow")), h("span", {}, t("acc.edit.shadowBody"))),
            shade,
          ),
        ),
        have.length ? group(t("acc.c.part.badges"), t("acc.edit.badgesBody", WORN), worn, full) : null,
      ),
      h(
        "div",
        {},
        group(t("acc.pro.aboutTitle"), null, line("place", t("acc.c.part.place"), 40, t("acc.edit.placeEg"))),
        group(
          t("acc.set.accounts"),
          t("acc.edit.linksBody"),
          links.el,
          h("a", { class: "link part__go", href: "#accounts" }, t("acc.edit.connect")),
        ),
      ),
    ),
    h("div", { class: "ed__bar" }, h("div", { class: "wrap" }, said, no, ok)),
  );
  no.addEventListener("click", () => ((unsaved = null), done()));
  form.addEventListener(
    "submit",
    hold(ok, async (e) => {
      e?.preventDefault();
      if (!measure()) return words.focus();
      const next = structuredClone(now),
        {
          pack: _,
          scene: __,
          shadow: ___,
          badges: ____,
          ...change
        } = Object.fromEntries(Object.entries(next).filter(([k, v]) => !same(v, before[k])));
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
        const { pack, scene, shadow, badges } = next;
        if (
          !same({ pack, scene, shadow, badges }, { pack: before.pack, scene: before.scene, shadow: before.shadow, badges: before.badges })
        )
          change.pins = { ...latest.pins, pack, scene, shadow, ...(same(badges, before.badges) ? {} : { badges }) };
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
  return { over, el: form };
}
