// What the parts of the account page share.
import { h, hold, icon } from "./_dom.js";
import { t } from "./_say.js";

export const note = (el, text, kind = "") => {
  if (!el) return;
  el.textContent = text;
  el.className = `note-line${kind ? " is-" + kind : ""}`;
};
let box, off;
/** Says that something is done, at the foot of the page for a few seconds, wherever it was pressed. */
export function told(text) {
  box ??= document.body.appendChild(h("p", { class: "told", role: "status" }));
  box.textContent = text;
  box.classList.add("is-on");
  clearTimeout(off);
  off = setTimeout(() => box.classList.remove("is-on"), 5000);
}
/**
 * A button. `whole`: what it does in full for whoever only hears it, "Remove Robin" for one that shows "Remove". Without
 * the label's own words in it, those are said first, so that saying what is on the button always presses it.
 */
export function act(label, svg, run, cls = "btn btn--sm", whole = "") {
  const said = !whole || whole.includes(label) ? whole : t("acc.c.labelled", label, whole);
  const b = h("button", { class: cls, type: "button", "aria-label": said || null }, svg && icon(svg), label);
  b.addEventListener("click", hold(b, run));
  return b;
}
