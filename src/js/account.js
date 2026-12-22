import { api, hint, me, shaped, signOut } from "./_api.js";
import { $, $$, ago, ask, failed, h, hold, icon, leave, loader, stuck } from "./_dom.js";
import more from "../icons/ellipsis.svg";
import check from "../icons/check.svg";
import x from "../icons/x.svg";
import minus from "../icons/user-minus.svg";
import ban from "../icons/ban.svg";
import laptop from "../icons/laptop.svg";
import globe from "../icons/globe.svg";
import unlink from "../icons/unlink.svg";
import { face } from "./_face.js";

const app = $("[data-app]");
const who = await me(true).catch(stuck);
const note = (el, text, kind = "") => {
  if (!el) return;
  el.textContent = text;
  el.className = `note-line${kind ? " is-" + kind : ""}`;
};

$("[data-face]").replaceWith(face(who, "", { eager: true }));
$("[data-name]").textContent = who.name;
$("[data-admin]").hidden = !who.admin;
$("[data-out]").addEventListener("click", () => leave(signOut));
$("[data-export]").href = API + "/me/export";
document.title = `${who.name} - Portal Launcher`;

// ---- friends ----
const say = (f) => {
  if (f.state === "playing")
    return [
      `Playing ${f.game?.name || "Minecraft"}`,
      [
        f.game?.minecraft,
        f.game ? loader(f.game.loader) : "",
        f.join === "open" ? "World open to friends" : f.join === "ask" ? "World open, asks first" : "",
        f.confirmed === false ? "Invite them once from the launcher to let them straight into your worlds" : "",
      ]
        .filter(Boolean)
        .join(" · "),
    ];
  // a friend made here, not yet in the launcher: friends in everything but one, and how to add that
  const door = f.confirmed === false ? "Invite them once from the launcher to let them straight into your worlds" : "";
  if (f.state === "idle" || f.state === "open") return ["Online", door];
  return ["Offline", door];
};
const order = { playing: 0, idle: 1, open: 1, offline: 2 };
function act(label, svg, run, cls = "btn btn--sm", whose = "") {
  const b = h("button", { class: cls, type: "button", "aria-label": whose ? `${label} ${whose}` : null }, icon(svg), label);
  b.addEventListener("click", hold(b, run));
  return b;
}
const LISTS = "[data-requests], [data-friends], [data-outgoing], [data-imported], [data-blocked]";
const group = (title, items) => (items.length ? [h("h3", {}, title), h("div", { class: "rows" }, items)] : []);
let friends;

async function change(run) {
  try {
    await run();
    await load();
  } catch (e) {
    note($("[data-add-note]"), e.message, "bad");
  }
}
function row(person, lines, actions, state) {
  return h(
    "div",
    { class: "row", "data-k": person.id ?? person.remote ?? person.name },
    h(
      "div",
      { class: "face-wrap" },
      face(person, "s"),
      state ? h("span", { class: `dot dot--${["playing", "idle", "open"].includes(state) ? state : "offline"}` }) : null,
    ),
    h(
      "div",
      { class: "row__main" },
      h("strong", {}, person.name),
      lines[0] ? h("span", {}, lines[0]) : null,
      lines[1] ? h("span", { class: "mono" }, lines[1]) : null,
    ),
    h("div", { class: "row__go" }, actions),
  );
}
function menu(f) {
  const back = h("summary", { class: "btn btn--ghost btn--sm btn--icon", "aria-label": `More for ${f.name}` }, icon(more));
  const box = h(
    "details",
    { class: "more" },
    back,
    h(
      "div",
      { class: "more__menu" },
      act(
        "Remove friend",
        minus,
        async () => {
          if (
            await ask({
              title: `Remove ${f.name}?`,
              body: "You stop seeing each other online. You can add them again later.",
              yes: "Remove",
              danger: true,
              back,
            })
          )
            await change(() => api(`/friends/${f.id}`, { method: "DELETE" }));
        },
        "",
      ),
      act(
        "Block",
        ban,
        async () => {
          if (
            await ask({
              title: `Block ${f.name}?`,
              body: "They are removed from your friends and can't send you requests or invites. They are not told.",
              yes: "Block",
              danger: true,
              back,
            })
          )
            await change(() => api(`/blocks/${f.id}`, { method: "PUT" }));
        },
        "",
      ),
    ),
  );
  return box;
}
function draw() {
  const f = friends;
  // a redraw replaces every row; whoever had the keyboard's place in one gets it back, or the nearest thing to it
  const every = () => $$(LISTS).flatMap((b) => $$(".row", b));
  const was = document.activeElement?.closest?.(LISTS) ? document.activeElement : null,
    k = was?.closest(".row")?.dataset.k,
    text = was?.textContent,
    place = was ? every().indexOf(was.closest(".row")) : -1;
  $('[data-n="friends"]').textContent = f.friends.length || "";
  $("[data-requests]").replaceChildren(
    ...group(
      "Wants to be your friend",
      f.incoming.map((r) =>
        row(
          r,
          [`Asked ${ago(r.created)}`],
          [
            act(
              "Accept",
              check,
              () => change(() => api(`/friends/requests/${r.id}/accept`, { method: "POST" })),
              "btn btn--primary btn--sm",
              r.name,
            ),
            act("Decline", x, () => change(() => api(`/friends/requests/${r.id}`, { method: "DELETE" })), undefined, r.name),
          ],
        ),
      ),
    ),
  );
  const list = [...f.friends].sort((a, b) => order[a.state] - order[b.state] || a.name.localeCompare(b.name));
  $("[data-friends]").replaceChildren(
    ...(list.length
      ? list.map((p) => row(p, say(p), menu(p), p.state))
      : [h("p", { class: "empty" }, "Nobody yet. Add a friend by their Minecraft name.")]),
  );
  $("[data-outgoing]").replaceChildren(
    ...group(
      "Waiting for an answer",
      f.outgoing.map((r) =>
        row(
          r,
          [`Asked ${ago(r.created)}`],
          act(
            "Cancel",
            x,
            () => change(() => api(`/friends/requests/${r.id}`, { method: "DELETE" })),
            undefined,
            `the request to ${r.name}`,
          ),
        ),
      ),
    ),
  );
  $("[data-imported]").replaceChildren(
    ...group(
      "From Modrinth, not on Portal yet",
      f.imported.map((r) =>
        row(
          r,
          ["You become friends here once they connect Modrinth too, or when you send them a request"],
          act(
            "Forget",
            x,
            () =>
              change(() =>
                api(`/friends/imported/${encodeURIComponent(r.provider)}/${encodeURIComponent(r.remote)}`, { method: "DELETE" }),
              ),
            undefined,
            r.name,
          ),
        ),
      ),
    ),
  );
  $("[data-blocked]").replaceChildren(
    ...group(
      "Blocked",
      f.blocked.map((r) =>
        row(
          r,
          [],
          act("Unblock", check, () => change(() => api(`/blocks/${r.id}`, { method: "DELETE" })), undefined, r.name),
        ),
      ),
    ),
  );
  if (was && !was.isConnected) {
    // the same row if it is still there; if it is gone (removed, blocked, answered), the row that moved into its place
    const rows = every(),
      same = k != null && rows.find((r) => r.dataset.k === k),
      near = rows[Math.min(place, rows.length - 1)];
    (
      (same && $$("button, summary", same).find((b) => b.textContent === text)) ||
      (same && $("button, summary", same)) ||
      (near && $("button, summary", near)) ||
      $("[data-add] input")
    )?.focus({ preventScroll: true });
  }
}
let seen = "",
  asked = 0,
  latest = null,
  held = 0;
const KEYS = ["friends:list", "incoming:list", "outgoing:list", "imported:list", "blocked:list"];
/** The lists as they came, with something to call everybody: Portal knows some people only by their account. */
function lists(data) {
  const all = shaped(data, ...KEYS);
  for (const key of ["friends", "incoming", "outgoing", "imported", "blocked"])
    all[key] = all[key].map((one) =>
      one.name ? one : { ...one, name: `Minecraft player ${String(one.id ?? one.remote ?? "").slice(-4)}` },
    );
  return all;
}
// `quiet` is a refresh nobody asked for.
async function load(quiet = false) {
  const mine = ++asked;
  let next;
  try {
    next = lists(await api("/friends"));
  } catch (e) {
    if (mine === asked && !friends) $("[data-friends]").replaceChildren(failed(e, () => load().catch(() => {})));
    throw e;
  }
  // somebody asked again while this answer was on its way: that later answer is the one to show
  if (mine !== asked) return;
  show(next, quiet);
}
function show(next, quiet) {
  latest = next;
  clearTimeout(held);
  const now = JSON.stringify(next);
  if (now === seen) return;
  // a refresh in the background never moves rows out from under a pointer or the keyboard:
  // it waits until neither is in the lists, so a press lands on the person it was aimed at
  if (quiet && friends && $$(LISTS).some((b) => b.matches(":hover") || b.contains(document.activeElement))) {
    held = setTimeout(() => show(latest, true), 1500);
    return;
  }
  seen = now;
  friends = next;
  draw();
}
$("[data-add]").addEventListener("submit", (e) => {
  e.preventDefault();
  add(e.target);
});
const add = hold($("[data-add] button") ?? $("[data-add]"), async (form) => {
  const input = form.elements.name,
    name = input.value.trim();
  if (!name) return;
  if (!/^[A-Za-z0-9_]{1,16}$/.test(name))
    return note($("[data-add-note]"), "A Minecraft name is up to 16 letters, numbers and underscores.", "bad");
  try {
    const r = await api("/friends/requests", { method: "POST", body: { name } });
    input.value = "";
    input.removeAttribute("aria-invalid");
    await load().catch(() => {});
    note(
      $("[data-add-note]"),
      r.status === "friends" ? `You and ${name} are friends now.` : `Request sent. If ${name} isn't on Portal yet, it waits for them.`,
      "good",
    );
  } catch (err) {
    input.setAttribute("aria-invalid", "true");
    note($("[data-add-note]"), err.message, "bad");
  }
});
{
  const n = $("[data-add-note]");
  n.id ||= "add-note";
  $("[data-add]").elements.name.setAttribute("aria-describedby", n.id);
}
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

// ---- privacy ----
// Help make Portal better has a switch of its own wherever the service knows it: true, false, or null while nobody
// has answered, which is off.
const asksHelp = who.prefs.help !== undefined;
$("[data-help]").hidden = !asksHelp;
/** Every switch as the service last said it, except one that is being changed. */
const showPrefs = () => {
  // names are a part of a yes to helping, so there is nothing to switch without one
  $("[data-names]").hidden = who.prefs.names === undefined || who.prefs.help !== true;
  for (const s of $$("[data-pref]"))
    if (!s.dataset.busy) s.setAttribute("aria-checked", who.prefs[s.dataset.pref] === (s.dataset.on ?? true));
};
showPrefs();
for (const s of $$("[data-pref]")) {
  const key = s.dataset.pref,
    on = s.dataset.on ?? true,
    off = s.dataset.off ?? false;
  const set = (v) => s.setAttribute("aria-checked", v === on);
  s.addEventListener("click", async () => {
    const next = s.getAttribute("aria-checked") === "true" ? off : on;
    if (
      key === "stats" &&
      next === false &&
      !(await ask({
        title: "Turn statistics off?",
        body: "Portal stops recording when and what you play. What was gathered so far is kept until you delete it on the statistics page.",
        yes: "Turn off",
      }))
    )
      return;
    if (
      key === "help" &&
      next === false &&
      !(await ask({
        title: "Stop helping?",
        body: "Portal deletes right away what it holds about your PC, the features you used and how your games started and ended. Your play statistics stay, but no longer know which sessions crashed.",
        yes: "Stop and delete",
      }))
    )
      return;
    if (s.dataset.busy) return;
    set(next);
    s.dataset.busy = "1";
    s.setAttribute("aria-disabled", "true");
    try {
      // `stats` alone means both, as pages and launchers from before the second switch send it. `null` leaves the
      // other as it stands at the service: what this page remembers of it may have been changed elsewhere since.
      const along = key === "stats" && asksHelp ? { help: null } : {};
      const said = await api("/me", { method: "PATCH", body: { [key]: next, ...along } });
      Object.assign(who.prefs, said?.prefs ?? { [key]: next });
      delete s.dataset.busy;
      showPrefs();
      note($("[data-pref-note]"), "Saved.", "good");
    } catch (e) {
      set(who.prefs[key]);
      note($("[data-pref-note]"), e.message, "bad");
    }
    delete s.dataset.busy;
    s.removeAttribute("aria-disabled");
  });
}

// ---- Modrinth ----
function links() {
  const m = who.links.find((l) => l.provider === "modrinth"),
    box = $("[data-links]");
  if (!m)
    return box.replaceChildren(
      h(
        "p",
        { class: "empty" },
        "Not connected. Portal works without it. Connect it in the launcher if you want to share packs through Modrinth or bring your Modrinth friends over.",
      ),
    );
  box.replaceChildren(
    h(
      "div",
      { class: "rows" },
      row(
        { name: m.name },
        [`Connected ${ago(m.created)}`],
        act("Disconnect", unlink, async () => {
          if (
            !(await ask({
              title: "Disconnect Modrinth?",
              body: "Portal forgets your Modrinth ID and name. Your friends here stay. Nothing changes on Modrinth itself.",
              yes: "Disconnect",
            }))
          )
            return;
          try {
            await api("/links/modrinth", { method: "DELETE" });
            who.links = who.links.filter((l) => l !== m);
            links();
          } catch (e) {
            box.append(h("p", { class: "note-line is-bad" }, e.message));
          }
        }),
      ),
    ),
  );
}
links();

// ---- devices ----
async function sessions() {
  let got;
  try {
    got = shaped(await api("/me/sessions"), "sessions:list");
  } catch (e) {
    $("[data-sessions]").replaceChildren(failed(e, () => sessions().catch(() => {})));
    throw e;
  }
  const list = got.sessions,
    others = list.filter((s) => !s.current);
  const all = $("[data-everywhere]");
  all.hidden = !others.length;
  all.onclick = async () => {
    if (
      !(await ask({
        title: "Sign out everywhere else?",
        body: `This ends ${others.length === 1 ? "the one other sign-in" : `all ${others.length} other sign-ins`}: launchers and browsers. This browser stays signed in.`,
        yes: "Sign out the others",
        danger: true,
      }))
    )
      return;
    const failed = (
      await Promise.allSettled(others.map((s) => api(`/me/sessions/${encodeURIComponent(s.id)}`, { method: "DELETE" })))
    ).filter((r) => r.status === "rejected").length;
    note(
      $("[data-sessions-note]"),
      failed ? `${failed} could not be signed out. Try again.` : "Signed out everywhere else.",
      failed ? "bad" : "",
    );
    sessions().catch(() => {});
  };
  $("[data-sessions]").replaceChildren(
    ...list
      .sort((a, b) => b.current - a.current || b.used - a.used)
      .map((s) =>
        h(
          "div",
          { class: "row" },
          h("div", { class: "face face--s", "aria-hidden": "true" }, icon(s.kind === "web" ? globe : laptop)),
          h(
            "div",
            { class: "row__main" },
            h("strong", {}, s.current ? "This browser" : s.device || (s.kind === "web" ? "A browser" : "A PC")),
            h("span", {}, `${s.kind === "web" ? "Website" : "Launcher"} · used ${ago(s.used)}`),
          ),
          h(
            "div",
            { class: "row__go" },
            s.current
              ? h("span", { class: "tag" }, "Here")
              : act(
                  "Sign out",
                  x,
                  async () => {
                    try {
                      await api(`/me/sessions/${encodeURIComponent(s.id)}`, { method: "DELETE" });
                      note($("[data-sessions-note]"), "");
                    } catch (e) {
                      note($("[data-sessions-note]"), e.message, "bad");
                    }
                    sessions().catch(() => {});
                  },
                  undefined,
                  s.device || (s.kind === "web" ? "a browser" : "a PC"),
                ),
          ),
        ),
      ),
  );
}

// ---- what Portal has ----
// Asked for when somebody opens it, and again each time, so it is never an old answer.
const several = (n, one, more = one + "s") => (n ? `${n.toLocaleString()} ${n === 1 ? one : more}` : "");
const SYNCED = { settings: "settings", look: "look", favorites: "favorites", people: "people", packs: "packs", hosting: "hosting" };
async function whatIsHeld() {
  const box = $("[data-held-list]");
  box.replaceChildren(h("p", { class: "empty" }, "Looking it up…"));
  let social, devices, sync, year;
  try {
    [social, devices, sync, year] = await Promise.all([
      api("/friends").then(lists),
      api("/me/sessions").then((all) => shaped(all, "sessions:list").sessions),
      api("/sync").then((all) => shaped(all, "documents:list", "files")),
      api("/stats").then((all) => shaped(all, "years:list", "used")),
    ]);
  } catch (e) {
    box.replaceChildren(failed(e, whatIsHeld));
    return;
  }
  const some = (...parts) => parts.filter(Boolean).join(", ");
  const names = sync.documents.map((doc) => SYNCED[doc.key] ?? doc.key);
  const kinds = [
    ["Your Minecraft name and ID", who.name],
    ["Your privacy choices", "The switches on this page"],
    [
      "People",
      some(
        several(social.friends.length, "friend"),
        several(social.incoming.length + social.outgoing.length, "waiting request"),
        several(social.imported.length, "Modrinth friend not on Portal", "Modrinth friends not on Portal"),
        several(social.blocked.length, "blocked player"),
        several(social.turnedDown?.length ?? 0, "player you turned down before", "players you turned down before"),
      ),
    ],
    ["Sign-ins", several(devices.length, "PC or browser", "PCs and browsers")],
    ["Modrinth", some(...who.links.map((l) => `Your ID and name there, ${l.name}`))],
    ["Lists you sync", names.length ? `${names.join(", ")}; last saved ${ago(Math.max(...sync.documents.map((doc) => doc.updated)))}` : ""],
    ["Synced config files", several(sync.files.files ?? 0, "file")],
    [
      "Play statistics",
      some(
        several(year.used.plays ?? 0, "session"),
        several(year.used.worlds ?? 0, "world"),
        several(year.used.instances ?? 0, "instance"),
        !asksHelp && year.used.pc ? "what kind of PC you play on" : "",
        year.years.length ? `from ${Math.min(...year.years)}` : "",
      ) || (who.prefs.stats ? "" : "Nothing, and they are turned off"),
    ],
    ...(asksHelp
      ? [
          [
            "Help make Portal better",
            some(
              year.used.pc
                ? who.prefs.names === true
                  ? "what kind of PC you have, with its processor and graphics card, the country you connect from and how far you got"
                  : "what kind of PC you have, the country you connect from and how far you got"
                : "",
              who.prefs.help && year.used.plays ? "how your sessions ended" : "",
              several(year.used.uses ?? 0, "day of which features you used", "days of which features you used"),
              several(year.used.starts ?? 0, "start of the game", "starts of the game"),
              several(year.used.crashes ?? 0, "crash that was counted", "crashes that were counted"),
            ) || (who.prefs.help ? "" : "Nothing, and it is not turned on"),
          ],
        ]
      : []),
  ];
  box.replaceChildren(
    h("dl", { class: "held__list" }, ...kinds.map(([kind, what]) => h("div", {}, h("dt", {}, kind), h("dd", {}, what || "Nothing")))),
    h(
      "p",
      { class: "note-line" },
      "Friends, sign-ins and Modrinth can be changed on this page, statistics on ",
      h("a", { class: "link", href: "/stats" }, "your year"),
      ", and what you sync in the launcher's settings. When an admin looks at one account, that look is written down. Deleting the account removes all of this; ",
      h("a", { class: "link", href: "/privacy" }, "the privacy page"),
      " names the few traces that stay with others.",
    ),
  );
}
$("[data-held]").addEventListener("toggle", (e) => e.currentTarget.open && whatIsHeld());

// ---- delete ----
// Quiet on the page, and slow on purpose: the dialog says what goes, and the button wakes only once the
// player has typed their own Minecraft name. The dialog stays open until the service says it is done.
const del = $("[data-delete]");
del.addEventListener(
  "click",
  hold(del, () =>
    ask({
      title: "Delete your Portal account?",
      body: [
        "This removes, on every PC:",
        h(
          "ul",
          { class: "ask__list" },
          h("li", {}, "Your friends, friend requests and blocks"),
          h("li", {}, "Your play statistics, for every year"),
          h("li", {}, "Everything you sync between PCs"),
          h("li", {}, "Where you're signed in, and the account itself"),
        ),
        h("p", {}, h("strong", {}, "It can't be undone."), " Your Minecraft account, your worlds and your instances stay as they are."),
      ],
      type: who.name,
      yes: "Delete my account",
      busy: "Deleting",
      danger: true,
      back: del,
      act: () => api("/me", { method: "DELETE", body: { name: who.name } }),
    }).then((gone) => {
      if (!gone) return;
      hint(false);
      location.replace("/");
    }),
  ),
);

await Promise.allSettled([load(), sessions()]);
app.removeAttribute("aria-busy");

// ---- live ----
// The page listens on the same line the launcher uses. A friend coming online or starting to play arrives as it
// happens and costs no request; the lists are read again only when somebody is added, removed or asks. The line's
// first message has the lists as they are, so nothing is missed while it was down. Without the line (it could not
// open, or it dropped) the lists are read every two minutes while the page is in front.
let line = null,
  tries = 0,
  again = 0,
  beat = 0,
  reread = 0;
function live() {
  clearTimeout(again);
  if (line) return;
  let ws;
  try {
    ws = new WebSocket(new URL(API + "/live", location.href).href.replace(/^http/, "ws"));
  } catch {
    return;
  }
  line = ws;
  ws.addEventListener("message", (e) => heard(e.data));
  ws.addEventListener("close", (e) => lost(ws, e.code));
}
function heard(text) {
  if (typeof text !== "string" || text === "pong") return;
  let m;
  try {
    m = JSON.parse(text);
  } catch {
    return;
  }
  if (m?.t === "hello") {
    tries = 0;
    clearInterval(beat);
    // the service answers this itself, and drops a line it has not heard from for a few minutes
    beat = setInterval(() => line?.readyState === WebSocket.OPEN && line.send("ping"), 50_000);
    if (!latest) return;
    const next = { ...latest };
    for (const key of ["friends", "incoming", "incomingNext", "outgoing", "imported", "blocked"]) if (key in m) next[key] = m[key];
    try {
      show(lists(next), true);
    } catch {}
    return;
  }
  if (m?.t === "presence") {
    const at = latest?.friends.findIndex((f) => f.id === m.id) ?? -1;
    if (at < 0) return;
    const list = latest.friends.slice();
    list[at] = { ...list[at], state: m.state, since: m.since, game: m.game ?? null, join: m.join ?? null };
    show({ ...latest, friends: list }, true);
    return;
  }
  if (["friend", "friend.gone", "request", "request.gone"].includes(m?.t)) {
    clearTimeout(reread);
    reread = setTimeout(() => load(true).catch(() => {}), 1000);
  }
}
function lost(ws, code) {
  if (ws !== line) return;
  line = null;
  clearInterval(beat);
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
  if (latest?.friends.some((f) => f.confirmed === false)) load(true).catch(() => {});
  if (line) return;
  tries = 0;
  live();
});
setInterval(() => {
  if (line?.readyState === WebSocket.OPEN || document.hidden || $("dialog[open]") || $("details.more[open]")) return;
  load(true).catch(() => {});
}, 120_000);
