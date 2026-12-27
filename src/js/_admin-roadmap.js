// The roadmap: what is built, what comes next and what could be added, as cards in columns, on boards that are the tabs
// here. The cards, and the names of the boards and of their areas, come from the service (src/roadmap.ts in portal-api),
// which gives them to the team alone: nothing of them may stand in this site's files, which anybody can read. Every
// board and every card has an address (#roadmap/rust, #roadmap/12). A card is dragged to another place, or moved in
// its dialog. Over them are the board's screenshots (_admin-shots.js).
import { $, $$, ask, count, h, hold, icon } from "./_dom.js";
import { button, empty, parts, pct, put } from "./_admin-kit.js";
import { shots } from "./_admin-shots.js";
import { t } from "./_say.js";
import plus from "../icons/plus.svg";

const COLUMNS = {
  out: [t("adm.road.out"), t("adm.road.out.about")],
  built: [t("adm.road.built"), t("adm.road.built.about")],
  doing: [t("adm.road.doing"), t("adm.road.doing.about")],
  next: [t("adm.road.next"), t("adm.road.next.about")],
  later: [t("adm.road.later"), t("adm.road.later.about")],
  idea: [t("adm.road.idea"), t("adm.road.idea.about")],
};
const NEW = t("adm.road.new"),
  OWNER = t("adm.road.owner");
// what is over is long and seldom read: the first cards show, and a press shows the rest
const SHORT = { out: 8, built: 8 };
// what the board's progress counts: ideas are not promised, so they are no part of it
const COUNTED = ["out", "built", "doing", "next", "later"];

const fits = (card, { words, area, fresh, owner }, areas) =>
  (!area || card.area === area) &&
  (!fresh || card.fresh) &&
  (!owner || card.owner) &&
  words.every((word) => `${card.title} ${card.line} ${areas[card.area] ?? ""}`.toLowerCase().includes(word));
/** The cards that fit, by column. A column this page does not know yet is left out, and one that is over shows once it has cards. */
export function sorted(cards, looking, areas) {
  const by = new Map(Object.keys(COLUMNS).map((col) => [col, []]));
  for (const card of cards) if (fits(card, looking, areas)) by.get(card.col)?.push(card);
  if (!cards.some((card) => card.col === "out")) by.delete("out");
  return by;
}
/** The card a dropped one goes in front of: the first whose middle is below the pointer. `null` is the end. */
export const before = (boxes, y) => boxes.find((box) => y < box.top + box.height / 2)?.id ?? null;

export function roadmap({ call, box, title, changed }) {
  const ALL = { words: [], area: "", fresh: false, owner: false };
  let got = null,
    was = "",
    // the board that shows, one of got.boards
    on = null,
    looking = ALL,
    whole = new Set(),
    held = null;
  const here = () => got.cards.filter((card) => card.board === on.id);
  const said = h("p", { class: "note-line", role: "status" }),
    way = h("div", { class: "road__way" }),
    tabs = h("div", {}),
    about = h("p", { class: "road__about" }),
    board = h("div", { class: "road", tabindex: "-1" });

  const send = async (path, method, body, quiet) => {
    const next = await call(`/admin/roadmap${path}`, { method, body, quiet });
    changed("log");
    take(next);
    return next;
  };
  function take(next) {
    got = next;
    on = got.boards.find((one) => one.id === on?.id) ?? got.boards[0];
    // read again every half minute: what did not change stays as it stands, with the keyboard's place and the scrolling
    const now = JSON.stringify([on.id, next.boards, next.cards, next.shots]);
    if (now === was) return;
    was = now;
    draw();
  }
  /** Another board: its name in the tabs, what it is about, its areas to choose from, and nothing looked for yet. */
  function turn(to) {
    const same = to.id === on?.id;
    on = to;
    if (same) return;
    looking = ALL;
    whole = new Set();
    find.value = "";
    for (const b of [fresh, owner]) b.setAttribute("aria-pressed", "false");
    say();
    board.scrollLeft = 0;
    take(got);
  }
  const say = (...words) => said.replaceChildren(...words);
  /** A sentence with a card's title in it, which stands as it was written. */
  const named = (words, name, ...more) => put(t(words, null, ...more), null, h("b", { class: "as-written" }, name));

  // ---- moving a card with the mouse ----
  const col = (e) => e.target.closest?.("[data-col]");
  const spot = h("li", { class: "road__spot", "aria-hidden": "true" });
  const over = (e) => {
    const list = held && col(e)?.querySelector("ul");
    if (!list) return null;
    const boxes = $$("[data-card]", list)
      .filter((li) => li !== held)
      .map((li) => ({ id: +li.dataset.card, ...li.getBoundingClientRect().toJSON() }));
    return { list, id: before(boxes, e.clientY) };
  };
  board.addEventListener("dragstart", (e) => {
    held = e.target.closest?.("[data-card]");
    if (!held) return;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", $("a", held).textContent);
    requestAnimationFrame(() => held?.classList.add("is-held"));
  });
  board.addEventListener("dragover", (e) => {
    const to = over(e);
    if (!to) return;
    e.preventDefault();
    const at = to.id ? $(`[data-card="${to.id}"]`, to.list) : $(".road__all", to.list);
    if (spot.parentElement !== to.list || spot.nextElementSibling !== at) to.list.insertBefore(spot, at);
  });
  board.addEventListener("drop", async (e) => {
    const to = over(e),
      li = held;
    if (!to) return;
    e.preventDefault();
    const into = to.list.closest("[data-col]").dataset.col,
      card = got.cards.find((one) => one.id === +li.dataset.card);
    letGo();
    to.list.insertBefore(li, to.id ? $(`[data-card="${to.id}"]`, to.list) : $(".road__all", to.list));
    // among cards that are filtered or folded away, the end of what shows is not the end of the column
    const seen = $$("[data-card]", to.list),
      after = +seen[seen.indexOf(li) - 1]?.dataset.card || 0;
    try {
      await send(`/${card.id}`, "PATCH", { col: into, before: to.id ?? follows(into, after, card.id) });
      say(...named(t("adm.road.moved"), card.title, COLUMNS[into][0]));
    } catch {
      draw();
    }
  });
  function letGo() {
    held?.classList.remove("is-held");
    held = null;
    spot.remove();
  }
  board.addEventListener("dragend", letGo);
  // its columns scroll by themselves once the whole board is in sight; until then the wheel moves the page
  new IntersectionObserver(([e]) => board.classList.toggle("is-whole", e.intersectionRatio > 0.95), { threshold: 0.95 }).observe(board);
  /** Which card stands behind this one in its column. */
  const behind = (card) => {
    const list = here().filter((one) => one.col === card.col);
    return list[list.findIndex((one) => one.id === card.id) + 1]?.id ?? null;
  };
  /** What a card goes in front of once it stands behind `after` in a column, 0 for its top. */
  const follows = (into, after, card) => {
    const list = here().filter((one) => one.col === into && one.id !== card);
    return list[list.findIndex((one) => one.id === after) + 1]?.id ?? null;
  };

  // the names of the boards, over the one that shows. One board needs no tabs
  function names() {
    const now = `#roadmap/${on.id}`,
      all = JSON.stringify(got.boards.map((one) => [one.id, one.name]));
    if (tabs.dataset.of !== all) {
      tabs.dataset.of = all;
      const written = got.boards.map((one) => [`#roadmap/${one.id}`, h("span", { class: "as-written" }, one.name)]);
      tabs.replaceChildren(...(written.length > 1 ? [parts(t("adm.tab.roadmap"), written, now)] : []));
    }
    for (const a of $$("a", tabs))
      if (a.getAttribute("href") === now) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
  }

  // ---- the board ----
  const mark = (words, cls = "") => h("em", { class: `road__tag ${cls}` }, words);
  const cardOf = (card) =>
    h(
      "li",
      { class: "road__card", "data-card": card.id, draggable: "true" },
      h("a", { class: "as-written", href: `#roadmap/${card.id}`, draggable: "false" }, card.title),
      card.line && h("p", { class: "as-written" }, card.line),
      h("div", {}, h("span", {}, on.areas[card.area] ?? card.area), card.owner && mark(OWNER, "is-owner"), card.fresh && mark(NEW)),
    );
  function column([name, cards]) {
    const [head, about] = COLUMNS[name],
      most = whole.has(name) ? Infinity : (SHORT[name] ?? Infinity),
      add = h(
        "button",
        { class: "btn btn--icon btn--sm", type: "button", "aria-label": t("adm.road.addTo", head), title: t("adm.road.addTo", head) },
        icon(plus),
      );
    add.addEventListener("click", () => edit(null, name));
    return h(
      "section",
      { class: "road__col", "data-col": name, "aria-label": head },
      h("header", {}, h("h2", {}, head, h("small", {}, count(cards.length))), add, h("p", {}, about)),
      h(
        "ul",
        {},
        ...cards.slice(0, most).map(cardOf),
        cards.length > most &&
          h(
            "li",
            { class: "road__all" },
            button(t("adm.showAll", count(cards.length)), () => {
              whole.add(name);
              draw();
              $$(`[data-col="${name}"] [data-card] a`, board)[most]?.focus({ preventScroll: true });
            }),
          ),
        !cards.length &&
          h("li", { class: "road__none" }, here().some((card) => card.col === name) ? t("adm.road.noFit") : t("adm.road.none")),
      ),
    );
  }
  function draw() {
    const cards = here(),
      left = board.scrollLeft,
      focused = board.contains(document.activeElement) ? document.activeElement.closest("[data-card]")?.dataset.card : null;
    board.replaceChildren(...[...sorted(cards, looking, on.areas)].map(column));
    board.scrollLeft = left;
    if (focused) $(`[data-card="${focused}"] a`, board)?.focus({ preventScroll: true });
    const counted = COUNTED.map((name) => [name, cards.filter((card) => card.col === name).length]).filter(([, n]) => n),
      all = counted.reduce((sum, [, n]) => sum + n, 0);
    names();
    pictures.draw(
      on.id,
      got.shots.filter((shot) => shot.board === on.id),
      cards,
    );
    about.replaceChildren(h("span", { class: "as-written" }, on.about), " ", t("adm.road.about"));
    area.replaceChildren(
      ...[["", t("adm.road.area.all")], ...Object.entries(on.areas)].map(([key, words]) => h("option", { value: key }, words)),
    );
    area.value = looking.area;
    way.replaceChildren(
      ...(all
        ? [
            h(
              "div",
              { class: "road__bar", "aria-hidden": "true" },
              counted.map(([name, n]) => h("i", { class: `is-${name}`, style: `flex-grow:${n}` })),
            ),
            h(
              "ul",
              { class: "road__key" },
              counted.map(([name, n]) => h("li", { class: `is-${name}` }, COLUMNS[name][0], " ", h("b", {}, pct(n, all)))),
            ),
          ]
        : [empty(t("adm.road.empty"))]),
    );
  }

  // ---- one card ----
  let asked = 0;
  async function edit(card, into = "idea") {
    const n = ++asked,
      id = (name) => `road-${name}-${n}`;
    const field = (name, words, input) => h("div", { class: "road__f" }, h("label", { for: id(name) }, words), input);
    const pick = (name, list, on) =>
      h(
        "select",
        { class: "field", id: id(name) },
        list.map(([key, words]) => h("option", { value: key, selected: key === on }, words)),
      );
    const tick = (name, words, on) =>
      h("label", { class: "door__alone" }, h("input", { type: "checkbox", id: id(name), checked: !!on }), h("span", {}, words));
    const columns = Object.entries(COLUMNS).map(([key, [words]]) => [key, words]),
      name = h("input", { class: "field", id: id("title"), maxlength: 80, autocomplete: "off", value: card?.title ?? "" }),
      line = h("textarea", { class: "field", id: id("line"), maxlength: 400, rows: 4 }, card?.line ?? ""),
      where = pick("col", columns, card?.col ?? into),
      subject = pick("area", Object.entries(on.areas), card?.area ?? looking.area),
      isNew = tick("new", t("adm.road.f.new"), card?.fresh),
      waits = tick("owner", t("adm.road.f.owner"), card?.owner),
      place = h("select", { class: "field", id: id("place") });
    // where in the column, by the card it stands behind: the value is the card it goes in front of. A new one goes to the end
    const places = () => {
      const list = here().filter((one) => one.col === where.value && one.id !== card?.id),
        now = card?.col === where.value ? behind(card) : null;
      place.replaceChildren(
        ...[null, ...list].map((one, i) => {
          const next = list[i]?.id ?? "";
          return h("option", { value: next, selected: next === (now ?? "") }, one ? t("adm.road.after", one.title) : t("adm.road.top"));
        }),
      );
    };
    places();
    where.addEventListener("change", places);
    const QUIET = [400, 404, 409];
    const off =
      card &&
      button(
        t("adm.remove"),
        async () => {
          try {
            await send(`/${card.id}`, "DELETE", undefined, QUIET);
          } catch (e) {
            wrong.textContent = e.message;
            return;
          }
          off.closest("dialog").close("no");
          const undo = button(t("adm.road.undo"), async () => {
            await send(`/${card.id}`, "PATCH", { back: true });
            say(...named(t("adm.road.moved"), card.title, COLUMNS[card.col][0]));
          });
          say(...named(t("adm.road.removed"), card.title), " ", undo);
        },
        "btn btn--danger",
      );
    const wrong = h("p", { class: "note-line is-bad ask__note", role: "alert" });
    await ask({
      title: card ? t("adm.road.edit") : t("adm.road.add"),
      body: [
        field("title", t("adm.road.f.title"), name),
        field("line", t("adm.road.f.line"), line),
        h("div", { class: "road__two" }, field("col", t("adm.road.f.col"), where), field("place", t("adm.road.f.place"), place)),
        field("area", t("adm.road.f.area"), subject),
        isNew,
        waits,
        wrong,
      ],
      yes: card ? t("adm.save") : t("adm.road.add"),
      cls: "ask--card",
      aside: off,
      act: async () => {
        const body = {
          ...{ title: name.value, line: line.value, col: where.value, area: subject.value, before: +place.value || null },
          ...{ fresh: $("input", isNew).checked, owner: $("input", waits).checked },
        };
        if (card) return send(`/${card.id}`, "PATCH", body, QUIET);
        const next = await send("", "POST", { ...body, board: on.id }, QUIET);
        // a new card goes to the end; somewhere else is a move of its own
        if (body.before) await send(`/${next.id}`, "PATCH", { before: body.before }, QUIET);
        say(...named(t("adm.road.added"), body.title.trim(), COLUMNS[body.col][0]));
      },
    });
    // opened by its address: the page goes on under the board's
    if (card && location.hash === `#roadmap/${card.id}`) history.replaceState(null, "", `#roadmap/${on.id}`);
    // the row was drawn anew, so the keyboard goes on at the card as it is now
    if (card) $(`[data-card="${card.id}"] a`, board)?.focus({ preventScroll: true });
  }

  board.addEventListener("click", (e) => {
    const a = e.target.closest("[data-card] a");
    if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    edit(got.cards.find((card) => card.id === +a.closest("[data-card]").dataset.card));
  });

  // ---- what stands over the board ----
  const pictures = shots({ send, say, named, open: (id) => edit(got.cards.find((card) => card.id === id)) });
  const find = h("input", {
    ...{ class: "field", type: "search", id: "road-find", maxlength: 60, autocomplete: "off", spellcheck: "false" },
    ...{ placeholder: t("adm.road.find"), "aria-label": t("adm.road.find") },
  });
  const area = h("select", { class: "field", "aria-label": t("adm.road.f.area") });
  const look = (more) => {
    looking = { ...looking, ...more };
    draw();
  };
  find.addEventListener("input", () => look({ words: find.value.toLowerCase().split(/\s+/).filter(Boolean) }));
  area.addEventListener("change", () => look({ area: area.value }));
  const only = (what, words) => {
    const b = button(words, () => {
      look({ [what]: !looking[what] });
      b.setAttribute("aria-pressed", String(looking[what]));
    });
    b.setAttribute("aria-pressed", "false");
    return b;
  };
  const fresh = only("fresh", NEW),
    owner = only("owner", OWNER);
  const link = button(t("adm.road.link"), async () => {
    const address = `${location.origin}${location.pathname}#roadmap/${on.id}`;
    try {
      await navigator.clipboard.writeText(address);
      link.textContent = t("adm.copied");
      setTimeout(() => (link.textContent = t("adm.road.link")), 2000);
    } catch {
      say(address);
    }
  });
  const add = button(t("adm.road.add"), () => edit(null), "btn btn--sm btn--primary");
  const frame = [
    tabs,
    about,
    way,
    pictures.box,
    h("div", { class: "road__tools" }, find, area, fresh, owner, h("span", {}, link, add)),
    said,
    board,
  ];

  return {
    // somebody else on the team may be moving cards too; not while one is held
    live: () => !held,
    async open([id], { again } = {}) {
      title(t("adm.tab.roadmap"));
      if (!board.isConnected) box.replaceChildren(...frame);
      if (!again) say();
      const next = await call("/admin/roadmap"),
        card = next.cards.find((one) => one.id === +id);
      got = next;
      turn(
        next.boards.find((one) => one.id === (card ? card.board : id)) ?? next.boards.find((one) => one.id === on?.id) ?? next.boards[0],
      );
      take(next);
      if (again) return;
      if (card) return edit(card);
      if (+id) {
        say(t("adm.road.gone"));
        history.replaceState(null, "", `#roadmap/${on.id}`);
      }
    },
  };
}
