// One thing after another: everything that waits in a list on the left, and the one that is open beside it. A decision
// opens the next one; "Next" passes one over and decides nothing. On a phone the open one is a page of its own.
import { ago, count, h, icon } from "./_dom.js";
import { face } from "./_face.js";
import { t } from "./_say.js";
import arrow from "../icons/arrow-right.svg";

/** `all` is what waits; `line(one)` gives {who, name, words, at} for the list, `view(one)` the open one, `at` the first to open,
    `done` what was just decided, `under` what stands below the list. `pick(i)` hears which one is open. */
export function desk(all, { line, view, at = 0, done = "", under = null, pick, label, open = false }) {
  const list = h("ul", { class: "desk__list" }),
    here = h("span", { class: "desk__of" }),
    next = h("button", { class: "btn btn--sm", type: "button" }, t("adm.desk.next"), icon(arrow)),
    back = h("button", { class: "btn btn--sm desk__back", type: "button" }, t("adm.desk.all")),
    said = h("p", { class: "desk__done", role: "status" }, done),
    one = h("div", { class: "desk__one" }),
    box = h(
      "div",
      { class: "desk" },
      h("nav", { class: "desk__side", "aria-label": label }, list, under),
      h("div", { class: "desk__main" }, h("div", { class: "desk__bar" }, back, said, here, all.length > 1 ? next : null), one),
    );
  let now = Math.min(at, all.length - 1);
  const rows = all.map((it, i) => {
    const l = line(it),
      b = h(
        "button",
        { type: "button", class: "desk__row" },
        face(l.who, "s"),
        h("span", {}, h("strong", { class: l.name ? "as-written" : null }, l.name || l.none), h("span", {}, l.words)),
        h("small", {}, ago(l.at)),
      );
    b.addEventListener("click", () => {
      said.textContent = "";
      show(i, true);
    });
    list.append(h("li", {}, b));
    return b;
  });
  function show(i, opened) {
    now = i;
    pick?.(i);
    rows.forEach((b, k) => (k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    here.textContent = t("adm.of", count(i + 1), count(all.length));
    one.replaceChildren(view(all[i]));
    if (!opened) return;
    box.classList.add("is-open");
    const head = one.querySelector("h2");
    if (head) {
      head.tabIndex = -1;
      head.focus({ preventScroll: true });
    }
    if (matchMedia("(max-width: 860px)").matches) box.scrollIntoView({ block: "start" });
  }
  next.addEventListener("click", () => {
    said.textContent = "";
    show((now + 1) % all.length, true);
  });
  back.addEventListener("click", () => {
    box.classList.remove("is-open");
    rows[now].focus({ preventScroll: true });
  });
  // after a decision the keyboard goes on with the next one
  show(now, false);
  if (open) queueMicrotask(() => show(now, true));
  return box;
}
