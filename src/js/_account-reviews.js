// Your reviews: what you wrote, how often it was read and what others think of it, to change or delete here.
// Writing a new one happens in the launcher, which knows how long you played.
import { ask, facts, failed, h, hold, icon } from "./_dom.js";
import { mixed, plural, t } from "./_say.js";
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
  exploration: t("acc.tag.exploration"),
  quests: t("acc.tag.quests"),
  story: t("acc.tag.story"),
  tech: t("acc.tag.tech"),
  magic: t("acc.tag.magic"),
  building: t("acc.tag.building"),
  combat: t("acc.tag.combat"),
  farming: t("acc.tag.farming"),
  hard: t("acc.tag.hard"),
  relaxed: t("acc.tag.relaxed"),
  "long-lasting": t("acc.tag.longLasting"),
  "good-together": t("acc.tag.goodTogether"),
  "good-alone": t("acc.tag.goodAlone"),
  beautiful: t("acc.tag.beautiful"),
  sounds: t("acc.tag.sounds"),
  atmosphere: t("acc.tag.atmosphere"),
  faithful: t("acc.tag.faithful"),
  natural: t("acc.tag.natural"),
  dramatic: t("acc.tag.dramatic"),
  "runs-well": t("acc.tag.runsWell"),
  heavy: t("acc.tag.heavy"),
  "easy-start": t("acc.tag.easyStart"),
  "needs-time": t("acc.tag.needsTime"),
  "many-options": t("acc.tag.manyOptions"),
  essential: t("acc.tag.essential"),
  unfinished: t("acc.tag.unfinished"),
  buggy: t("acc.tag.buggy"),
};
const FOR = {
  modpack: "exploration quests story tech magic building combat hard relaxed long-lasting good-together good-alone runs-well heavy buggy",
  mod: "essential exploration building combat farming tech magic beautiful easy-start needs-time many-options runs-well heavy unfinished buggy",
  shader: "beautiful natural dramatic atmosphere faithful many-options runs-well heavy buggy",
  resourcepack: "beautiful faithful atmosphere building sounds runs-well heavy unfinished buggy",
  datapack: "exploration building combat hard relaxed faithful good-together easy-start runs-well unfinished buggy",
};
const WHO = { everyone: t("acc.c.everyone"), friends: t("acc.c.part.friends"), nobody: t("acc.rev.onlyMe") };
const played = (minutes) => (minutes < 60 ? t("acc.rev.playedUnder") : plural("acc.rev.played", Math.floor(minutes / 60)));
const MOST = 3,
  LETTERS = 1000;

export function mine(box, { api, note }) {
  let all = [],
    found = new Map(),
    turn = 0;
  const top = (...more) => h("header", { class: "part__top" }, h("h2", { id: "h-reviews", tabindex: "-1" }, t("acc.rev.yours")), ...more);
  const nameOf = (r) => found.get(r.project)?.title ?? t("acc.c.somethingFrom", found.get(r.project)?.site ?? "Modrinth");

  /** What others made of it. What nobody could have seen has no numbers. */
  const impressions = (r) => {
    const one = (svg, n, words) => h("span", { class: "rev__n" }, icon(svg), ...mixed(words(n), h("b", {}, count(n))));
    return h(
      "div",
      { class: "rev__made" },
      r.audience === "everyone" ? one(eye, r.seen ?? 0, (n) => plural("acc.rev.views", n, "%1")) : null,
      r.audience === "nobody"
        ? h("span", { class: "rev__n" }, t("acc.rev.onlyYou"))
        : one(up, r.helpful ?? 0, (n) => plural("acc.rev.likes", n, "%1")),
      r.audience === "nobody" ? null : one(down, r.nays ?? 0, (n) => plural("acc.rev.dislikes", n, "%1")),
      // counting them would say which friend looked
      r.audience === "friends" ? h("span", { class: "rev__n" }, t("acc.rev.noViews")) : null,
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
      "aria-label": t("acc.rev.your"),
      placeholder: t("acc.rev.what"),
    });
    words.value = now.words;
    words.addEventListener("input", () => (now.words = words.value));
    const tags = h(
      "div",
      { class: "rev__tags", role: "group", "aria-label": t("acc.rev.tags", MOST) },
      ...(FOR[r.kind] ?? FOR.datapack).split(" ").map((key) => {
        const b = h("button", { type: "button", class: "ed__like", "aria-pressed": String(now.tags.includes(key)) }, TAGS[key]);
        b.addEventListener("click", () => {
          if (!now.tags.includes(key) && now.tags.length >= MOST) return noteOn(said, t("acc.rev.tagsFull", MOST), "bad");
          now.tags = now.tags.includes(key) ? now.tags.filter((k) => k !== key) : [...now.tags, key];
          b.setAttribute("aria-pressed", String(now.tags.includes(key)));
          noteOn(said, "");
        });
        return b;
      }),
    );
    const ok = h("button", { class: "btn btn--primary", type: "submit" }, t("acc.c.save"));
    const form = h(
      "form",
      { class: "rev__form" },
      radios(
        t("acc.rev.answer"),
        [
          [now.answer > 1 ? now.answer : 3, t("acc.rev.doYes"), up],
          [1, t("acc.rev.doNo"), down],
        ],
        now.answer,
        (k) => (now.answer = k),
      ),
      words,
      h("div", { class: "rev__who" }, h("span", {}, t("acc.rev.tags", MOST)), tags),
      h(
        "div",
        { class: "rev__who" },
        h("span", {}, t("acc.rev.who")),
        radios(t("acc.rev.who"), Object.entries(WHO), now.audience, (k) => (now.audience = k)),
      ),
      said,
      h(
        "div",
        { class: "card__go" },
        ok,
        act(t("acc.c.cancel"), null, () => (draw(r, li), li.querySelector("[data-edit]")?.focus())),
      ),
    );
    form.addEventListener("submit", (e) => e.preventDefault());
    form.addEventListener(
      "submit",
      hold(ok, async () => {
        try {
          const got = await api(`/reviews/${r.id}`, { method: "PATCH", body: now });
          Object.assign(r, { seen: undefined, nays: 0 }, got.review ?? now);
          note(t("acc.rev.saved"));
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
        h("h3", {}, one.href ? h("a", { href: one.href, target: "_blank", rel: "noopener noreferrer" }, nameOf(r)) : nameOf(r)),
        h("small", {}, facts(played(r.minutes), r.version && t("acc.rev.version", r.version), ago(r.changed || r.at))),
      ),
      // while it is changed, the buttons below say it
      says
        ? h(
            "span",
            { class: `rev__said${r.answer > 1 ? "" : " is-no"}` },
            icon(r.answer > 1 ? up : down),
            r.answer > 1 ? t("acc.rev.yes") : t("acc.rev.no"),
          )
        : null,
    );
  };
  function draw(r, li) {
    const edit = act(t("acc.c.edit"), pencil, () => changing(r, li), "btn btn--sm btn--ghost", t("acc.c.editIt", nameOf(r)));
    edit.dataset.edit = "";
    li.replaceChildren(
      head(r),
      r.words ? h("p", { class: "rev__words", dir: "auto" }, r.words) : null,
      r.tags?.length ? h("p", { class: "rev__fits" }, facts(r.tags.map((key) => TAGS[key]))) : null,
      r.hidden ? h("p", { class: "cur__warn" }, t("acc.rev.hidden")) : null,
      r.reply
        ? h("blockquote", { class: "rev__reply", dir: "auto" }, h("small", {}, t("acc.rev.reply", ago(r.reply.at))), r.reply.words)
        : null,
      h(
        "div",
        { class: "rev__foot" },
        impressions(r),
        h(
          "div",
          { class: "rev__acts" },
          h("small", {}, r.audience === "everyone" ? t("acc.rev.forEveryone") : r.audience === "friends" ? t("acc.rev.forFriends") : ""),
          edit,
          act(
            t("acc.c.delete"),
            gone,
            async () => {
              const sure = await ask({
                title: t("acc.rev.deleteAsk", nameOf(r)),
                body: t("acc.rev.deleteBody"),
                yes: t("acc.c.delete"),
                danger: true,
                act: () => api(`/reviews/${r.id}`, { method: "DELETE" }),
              });
              if (!sure) return;
              note(t("acc.rev.deleted"));
              await open();
              box.querySelector("h2")?.focus({ preventScroll: true });
            },
            "btn btn--sm btn--ghost",
            t("acc.c.deleteIt", nameOf(r)),
          ),
        ),
      ),
    );
    for (const kid of [...li.childNodes]) if (kid.nodeType === 3) kid.remove();
  }
  async function open() {
    const my = ++turn;
    if (!all.length) box.replaceChildren(top(), h("p", { class: "gate__busy" }, h("span", { class: "spin" }), t("acc.rev.getting")));
    try {
      const got = await api("/reviews/mine");
      if (my !== turn) return;
      all = got.reviews;
    } catch (e) {
      return void (my === turn && box.replaceChildren(top(), failed(e, open)));
    }
    found = await packs(all.map((r) => r.project));
    if (my !== turn) return;
    if (!all.length)
      return box.replaceChildren(top(), h("div", { class: "nothing" }, h("h3", {}, t("acc.rev.none")), h("p", {}, t("acc.rev.noneBody"))));
    const sum = (key) => all.reduce((n, r) => n + (r[key] ?? 0), 0),
      seen = sum("seen"),
      liked = sum("helpful");
    box.replaceChildren(
      top(
        h(
          "p",
          { class: "part__by" },
          facts(plural("acc.rev.n", all.length), seen && plural("acc.rev.views", seen), liked && plural("acc.rev.likes", liked)),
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
