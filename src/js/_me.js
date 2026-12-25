// On every page: if this browser has signed in before, show whose account it is in the bar.
import { hinted, me } from "./_api.js";
import { face } from "./_face.js";
import { at, t } from "./_say.js";
export default function () {
  const link = document.querySelector("[data-me]");
  if (!link) return;
  // the name beside the picture, not the picture (which is a span too)
  const text = () => link.querySelector(":scope > span:not(.face)");
  const paint = (who) => {
    link.href = at("/account");
    // their own head where the sign-in arrow was; a new one if the account changed
    const old = link.querySelector("svg, .face");
    if (old && old.dataset.me !== who.id) {
      const head = face(who, "bar", { eager: true });
      head.dataset.me = who.id;
      old.replaceWith(head);
    }
    text().textContent = who.name;
    link.setAttribute("aria-label", t("bar.yourAccount", who.name));
  };
  // asked directly, not heard as an event: the page's own script may have asked before this one loaded
  addEventListener("portal-me", (e) => paint(e.detail));
  // signed out, or signed in as somebody else, in another tab: this page's bar follows
  const was = { href: link.getAttribute("href"), text: text().textContent, label: link.getAttribute("aria-label") };
  const first = link.querySelector("svg");
  const clear = () => {
    if (first && !first.isConnected) link.querySelector(".face")?.replaceWith(first);
    link.href = was.href;
    text().textContent = was.text;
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
