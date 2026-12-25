// A list whose lines can be put in another order: by the handle at their side with a pointer or a finger, or with the up
// and down arrow keys on it. `list` is an <ul> or <ol>, `all` the things it shows, one line each, in the same order.
import { h, icon } from "./_dom.js";
import { t } from "./_say.js";
import grip from "../icons/grip-vertical.svg";

const still = matchMedia("(prefers-reduced-motion: reduce)");
/** Answers a function that makes the handle for a line. `done()` runs once, after something was moved. */
export function sorting({ list, all, name, done }) {
  const said = h("p", { class: "sr", role: "status" });
  list.after(said);
  // the others move over to make room, the one that is held stays under the hand
  const slide = (but, run) => {
    const was = new Map([...list.children].map((li) => [li, li.offsetTop]));
    run();
    if (still.matches) return;
    for (const [li, top] of was)
      if (li !== but && li.offsetTop !== top)
        li.animate([{ translate: `0 ${top - li.offsetTop}px` }, { translate: "0 0" }], {
          duration: 180,
          easing: "cubic-bezier(.2,.8,.2,1)",
        });
  };
  const move = (one, to, li, held) => {
    const from = all.indexOf(one);
    if (to < 0 || to >= all.length || to === from) return false;
    all.splice(to, 0, ...all.splice(from, 1));
    slide(held ? li : null, () => list.insertBefore(li, list.children[to + (to > from ? 1 : 0)] ?? null));
    said.textContent = t("acc.sort.place", name(one), to + 1, all.length);
    return true;
  };
  return (one, li) => {
    const b = h("button", { class: "grip", type: "button", "aria-label": t("acc.sort.move", name(one)) }, icon(grip));
    b.addEventListener("keydown", (e) => {
      const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (!by) return;
      e.preventDefault();
      if (move(one, all.indexOf(one) + by, li)) (b.focus(), done());
    });
    b.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      b.focus({ preventScroll: true });
      const from = all.indexOf(one),
        hold = e.pageY - li.offsetTop;
      b.setPointerCapture(e.pointerId);
      li.classList.add("is-held");
      // near the edge of the window the page goes along, for a list longer than the screen
      let y = e.clientY,
        frame = 0,
        id = e.pointerId;
      const place = () => {
        const top = y + scrollY - hold,
          at = all.indexOf(one),
          [up, down] = [list.children[at - 1], list.children[at + 1]];
        if (up && top < up.offsetTop + up.offsetHeight / 2) move(one, at - 1, li, true);
        else if (down && top + li.offsetHeight > down.offsetTop + down.offsetHeight / 2) move(one, at + 1, li, true);
        if (!b.hasPointerCapture(id)) b.setPointerCapture(id);
        const [first, last] = [list.firstElementChild.offsetTop, list.lastElementChild.offsetTop];
        li.style.translate = `0 ${Math.min(last, Math.max(first, top)) - li.offsetTop}px`;
      };
      const roll = () => {
        const by = y < 110 ? y - 110 : y > innerHeight - 90 ? y - innerHeight + 90 : 0;
        if (by) {
          scrollBy(0, by / 8);
          place();
        }
        frame = requestAnimationFrame(roll);
      };
      frame = requestAnimationFrame(roll);
      const to = (e) => {
        y = e.clientY;
        place();
      };
      const drop = () => {
        cancelAnimationFrame(frame);
        b.removeEventListener("pointermove", to);
        b.removeEventListener("pointerup", drop);
        b.removeEventListener("pointercancel", drop);
        li.classList.remove("is-held");
        li.style.translate = "";
        if (all.indexOf(one) !== from) done();
      };
      b.addEventListener("pointermove", to);
      b.addEventListener("pointerup", drop);
      b.addEventListener("pointercancel", drop);
    });
    return b;
  };
}
