// Collections on the account page: a curator's own, those they were let into, and every other there is. One of them, open
// for changes or to read, at an address of its own: #collections, #collection/<id>, #collection/new.
import { ago, h, icon } from "./_dom.js";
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
      h("strong", { dir: "auto" }, one.title || "No name yet"),
      h(
        "small",
        {},
        [by && one.by?.name ? `By ${one.by.name}` : "", one.count ? n : "Empty", one.changed ? `changed ${ago(one.changed)}` : ""]
          .filter(Boolean)
          .join(", "),
      ),
    ),
    h(
      "span",
      { class: "colrow__tags" },
      waits ? h("span", { class: "tag tag--wait" }, "Not saved") : null,
      waits && !one.id ? null : standing(one),
    ),
  );
}
/** Everything there is, to look through: a field, the kinds, and the collections themselves. `href(one)`: where one opens. */
export function gallery(all, { href, hint = "Search by name or curator" }) {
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
        : [h("p", { class: "empty" }, q || kind || now ? "Nothing like that here." : "Nothing here yet.")]),
    );
    foot.replaceChildren(...(list.length > most ? [act("Show more", null, () => ((most += step), show()))] : []));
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
    { class: "field", "aria-label": "Kind" },
    h("option", { value: "" }, "All kinds"),
    ...Object.entries(KINDS).map(([k, name]) => h("option", { value: k }, name)),
  );
  only.addEventListener("change", () => ((kind = only.value), show()));
  const which = h(
    "select",
    { class: "field", "aria-label": "Which ones" },
    ...[
      ["", "Any status"],
      ["week", "On Discover this week"],
      ["draft", "Drafts"],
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
  const backTo = () => h("a", { class: "pro__back", href: "#collections" }, icon(back), "Collections");

  async function open() {
    const t = ++turn;
    title("Collections");
    if (!box.querySelector("[data-lists]"))
      box.replaceChildren(top("Collections"), h("p", { class: "gate__busy" }, h("span", { class: "spin" }), "Getting the collections"));
    let got;
    try {
      got = await api("/collections");
    } catch (e) {
      return void (t === turn && box.replaceChildren(top("Collections"), failed(e, open)));
    }
    if (t !== turn) return;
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
        name: (one) => one.title || "A collection without a name",
        done: () =>
          api("/collections", { method: "PUT", body: { ids: own.map((one) => one.id) } }).then(
            () => note("The new order is saved."),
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
        "Collections",
        own.length || started ? h("a", { class: "btn btn--primary", href: "#collection/new" }, icon(plus), "New collection") : null,
      ),
      h(
        "div",
        { "data-lists": "" },
        own.length || started
          ? h(
              "section",
              { class: "part" },
              h("h2", {}, "Yours"),
              h(
                "p",
                { class: "cols__about" },
                own.length > 1 ? "In the order they have on your profile. Drag to change it." : "Published ones are on your profile too.",
              ),
              list,
            )
          : h(
              "section",
              { class: "part cols__first" },
              h("h2", {}, "Make your first collection"),
              h(
                "p",
                {},
                "Choose three or more mods, modpacks, shaders or packs that belong together, and say why. Once it is published, Discover shows it with your name when its week comes.",
              ),
              h("a", { class: "btn btn--primary btn--lg", href: "#collection/new" }, icon(plus), "New collection"),
            ),
        may.length
          ? h(
              "section",
              { class: "part" },
              h("h2", {}, "Shared with you"),
              h("p", { class: "cols__about" }, "Other curators let you change these. Only they can publish or delete them."),
              h(
                "ul",
                { class: "colrows" },
                ...may.map((one) => h("li", {}, line(one, `#collection/${one.id}`, { by: true, waits: !!notSaved("", one.id) }))),
              ),
            )
          : "",
        h(
          "section",
          { class: "part" },
          h("h2", {}, "All collections"),
          h(
            "p",
            { class: "cols__about" },
            "Everything Discover can pick from, and what other curators are working on. You can open these, not change them.",
          ),
          every.el,
        ),
      ),
    );
    await known(got.collections.flatMap((one) => one.first));
    if (t !== turn) return;
    draw();
    every.show();
  }

  async function one(id) {
    const t = ++turn,
      again = () => one(id);
    title(id === "new" ? "New collection" : "Collection");
    if (id === "new" && !me.curator) return void (location.hash = "#profile");
    let got = null;
    if (id !== "new") {
      box.replaceChildren(h("p", { class: "gate__busy" }, h("span", { class: "spin" }), "Getting the collection"));
      try {
        got = (await api(`/collections/${encodeURIComponent(id)}`)).collection;
      } catch (e) {
        return void (t === turn && box.replaceChildren(me.curator ? backTo() : "", failed(e, again)));
      }
      if (t !== turn) return;
    }
    if (!got || got.edit) {
      title(got?.title || "New collection");
      const name = h("h1", { class: "cur__name", tabindex: "-1", dir: "auto" }, got?.title || (got ? "No name yet" : "New collection"));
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
      "Report",
      null,
      async () => {
        const sent = await complain({
          title: "Report this collection?",
          shown: h("blockquote", { class: "reported", dir: "auto" }, [got.title, got.text].filter(Boolean).join("\n")),
          after: h("p", {}, "Portal's team looks at its name, its words and its cover. Its maker is not told who reported it."),
          send: (why) => api(`/collections/${got.id}/report`, { method: "POST", body: { why } }),
          back: wrong,
        });
        if (sent) note("Thank you. Portal's team will look at it.");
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
      got.by && got.by.id !== me.id ? h("p", { class: "cols__end" }, wrong) : "",
    );
    await known(got.items);
    if (t === turn) place.replaceChildren(opened(got, { link }));
  }
  return { open, one };
}
