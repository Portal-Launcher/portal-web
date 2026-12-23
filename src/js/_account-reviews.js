// Your reviews: what you wrote, how often it was read and what others think of it, to change or delete here.
// Writing a new one happens in the launcher, which knows how long you played.
import { ask, failed, h, hold, icon } from "./_dom.js";
import { act, note as noteOn } from "./_account-kit.js";
import { packs, pic } from "./_packs.js";
import { choose } from "./_choose.js";
import { ago, count } from "./_dom.js";
import up from "../icons/thumbs-up.svg";
import down from "../icons/thumbs-down.svg";
import eye from "../icons/eye.svg";
import pencil from "../icons/pencil.svg";
import gone from "../icons/trash-2.svg";

// the launcher's own words (ReviewWords.js)
export const TAGS = {
  exploration: "Exploration",
  quests: "Quests",
  story: "Story",
  tech: "Tech",
  magic: "Magic",
  building: "Building",
  combat: "Combat",
  farming: "Farming",
  hard: "Hard",
  relaxed: "Relaxed",
  "long-lasting": "Lasts for months",
  "good-together": "Good with friends",
  "good-alone": "Good alone",
  beautiful: "Beautiful",
  sounds: "Great sounds",
  atmosphere: "Atmosphere",
  faithful: "Close to vanilla",
  natural: "Natural light",
  dramatic: "Dramatic",
  "runs-well": "Runs well",
  heavy: "Needs a strong PC",
  "easy-start": "Easy to start",
  "needs-time": "Takes time to learn",
  "many-options": "Lots of settings",
  essential: "Can't play without it",
  unfinished: "Feels unfinished",
  buggy: "Crashes or bugs",
};
const FOR = {
  modpack: "exploration quests story tech magic building combat hard relaxed long-lasting good-together good-alone runs-well heavy buggy",
  mod: "essential exploration building combat farming tech magic beautiful easy-start needs-time many-options runs-well heavy unfinished buggy",
  shader: "beautiful natural dramatic atmosphere faithful many-options runs-well heavy buggy",
  resourcepack: "beautiful faithful atmosphere building sounds runs-well heavy unfinished buggy",
  datapack: "exploration building combat hard relaxed faithful good-together easy-start runs-well unfinished buggy",
};
const WHO = { everyone: "Everyone", friends: "Friends", nobody: "Only me" };
const played = (minutes) =>
  minutes < 60 ? "Played under an hour" : `Played ${count(Math.floor(minutes / 60))} ${minutes < 120 ? "hour" : "hours"}`;
const MOST = 3,
  LETTERS = 1000;

export function mine(box, { api, note }) {
  let all = [],
    found = new Map(),
    turn = 0;
  const top = (...more) => h("header", { class: "me__top" }, h("h1", { id: "h-reviews", tabindex: "-1" }, "Your reviews"), ...more);
  const nameOf = (r) => found.get(r.project)?.title ?? `Something from ${found.get(r.project)?.site ?? "Modrinth"}`;

  /** What others made of it. What nobody could have seen has no numbers. */
  const impressions = (r) => {
    const one = (svg, n, word, words) => h("span", { class: "rev__n" }, icon(svg), h("b", {}, count(n)), n === 1 ? word : words);
    return h(
      "div",
      { class: "rev__made" },
      r.audience === "everyone" ? one(eye, r.seen ?? 0, "view", "views") : null,
      r.audience === "nobody" ? h("span", { class: "rev__n" }, "Only you can read it") : one(up, r.helpful ?? 0, "like", "likes"),
      r.audience === "nobody" ? null : one(down, r.nays ?? 0, "dislike", "dislikes"),
      // counting them would say which friend looked
      r.audience === "friends" ? h("span", { class: "rev__n" }, "Views are only counted when everyone can read it") : null,
    );
  };

  function changing(r, li) {
    const now = {
      answer: r.answer > 1 ? (r.answer === 2 ? 2 : 3) : 1,
      words: r.words ?? "",
      tags: [...(r.tags ?? [])],
      audience: r.audience,
    };
    const said = h("p", { class: "note-line", role: "status" });
    const radios = (label, options, value, run) => {
      const bs = options.map(([, name, svg]) =>
        h("button", { type: "button", role: "radio", class: "rev__pick" }, svg ? icon(svg) : null, name),
      );
      choose(bs, (i) => run(options[i][0]))(
        options.findIndex(([k]) => k === value),
        true,
      );
      return h("div", { class: "rev__picks", role: "radiogroup", "aria-label": label }, ...bs);
    };
    const words = h("textarea", {
      class: "field cur__text",
      rows: 5,
      maxlength: LETTERS,
      "aria-label": "Your words",
      placeholder: "What is it like to play?",
    });
    words.value = now.words;
    words.addEventListener("input", () => (now.words = words.value));
    const tags = h(
      "div",
      { class: "rev__tags", role: "group", "aria-label": `What fits it, up to ${MOST}` },
      ...(FOR[r.kind] ?? FOR.datapack).split(" ").map((key) => {
        const b = h("button", { type: "button", class: "ed__like", "aria-pressed": String(now.tags.includes(key)) }, TAGS[key]);
        b.addEventListener("click", () => {
          if (!now.tags.includes(key) && now.tags.length >= MOST) return noteOn(said, `Up to ${MOST}. Take one away first.`, "bad");
          now.tags = now.tags.includes(key) ? now.tags.filter((k) => k !== key) : [...now.tags, key];
          b.setAttribute("aria-pressed", String(now.tags.includes(key)));
          noteOn(said, "");
        });
        return b;
      }),
    );
    const ok = h("button", { class: "btn btn--primary", type: "submit" }, "Save");
    const form = h(
      "form",
      { class: "rev__form" },
      radios(
        "Your answer",
        [
          [now.answer > 1 ? now.answer : 3, "Recommend", up],
          [1, "Don't recommend", down],
        ],
        now.answer,
        (k) => (now.answer = k),
      ),
      words,
      h("div", { class: "rev__who" }, h("span", {}, `What fits it, up to ${MOST}`), tags),
      h(
        "div",
        { class: "rev__who" },
        h("span", {}, "Who can read it"),
        radios("Who can read it", Object.entries(WHO), now.audience, (k) => (now.audience = k)),
      ),
      said,
      h(
        "div",
        { class: "card__go" },
        ok,
        act("Cancel", null, () => (draw(r, li), li.querySelector("[data-edit]")?.focus())),
      ),
    );
    form.addEventListener("submit", (e) => e.preventDefault());
    form.addEventListener(
      "submit",
      hold(ok, async () => {
        try {
          const got = await api(`/reviews/${r.id}`, { method: "PATCH", body: now });
          Object.assign(r, { seen: undefined, nays: 0 }, got.review ?? now);
          note("Your review is saved.");
          await open();
          box.querySelector(`[data-review="${r.id}"] [data-edit]`)?.focus();
        } catch (e) {
          noteOn(said, e.message, "bad");
        }
      }),
    );
    li.replaceChildren(head(r, false), form);
    words.focus();
  }
  const head = (r, says = true) => {
    const one = found.get(r.project) ?? { site: "Modrinth" };
    return h(
      "div",
      { class: "rev__top" },
      h("span", { class: "recs__pic" }, one.icon ? pic(one.icon) : h("b", { "aria-hidden": "true" }, nameOf(r)[0])),
      h(
        "div",
        {},
        h("h2", {}, one.href ? h("a", { href: one.href, target: "_blank", rel: "noopener noreferrer" }, nameOf(r)) : nameOf(r)),
        h("small", {}, [played(r.minutes), r.version && `version ${r.version}`, ago(r.changed || r.at)].filter(Boolean).join(", ")),
      ),
      // while it is changed, the buttons below say it
      says
        ? h(
            "span",
            { class: `rev__said${r.answer > 1 ? "" : " is-no"}` },
            icon(r.answer > 1 ? up : down),
            r.answer > 1 ? "Recommended" : "Not recommended",
          )
        : null,
    );
  };
  function draw(r, li) {
    const edit = act("Edit", pencil, () => changing(r, li), "btn btn--sm btn--ghost", nameOf(r));
    edit.dataset.edit = "";
    li.replaceChildren(
      head(r),
      r.words ? h("p", { class: "rev__words", dir: "auto" }, r.words) : null,
      r.tags?.length
        ? h(
            "p",
            { class: "rev__fits" },
            r.tags
              .map((t) => TAGS[t])
              .filter(Boolean)
              .join(", "),
          )
        : null,
      r.hidden ? h("p", { class: "cur__warn" }, "Hidden from others while reports about it are looked at.") : null,
      r.reply
        ? h("blockquote", { class: "rev__reply", dir: "auto" }, h("small", {}, `The maker answered ${ago(r.reply.at)}`), r.reply.words)
        : null,
      h(
        "div",
        { class: "rev__foot" },
        impressions(r),
        h(
          "div",
          { class: "rev__acts" },
          h("small", {}, r.audience === "everyone" ? "Everyone can read it" : r.audience === "friends" ? "Friends can read it" : ""),
          edit,
          act(
            "Delete",
            gone,
            async () => {
              const sure = await ask({
                title: `Delete your review of ${nameOf(r)}?`,
                body: "Your answer, your words and the likes on it go for good.",
                yes: "Delete",
                danger: true,
                act: () => api(`/reviews/${r.id}`, { method: "DELETE" }),
              });
              if (!sure) return;
              note("Your review is deleted.");
              await open();
              box.querySelector("h1")?.focus({ preventScroll: true });
            },
            "btn btn--sm btn--ghost",
            nameOf(r),
          ),
        ),
      ),
    );
    for (const kid of [...li.childNodes]) if (kid.nodeType === 3) kid.remove();
  }
  async function open() {
    const t = ++turn;
    if (!all.length) box.replaceChildren(top(), h("p", { class: "gate__busy" }, h("span", { class: "spin" }), "Getting your reviews"));
    try {
      const got = await api("/reviews/mine");
      if (t !== turn) return;
      all = got.reviews;
    } catch (e) {
      return void (t === turn && box.replaceChildren(top(), failed(e, open)));
    }
    found = await packs(all.map((r) => r.project));
    if (t !== turn) return;
    if (!all.length)
      return box.replaceChildren(
        top(),
        h(
          "div",
          { class: "nothing" },
          h("h2", {}, "You haven't written a review yet"),
          h(
            "p",
            {},
            "Open a mod or a modpack you have played for a while on Discover, in the launcher, and say what you think of it. Your reviews are listed here, with their views, likes and dislikes.",
          ),
        ),
      );
    const sum = (key) => all.reduce((n, r) => n + (r[key] ?? 0), 0),
      seen = sum("seen"),
      liked = sum("helpful");
    box.replaceChildren(
      top(
        h(
          "p",
          { class: "fr__say" },
          [
            `${count(all.length)} ${all.length === 1 ? "review" : "reviews"}`,
            seen && `${count(seen)} ${seen === 1 ? "view" : "views"}`,
            liked && `${count(liked)} ${liked === 1 ? "like" : "likes"}`,
          ]
            .filter(Boolean)
            .join(", "),
        ),
      ),
      h(
        "ul",
        { class: "revs__all" },
        ...all.map((r) => {
          const li = h("li", { class: "rev", "data-review": r.id });
          draw(r, li);
          return li;
        }),
      ),
    );
  }
  return { open };
}
