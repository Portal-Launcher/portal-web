// A badge that turns: each turn is a picture out of one strip (48 of them, eight to a row), so nothing is drawn live.
const COUNT = 48,
  ACROSS = 8;
const out = (k) => 1 - Math.pow(1 - k, 3);
/**
 * Lets `el` be turned by dragging and by Left and Right, from the first touch: the strip of badge `id` is fetched when the
 * pointer or the keyboard comes to it. Let go while it moves, it turns on a little. A drag is not a press, so no click
 * comes after one. `spin()` takes it once round; for somebody who wants no motion it only shows.
 */
export function turner(el, id) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let strip = null,
    ready = false,
    turn = 0,
    held = null,
    moved = 0,
    pace = 0,
    last = 0,
    raf = 0;
  const show = () => {
    if (!ready) return;
    const i = (((Math.round(turn * COUNT) % COUNT) + COUNT) % COUNT) | 0;
    el.style.backgroundPosition = `${((i % ACROSS) / (ACROSS - 1)) * 100}% ${(Math.floor(i / ACROSS) / (COUNT / ACROSS - 1)) * 100}%`;
  };
  const load = () =>
    (strip ??= (async () => {
      const img = new Image();
      img.src = `/static/badges/${id}-turn.webp`;
      await img.decode();
      el.style.backgroundImage = `url("${img.src}")`;
      el.classList.add("is-turning");
      ready = true;
      show();
    })().catch((e) => {
      strip = null; // tried again the next time
      throw e;
    }));
  const early = () => load().catch(() => {});
  const go = (by, ms) => {
    cancelAnimationFrame(raf);
    const from = performance.now(),
      at = turn,
      step = (t) => {
        const k = Math.min(1, Math.max(0, (t - from) / ms));
        turn = at + by * out(k);
        show();
        if (k < 1 && held === null && el.isConnected) raf = requestAnimationFrame(step);
      };
    raf = requestAnimationFrame(step);
  };
  for (const n of ["pointerenter", "focus"]) el.addEventListener(n, early);
  el.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    early();
    held = last = e.clientX;
    moved = pace = 0;
    cancelAnimationFrame(raf);
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener("pointermove", (e) => {
    if (held === null) return;
    const by = (e.clientX - last) / (el.clientWidth * 1.75);
    turn += by;
    pace = pace * 0.7 + by * 0.3;
    moved = Math.max(moved, Math.abs(e.clientX - held));
    last = e.clientX;
    show();
  });
  for (const n of ["pointerup", "pointercancel"])
    el.addEventListener(n, () => {
      if (held === null) return;
      held = null;
      if (moved > 4 && !calm && Math.abs(pace) > 0.002) go(Math.max(-1, Math.min(1, pace * 16)), 900);
    });
  el.addEventListener(
    "click",
    (e) => {
      if (moved <= 4) return;
      moved = 0;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
  el.addEventListener("keydown", (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    early();
    cancelAnimationFrame(raf);
    turn += by / 24;
    show();
  });
  return {
    load,
    async spin() {
      await load();
      if (!calm) go(1, 1500);
    },
  };
}
