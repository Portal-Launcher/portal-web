// People: everybody with an account, who is online now, and the worlds that are open. A line opens that person.
import { shaped } from "./_api.js";
import { h, hold } from "./_dom.js";
import { choose, count, dayOnly, empty, lastDay, lasting, parts, playing, row } from "./_admin-kit.js";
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
    order = "seen",
    online = new Set(),
    totals = {};
  // "Newest" sorts here and not in the service, so it needs everybody first; past this many it is not offered
  const ALL = 500;
  const menu = (at) =>
    swap(
      nav,
      parts(
        "People",
        [
          ["#people", "Everybody", totals.accounts],
          ["#people/online", "Online", totals.online],
          ["#people/worlds", "Open worlds", totals.worlds],
        ],
        at,
      ),
    );
  function draw() {
    const shown = order === "new" ? [...all].sort((a, b) => b.created - a.created) : all;
    swap(
      list,
      !query &&
        totals.accounts > 1 &&
        totals.accounts <= ALL &&
        h(
          "div",
          { class: "sorted" },
          choose(
            "In which order",
            [
              ["seen", "Last opened"],
              ["new", "Newest"],
            ],
            order,
            (o) => {
              location.hash = o === "new" ? "#people/new" : "#people";
            },
          ),
        ),
      !query &&
        totals.accounts > ALL &&
        h("p", { class: "bit__about" }, `Last opened first. Past ${count(ALL)} accounts, the newest can't be put first.`),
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
            shown.map((u) =>
              row(u, {
                size: "s",
                tags: [u.suspended && "Suspended", u.muted && "May not write"],
                words: `Joined ${dayOnly(u.created)}`,
                side: online.has(u.id) ? "Online now" : `Opened ${lastDay(u.seen)}`,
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
  // gives false when something else was opened meanwhile, which then has the list to itself
  async function fetchAll(fresh, quiet = false) {
    const t = ++turn,
      before = fresh ? 0 : all.at(-1)?.seen,
      { users } = shaped(await call(`/admin/users?q=${encodeURIComponent(query)}${before ? `&before=${before}` : ""}`), "users:list");
    if (t !== turn) return false;
    meet(users);
    all = fresh ? users : [...all, ...users];
    more.hidden = users.length < 50;
    if (!quiet) draw();
    return true;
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

  function tell(got) {
    totals = { ...totals, online: got.total, worlds: got.open };
    online = new Set(got.online.map((p) => p.id));
    badge("people", got.total, "online");
  }
  async function now(view) {
    const t = ++turn,
      got = await here(call);
    if (t !== turn) return;
    meet(got.online);
    meet(got.worlds, "host");
    tell(got);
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
      form.hidden = view === "online" || view === "worlds";
      if (view === "online" || view === "worlds") {
        if (!again) menu(`#people/${view}`);
        return now(view);
      }
      const t = ++turn;
      menu("#people");
      const [got, o] = await Promise.all([here(call).catch(() => null), call("/admin/overview").catch(() => null)]);
      if (t !== turn) return;
      if (got) tell(got);
      if (o) totals.accounts = o.accounts;
      menu("#people");
      order = view === "new" && !query && totals.accounts <= ALL ? "new" : "seen";
      // the newest are only known once everybody is here
      let on = await fetchAll(true, order === "new");
      while (on && order === "new" && !more.hidden) on = await fetchAll(false, true);
      if (on && order === "new") draw();
    },
  };
}
