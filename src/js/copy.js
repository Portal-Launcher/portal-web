// A Copy button on each text meant to be copied.
for (const q of document.querySelectorAll(".copyme")) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn btn--sm copyme__btn";
  b.textContent = "Copy";
  b.setAttribute("aria-live", "polite");
  const words = q.textContent.trim();
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(words);
      b.textContent = "Copied";
    } catch {
      getSelection().selectAllChildren(q);
      b.textContent = "Selected";
    }
    setTimeout(() => (b.textContent = "Copy"), 2000);
  });
  q.after(b);
}
