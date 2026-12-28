// Your account: your profile, your friends and your settings, each at an address of its own (#friends, #settings,
// #edit, #as/<who>, #compare/<id>), so a reload, Back and a bookmark all work. Anybody's profile is at its number,
// /18/Robin (_account-where.js), and at #person/<id> for a player who has none. The parts have a file each; this one is
// the frame and the live line that keeps the friends up to date.
import { Problem, api, me, shaped } from "./_api.js";
import { $, $$, stuck } from "./_dom.js";
import { friends, lists, say as whatOf } from "./_account-friends.js";
import { profiles } from "./_account-profile.js";
import { messages } from "./_account-chat.js";
import { settings } from "./_account-settings.js";
import { privacy } from "./_account-privacy.js";
import { collections } from "./_account-collections.js";
import { accounts } from "./_account-links.js";
import { meAt, meBar } from "./_me-bar.js";
import { told } from "./_account-kit.js";
import { PARTS, PLACES, follow, numberHere } from "./_account-where.js";
import { t } from "./_say.js";

const app = $("[data-app]");
const who = await me(true).catch(stuck);
meBar(who);
// the tab says how many messages are new, whatever part of the page is open
let named = document.title,
  fresh = 0;
const titled = () => (document.title = fresh ? `(${fresh > 99 ? "99+" : fresh}) ${named}` : named);
const title = (text) => ((named = t("title.short", text)), titled());

const listeners = [];
// whether the service has profiles is known once yours was asked for; until then nobody's name is a link
const social = friends({ open: () => page?.supported() === true, heard: () => listeners.forEach((run) => run()), chat: () => chat });
let page = null,
  chat = null;
page = profiles($('[data-panel="profile"]'), {
  api,
  me: who,
  say: whatOf,
  note: told,
  title,
  social: () => social.now,
  on: (run) => listeners.push(run),
  remove: social.remove,
  block: social.block,
  write: (id) => chat.way(id),
  changed: () => social.load().catch(() => {}),
  // this year so far, for a profile with no hours of its own yet
  async year() {
    if (!who.prefs.stats) return null;
    const got = shaped(await api("/stats"), "years:list");
    return got.years.length ? shaped(await api(`/stats/${Math.max(...got.years)}`), "year:number", "seconds:number", "plays:number") : null;
  },
});
const set = settings(who, lists);
chat = messages({
  me: who,
  say,
  social,
  doing: whatOf,
  fresh(n) {
    social.wrote(n);
    if (n !== fresh) ((fresh = n), titled());
  },
  prefs: set.messages,
  leave: () => (location.hash = "#friends"),
});
listeners.push(chat.changed);
const cols = collections($('[data-panel="collections"]'), { api, me: who, note: told, title });
/** The accounts elsewhere, saved with every press. They stand on the profile, and are connected here. */
function elsewhere() {
  const now = page.mine();
  $("[data-accounts]").replaceChildren(
    accounts({
      mine: now,
      again: page.again,
      shown: (now.profile.links ?? []).map((l) => l.site),
      async change(links) {
        try {
          page.heard(await api("/people/me", { method: "PATCH", body: { links } }));
          told(t("acc.c.saved"));
        } catch (e) {
          told(e.message);
        }
      },
    }).el,
  );
}

// ---- addresses ----
// a part of the settings has an address too: help pages point at them
// ("modrinth" and "reviews" are what older links say)
// (PARTS, in _account-where.js)
let at = "",
  signedIn = null;
async function go(first = false) {
  const number = numberHere(),
    behind = decodeURIComponent(location.hash.slice(1)).split("/"),
    // at its number a profile is the page, and the # says which part of it is open
    [name, id = "", place = ""] = number ? ["number", number, PLACES.includes(behind[0]) ? behind[0] : ""] : behind,
    // your own number is your own page
    yours = number !== "" && number === String(who.number),
    part = PARTS.includes(name),
    else_ = /^[0-9a-f]{32}$/.test(id) && (name === "person" || name === "compare") ? name : "",
    now =
      name === "friends" || name === "messages"
        ? "friends"
        : name === "settings" || part
          ? "settings"
          : // whoever is no curator has nothing there, but can open a collection somebody published
            (name === "collections" && who.curator) || (name === "collection" && id)
            ? "collections"
            : "profile",
    // one conversation after another is the same page
    where = name === "friends" || name === "messages" ? name : name + id,
    moved = at !== where;
  at = where;
  for (const p of $$("[data-panel]")) p.hidden = p.dataset.panel !== now;
  // somebody else's page is reached from friends, and belongs to them in the menu
  meAt(else_ || (number && !yours) ? "friends" : now === "collections" && !who.curator ? "" : now);
  if (now !== "profile") page.leave();
  if (moved && !part) scrollTo(0, 0);
  if (name !== "messages") chat.shut();
  let doing;
  if (name === "messages") {
    doing = social.view(name);
    title(chat.open(id));
  } else if (now === "friends") {
    title(t("acc.c.part.friends"));
    doing = social.view(id);
  } else if (now === "collections") {
    doing = name === "collection" ? cols.one(id) : cols.open();
  } else if (now === "settings") {
    title(t("acc.nav.settings"));
    signedIn ??= set.open().catch(() => (signedIn = null));
    doing = signedIn;
    // a service from before profiles has nothing to choose
    await page.ready().catch(() => {});
    if (page.supported() && !$("#visibility").dataset.made) {
      $("#visibility").dataset.made = "1";
      privacy($("[data-visibility]"), { me: who, mine: page.mine, heard: page.heard });
      $("#visibility").hidden = false;
      $('[data-set-nav] [href="#visibility"]').hidden = false;
    }
    // read again each time: another page may have changed which of them show
    if (page.supported()) elsewhere();
    if (part) $(`#${name === "modrinth" ? "accounts" : name}`).scrollIntoView({ block: "start" });
  } else if (else_) doing = page[else_](id, place || undefined);
  else if (number && !yours) doing = page.numbered(number, place || undefined);
  else if (name === "edit") {
    title(t("acc.pro.edit"));
    doing = page.edit();
  } else if (name === "as" && (id === "friend" || id === "everyone")) {
    title(t("acc.pro.seenTitle"));
    doing = page.self(id, place || undefined);
  } else {
    title(who.name);
    doing = page.self("", yours ? place || undefined : (name === "profile" && id) || (name === "reviews" ? name : undefined));
  }
  // after a press in the menu, a screen reader starts at the new heading
  if (!first && !(name === "messages" && chat.focus())) $(`[data-panel="${now}"] h1`)?.focus({ preventScroll: true });
  await doing;
}
follow(() => {
  // a question about what was open before does not wait over the next page
  $("dialog.ask[open]")?.close("no");
  go().catch(reportError);
});

page.ready().catch(() => {});
const reading = social.load().catch(() => {});
await Promise.race([Promise.allSettled([go(true).catch(reportError), reading]), new Promise((ok) => setTimeout(ok, 1200))]);
app.removeAttribute("aria-busy");
// names become links once it is known that there is something behind them
page.known.then(() => (social.redraw(), $('[data-panel="friends"]').hidden || social.follows()));

// the settings' own list marks the part that is being read
const parts = new IntersectionObserver(
  (seen) => {
    for (const it of seen) it.target.dataset.seen = it.isIntersecting ? "1" : "";
    const now = $$(".set__part").find((s) => s.dataset.seen)?.id;
    if (now)
      for (const a of $$("[data-set-nav] a"))
        a.hash === `#${now}` ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
  },
  { rootMargin: "-90px 0px -45%" },
);
for (const s of $$(".set__part")) parts.observe(s);

// a menu closes when you press elsewhere, press Escape, or move on with the keyboard
addEventListener("click", (e) => {
  for (const d of $$("details.more[open]")) if (!d.contains(e.target)) d.open = false;
});
addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  for (const d of $$("details.more[open]")) {
    d.open = false;
    $("summary", d).focus();
  }
});
addEventListener("focusout", (e) => {
  const d = e.target.closest?.("details.more[open]");
  if (d && e.relatedTarget && !d.contains(e.relatedTarget)) d.open = false;
});

// ---- live ----
// The page listens on the same line the launcher uses. A friend coming online or starting to play arrives as it
// happens and costs no request; the lists are read again only when somebody is added, removed or asks. The line's
// first message has the lists as they are, so nothing is missed while it was down. Without the line (it could not
// open, or it dropped) the lists are read every two minutes while the page is in front.
let line = null,
  // its first word has come
  ready = false,
  refs = 0,
  tries = 0,
  again = 0,
  beat = 0,
  reread = 0;
function live() {
  clearTimeout(again);
  if (line) return;
  let ws;
  try {
    ws = new WebSocket(new URL(API + "/live?chat=1", location.href).href.replace(/^http/, "ws"));
  } catch {
    return;
  }
  line = ws;
  ws.addEventListener("message", (e) => heard(e.data));
  ws.addEventListener("close", (e) => lost(ws, e.code));
}
// What is said on the line and wants an answer: messages between friends. The answer as it came, or it was not reached.
const asked = new Map();
function say(message) {
  if (!ready) return Promise.reject(new Problem(0, "offline", t("acc.err.offline")));
  const ref = String(++refs);
  return new Promise((done, lost) => {
    const late = setTimeout(() => answered({ ref, t: "error", code: "timeout" }), 12_000);
    asked.set(ref, { done, lost, late });
    line.send(JSON.stringify({ ...message, ref }));
  });
}
function answered(m) {
  const one = asked.get(m.ref);
  if (!one) return;
  asked.delete(m.ref);
  clearTimeout(one.late);
  m.code === "offline" || m.code === "timeout" ? one.lost(new Problem(0, m.code, t("acc.err.offline"))) : one.done(m);
}
function heard(text) {
  if (typeof text !== "string" || text === "pong") return;
  let m;
  try {
    m = JSON.parse(text);
  } catch {
    return;
  }
  if (m?.t === "ok" || m?.t === "error") return answered(m);
  if (m?.t === "hello") {
    tries = 0;
    clearInterval(beat);
    // the service answers this itself, and drops a line it has not heard from for a few minutes
    beat = setInterval(() => line?.readyState === WebSocket.OPEN && line.send("ping"), 50_000);
    ready = true;
    chat.hello(m);
    if (!social.latest) return;
    const next = { ...social.latest };
    for (const key of ["friends", "incoming", "incomingNext", "outgoing", "imported", "blocked"]) if (key in m) next[key] = m[key];
    try {
      social.show(lists(next), true);
    } catch {}
    return;
  }
  if (m?.t && chat.heard(m)) return;
  if (m?.t === "presence") {
    const at = social.latest?.friends.findIndex((f) => f.id === m.id) ?? -1;
    if (at < 0) return;
    const list = social.latest.friends.slice();
    list[at] = { ...list[at], state: m.state, since: m.since, game: m.game ?? null, join: m.join ?? null };
    social.show({ ...social.latest, friends: list }, true);
    return;
  }
  if (["friend", "friend.gone", "request", "request.gone"].includes(m?.t)) {
    clearTimeout(reread);
    reread = setTimeout(() => social.load(true).catch(() => {}), 1000);
  }
}
function lost(ws, code) {
  if (ws !== line) return;
  line = null;
  ready = false;
  clearInterval(beat);
  for (const ref of [...asked.keys()]) answered({ ref, t: "error", code: "offline" });
  chat.lost();
  // signed out elsewhere, or told it sends too much: the page does not keep knocking
  if (code === 4003 || code === 1008) return;
  // too many launchers on the account take every place: a page waits its turn
  const wait = code === 4000 ? 300_000 : Math.min(300_000, 2000 * 2 ** tries++) + Math.random() * 3000;
  again = setTimeout(live, wait);
}
live();
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  // back from the launcher, where they may just have invited a friend the page still asks them to invite
  if (social.latest?.friends.some((f) => f.confirmed === false)) social.load(true).catch(() => {});
  if (line) return;
  tries = 0;
  live();
});
setInterval(() => {
  if (line?.readyState === WebSocket.OPEN || document.hidden || $("dialog[open]") || $("details.more[open]")) return;
  social.load(true).catch(() => {});
}, 120_000);
