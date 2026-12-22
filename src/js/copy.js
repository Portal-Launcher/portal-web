// A Copy button on each text meant to be copied.
import { t } from "./_say.js";
for (const q of document.querySelectorAll(".copyme")) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn btn--sm copyme__btn";
  b.textContent = t("help.copy");
  b.setAttribute("aria-live", "polite");
  const words = q.textContent.trim();
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(words);
      b.textContent = t("help.copied");
    } catch {
      getSelection().selectAllChildren(q);
      b.textContent = t("copy.selected");
    }
    setTimeout(() => (b.textContent = t("help.copy")), 2000);
  });
  q.after(b);
}
