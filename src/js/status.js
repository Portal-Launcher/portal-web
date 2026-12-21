// The status page: what /api/status found, and when. It asks again every two minutes while the page is in front;
// the answer is kept for two minutes by the site's cache, so asking more often would only show the same answer.
import { $ } from "./_dom.js";

const WORDS = { up: "Working", slow: "Slow", down: "Not answering" };
const list = $("[data-status]"),
  summary = $("[data-summary]"),
  when = $("[data-when]");
let checked = 0,
  timer = 0;

function said() {
  if (!checked) return;
  const s = Math.max(0, Math.round((Date.now() - checked) / 1000));
  when.textContent =
    s < 60 ? `Checked ${s < 5 ? "just now" : `${s} seconds ago`}.` : `Checked ${Math.round(s / 60)} minute${s < 120 ? "" : "s"} ago.`;
}

async function look() {
  let answer;
  try {
    const r = await fetch("/api/status", { headers: { accept: "application/json" } });
    if (!r.ok) throw new Error(String(r.status));
    answer = await r.json();
  } catch {
    // Nothing is known, so no row keeps a colour from an older answer, and the page tries again soon.
    const away = !navigator.onLine;
    summary.textContent = away
      ? "You're offline, so nothing could be checked. This page checks again when you're back."
      : "The check itself could not be reached. It tries again in half a minute.";
    for (const row of list.querySelectorAll("[data-part]")) {
      delete row.dataset.is;
      $("[data-state]", row).textContent = "Unknown";
    }
    document.title = "Status · Portal Launcher";
    if (!away) setTimeout(look, 30_000);
    return;
  }
  for (const part of answer.parts ?? []) {
    const row = list.querySelector(`[data-part="${part.key}"]`);
    if (!row || !(part.state in WORDS)) continue;
    row.dataset.is = part.state;
    $("[data-state]", row).textContent = WORDS[part.state];
  }
  const states = (answer.parts ?? []).map((p) => p.state);
  summary.textContent = states.every((s) => s === "up")
    ? "Everything Portal needs is working."
    : states.includes("down")
      ? "Something Portal needs is not answering. The list below says what."
      : "Everything is answering, but some of it is slow right now.";
  // a pinned tab shows how things stand without being opened
  document.title = `${states.every((s) => s === "up") ? "All working" : states.includes("down") ? "Something is down" : "Slow"} · Portal status`;
  checked = Number(answer.checked) || Date.now();
  said();
}

look();
setInterval(said, 15_000);
const again = () => {
  clearInterval(timer);
  if (!document.hidden) timer = setInterval(look, 120_000);
};
again();
addEventListener("online", look);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && Date.now() - checked > 120_000) look();
  again();
});
