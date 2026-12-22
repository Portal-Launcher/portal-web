// People: everybody with an account, who is online now, and the worlds that are open. A line opens that person.
import { shaped } from "./_api.js";
import { h, hold } from "./_dom.js";
import { count, date, empty, lasting, parts, playing, row, when } from "./_admin-kit.js";
import { here, hereRow } from "./_admin-today.js";

const OPEN = { friends: "Open to friends", ask: "Open to friends, asks first", list: "Open to chosen friends" };

export function people({ call, box, swap, title, meet, badge }) {
  const nav = h("div", {}),
    list = h("div", {}),
    field = h("input", {
      class: "field",
      name: "q",
      type: "search",
      maxlength: 36,
      placeholder: "Name or Minecraft ID",
      "aria-label": "Search by name or Minecraft ID",
      autocomplete: "off",
      spellcheck: "false",
    }),
    form = h("form", { class: "find", role: "search" }, field, h("button", { class: "btn" }, "Search")),
    more = h("button", { class: "btn btn--sm", type: "button", hidden: true }, "Show more");
  box.append(h("div", { class: "bar-l" }, nav, form), list, more);

  let all = [],
    query = "",
    turn = 0,
    totals = {};
  const menu = (at) =>
    swap(
      nav,
      parts(
        "People",
        [
          ["#people", "Everybody"],
          ["#people/online", "Online", totals.online],
          ["#people/worlds", "Open worlds", totals.worlds],
        ],
        at,
      ),
    );
  function draw() {
    swap(
      list,
      query &&
        h(
          "p",
          { class: "bit__about", role: "status" },
          all.length ? `Names that start with “${query}”.` : "",
          all.length ? " " : null,
          all.length ? h("a", { class: "link", href: "#people", onclick: clear }, "Show everybody") : null,
        ),
      all.length
        ? h(
            "ul",
            { class: "prows prows--dense" },
            all.map((u) =>
              row(u, {
                size: "s",
                tags: [u.suspended && "Suspended", u.muted && "May not write"],
                words: `Joined ${date(u.created)}`,
                side: when(u.seen),
              }),
            ),
          )
        : empty(query ? `Nobody called “${query}” has a Portal account.` : "No accounts yet."),
    );
  }
  function clear() {
    query = field.value = "";
    fetchAll(true).catch(() => {});
  }
  async function fetchAll(fresh) {
    const t = ++turn,
      before = fresh ? 0 : all.at(-1)?.seen,
      { users } = shaped(await call(`/admin/users?q=${encodeURIComponent(query)}${before ? `&before=${before}` : ""}`), "users:list");
    if (t !== turn) return;
    meet(users);
    all = fresh ? users : [...all, ...users];
    more.hidden = users.length < 50;
    draw();
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    query = field.value.trim();
    if (location.hash !== "#people") location.hash = "#people";
    else fetchAll(true).catch(() => {});
  });
  more.addEventListener(
    "click",
    hold(more, () => fetchAll(false).catch(() => {})),
  );

  async function now(view) {
    const t = ++turn,
      got = await here(call);
    if (t !== turn) return;
    meet(got.online);
    meet(got.worlds, "host");
    totals = { online: got.total, worlds: got.open };
    badge("people", got.total);
    menu(`#people/${view}`);
    more.hidden = true;
    if (view === "online")
      swap(
        list,
        got.online.length ? h("ul", { class: "prows" }, got.online.map(hereRow)) : empty("Nobody is online right now."),
        got.total > got.online.length && h("p", { class: "bit__about" }, `The first ${count(got.online.length)} of ${count(got.total)}.`),
      );
    else
      swap(
        list,
        got.worlds.length
          ? h(
              "ul",
              { class: "prows" },
              got.worlds.map((w) => {
                const g = playing(w.game);
                return row(
                  { id: w.host, name: w.name },
                  {
                    words: g ? [g[0], h("small", {}, g[1])] : "Minecraft",
                    tags: [OPEN[w.audience] ?? w.audience, w.hidden && "Appears offline to friends"],
                    side: `Open ${lasting(w.opened)}`,
                  },
                );
              }),
            )
          : empty("No world is open right now."),
        h("p", { class: "bit__about" }, "Portal holds no address of anybody's world, so there is none to see here."),
      );
  }
  return {
    live: (rest) => rest[0] === "online" || rest[0] === "worlds",
    async open([view], { again } = {}) {
      title("People");
      form.hidden = !!view;
      if (view === "online" || view === "worlds") {
        if (!again) menu(`#people/${view}`);
        return now(view);
      }
      menu("#people");
      await fetchAll(true);
    },
    // from another section to the people a search finds: the same as typing it here
    look(who) {
      query = field.value = who;
    },
  };
}
