// A mouse wheel moves the page in one eased glide instead of a jump per notch.
// Only a wheel that clicks: a trackpad, touch, the keyboard, the scrollbar, find, links and focus all scroll
// natively, and the moment one of them moves the page the glide lets go. Boxes that scroll on their own keep
// their wheel. Reduced motion turns it off.
const mouse = matchMedia("(pointer: fine) and (hover: hover)"),
  calm = matchMedia("(prefers-reduced-motion: reduce)"),
  root = document.scrollingElement || document.documentElement;
// how much of the way is covered in one sixtieth of a second; the same feel at 60 Hz and at 144 Hz
const EASE = 0.12;
let goal = 0,
  at = 0,
  set = -1,
  raf = 0,
  then = 0;
const end = () => root.scrollHeight - innerHeight,
  // a notch from a wheel: whole lines, or a large whole number of pixels with nothing sideways
  notch = (e) => e.deltaMode === 1 || (e.deltaMode === 0 && !e.deltaX && Math.abs(e.deltaY) >= 50 && Number.isInteger(e.deltaY)),
  // a box under the pointer that can scroll up or down itself
  scroller = (e) => {
    for (let n = e.target; n instanceof Element && n !== root && n !== document.body; n = n.parentElement) {
      if (n.scrollHeight <= n.clientHeight + 1) continue;
      const s = getComputedStyle(n);
      if (/auto|scroll/.test(s.overflowY)) return true;
    }
    return !!document.querySelector("dialog[open]");
  };
function stop() {
  cancelAnimationFrame(raf);
  raf = then = 0;
  set = -1;
}
function step(now) {
  raf = 0;
  const dt = then ? Math.min(64, now - then) : 1000 / 60;
  then = now;
  goal = Math.max(0, Math.min(end(), goal));
  at += (goal - at) * (1 - Math.pow(1 - EASE, dt / (1000 / 60)));
  if (Math.abs(goal - at) < 0.5) at = goal;
  root.scrollTop = at;
  set = root.scrollTop;
  // the page and what is drawn from where it is move in the same frame
  dispatchEvent(new Event("glide"));
  if (at !== goal) raf = requestAnimationFrame(step);
  else stop();
}
addEventListener(
  "wheel",
  (e) => {
    if (!mouse.matches || calm.matches || e.ctrlKey || e.shiftKey || e.defaultPrevented || !notch(e) || scroller(e)) {
      if (set >= 0) stop();
      return;
    }
    e.preventDefault();
    if (set < 0) goal = at = root.scrollTop;
    goal += e.deltaY * (e.deltaMode === 1 ? 40 : 1);
    raf ||= requestAnimationFrame(step);
  },
  { passive: false },
);
// anything else that moves the page takes over from the glide
addEventListener("scroll", () => set >= 0 && Math.abs(root.scrollTop - set) > 2 && stop(), { passive: true });
for (const type of ["keydown", "pointerdown", "touchstart"]) addEventListener(type, () => set >= 0 && stop(), { passive: true });
