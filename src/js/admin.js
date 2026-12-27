// The admin page. To everybody else this address is an ordinary "not found" page: that is what
// the HTML shows, and nothing here changes it unless the service itself says this person is an admin.
// The service checks every request again; hiding the page is courtesy, not the lock.
//
// This file is the frame: the lock, the menu and the addresses. Each section has a file of its own. To add one:
// a link with data-tab and a panel with data-panel in src/pages/admin.html, and a line in `sections` below with
// `open(rest, {again})`, where `rest` is what follows the section's name in the address (#name/rest/rest).
import { api, guard, hinted, me, signOut } from "./_api.js";
import { $, $$, failed, h, hold, leave } from "./_dom.js";
import { badges as makeBadges } from "./_admin-badges.js";
import { count, put } from "./_admin-kit.js";
import { bust } from "./_figure.js";
import { profiles } from "./_profiles.js";
import { figures as makeFigures } from "./_admin-figures.js";
import { addPasskey, canPasskey, showPasskey } from "./_passkey.js";
import { finder } from "./_admin-find.js";
import { health as makeHealth, inShort } from "./_admin-health.js";
import { log as makeLog } from "./_admin-log.js";
import { people } from "./_admin-people.js";
import { person } from "./_admin-person.js";
import { roadmap } from "./_admin-roadmap.js";
import { service } from "./_admin-service.js";
import { statistics } from "./_admin-stats.js";
import { here, today } from "./_admin-today.js";
import { at as page, region, t } from "./_say.js";
import { shelf } from "./_shelf.js";

const note = (text = "") => {
  $("[data-note]").textContent = text;
};
let open = false,
  mine = "",
  myName = "";
// what the service says when the passkey is what is missing, not the right to be here
const DOOR = ["key_needed", "key_again"];
async function begin() {
  if (!hinted()) return; // never signed in here: stay a 404, ask nothing
  let who;
  try {
    who = await me();
  } catch {
    return;
  }
  if (!who?.admin) return;
  mine = who.id;
  myName = who.name;
  let wrong;
  try {
    await api("/admin/overview");
  } catch (e) {
    // only "you are not an admin" keeps this a missing page; a service that is down says so
    if ([401, 403, 404].includes(e.status) && e.code !== "sign_in_again" && !DOOR.includes(e.code)) return;
    wrong = e;
  }
  document.title = t("title.short", t("adm.name"));
  $("[data-lost]").remove();
  document.body.classList.remove("bar-clear");
  document.body.classList.add("is-admin");
  $("[data-app]").hidden = false;
  $("[data-mine]").replaceChildren(
    bust(who),
    h("span", {}, h("strong", { class: "as-written" }, who.name), h("small", {}, t("foot.account"))),
  );
  open = true;
  if (!wrong) {
    go();
    tell();
    return void counts();
  }
  if (DOOR.includes(wrong.code)) return atDoor();
  if (wrong.code === "sign_in_again") return again();
  // nothing can be read: say so and offer to try again, without empty cards that look as if they were still coming
  lock();
  $(".adm").classList.add("is-off");
  $("[data-body]").after(
    h(
      "div",
      { class: "card off" },
      failed(wrong, () => location.reload()),
    ),
  );
}
// signs this sign-in out, then in again, and comes back here
$("[data-out]").addEventListener("click", () => leave(signOut, `${page("/signin")}?next=/admin`));
// signed out here or in another tab: stop showing what was on screen, and be a missing page again
guard(() => location.reload());
const lock = () => {
  for (const e of $$("[data-body], [data-menu], [data-tools], [data-menu-open]")) e.hidden = true;
  title(t("adm.name"));
};
function again() {
  lock();
  $("[data-again]").hidden = false;
}

// Any call can find the sign-in too old for the admin page: the service says how old is too old. `quiet` are the
// statuses whoever asked has their own words for.
async function call(path, { quiet = [], ...opt } = {}) {
  try {
    note();
    try {
      return await api(path, opt);
    } catch (e) {
      // what changes something wants the passkey once more: shown here and now, and then the change goes through
      if (e.code !== "key_again") throw e;
      await showPasskey();
      return await api(path, opt);
    }
  } catch (e) {
    if (e.code === "key_needed") atDoor();
    else if (e.code === "sign_in_again") again();
    else if (!quiet.includes(e.status)) note(e.message);
    throw e;
  }
}

// ---- the passkey: a second lock on this page, when it is switched on (src/keys.ts in portal-api) ----
const door = $("[data-door]");
// The page is locked: what to do next depends on whether there is a passkey, and whether a one-time code is set.
async function atDoor(state) {
  lock();
  door.hidden = false;
  const said = $("[data-door-said]");
  try {
    state ??= await api("/admin/door");
  } catch (e) {
    said.textContent = e.message;
    $("[data-door-again]").hidden = false;
    return;
  }
  if (state.open || !state.on) return location.reload();
  const able = canPasskey(),
    has = state.keys.length > 0;
  $("[data-door-again]").hidden = true;
  $("h2", door).textContent = has ? t("adm.door.show") : t("adm.door.add");
  $("[data-door-about]").textContent = !able
    ? t("adm.door.unable")
    : has
      ? t("adm.door.confirm")
      : state.code
        ? t("adm.door.none")
        : t("adm.door.noCode");
  $("[data-door-show]").hidden = !able || !has;
  const lost = $("[data-door-lost]");
  lost.hidden = !able || !state.code;
  lost.open = !has;
  $("summary", lost).hidden = !has;
  $("[data-door-alone]").hidden = !has;
  if (able && has) $("[data-door-show]").focus({ preventScroll: true });
}
const passed = async (run) => {
  const said = $("[data-door-said]");
  said.textContent = "";
  try {
    await run();
    location.reload();
  } catch (e) {
    said.textContent = e.message;
  }
};
$("[data-door-show]").addEventListener(
  "click",
  hold($("[data-door-show]"), () => passed(showPasskey)),
);
$("[data-door-again]").addEventListener("click", () => location.reload());
const adding = $("[data-door-form]");
adding.addEventListener("submit", (e) => e.preventDefault());
adding.addEventListener(
  "submit",
  hold($("button", adding), () =>
    passed(async () => {
      const { code, name, alone } = adding.elements;
      if (!code.value.trim()) throw new Error(t("adm.door.codeFirst"));
      await addPasskey({
        person: myName,
        name: name.value,
        code: code.value.trim(),
        alone: !$("[data-door-alone]").hidden && alone.checked,
      });
    }),
  ),
);

// ---- what the sections share ----
const heading = $("[data-title]");
// the page's heading and the tab's; a person's name is written the way they write it, with their face before it
function title(text, written = false, before = null) {
  heading.textContent = text;
  heading.classList.toggle("as-written", written);
  $("[data-face]").replaceChildren(...(before ? [before] : []));
  document.title = t("title.short", t("adm.title", text));
}
// Puts new content in a box without taking the keyboard's place away: a list that reads itself again keeps it.
function swap(box, ...kids) {
  const at = box.contains(document.activeElement) ? document.activeElement.getAttribute("href") : null;
  box.replaceChildren(...kids.flat().filter((k) => k != null && k !== false));
  if (at) box.querySelector(`a[href="${CSS.escape(at)}"]`)?.focus({ preventScroll: true });
}
// a number beside a section's name in the menu, and what it counts where there is room to say: `what` has the number as
// %1, and the rest between <b> and </b>
function badge(name, n, what = "%1") {
  const b = $(`[data-tab="${name}"] small`);
  if (b) b.replaceChildren(...(n ? put(what, (rest) => h("span", {}, rest), document.createTextNode(count(n))) : []));
}
// how the service does, in a word or two under its name in the menu, wherever somebody is
async function tell() {
  const [words, bad] = inShort(await health.read()),
    b = $('[data-tab="service"] small');
  b.textContent = words;
  b.classList.toggle("is-bad", bad);
}
// the other numbers in the menu, for whoever starts somewhere else than on Today, which reads them anyway
function counts() {
  if (at[0] === "today") return;
  const quiet = () => {};
  if (at[0] !== "people") here(call).then((got) => badge("people", got.total, t("adm.menu.online")), quiet);
  for (const read of waits) read().catch(quiet);
}
// The people this page has been told of, by Minecraft ID, so a line of the log can say whom it is about without
// asking the service (asking would be a search, and a search is written down).
const known = new Map();
const meet = (list, key = "id") => {
  for (const p of list ?? [])
    if (p?.[key] && p.name)
      known.set(p[key], key === "id" ? Object.assign(known.get(p.id) ?? {}, p) : { id: p[key], ...known.get(p[key]), name: p.name });
};
const figures = makeFigures(call),
  health = makeHealth(call),
  log = makeLog({ call, meet, known, note });
// What waits for somebody in other sections, for "Needs you" on Today: functions that resolve to
// {n, words, href, go}, such as {n: 2, words: "2 reviews were reported.", href: "#discover", go: "Read them"}.
const waits = [];
const ctx = {
  ...{ call, swap, title, badge, figures, meet, known, waits, note, health, log },
  // something was changed or looked at: what was read before is out of date
  changed: () => {},
  mine: () => mine,
  person: () => myName,
};
ctx.badges = makeBadges(ctx);
const panel = (name) => $(`[data-panel="${name}"]`);
const sections = {
  today: today({ ...ctx, box: panel("today") }),
  people: people({ ...ctx, box: panel("people") }),
  person: person({ ...ctx, box: panel("person") }),
  profiles: profiles({ ...ctx, box: panel("profiles") }),
  statistics: statistics({ ...ctx, box: panel("statistics") }),
  discover: shelf({ ...ctx, box: panel("discover") }),
  service: service({ ...ctx, box: panel("service"), log: log.page }),
  roadmap: roadmap({ ...ctx, box: panel("roadmap") }),
};
// one person's page belongs to People in the menu
const UNDER = { person: "people" };

// on a phone the menu is a button with the name of where you are
const menu = $("[data-menu]"),
  menuButton = $("[data-menu-open]");
function openMenu(on) {
  menu.classList.toggle("is-open", on);
  menuButton.setAttribute("aria-expanded", String(on));
}
menuButton.addEventListener("click", () => openMenu(!menu.classList.contains("is-open")));
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !menu.classList.contains("is-open")) return;
  openMenu(false);
  menuButton.focus();
});

// ---- addresses: every section and every part of one has its own, so a reload, Back and a bookmark all work ----
const EVERY = 30_000;
let at = [],
  read = 0,
  timer = 0,
  turn = 0;
const where = () => {
  const [name, ...rest] = decodeURIComponent(location.hash.slice(1)).split("/");
  return Object.hasOwn(sections, name) ? [name, ...rest] : ["today"];
};
async function go({ again = false, fresh = false } = {}) {
  if (!open) return;
  const [name, ...rest] = where(),
    moved = at[0] !== name || (name === "person" && at[1] !== rest[0]),
    round = ++turn;
  if (!again) note();
  at = [name, ...rest];
  for (const a of $$("[data-tab]")) {
    const on = a.dataset.tab === (UNDER[name] ?? name);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
    if (on && moved && !again) a.scrollIntoView({ block: "nearest", inline: "center" });
  }
  $("[data-menu-now]").textContent = $('[data-tab][aria-current="page"] span').textContent;
  openMenu(false);
  for (const p of $$("[data-panel]")) p.hidden = p.dataset.panel !== name;
  if (moved && !again) scrollTo(0, 0);
  if (fresh) {
    figures.forget();
    health.forget();
  }
  if (at[0] && (fresh || again)) tell();
  const doing = sections[name].open(rest, { again, fresh }),
    slow = again ? 0 : setTimeout(() => round === turn && stamp(t("adm.stamp.reading")), 300);
  // after a press in the menu, a screen reader starts at the new heading
  if (moved && !again && read) heading.focus({ preventScroll: true });
  try {
    await doing;
    if (round === turn) stamp();
  } catch (e) {
    // what went wrong with the service is said at the top already; a slip in this page is for the console
    if (!e?.status) console.error(e);
    if (round === turn) stamp(t("adm.stamp.failed"));
  }
  clearTimeout(slow);
  read = Date.now();
  if (round === turn) later();
}
// when what is shown was read, or that it is being read or could not be; those two show where the time has no room
function stamp(words) {
  const s = $("[data-stamp]");
  s.classList.toggle("is-word", !!words);
  const now = new Date().toLocaleTimeString(region(), { hour: "numeric", minute: "2-digit" });
  s.textContent = words ?? t("adm.stamp.at", now);
}
// Who is here changes by the minute: those lists read themselves again every 30 seconds, while they are in front,
// the page can be seen and no question is open.
const live = () => {
  const l = sections[at[0]]?.live;
  return typeof l === "function" ? l(at.slice(1)) : !!l;
};
function later() {
  clearTimeout(timer);
  if (!open || !live() || document.visibilityState !== "visible") return;
  timer = setTimeout(() => ($("dialog[open]") ? later() : go({ again: true })), Math.max(1000, read + EVERY - Date.now()));
}
document.addEventListener("visibilitychange", later);
addEventListener("hashchange", () => {
  // a question about what was open before does not wait over the next page
  document.querySelector("dialog.ask[open]")?.close("no");
  go();
});
// a name is looked for from wherever you are; the exact one opens that person
finder({
  form: $("[data-find]"),
  known,
  search(typed) {
    sections.people.find(typed);
    if (location.hash === "#people") go();
    else location.hash = "#people";
  },
});
$("[data-refresh]").addEventListener(
  "click",
  hold($("[data-refresh]"), () => go({ fresh: true })),
);
begin();
