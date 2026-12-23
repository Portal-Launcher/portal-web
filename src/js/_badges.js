// A badge as a thing: it hangs beside a name, and pressing it brings it close, where it can be turned right round.
// Each turn is a picture out of one strip (48 of them, eight to a row), so nothing is drawn live.
import award from "../icons/award.svg";
import x from "../icons/x.svg";
import { h, icon } from "./_dom.js";
import { badgeOf, dayOf } from "./_life.js";

const COUNT = 48,
  ACROSS = 8;
/** The picture of a badge, or a plain mark for one this page does not know yet. */
export function art(id, size, cls = "") {
  const plain = () => h("span", { class: `badge-art is-plain ${cls}` }, icon(award));
  if (!badgeOf(id).known) return plain();
  const img = h("img", {
    class: `badge-art ${cls}`,
    src: `/static/badges/${id}.webp`,
    alt: "",
    width: size,
    height: size,
    decoding: "async",
    draggable: "false",
  });
  img.addEventListener("error", () => img.replaceWith(plain()), { once: true });
  return img;
}
/** Beside a name in a list: small, and only its name to say. */
export const marks = (badges) =>
  (badges ?? []).length
    ? h(
        "span",
        { class: "marks" },
        badges.map((b) =>
          h("span", { class: "mark", title: badgeOf(b.id).name }, art(b.id, 20), h("span", { class: "sr" }, badgeOf(b.id).name)),
        ),
      )
    : null;
/** On a profile. */
export const thing = (badge) => {
  const about = badgeOf(badge.id),
    b = h("button", { class: "thing", type: "button", title: about.name, "aria-label": `${about.name}: look closer` }, art(badge.id, 64));
  b.addEventListener("click", () => close(badge, b));
  return b;
};

function close(badge, back) {
  const about = badgeOf(badge.id),
    calm = matchMedia("(prefers-reduced-motion: reduce)").matches,
    shown = h("div", { class: "turner" }, art(badge.id, 240));
  let turn = 0,
    held = null,
    raf = 0;
  const show = () => {
    const i = (((Math.round(turn * COUNT) % COUNT) + COUNT) % COUNT) | 0;
    shown.style.backgroundPosition = `${((i % ACROSS) / (ACROSS - 1)) * 100}% ${(Math.floor(i / ACROSS) / (COUNT / ACROSS - 1)) * 100}%`;
  };
  if (about.known) {
    const strip = new Image();
    strip.src = `/static/badges/${badge.id}-turn.webp`;
    strip.decode().then(
      () => {
        shown.replaceChildren();
        shown.style.backgroundImage = `url("${strip.src}")`;
        shown.classList.add("is-turning");
        shown.tabIndex = 0;
        shown.setAttribute("role", "img");
        shown.setAttribute("aria-label", `${about.name}. Left and Right turn it.`);
        if (calm) return show();
        // once round as it arrives, slowing to a stop
        const from = performance.now(),
          spin = (t) => {
            const k = Math.min(1, (t - from) / 1500);
            turn = 1 - Math.pow(1 - k, 3);
            show();
            if (k < 1 && held === null && box.open) raf = requestAnimationFrame(spin);
          };
        raf = requestAnimationFrame(spin);
      },
      () => {},
    );
    shown.addEventListener("pointerdown", (e) => {
      held = e.clientX;
      cancelAnimationFrame(raf);
      shown.setPointerCapture(e.pointerId);
    });
    shown.addEventListener("pointermove", (e) => {
      if (held === null) return;
      turn += (e.clientX - held) / 420;
      held = e.clientX;
      show();
    });
    for (const n of ["pointerup", "pointercancel"]) shown.addEventListener(n, () => (held = null));
    shown.addEventListener("keydown", (e) => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!by) return;
      e.preventDefault();
      cancelAnimationFrame(raf);
      turn += by / 24;
      show();
    });
  }
  const box = h(
    "dialog",
    { class: "ask closer", "aria-labelledby": "closer-h" },
    h(
      "button",
      { class: "btn btn--ghost btn--icon closer__x", type: "button", "aria-label": "Close", onclick: () => box.close() },
      icon(x),
    ),
    shown,
    h("h2", { id: "closer-h" }, about.name),
    h("p", {}, about.says),
    badge.at ? h("p", { class: "closer__since" }, about.since(dayOf(badge.at))) : null,
  );
  box.addEventListener("click", (e) => e.target === box && box.close());
  box.addEventListener("close", () => {
    cancelAnimationFrame(raf);
    box.remove();
    back?.focus({ preventScroll: true });
  });
  document.body.append(box);
  box.showModal();
}
