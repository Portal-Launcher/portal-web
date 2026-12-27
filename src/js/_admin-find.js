// The box at the top: a player or a page of this page. What it offers while somebody types is only what this page knows
// already, because every search for a name is written to the log: asking the service waits for a press on "Search for".
import { $$, h, icon } from "./_dom.js";
import { face } from "./_face.js";
import { t } from "./_say.js";
import look from "../icons/search.svg";
import into from "../icons/arrow-right.svg";

const KEPT = "portal-admin-looked",
  MOST = 6;
const lately = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEPT)) ?? [];
  } catch {
    return [];
  }
};
/** Whose page was open: the last three are offered before anything is typed, until this tab is closed. */
export const looked = ({ id, name }) => {
  try {
    sessionStorage.setItem(KEPT, JSON.stringify([{ id, name }, ...lately().filter((p) => p.id !== id)].slice(0, 3)));
  } catch {}
};
const PLACES = [
  ["people", "online", t("adm.people.online")],
  ["people", "worlds", t("adm.people.worlds")],
  ["profiles", "social", t("adm.rep.social")],
  ["profiles", "decided", t("adm.rep.decided")],
  ["profiles", "badges", t("adm.badges")],
  ["discover", "collections", t("adm.disc.collections")],
  ["discover", "weeks", t("adm.disc.weeks")],
  ["discover", "reviews", t("adm.disc.reviews")],
  ["discover", "makers", t("adm.disc.makers")],
  ["statistics", "players", t("adm.stats.players")],
  ["statistics", "features", t("adm.stats.features")],
  ["statistics", "crashes", t("adm.stats.crashes")],
  ["statistics", "games", t("adm.col.games")],
  ["statistics", "pcs", t("adm.stats.pcs")],
  ["service", "team", t("adm.service.team")],
  ["service", "passkeys", t("adm.service.passkeys")],
  ["service", "log", t("adm.service.log")],
];

/** `form` has one field; `known` are the people this page has read; `search(typed)` asks the service. */
export function finder({ form, known, search }) {
  const field = form.elements.q,
    list = h("ul", { class: "find__all", id: "find-all", role: "listbox", "aria-label": t("adm.findLong"), hidden: true });
  form.append(list);
  for (const [k, v] of Object.entries({
    role: "combobox",
    "aria-expanded": "false",
    "aria-controls": "find-all",
    "aria-autocomplete": "list",
  }))
    field.setAttribute(k, v);
  const tabs = $$("[data-tab]").map((a) => ({ href: a.hash, name: a.querySelector("span").textContent }));
  const under = (tab) => tabs.find((one) => one.href === `#${tab}`)?.name ?? "";
  const pages = [...tabs, ...PLACES.map(([tab, part, name]) => ({ href: `#${tab}/${part}`, name, of: under(tab) }))];
  let at = -1;
  const shut = () => {
    list.hidden = true;
    at = -1;
    field.setAttribute("aria-expanded", "false");
    field.removeAttribute("aria-activedescendant");
  };
  const option = (go, ...kids) => {
    const li = h(
      "li",
      { role: "option", id: `find-${list.children.length}-${Math.random().toString(36).slice(2, 7)}`, "aria-selected": "false" },
      ...kids,
    );
    // the press comes before the field loses the keyboard, so nothing closes under the finger
    li.addEventListener("pointerdown", (e) => e.preventDefault());
    li.addEventListener("click", go);
    li.go = go;
    return li;
  };
  const open = (href) => () => {
    shut();
    field.value = "";
    field.blur();
    location.hash = href;
  };
  const someone = (p) => option(open(`#person/${p.id}`), face(p, "xs"), h("span", { class: "as-written" }, p.name));
  function draw() {
    const typed = field.value.trim(),
      low = typed.toLowerCase();
    at = -1;
    field.removeAttribute("aria-activedescendant");
    if (!typed) {
      const last = lately();
      list.replaceChildren(
        ...(last.length ? [h("li", { class: "find__h", role: "presentation" }, t("adm.find.last")), ...last.map(someone)] : []),
      );
    } else {
      const people = [...known.values()].filter((p) => p.name?.toLowerCase().includes(low));
      people.sort((a, b) => b.name.toLowerCase().startsWith(low) - a.name.toLowerCase().startsWith(low) || a.name.localeCompare(b.name));
      const places = pages.filter((p) => p.name.toLowerCase().includes(low));
      list.replaceChildren(
        ...people.slice(0, MOST).map(someone),
        ...places.slice(0, MOST).map((p) => option(open(p.href), icon(into), h("span", {}, p.name), p.of ? h("small", {}, p.of) : null)),
        ...(typed.length <= 36 ? [option(() => ask(), icon(look), h("span", { class: "as-written" }, t("adm.find.ask", typed)))] : []),
      );
    }
    list.hidden = !list.children.length;
    field.setAttribute("aria-expanded", String(!list.hidden));
  }
  function ask() {
    const typed = field.value.trim();
    if (!typed) return;
    shut();
    search(typed);
  }
  const move = (by) => {
    const all = [...list.querySelectorAll('[role="option"]')];
    if (!all.length) return;
    at = at < 0 ? (by > 0 ? 0 : all.length - 1) : (at + by + all.length) % all.length;
    all.forEach((li, i) => li.setAttribute("aria-selected", String(i === at)));
    field.setAttribute("aria-activedescendant", all[at].id);
    all[at].scrollIntoView({ block: "nearest" });
  };
  field.addEventListener("input", draw);
  field.addEventListener("focus", draw);
  field.addEventListener("blur", shut);
  field.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (list.hidden) draw();
      move(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Escape" && !list.hidden) {
      e.preventDefault();
      shut();
    }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const on = list.hidden || at < 0 ? null : list.querySelectorAll('[role="option"]')[at];
    if (on) on.go();
    else ask();
  });
}
