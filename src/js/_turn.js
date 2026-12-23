// A badge that turns: each turn is a picture out of one strip (48 of them, eight to a row), so nothing is drawn live.
const COUNT = 48,
  ACROSS = 8;
/**
 * Fetches the strip of badge `id` and lets `el` be turned by dragging and by Left and Right. The answer goes once round,
 * slowing to a stop; for somebody who wants no motion it only shows.
 */
export async function turner(el, id) {
  const strip = new Image();
  strip.src = `/static/badges/${id}-turn.webp`;
  await strip.decode();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let turn = 0,
    held = null,
    raf = 0;
  const show = () => {
    const i = (((Math.round(turn * COUNT) % COUNT) + COUNT) % COUNT) | 0;
    el.style.backgroundPosition = `${((i % ACROSS) / (ACROSS - 1)) * 100}% ${(Math.floor(i / ACROSS) / (COUNT / ACROSS - 1)) * 100}%`;
  };
  el.style.backgroundImage = `url("${strip.src}")`;
  el.classList.add("is-turning");
  show();
  el.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    held = e.clientX;
    cancelAnimationFrame(raf);
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener("pointermove", (e) => {
    if (held === null) return;
    turn += (e.clientX - held) / (el.clientWidth * 1.75);
    held = e.clientX;
    show();
  });
  for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, () => (held = null));
  el.addEventListener("keydown", (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    cancelAnimationFrame(raf);
    turn += by / 24;
    show();
  });
  return () => {
    if (calm) return;
    cancelAnimationFrame(raf);
    const from = performance.now(),
      at = turn,
      spin = (t) => {
        const k = Math.min(1, Math.max(0, (t - from) / 1500));
        turn = at + 1 - Math.pow(1 - k, 3);
        show();
        if (k < 1 && held === null && el.isConnected) raf = requestAnimationFrame(spin);
      };
    raf = requestAnimationFrame(spin);
  };
}
