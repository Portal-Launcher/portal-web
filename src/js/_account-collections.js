// Collections on the account page: a curator's own, those they were let into, and every other there is. One of them, open
// for changes or to read, at an address of its own: #collections, #collection/<id>, #collection/new.
import { ago, facts, h, icon } from "./_dom.js";
import { t } from "./_say.js";
import { act } from "./_account-kit.js";
import { failed } from "./_dom.js";
import { complain } from "./_account-looks.js";
import { editor, notSaved, standing } from "./_collections.js";
import { KINDS, countOf, known, learn, opened, poster, smallOf } from "./_poster.js";
import { pic } from "./_packs.js";
import { sorting } from "./_sort.js";
import back from "../icons/arrow-right.svg";
import plus from "../icons/plus.svg";

/** One of somebody's own as a line: its picture, its name, where it stands. `by`: whose it is, where that is news. */
export function line(one, href, { by = false, waits = false } = {}) {
  const src = smallOf(one),
    n = countOf(one);
  return h(
    "a",
    { class: "colrow", href },
    h("span", { class: "colrow__pic" }, src ? pic(src) : null),
    h(
      "span",
      { class: "colrow__say" },
      h("strong", { dir: "auto" }, one.title || t("acc.col.noName")),
      h(
        "small",
        {},
        facts(
          by && one.by?.name ? t("acc.col.by", one.by.name) : "",
          one.count ? n : t("acc.col.empty"),
          one.changed ? t("acc.col.changed", ago(one.changed)) : "",
        ),
      ),
    ),
    h(
      "span",
      { class: "colrow__tags" },
      waits ? h("span", { class: "tag tag--wait" }, t("acc.col.notSaved")) : null,
      waits && !one.id ? null : standing(one),
    ),
  );
}
/** Everything there is, to look through: a field, the kinds, and the collections themselves. `href(one)`: where one opens. */
export function gallery(all, { href, hint = t("acc.col.search") }) {
  // a phone shows one beside the other, so fewer of them make a page
  const step = matchMedia("(max-width: 640px)").matches ? 8 : 24;
  let kind = "",
    q = "",
    now = "",
    most = step;
  const grid = h("div", { class: "posters" }),
    foot = h("div", { class: "posters__foot" });
  const show = () => {
    const words = q.toLowerCase(),
      list = all.filter(
        (one) =>
          (!kind || one.kind === kind) &&
          (!now || (now === "week" ? one.week && one.out : !one.out)) &&
          (!words || `${one.title} ${one.text} ${one.by ? one.by.name : "portal"}`.toLowerCase().includes(words)),
      );
    grid.replaceChildren(
      ...(list.length
        ? list.slice(0, most).map((one) =>
            poster(one, {
              tag: "a",
              props: { href: href(one) },
              note: !one.out || one.hidden || one.off ? standing(one) : null,
            }),
          )
        : [h("p", { class: "empty" }, q || kind || now ? t("acc.col.noResults") : t("acc.col.nothingHere"))]),
    );
    foot.replaceChildren(...(list.length > most ? [act(t("acc.c.showMore"), null, () => ((most += step), show()))] : []));
  };
  const find = h("input", {
    class: "field",
    type: "search",
    placeholder: hint,
    "aria-label": hint,
    autocomplete: "off",
    spellcheck: "false",
  });
  find.addEventListener("input", () => ((q = find.value.trim()), show()));
  const only = h(
    "select",
    { class: "field", "aria-label": t("acc.col.kind") },
    h("option", { value: "" }, t("acc.col.allKinds")),
    ...Object.entries(KINDS).map(([k, name]) => h("option", { value: k }, name)),
  );
  only.addEventListener("change", () => ((kind = only.value), show()));
  const which = h(
    "select",
    { class: "field", "aria-label": t("acc.col.which") },
    ...[
      ["", t("acc.col.any")],
      ["week", t("acc.col.thisWeek")],
      ["draft", t("acc.col.drafts")],
    ].map(([k, name]) => h("option", { value: k }, name)),
  );
  which.addEventListener("change", () => ((now = which.value), show()));
  show();
  return { el: h("div", {}, h("div", { class: "cols__find" }, find, only, which), grid, foot), show };
}

export function collections(box, { api, me, note, title }) {
  let turn = 0,
    book = null;
  // asked for once while a collection is open: who may be let in
  const curators = () =>
    (book ??= api("/curators").then(
      (got) => got.curators,
      (e) => ((book = null), Promise.reject(e)),
    ));
  const top = (name, ...more) => h("header", { class: "me__top" }, h("h1", { tabindex: "-1" }, name), ...more);
  const backTo = () => h("a", { class: "pro__back", href: "#collections" }, icon(back), t("acc.nav.collections"));

  async function open() {
    const my = ++turn;
    title(t("acc.nav.collections"));
    if (!box.querySelector("[data-lists]"))
      box.replaceChildren(
        top(t("acc.nav.collections")),
        h("p", { class: "gate__busy" }, h("span", { class: "spin" }), t("acc.col.getting")),
      );
    let got;
    try {
      got = await api("/collections");
    } catch (e) {
      return void (my === turn && box.replaceChildren(top(t("acc.nav.collections")), failed(e, open)));
    }
    if (my !== turn) return;
    const own = got.collections.filter((one) => one.own),
      may = got.collections.filter((one) => one.edit && !one.own),
      rest = got.collections.filter((one) => !one.edit);
    learn(
      got.collections
        .flatMap((one) => one.first)
        .filter((it) => it.title)
        .map(({ kind, ...it }) => it),
    );
    const list = h("ol", { class: "colrows" });
    const grip =
      own.length > 1 &&
      sorting({
        list,
        all: own,
        name: (one) => one.title || t("acc.col.unnamed"),
        done: () =>
          api("/collections", { method: "PUT", body: { ids: own.map((one) => one.id) } }).then(
            () => note(t("acc.col.ordered")),
            (e) => note(e.message),
          ),
      });
    const started = notSaved("", "");
    const draw = () => {
      list.replaceChildren(
        // one that was begun and never saved: only this page knows of it
        ...(started
          ? [
              h(
                "li",
                {},
                grip ? h("span", { class: "grip is-none", "aria-hidden": "true" }) : null,
                line({ ...started, id: "", first: started.items, count: started.items.length }, "#collection/new", { waits: true }),
              ),
            ]
          : []),
        ...own.map((one) => {
          const li = h("li", {});
          if (grip) li.append(grip(one, li));
          li.append(line(one, `#collection/${one.id}`, { waits: !!notSaved("", one.id) }));
          return li;
        }),
      );
    };
    draw();
    const every = gallery(rest, { href: (one) => `#collection/${one.id}` });
    box.replaceChildren(
      // while there is none, the way to the first one stands below, with what it is
      top(
        t("acc.nav.collections"),
        own.length || started ? h("a", { class: "btn btn--primary", href: "#collection/new" }, icon(plus), t("acc.col.new")) : null,
      ),
      h(
        "div",
        { "data-lists": "" },
        own.length || started
          ? h(
              "section",
              { class: "part" },
              h("h2", {}, t("acc.col.yours")),
              h("p", { class: "cols__about" }, own.length > 1 ? t("acc.col.yoursOrder") : t("acc.col.yoursOne")),
              list,
            )
          : h(
              "section",
              { class: "part cols__first" },
              h("h2", {}, t("acc.col.first")),
              h("p", {}, t("acc.col.firstBody")),
              h("a", { class: "btn btn--primary btn--lg", href: "#collection/new" }, icon(plus), t("acc.col.new")),
            ),
        may.length
          ? h(
              "section",
              { class: "part" },
              h("h2", {}, t("acc.col.shared")),
              h("p", { class: "cols__about" }, t("acc.col.sharedBody")),
              h(
                "ul",
                { class: "colrows" },
                ...may.map((one) => h("li", {}, line(one, `#collection/${one.id}`, { by: true, waits: !!notSaved("", one.id) }))),
              ),
            )
          : "",
        h("section", { class: "part" }, h("h2", {}, t("acc.col.all")), h("p", { class: "cols__about" }, t("acc.col.allBody")), every.el),
      ),
    );
    await known(got.collections.flatMap((one) => one.first));
    if (my !== turn) return;
    draw();
    every.show();
  }

  async function one(id) {
    const my = ++turn,
      again = () => one(id);
    title(id === "new" ? t("acc.col.new") : t("acc.col.single"));
    if (id === "new" && !me.curator) return void (location.hash = "#profile");
    let got = null;
    if (id !== "new") {
      box.replaceChildren(h("p", { class: "gate__busy" }, h("span", { class: "spin" }), t("acc.col.gettingOne")));
      try {
        got = (await api(`/collections/${encodeURIComponent(id)}`)).collection;
      } catch (e) {
        return void (my === turn && box.replaceChildren(me.curator ? backTo() : "", failed(e, again)));
      }
      if (my !== turn) return;
    }
    if (!got || got.edit) {
      title(got?.title || t("acc.col.new"));
      const name = h(
        "h1",
        { class: "cur__name", tabindex: "-1", dir: "auto" },
        got?.title || (got ? t("acc.col.noName") : t("acc.col.new")),
      );
      return box.replaceChildren(
        backTo(),
        name,
        editor({
          call: api,
          base: "",
          one: got,
          me,
          curators,
          // the address becomes the collection's own, and nothing is drawn again
          at: (to) => history.replaceState(null, "", `#collection/${to}`),
          named: (to) => (name.textContent = to),
          done: (words) => {
            if (words) note(words);
            location.hash = "#collections";
          },
          reload: again,
        }),
      );
    }
    // somebody else's: as it is, with a way to its maker and to say that something is wrong with it
    title(got.title);
    learn(got.items.filter((it) => it.title).map(({ kind, line, ...it }) => it));
    const link = (by) => h("a", { class: "as-written", href: `#person/${by.id}` }, by.name),
      place = h("div", {}, opened(got, { link }));
    const wrong = act(
      t("acc.c.report"),
      null,
      async () => {
        const sent = await complain({
          title: t("acc.col.report"),
          shown: h("blockquote", { class: "reported", dir: "auto" }, [got.title, got.text].filter(Boolean).join("\n")),
          after: h("p", {}, t("acc.col.reportAfter")),
          send: (why) => api(`/collections/${got.id}/report`, { method: "POST", body: { why } }),
          back: wrong,
        });
        if (sent) note(t("acc.c.reported"));
      },
      "btn btn--sm btn--ghost",
    );
    box.replaceChildren(
      me.curator
        ? backTo()
        : got.by
          ? h(
              "a",
              { class: "pro__back", href: `#person/${got.by.id}/collections` },
              icon(back),
              h("span", { class: "as-written" }, got.by.name),
            )
          : "",
      h("h1", { class: "sr", tabindex: "-1" }, got.title),
      place,
      got.by && got.by.id !== me.id && !got.by.staff ? h("p", { class: "cols__end" }, wrong) : "",
    );
    await known(got.items);
    if (my === turn) place.replaceChildren(opened(got, { link }));
  }
  return { open, one };
}
