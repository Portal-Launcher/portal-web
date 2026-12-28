// People: everybody with an account, who is online now, and the worlds that are open. A line opens that person.
import { shaped } from "./_api.js";
import { h, hold } from "./_dom.js";
import { MUTED, SUSPENDED, card, choose, count, dayOnly, empty, lastDay, lasting, parts, playing, row } from "./_admin-kit.js";
import { HIDDEN, crowd, here, hereCard, hereRow } from "./_admin-today.js";
import { VALLEY } from "./_scenes.js";
import { pic } from "./_packs.js";
import { t } from "./_say.js";

const OPEN = {
  friends: t("adm.worlds.friends"),
  ask: t("adm.worlds.ask"),
  list: t("adm.worlds.list"),
};
const ONLINE = t("adm.menu.online");

export function people({ call, box, swap, title, meet, badge, badges }) {
  const nav = h("div", {}),
    list = h("div", {}),
    more = h("button", { class: "btn btn--sm", type: "button", hidden: true }, t("adm.more"));
  box.append(nav, list, more);

  let all = [],
    query = "",
    turn = 0,
    order = "seen",
    // a name typed in full opens that person at once
    jump = false,
    book = null,
    online = new Set(),
    totals = {};
  // "Newest" sorts here and not in the service, so it needs everybody first; past this many it is not offered
  const ALL = 500;
  const menu = (at) =>
    swap(
      nav,
      parts(
        t("adm.tab.people"),
        [
          ["#people", t("adm.people.all"), totals.accounts],
          ["#people/online", t("adm.people.online"), totals.online],
          ["#people/worlds", t("adm.people.worlds"), totals.worlds],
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
            t("adm.people.order"),
            [
              ["seen", t("adm.people.seen")],
              ["new", t("adm.people.new")],
            ],
            order,
            (o) => {
              location.hash = o === "new" ? "#people/new" : "#people";
            },
          ),
        ),
      !query && totals.accounts > ALL && h("p", { class: "bit__about" }, t("adm.people.tooMany", count(ALL))),
      query &&
        h(
          "p",
          { class: "bit__about", role: "status" },
          all.length ? t("adm.people.start", query) : t("adm.people.nobody", query),
          " ",
          h("a", { class: "link", href: "#people", onclick: clear }, t("adm.people.showAll")),
        ),
      all.length
        ? h(
            "ul",
            { class: "prows prows--all" },
            shown.map((u) =>
              row(u, {
                size: "s",
                tags: [u.suspended && SUSPENDED, u.muted && MUTED],
                has: badges.shown(book, u),
                more: t("adm.joined", dayOnly(u.created)),
                side: online.has(u.id) ? h("b", {}, t("adm.crowd.label")) : t("adm.people.opened", lastDay(u.seen)),
              }),
            ),
          )
        : !query && empty(t("adm.people.none")),
    );
  }
  function clear() {
    query = "";
    fetchAll(true).catch(() => {});
  }
  // gives false when something else was opened meanwhile, which then has the list to itself
  async function fetchAll(fresh, quiet = false) {
    const mine = ++turn,
      before = fresh ? 0 : all.at(-1)?.seen,
      { users } = shaped(await call(`/admin/users?q=${encodeURIComponent(query)}${before ? `&before=${before}` : ""}`), "users:list");
    if (mine !== turn) return false;
    meet(users);
    all = fresh ? users : [...all, ...users];
    more.hidden = users.length < 50;
    if (!quiet) draw();
    return true;
  }
  more.addEventListener(
    "click",
    hold(more, () => fetchAll(false).catch(() => {})),
  );

  function tell(got) {
    totals = { ...totals, online: got.total, worlds: got.open };
    online = new Set(got.online.map((p) => p.id));
    badge("people", got.total, ONLINE);
  }
  async function now(view) {
    const mine = ++turn,
      got = await here(call);
    if (mine !== turn) return;
    meet(got.online);
    meet(got.worlds, "host");
    tell(got);
    menu(`#people/${view}`);
    more.hidden = true;
    if (view === "online")
      swap(
        list,
        got.online.length
          ? h(
              "div",
              { class: "crowd night" },
              h("div", { class: "crowd__back", "aria-hidden": "true" }, pic(VALLEY(), "", { eager: true })),
              crowd(got.online),
            )
          : null,
        got.online.length
          ? h(
              "ul",
              { class: "prows prows--all" },
              got.online.map((p) => hereRow(p, badges.shown(book, p))),
            )
          : empty(t("adm.people.offline")),
        got.total > got.online.length && h("p", { class: "bit__about" }, t("adm.people.first", count(got.online.length), count(got.total))),
      );
    else
      swap(
        list,
        got.worlds.length
          ? h(
              "ul",
              { class: "hereabouts" },
              got.worlds.map((w) => {
                const g = playing(w.game),
                  time = lasting(w.opened);
                return card(
                  { id: w.host, name: w.name },
                  {
                    words: g ? g[0] : "Minecraft",
                    more: g?.[1],
                    tags: [OPEN[w.audience] ?? w.audience, w.hidden && HIDDEN],
                    side: time ? t("adm.worlds.for", time) : t("adm.worlds.now"),
                  },
                );
              }),
            )
          : empty(t("adm.worlds.none")),
        h("p", { class: "bit__about" }, t("adm.worlds.about")),
      );
  }
  return {
    live: (rest) => rest[0] === "online" || rest[0] === "worlds",
    async open([view], { again } = {}) {
      title(t("adm.tab.people"));
      // who has which badge is only a mark beside a name: the lists do not wait for it
      badges.book().then(
        (all) => (book = all),
        () => {},
      );
      if (view === "online" || view === "worlds") {
        if (!again) menu(`#people/${view}`);
        return now(view);
      }
      const mine = ++turn;
      menu("#people");
      const [got, o] = await Promise.all([here(call).catch(() => null), call("/admin/overview").catch(() => null)]);
      if (mine !== turn) return;
      if (got) tell(got);
      if (o) totals.accounts = o.accounts;
      menu("#people");
      order = view === "new" && !query && totals.accounts <= ALL ? "new" : "seen";
      // the newest are only known once everybody is here
      let on = await fetchAll(true, order === "new");
      while (on && order === "new" && !more.hidden) on = await fetchAll(false, true);
      if (on && order === "new") draw();
      const exact =
        on && jump && all.find((u) => u.name.toLowerCase() === query.toLowerCase() || u.id === query.replaceAll("-", "").toLowerCase());
      jump = false;
      if (!exact) return;
      query = "";
      location.hash = `#person/${exact.id}`;
    },
    // from the field at the top of every page
    find(typed) {
      query = typed;
      jump = true;
    },
  };
}
