// What the parts of the account page share.
import { h, hold, icon } from "./_dom.js";

export const note = (el, text, kind = "") => {
  if (!el) return;
  el.textContent = text;
  el.className = `note-line${kind ? " is-" + kind : ""}`;
};
export function act(label, svg, run, cls = "btn btn--sm", whose = "") {
  const b = h("button", { class: cls, type: "button", "aria-label": whose ? `${label} ${whose}` : null }, svg && icon(svg), label);
  b.addEventListener("click", hold(b, run));
  return b;
}
