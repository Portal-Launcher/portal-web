// The menu of the account pages: your profile, friends and settings, and your year once it is out. The same on every page it is on.
import { signOut } from "./_api.js";
import { $, $$, leave } from "./_dom.js";

export function meBar(who) {
  $("[data-admin]").hidden = !who.admin;
  $("[data-curator]").hidden = !who.curator;
  for (const b of $$("[data-out]")) b.addEventListener("click", () => leave(signOut));
}
/** Marks where you are, and brings it into sight where the menu is wider than the screen. */
export function meAt(name) {
  for (const a of $$("[data-mebar] [data-tab]"))
    if (a.dataset.tab === name) {
      a.setAttribute("aria-current", "page");
      a.scrollIntoView({ block: "nearest", inline: "center" });
    } else a.removeAttribute("aria-current");
}
