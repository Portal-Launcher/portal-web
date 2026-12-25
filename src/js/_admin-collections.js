// Collections on the admin page: every one there is, open for changes, what was reported, and the weeks: what is out now,
// drawing it again, and special weeks with collections somebody chose.
import { ask, clock, h, icon } from "./_dom.js";
import { act } from "./_account-kit.js";
import { gallery, line } from "./_account-collections.js";
import { editor } from "./_collections.js";
import { KIND, known, learn, opened, poster, smallOf } from "./_poster.js";
import { pic } from "./_packs.js";
import { sorting } from "./_sort.js";
import { LEFT, and, commas, flow, range, written } from "./_admin-kit.js";
import { plural, t } from "./_say.js";
import plus from "../icons/plus.svg";

const DAY = 864e5;
// these answers are said beside the button that was pressed, so not over the page as well
const BESIDE = [400, 403, 404, 409, 413, 429];
// what was chosen for a week and not saved, by its week: kept while another part of the page is open
const plans = new Map();
addEventListener("beforeunload", (e) => plans.size && e.preventDefault());
const WHYS = {
  rude: t("adm.why.rude"),
  sexual: t("adm.why.sexual"),
  spam: t("adm.why.spam"),
  private: t("adm.why.gives"),
  pretending: t("adm.why.pretending"),
  other: t("adm.other"),
};
/** "December 21 – 27", or "December 28 – January 3" */
const spanOf = (week) =>
  range(week, new Date(Date.parse(`${week}T12:00:00Z`) + 6 * DAY).toISOString().slice(0, 10), {
    ...{ day: "numeric", month: "long", timeZone: "UTC" },
  });
const REMOVE = t("adm.remove"),
  RANDOM = t("adm.week.random"),
  OTHERS = t("adm.week.others"),
  UNSAVED = t("adm.week.unsaved"),
  STAR = t("adm.week.star"),
  FILL = t("adm.week.fill"),
  ALL = "#discover/collections";
const byline = (one) => one.by && t("adm.disc.by", one.by.name);
// a button that says more to a screen reader than there is room for
const saying = (button, label) => (button.setAttribute("aria-label", label), button);

const chosenOf = (n) => plural("adm.week.chosen", n);
const aboutWeek = (week) => {
  if (!week.special) return t("adm.week.about.random");
  const name = week.title || t("adm.week.about.special");
  return week.fill
    ? t("adm.week.about.fill", name)
    : t("adm.week.about.chosen", name);
};
const NEW = t("adm.cols.new");

export function collections({ call, me, reload, counted }) {
  let got = null;
  const read = async () => {
    got = await call("/admin/collections");
    learn(
      got.collections
        .flatMap((one) => one.first)
        .filter((it) => it.title)
        .map(({ kind, ...it }) => it),
    );
    counted(new Set(got.reports.map((r) => r.collection)).size);
    return got;
  };
  const card = (name, about, ...kids) => h("section", { class: "card" }, h("h2", {}, name), about ? h("p", {}, about) : null, ...kids);
  const byId = (id) => got.collections.find((one) => one.id === id);

  // ---- reported ----
  function reported() {
    const by = Map.groupBy
      ? Map.groupBy(got.reports, (r) => r.collection)
      : got.reports.reduce((m, r) => m.set(r.collection, [...(m.get(r.collection) ?? []), r]), new Map());
    if (!by.size) return null;
    return card(
      t("adm.cols.reported"),
      t("adm.cols.reported.about"),
      ...[...by].map(([id, reports]) => {
        const one = byId(id);
        if (!one) return null;
        const decide = (what, sure) => async () => {
          const send = () => call(`/admin/collections/${id}`, { method: "PATCH", body: { what, changed: one.changed } });
          if (sure ? await ask({ ...sure, danger: true, act: send }) : (await send(), true)) reload();
        };
        const name = one.by?.name;
        return h(
          "div",
          { class: "colrep" },
          line(one, one.deleted ? null : `#discover/collections/${id}`),
          one.deleted
            ? h("p", { class: "muted fine" }, t("adm.cols.deleted", name || t("adm.cols.maker")))
            : null,
          h(
            "ul",
            { class: "pick__reports" },
            ...reports.map((r) =>
              h(
                "li",
                {},
                h("strong", {}, WHYS[r.why] ?? r.why),
                " ",
                t("adm.review.by", r.by.name || LEFT, clock(r.at)),
                one.deleted || r.version !== one.changed
                  ? h("blockquote", { class: "pick__words" }, h("small", {}, t("adm.review.then")), r.words)
                  : null,
              ),
            ),
          ),
          h(
            "div",
            { class: "card__go" },
            act(one.deleted ? t("adm.rep.close") : t("adm.rep.keep"), null, decide("keep"), "btn btn--sm btn--primary"),
            one.deleted
              ? null
              : act(
                  t("adm.cols.off"),
                  null,
                  decide("off", {
                    title: t("adm.cols.off.title", one.title),
                    body: written(t("adm.cols.off.body")),
                    yes: t("adm.cols.off"),
                  }),
                ),
            name
              ? act(
                  t("adm.cols.stop", name),
                  null,
                  decide("mute", {
                    title: t("adm.rep.stop.title", name),
                    body: written(
                      t("adm.cols.stop.body"),
                    ),
                    yes: t("adm.rep.stop.yes"),
                  }),
                )
              : null,
          ),
        );
      }),
    );
  }

  // ---- all of them ----
  async function all(box) {
    await read();
    const all = got.collections.filter((one) => !one.deleted),
      own = all.filter((one) => !one.by),
      theirs = all.filter((one) => one.by);
    const href = (one) => `#discover/collections/${one.id}`;
    const mine = gallery(own, { href, hint: t("adm.cols.search") }),
      made = gallery(theirs, { href });
    box.replaceChildren(
      ...[
        reported(),
        h(
          "section",
          { class: "card" },
          h(
            "div",
            { class: "card__bar" },
            h("h2", {}, t("adm.cols.own")),
            h("a", { class: "btn btn--sm btn--primary", href: "#discover/collections/new" }, NEW),
          ),
          h(
            "p",
            { class: "muted fine" },
            t("adm.cols.own.about"),
          ),
          mine.el,
        ),
        card(
          t("adm.cols.theirs"),
          flow(
            t("adm.cols.theirs.about"),
            got.curators.length && t("adm.cols.theirs.now", and(got.curators.map((p) => p.name))),
            t("adm.cols.theirs.owner"),
          ),
          theirs.length ? made.el : null,
        ),
      ].filter(Boolean),
    );
    known(got.collections.flatMap((one) => one.first)).then(() => (mine.show(), made.show()));
  }

  // ---- one, open ----
  async function one(box, id, { note, title }) {
    const has = id === "new" ? null : (await call(`/admin/collections/${encodeURIComponent(id)}`)).collection;
    title(has?.title || NEW);
    const back = h("p", {}, h("a", { class: "link", href: ALL }, t("adm.cols.all")));
    const barred = has?.off
      ? h(
          "p",
          { class: "cur__warn" },
          ...flow(
            [t("adm.cols.barred")],
            has.mayAllow === false
              ? t("adm.cols.barred.owner")
              : act(
                  t("adm.cols.allow"),
                  null,
                  async () => (await call(`/admin/collections/${id}`, { method: "PATCH", body: { what: "allow" } }), reload()),
                  "link",
                ),
          ),
        )
      : has?.hidden
        ? h(
            "p",
            { class: "cur__warn" },
            ...flow(
              t("adm.cols.hidden"),
              h("a", { class: "link", href: ALL }, t("adm.cols.decide")),
            ),
          )
        : null;
    // what the owner or another admin made is theirs: only to look at
    if (has && !has.edit) {
      learn(has.items.filter((it) => it.title).map(({ kind, line, ...it }) => it));
      const place = h("div", {}, opened(has));
      box.replaceChildren(
        back,
        h(
          "p",
          { class: "cur__warn" },
          flow(
            has.off && t("adm.cols.down"),
            t("adm.cols.look"),
          ),
        ),
        place,
      );
      await known(has.items);
      return void place.replaceChildren(opened(has));
    }
    box.replaceChildren(
      ...[
        back,
        barred,
        editor({
          call: (path, opt) => call(path, { quiet: BESIDE, ...opt }),
          base: "/admin",
          one: has,
          me: me(),
          curators: async () => (got ?? (await read())).curators,
          at: (to) => history.replaceState(null, "", `#discover/collections/${to}`),
          named: title,
          done: (words) => {
            if (words) note(words);
            location.hash = "#discover/collections";
          },
          reload,
        }),
      ].filter(Boolean),
    );
  }

  // ---- the weeks ----
  const thumb = (one, star) =>
    h(
      "a",
      { class: "wk__one", href: `#discover/collections/${one.id}` },
      h("span", { class: "colrow__pic" }, smallOf(one) ? pic(smallOf(one)) : null),
      h("strong", {}, one.title),
      h("small", {}, commas([star && STAR, KIND[one.kind], byline(one)])),
    );
  let shown = 6;
  async function weeks(box) {
    await read();
    await known(got.collections.flatMap((one) => one.first));
    const rows = (week) => [...week.chosen, ...week.drawn.filter((id) => !week.chosen.includes(id))].map(byId).filter(Boolean);
    const plan = (week) =>
      saying(
        act(week.special ? t("adm.week.change") : t("adm.week.choose"), null, () => void planning(week), "btn btn--sm"),
        week.special
          ? t("adm.week.changeOne", spanOf(week.week))
          : t("adm.week.chooseOne", spanOf(week.week)),
      );
    const random = (week) =>
      act(
        RANDOM,
        null,
        async () => {
          if (
            await ask({
              title: t("adm.week.random.title", spanOf(week.week)),
              body: t("adm.week.random.body"),
              yes: RANDOM,
              act: async () => {
                await call(`/admin/weeks/${week.week}`, { method: "DELETE" });
                plans.delete(week.week);
                return true;
              },
            })
          )
            reload();
        },
        "btn btn--sm btn--ghost",
      );
    const now = got.weeks.find((week) => week.now),
      later = got.weeks.filter((week) => week.week > now.week),
      last = got.weeks.find((week) => week.week < now.week);
    const line_ = (week) =>
      h(
        "li",
        { class: "wk" },
        h(
          "div",
          { class: "wk__top" },
          h("strong", {}, spanOf(week.week)),
          plans.has(week.week) ? h("span", { class: "tag tag--wait" }, UNSAVED) : null,
          h("span", { class: "muted" }, week.special ? week.title || chosenOf(week.chosen.length) : t("adm.week.isRandom")),
          h("span", { class: "wk__go" }, week.special ? random(week) : null, plan(week)),
        ),
        week.special ? h("div", { class: "wk__all" }, ...rows(week).map((one) => thumb(one, one.id === week.star))) : null,
      );
    const list = h("ul", { class: "wks" }),
      more = h("div", { class: "posters__foot" });
    const draw = () => {
      list.replaceChildren(...later.filter((week, i) => i < shown || week.special).map(line_));
      more.replaceChildren(...(shown < later.length ? [act(t("adm.week.later"), null, () => ((shown = 99), draw()))] : []));
    };
    draw();
    box.replaceChildren(
      ...[
        h(
          "section",
          { class: "card" },
          h(
            "div",
            { class: "card__bar" },
            h("h2", {}, t("adm.week.this")),
            plans.has(now.week) ? h("span", { class: "tag tag--wait" }, UNSAVED) : null,
            now.special
              ? random(now)
              : act(OTHERS, null, async () => {
                  if (
                    await ask({
                      title: t("adm.week.others.title"),
                      body: t("adm.week.others.body"),
                      yes: OTHERS,
                      act: () => call(`/admin/weeks/${now.week}/draw`, { method: "POST" }),
                    })
                  )
                    reload();
                }),
            plan(now),
          ),
          h(
            "p",
            { class: "muted fine" },
            t("adm.week.about", spanOf(now.week), aboutWeek(now)),
          ),
          h("div", { class: "wk__all" }, ...rows(now).map((one) => thumb(one, one.id === now.star))),
        ),
        card(
          t("adm.week.coming"),
          t("adm.week.coming.about"),
          list,
          more,
        ),
        last && (last.drawn.length || last.chosen.length)
          ? h(
              "details",
              { class: "card wk__last" },
              h("summary", {}, t("adm.week.last")),
              h("div", { class: "wk__all" }, ...rows(last).map((one) => thumb(one, one.id === last.star))),
            )
          : null,
      ].filter(Boolean),
    );

    // choosing for one of them, in place of the list
    function planning(week) {
      const live = got.collections.filter((one) => one.out && !one.hidden && !one.off);
      const some = (ids) => ids.map((id) => live.find((one) => one.id === id)).filter(Boolean);
      const chosen = some(week.chosen);
      let star = week.star;
      const name = h("input", { class: "field", maxlength: 60, autocomplete: "off", placeholder: t("adm.week.nameHint") }),
        text = h("input", { class: "field", maxlength: 200, autocomplete: "off", placeholder: t("adm.week.textHint") }),
        fill = h("button", {
          class: "switch",
          type: "button",
          role: "switch",
          "aria-checked": String(week.fill),
          "aria-label": FILL,
        }),
        said = h("p", { class: "note-line is-bad", role: "alert" }),
        list = h("ol", { class: "cur__items" });
      name.value = week.title;
      text.value = week.text;
      fill.addEventListener("click", () => fill.setAttribute("aria-checked", String(fill.getAttribute("aria-checked") !== "true")));
      const grip = sorting({ list, all: chosen, name: (one) => one.title, done: () => keep() });
      const grid = h("div", { class: "posters" }),
        find = h("input", {
          class: "field",
          type: "search",
          placeholder: t("adm.week.search"),
          "aria-label": t("adm.week.searchLong"),
          autocomplete: "off",
        });
      const row = (one) => {
        const li = h("li", { class: "cur__item" });
        const b = h(
          "button",
          { type: "button", class: "btn btn--sm btn--ghost wk__star", "aria-pressed": String(star === one.id) },
          star === one.id ? STAR : t("adm.week.highlight"),
        );
        b.addEventListener("click", () => ((star = star === one.id ? "" : one.id), draw()));
        li.append(
          grip(one, li),
          h("span", { class: "colrow__pic" }, smallOf(one) ? pic(smallOf(one)) : ""),
          h(
            "div",
            { class: "cur__one" },
            h("strong", {}, one.title),
            h("small", {}, commas([KIND[one.kind], byline(one)])),
          ),
          b,
          saying(
            act(
              REMOVE,
              null,
              () => (chosen.splice(chosen.indexOf(one), 1), star === one.id && (star = ""), draw()),
              "btn btn--sm btn--ghost",
            ),
            t("adm.removeOne", one.title),
          ),
        );
        return li;
      };
      const has = () => JSON.stringify([name.value, text.value, star, chosen.map((one) => one.id), fill.getAttribute("aria-checked")]);
      const was = has();
      // as it was left, if it was
      const left = plans.get(week.week);
      // the plan these changes were made to: another admin may have saved another since
      const version = left ? left.changed : week.changed;
      if (left) {
        [name.value, text.value, star] = [left.title, left.text, left.star];
        chosen.splice(0, chosen.length, ...some(left.chosen));
        fill.setAttribute("aria-checked", left.fill);
      }
      const keep = () =>
        was === has()
          ? plans.delete(week.week)
          : plans.set(week.week, {
              title: name.value,
              text: text.value,
              star,
              chosen: chosen.map((one) => one.id),
              fill: fill.getAttribute("aria-checked"),
              changed: version,
            });
      for (const e of [name, text]) e.addEventListener("input", keep);
      fill.addEventListener("click", keep);
      const many = h("strong", { role: "status" });
      const draw = () => {
        list.replaceChildren(...(chosen.length ? chosen.map(row) : [h("li", { class: "muted fine" }, t("adm.week.empty"))]));
        many.textContent = chosenOf(chosen.length);
        said.textContent = "";
        keep();
        const q = find.value.trim().toLowerCase();
        const rest = live.filter(
          (one) => !chosen.includes(one) && (!q || `${one.title} ${one.by?.name ?? "portal"}`.toLowerCase().includes(q)),
        );
        grid.replaceChildren(
          ...rest.slice(0, 24).map((one) =>
            poster(one, {
              tag: "button",
              props: { type: "button", "aria-label": t("adm.week.addOne", one.title), onclick: () => (chosen.push(one), draw()) },
              note: h("span", { class: "poster__add", "aria-hidden": "true" }, icon(plus), t("adm.week.add")),
            }),
          ),
          ...(rest.length ? [] : [h("p", { class: "empty" }, t("adm.week.noOthers"))]),
        );
      };
      find.addEventListener("input", draw);
      draw();
      const save = act(
        t("adm.week.save"),
        null,
        async () => {
          if (!chosen.length) return void (said.textContent = t("adm.week.least"));
          try {
            await call(`/admin/weeks/${week.week}`, {
              method: "PUT",
              quiet: BESIDE,
              body: {
                title: name.value,
                text: text.value,
                star,
                chosen: chosen.map((one) => one.id),
                fill: fill.getAttribute("aria-checked") === "true",
                changed: version,
              },
            });
            plans.delete(week.week);
            reload();
          } catch (e) {
            said.textContent = e.message;
          }
        },
        "btn btn--primary",
      );
      const field = (label, input) => h("label", { class: "cur__field" }, h("span", {}, label), input);
      const heading = h("h2", { tabindex: "-1" }, t("adm.week.special", spanOf(week.week)));
      box.replaceChildren(
        h(
          "section",
          { class: "card wk__plan" },
          heading,
          h(
            "p",
            {},
            t("adm.week.name.about"),
          ),
          field(t("adm.week.name"), name),
          field(t("adm.week.text"), text),
          h("h3", { class: "wk__h" }, t("adm.week.chosen.title")),
          list,
          h("p", { class: "muted fine" }, t("adm.week.star.about")),
          h(
            "div",
            { class: "opt" },
            h("div", {}, h("strong", {}, FILL), h("span", {}, t("adm.week.fill.about"))),
            fill,
          ),
        ),
        h("section", { class: "card" }, h("h2", {}, t("adm.week.add.title")), h("div", { class: "cols__find" }, find), grid),
        h(
          "div",
          { class: "cur__bar wk__bar" },
          many,
          said,
          act(
            t("adm.cancel"),
            null,
            async () => {
              if (
                was === has() ||
                (await ask({
                  title: t("adm.week.discard"),
                  body: t("adm.week.discard.body"),
                  yes: t("adm.week.discard.yes"),
                  danger: true,
                }))
              ) {
                plans.delete(week.week);
                weeks(box);
              }
            },
            "btn btn--ghost",
          ),
          save,
        ),
      );
      heading.focus({ preventScroll: true });
      scrollTo({ top: 0 });
    }
  }
  return { all, one, weeks, read };
}
