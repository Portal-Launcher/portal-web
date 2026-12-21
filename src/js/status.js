// The status page: what /api/status found, and when. It asks again every two minutes while the page is in front;
// the answer is kept for two minutes by the site's cache, so asking more often would only show the same answer.
import { $ } from "./_dom.js";

const WORDS = { up: "Working", slow: "Slow", unknown: "Couldn't check", down: "Not answering" };
const list = $("[data-status]"),
  summary = $("[data-summary]"),
  when = $("[data-when]");
const recent = $("[data-recent]");
let checked = 0,
  timer = 0;

function said() {
  if (!checked) return;
  const s = Math.max(0, Math.round((Date.now() - checked) / 1000));
  when.textContent =
    s < 60 ? `Checked ${s < 5 ? "just now" : `${s} seconds ago`}.` : `Checked ${Math.round(s / 60)} minute${s < 120 ? "" : "s"} ago.`;
}

// The last 30 days, from what Portal's service kept: each time a part was down or slow at one of its half-hourly checks.
const DAYS = 30;
const midnight = (t) => new Date(t).setHours(0, 0, 0, 0);
const dayAfter = (t) => {
  const d = new Date(t);
  d.setDate(d.getDate() + 1);
  return d.setHours(0, 0, 0, 0);
};
function about(ms) {
  const m = Math.max(5, Math.round(ms / 300_000) * 5);
  if (m < 60) return `about ${m} minutes`;
  const h = Math.floor(m / 60),
    rest = m % 60;
  return `about ${h} hour${h === 1 ? "" : "s"}${rest ? ` ${rest} minutes` : ""}`;
}
function on(t) {
  const today = midnight(Date.now()),
    d = midnight(t),
    time = new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const day =
    d === today
      ? "today"
      : d === midnight(today - 1)
        ? "yesterday"
        : `on ${new Date(t).toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}`;
  return `${day} at ${time}`;
}
function past(history) {
  if (!history) {
    recent.hidden = true;
    for (const row of list.querySelectorAll("[data-part]"))
      for (const el of row.querySelectorAll(".status__days, .status__past")) el.remove();
    return;
  }
  const now = Date.now(),
    first = midnight(history.since);
  const starts = [];
  for (let d = midnight(now), i = 0; i < DAYS; i++) {
    starts.unshift(d);
    d = midnight(d - 1);
  }
  for (const row of list.querySelectorAll("[data-part]")) {
    const part = row.dataset.part,
      mine = history.problems.filter((p) => p.part === part);
    let days = $(".status__days", row),
      said = $(".status__past", row);
    if (!days) {
      days = Object.assign(document.createElement("span"), { className: "status__days" });
      days.setAttribute("aria-hidden", "true");
      said = Object.assign(document.createElement("span"), { className: "status__past" });
      row.append(days, said);
    }
    days.replaceChildren(
      ...starts.map((start) => {
        const end = Math.min(dayAfter(start), now),
          bar = document.createElement("i");
        let ms = 0,
          worst = "";
        for (const p of mine) {
          const overlap = Math.min(p.ended ?? now, end) - Math.max(p.began, start);
          if (overlap > 0) {
            ms += overlap;
            worst = worst === "down" || p.worst === "down" ? "down" : "slow";
          }
        }
        const date = new Date(start).toLocaleDateString([], { month: "short", day: "numeric" });
        if (end <= first) {
          bar.dataset.was = "none";
          bar.title = `${date}: before checks began`;
        } else if (worst) {
          bar.dataset.was = worst;
          bar.title = `${date}: ${worst === "down" ? "not answering" : "slow"} for ${about(ms)}`;
        } else bar.title = `${date}: no problems`;
        return bar;
      }),
    );
    const within = mine.filter((p) => (p.ended ?? now) > starts[0]),
      total = within.reduce((sum, p) => sum + Math.min(p.ended ?? now, now) - Math.max(p.began, starts[0]), 0);
    const span =
      first > starts[0]
        ? `since ${new Date(history.since).toLocaleDateString([], { month: "long", day: "numeric" })}`
        : "in the last 30 days";
    said.textContent = within.length
      ? `${within.length} problem${within.length === 1 ? "" : "s"} ${span}, ${about(total)} in all.`
      : `No problems ${span}.`;
  }
  // The newest problem that has ended, named in one line; one still going on is already in the list above.
  const name = (part) => $(`[data-part="${part}"] .status__name`, list)?.textContent ?? part;
  const last = history.problems.filter((p) => p.ended).sort((a, b) => b.ended - a.ended)[0],
    week = now - 7 * 86_400_000;
  if (last && last.ended > week)
    recent.textContent = `The last problem was ${name(last.part)} ${last.worst === "down" ? "not answering" : "being slow"} ${on(last.began)}, for ${about(last.ended - last.began)}.`;
  else
    recent.textContent =
      history.since > week
        ? `No problems since these checks began ${on(history.since).replace(/ at .*/, "")}.`
        : "No problems in the last 7 days.";
  recent.hidden = false;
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
  const all = states.every((s) => s === "up");
  summary.textContent = all
    ? "Everything Portal needs is working."
    : states.includes("down")
      ? "Something Portal needs is not answering. The list below says what."
      : states.includes("slow")
        ? "Everything is answering, but some of it is slow right now."
        : "Everything that could be checked is working.";
  // a pinned tab shows how things stand without being opened
  document.title = `${all || !states.some((s) => s === "down" || s === "slow") ? "All working" : states.includes("down") ? "Something is down" : "Slow"} · Portal status`;
  past(answer.history ?? null);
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
