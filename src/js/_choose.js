// One choice out of a few (role="radio"), by pointer or arrow keys. Returns a way to set it from code.
export function choose(buttons, pick) {
  const set = (i, quiet) => {
    buttons.forEach((b, k) => {
      b.setAttribute("aria-checked", k === i);
      b.tabIndex = k === i ? 0 : -1;
    });
    if (!quiet) pick(i);
  };
  buttons.forEach((b, i) => {
    b.addEventListener("click", () => set(i));
    b.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = (i + d + buttons.length) % buttons.length;
      buttons[n].focus();
      set(n);
    });
  });
  return set;
}
