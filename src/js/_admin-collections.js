// Collections on the admin page: every one there is, open for changes, what was reported, and the weeks: what is out now,
// drawing it again, and special weeks with collections somebody chose.
import { ask, clock, h, icon } from "./_dom.js";
import { act } from "./_account-kit.js";
import { gallery, line } from "./_account-collections.js";
import { editor } from "./_collections.js";
import { KIND, known, learn, opened, poster, smallOf } from "./_poster.js";
import { pic } from "./_packs.js";
import { sorting } from "./_sort.js";
import plus from "../icons/plus.svg";

const DAY = 864e5;
// these answers are said beside the button that was pressed, so not over the page as well
const BESIDE = [400, 403, 404, 409, 413, 429];
// what was chosen for a week and not saved, by its week: kept while another part of the page is open
const plans = new Map();
addEventListener("beforeunload", (e) => plans.size && e.preventDefault());
const WHYS = {
  rude: "Rude or hateful",
  sexual: "Sexual",
  private: "Gives away private details",
  pretending: "Pretends to be somebody else",
  other: "Something else",
};
const dated = (day, year) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    ...(year ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
/** "21 to 27 December", or "28 December to 3 January" */
const spanOf = (week) => {
  const last = new Date(Date.parse(`${week}T12:00:00Z`) + 6 * DAY).toISOString().slice(0, 10);
  return week.slice(0, 7) === last.slice(0, 7) ? `${Number(week.slice(8))} to ${dated(last)}` : `${dated(week)} to ${dated(last)}`;
};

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
      "Reported",
      "After three reports a collection is hidden until you decide. Portal's own are never hidden by reports.",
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
            ? h("p", { class: "muted fine" }, `${name || "Its maker"} deleted it before you decided. Nobody else can see it.`)
            : null,
          h(
            "ul",
            { class: "pick__reports" },
            ...reports.map((r) =>
              h(
                "li",
                {},
                h("strong", {}, WHYS[r.why] ?? r.why),
                ` reported by ${r.by.name || "somebody who left"}, ${clock(r.at)}`,
                one.deleted || r.version !== one.changed
                  ? h("blockquote", { class: "pick__words" }, h("small", {}, "It said then"), r.words)
                  : null,
              ),
            ),
          ),
          h(
            "div",
            { class: "card__go" },
            act(one.deleted ? "Close the report" : "Keep it", null, decide("keep"), "btn btn--sm btn--primary"),
            one.deleted
              ? null
              : act(
                  "Take it down",
                  null,
                  decide("off", {
                    title: `Take down "${one.title}"?`,
                    body: "Its maker can still read it, and cannot publish it again until you let them. This is written to the log.",
                    yes: "Take it down",
                  }),
                ),
            name
              ? act(
                  `Stop ${name} from writing`,
                  null,
                  decide("mute", {
                    title: `Stop ${name} from writing?`,
                    body: "This collection is taken down, and they can't post collections, reviews or profile text on Portal. This is written to the log.",
                    yes: "Stop them",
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
    const mine = gallery(own, { href, hint: "Search by name" }),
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
            h("h2", {}, "Portal's own"),
            h("a", { class: "btn btn--sm btn--primary", href: "#discover/collections/new" }, "New collection"),
          ),
          h(
            "p",
            { class: "muted fine" },
            "The ones the launcher came with, and what admins add. Changes reach every launcher within a day.",
          ),
          mine.el,
        ),
        card(
          "Made by curators",
          `Every admin can make their own under Collections on their account page. Anybody else needs the Curator badge, which you give on their page under People.${got.curators.length ? ` Now: ${new Intl.ListFormat("en").format(got.curators.map((p) => p.name))}.` : ""} Only the owner can change what another admin made.`,
          theirs.length ? made.el : null,
        ),
      ].filter(Boolean),
    );
    known(got.collections.flatMap((one) => one.first)).then(() => (mine.show(), made.show()));
  }

  // ---- one, open ----
  async function one(box, id, { note, title }) {
    const has = id === "new" ? null : (await call(`/admin/collections/${encodeURIComponent(id)}`)).collection;
    title(has?.title || "New collection");
    const back = h("p", {}, h("a", { class: "link", href: "#discover/collections" }, "All collections"));
    const barred = has?.off
      ? h(
          "p",
          { class: "cur__warn" },
          "It was taken down, and its maker cannot publish it. ",
          has.mayAllow === false
            ? "Only the owner can let it be published again."
            : act(
                "Let it be published again",
                null,
                async () => (await call(`/admin/collections/${id}`, { method: "PATCH", body: { what: "allow" } }), reload()),
                "link",
              ),
        )
      : has?.hidden
        ? h(
            "p",
            { class: "cur__warn" },
            "Hidden because several people reported it. ",
            h("a", { class: "link", href: "#discover/collections" }, "Decide about it"),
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
          `${has.off ? "It was taken down. " : ""}An admin made this one. Only they and the owner can change it.`,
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
      h("small", {}, [star ? "Highlighted" : "", KIND[one.kind], one.by ? `by ${one.by.name}` : ""].filter(Boolean).join(", ")),
    );
  let shown = 6;
  async function weeks(box) {
    await read();
    await known(got.collections.flatMap((one) => one.first));
    const rows = (week) => [...week.chosen, ...week.drawn.filter((id) => !week.chosen.includes(id))].map(byId).filter(Boolean);
    const plan = (week) =>
      act(week.special ? "Change" : "Choose collections", null, (e) => void planning(week), "btn btn--sm", spanOf(week.week));
    const random = (week) =>
      act(
        "Back to random",
        null,
        async () => {
          if (
            await ask({
              title: `Make ${spanOf(week.week)} a normal week again?`,
              body: "The collections you chose are removed, and this week's are picked at random like every other week.",
              yes: "Back to random",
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
          plans.has(week.week) ? h("span", { class: "tag tag--wait" }, "Not saved") : null,
          h("span", { class: "muted" }, week.special ? week.title || `${week.chosen.length} chosen` : "Random"),
          h("span", { class: "wk__go" }, week.special ? random(week) : null, plan(week)),
        ),
        week.special ? h("div", { class: "wk__all" }, ...rows(week).map((one) => thumb(one, one.id === week.star))) : null,
      );
    const list = h("ul", { class: "wks" }),
      more = h("div", { class: "posters__foot" });
    const draw = () => {
      list.replaceChildren(...later.filter((week, i) => i < shown || week.special).map(line_));
      more.replaceChildren(...(shown < later.length ? [act("Show later weeks", null, () => ((shown = 99), draw()))] : []));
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
            h("h2", {}, "This week"),
            plans.has(now.week) ? h("span", { class: "tag tag--wait" }, "Not saved") : null,
            now.special
              ? random(now)
              : act("Pick others", null, async () => {
                  if (
                    await ask({
                      title: "Pick other collections for this week?",
                      body: "New ones are picked at random now. Launchers show them within a day.",
                      yes: "Pick others",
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
            `${spanOf(now.week)}. ${now.special ? `${now.title || "A special week"}, with collections an admin chose${now.fill ? ", and the rest picked at random" : ""}.` : "Picked at random. None repeats until all the others have been shown."}`,
          ),
          h("div", { class: "wk__all" }, ...rows(now).map((one) => thumb(one, one.id === now.star))),
        ),
        card(
          "Coming weeks",
          "Every Monday brings new collections. For a holiday or an event, choose them yourself, as far ahead as you like.",
          list,
          more,
        ),
        last && (last.drawn.length || last.chosen.length)
          ? h(
              "details",
              { class: "card wk__last" },
              h("summary", {}, "Last week"),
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
      const name = h("input", { class: "field", maxlength: 60, autocomplete: "off", placeholder: "Halloween" }),
        text = h("input", { class: "field", maxlength: 200, autocomplete: "off", placeholder: "One sentence under the heading" }),
        fill = h("button", {
          class: "switch",
          type: "button",
          role: "switch",
          "aria-checked": String(week.fill),
          "aria-label": "Add random ones",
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
          placeholder: "Search by name or curator",
          "aria-label": "Search the collections",
          autocomplete: "off",
        });
      const row = (one) => {
        const li = h("li", { class: "cur__item" });
        const b = h(
          "button",
          { type: "button", class: "btn btn--sm btn--ghost wk__star", "aria-pressed": String(star === one.id) },
          star === one.id ? "Highlighted" : "Highlight",
        );
        b.addEventListener("click", () => ((star = star === one.id ? "" : one.id), draw()));
        li.append(
          grip(one, li),
          h("span", { class: "colrow__pic" }, smallOf(one) ? pic(smallOf(one)) : ""),
          h(
            "div",
            { class: "cur__one" },
            h("strong", {}, one.title),
            h("small", {}, [KIND[one.kind], one.by && `by ${one.by.name}`].filter(Boolean).join(", ")),
          ),
          b,
          act(
            "Remove",
            null,
            () => (chosen.splice(chosen.indexOf(one), 1), star === one.id && (star = ""), draw()),
            "btn btn--sm btn--ghost",
            one.title,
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
        list.replaceChildren(...(chosen.length ? chosen.map(row) : [h("li", { class: "muted fine" }, "Nothing yet. Add some below.")]));
        many.textContent = `${chosen.length} chosen`;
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
              props: { type: "button", "aria-label": `Add ${one.title}`, onclick: () => (chosen.push(one), draw()) },
              note: h("span", { class: "poster__add", "aria-hidden": "true" }, icon(plus), "Add"),
            }),
          ),
          ...(rest.length ? [] : [h("p", { class: "empty" }, "No others.")]),
        );
      };
      find.addEventListener("input", draw);
      draw();
      const save = act(
        "Save this week",
        null,
        async () => {
          if (!chosen.length) return void (said.textContent = "Choose at least one collection.");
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
      const heading = h("h2", { tabindex: "-1" }, `Special week, ${spanOf(week.week)}`);
      box.replaceChildren(
        h(
          "section",
          { class: "card wk__plan" },
          heading,
          h(
            "p",
            {},
            "The name is shown above the collections on Discover, the same in every language. Leave it empty for the normal heading.",
          ),
          field("Name of the week", name),
          field("Text", text),
          h("h3", { class: "wk__h" }, "Chosen"),
          list,
          h("p", { class: "muted fine" }, "The highlighted one comes first and largest, on the page of every kind."),
          h(
            "div",
            { class: "opt" },
            h("div", {}, h("strong", {}, "Add random ones"), h("span", {}, "Fills what is left with collections picked at random.")),
            fill,
          ),
        ),
        h("section", { class: "card" }, h("h2", {}, "Add collections"), h("div", { class: "cols__find" }, find), grid),
        h(
          "div",
          { class: "cur__bar wk__bar" },
          many,
          said,
          act(
            "Cancel",
            null,
            async () => {
              if (
                was === has() ||
                (await ask({ title: "Discard your changes?", body: "What you chose for this week is lost.", yes: "Discard", danger: true }))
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
