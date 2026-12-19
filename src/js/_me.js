import { own } from "./_dom.js";
// On every page: if this browser has signed in before, show whose account it is in the bar.
import { hinted, me } from "./_api.js";
import user from "../icons/user.svg";
export default function () {
  const link = document.querySelector("[data-me]");
  if (!link) return;
  const paint = (who) => {
    link.href = "/account";
    const old = link.querySelector("svg");
    if (old && !old.dataset.me) {
      const box = document.createElement("span");
      box.innerHTML = own(user.replace("<svg", '<svg class="icon" aria-hidden="true" data-me="1"'));
      old.replaceWith(box.firstChild);
    }
    link.querySelector("span").textContent = who.name;
    link.setAttribute("aria-label", `Your account, ${who.name}`);
  };
  // asked directly, not heard as an event: the page's own script may have asked before this one loaded
  addEventListener("portal-me", (e) => paint(e.detail));
  // signed out, or signed in as somebody else, in another tab: this page's bar follows
  const was = { href: link.getAttribute("href"), text: link.querySelector("span").textContent, label: link.getAttribute("aria-label") };
  const first = link.querySelector("svg");
  const clear = () => {
    if (first && !first.isConnected) link.querySelector("svg")?.replaceWith(first);
    link.href = was.href;
    link.querySelector("span").textContent = was.text;
    was.label === null ? link.removeAttribute("aria-label") : link.setAttribute("aria-label", was.label);
  };
  addEventListener("portal-out", clear);
  addEventListener("storage", (e) => {
    if (e.key !== "portal-in") return;
    if (e.newValue === null) clear();
    else if (e.newValue !== e.oldValue)
      me(false, true).then(
        (who) => (who ? paint(who) : clear()),
        () => {},
      );
  });
  if (hinted())
    me().then(
      (who) => who && paint(who),
      () => {},
    );
}
