// Where the account page is. What is yours is at /account, each part behind the #. Somebody's profile is at its number,
// /18/Robin, with the part of it that is open behind the #. Going from one to the other loads nothing: it is one page.
import { at } from "./_say.js";
import { numberIn } from "./_number.js";

/** the parts of a profile, as its address says them */
export const PLACES = ["overview", "stats", "wardrobe", "played", "reviews", "collections"];
// what else can stand behind the # at /account, and never means part of the profile that is open
const PARTS = ["visibility", "privacy", "accounts", "modrinth", "devices", "data", "delete"],
  OWN = ["profile", "friends", "messages", "settings", "edit", "as", "person", "compare", "collections", "collection", ...PARTS];
export { PARTS };

let now = location.href;
/** Puts an address in the bar without going anywhere: Back does not stop at the one before. */
export const put = (to) => {
  history.replaceState(null, "", to);
  now = location.href;
};
/** The address of one part of a page: `base` is /18/Robin, or #person/<id> for somebody without a number. */
export const inside = (base, place) => (!place || place === "overview" ? base : `${base}${base.includes("#") ? "/" : "#"}${place}`);
/** The number of the profile that is open, or "". What is somebody's own, #friends say, is not part of it: the page goes there. */
export function numberHere() {
  const number = numberIn(location.pathname),
    name = location.hash.slice(1).split("/")[0];
  if (!number || PLACES.includes(name) || !OWN.includes(name)) return number;
  put(at("/account") + location.hash);
  return "";
}
/** `run` is called when the page is somewhere else: by a link, by Back, or by a script that changed what is behind the #. */
export function follow(run) {
  // going back from a number to a # tells both ways, and it is one move
  const moved = () => {
    if (location.href === now) return;
    now = location.href;
    run();
  };
  addEventListener("hashchange", moved);
  addEventListener("popstate", moved);
  // From a profile at its number to what is yours: the links say #friends, or /account#friends, and mean the same.
  // A press that somebody else took, or that opens a new tab, is left alone.
  addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    if (!numberIn(location.pathname)) return;
    const own = a.getAttribute("href").startsWith("#") || (a.origin === location.origin && a.pathname === at("/account"));
    if (!own || !OWN.includes(a.hash.slice(1).split("/")[0])) return;
    e.preventDefault();
    history.pushState(null, "", at("/account") + a.hash);
    moved();
  });
}
