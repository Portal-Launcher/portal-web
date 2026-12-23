// What the parts of the account page share.
import { h, hold, icon } from "./_dom.js";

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
export function act(label, svg, run, cls = "btn btn--sm", whose = "") {
  const b = h("button", { class: cls, type: "button", "aria-label": whose ? `${label} ${whose}` : null }, svg && icon(svg), label);
  b.addEventListener("click", hold(b, run));
  return b;
}
