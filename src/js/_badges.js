// A badge as a thing: it hangs beside a name, and pressing it brings it close, where it can be turned right round.
import award from "../icons/award.svg";
import x from "../icons/x.svg";
import { h, icon } from "./_dom.js";
import { badgeOf, dayOf } from "./_life.js";
import { at, t } from "./_say.js";
import { turner } from "./_turn.js";

/** The picture of a badge, or a plain mark for one this page does not know yet. */
export function art(id, size, cls = "", n = 0) {
  const plain = () => h("span", { class: `badge-art is-plain ${cls}` }, icon(award));
  const about = badgeOf(id, n);
  if (!about.known) return plain();
  const img = h("img", {
    class: `badge-art ${cls}`,
    src: `/static/badges/${about.art}.webp`,
    alt: "",
    width: size,
    height: size,
    decoding: "async",
    draggable: "false",
  });
  img.addEventListener("error", () => img.replaceWith(plain()), { once: true });
  return img;
}
/** Beside a name in a list: its small drawing, one for a dark page and one for a light, and only its name to say. */
const mark = ({ id }) => {
  if (!badgeOf(id).known) return art(id, 20);
  return ["", "-light"].map((on) =>
    h("img", {
      class: on ? "mark__light" : "mark__dark",
      src: `/static/badges/${id}-mark${on}.webp`,
      alt: "",
      width: 20,
      height: 20,
      loading: "lazy",
      decoding: "async",
    }),
  );
};
export const marks = (badges) =>
  (badges ?? []).length
    ? h(
        "span",
        { class: "marks" },
        badges.map((b) =>
          h("span", { class: "mark", title: badgeOf(b.id, b.n).name }, mark(b), h("span", { class: "sr" }, badgeOf(b.id, b.n).name)),
        ),
      )
    : null;
/** On a profile. */
export const thing = (badge) => {
  const about = badgeOf(badge.id, badge.n),
    b = h(
      "button",
      { class: "thing", type: "button", title: about.name, "aria-label": t("acc.badge.look", about.name) },
      art(badge.id, 64, "", badge.n),
    );
  b.addEventListener("click", () => close(badge, b));
  return b;
};

// a badge of one day says its year, the others the day they came
const since = (one, about) => (one.id === "christmas" ? String(new Date(one.at).getFullYear()) : about.since(dayOf(one.at)));
/** In a list: what it is for and since when, beside it. */
export const badge = (one) => {
  const about = badgeOf(one.id, one.n),
    b = h(
      "button",
      { class: "bdg", type: "button" },
      art(one.id, 52, "", one.n),
      h("span", {}, h("strong", {}, about.name), h("small", {}, about.says), one.at ? h("small", {}, since(one, about)) : null),
    );
  b.addEventListener("click", () => close(one, b));
  return b;
};

function close(badge, back) {
  const about = badgeOf(badge.id, badge.n),
    shown = h("div", { class: "turner" }, art(badge.id, 240, "", badge.n));
  if (about.known) {
    const turning = turner(shown, about.art);
    turning.load().then(
      () => {
        shown.replaceChildren();
        shown.tabIndex = 0;
        shown.setAttribute("role", "img");
        shown.setAttribute("aria-label", t("acc.badge.turn", about.name));
        turning.spin();
      },
      () => {},
    );
  }
  const box = h(
    "dialog",
    { class: "ask closer", "aria-labelledby": "closer-h" },
    h(
      "button",
      { class: "btn btn--ghost btn--icon closer__x", type: "button", "aria-label": t("acc.c.close"), onclick: () => box.close() },
      icon(x),
    ),
    shown,
    h("h2", { id: "closer-h" }, about.name),
    h("p", {}, about.says),
    badge.at ? h("p", { class: "closer__since" }, since(badge, about)) : null,
    h("p", {}, h("a", { class: "link", href: `${at("/help/badges")}${about.known ? "#" + badge.id : ""}` }, t("acc.badge.all"))),
  );
  box.addEventListener("click", (e) => e.target === box && box.close());
  box.addEventListener("close", () => {
    box.remove();
    back?.focus({ preventScroll: true });
  });
  document.body.append(box);
  box.showModal();
}
