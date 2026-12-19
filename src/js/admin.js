// The admin page. To everybody else this address is an ordinary "not found" page: that is what
// the HTML shows, and nothing here changes it unless the service itself says this person is an admin.
// The service checks every request again; hiding the page is courtesy, not the lock.
import { api, guard, hinted, me, shaped, signOut } from "./_api.js";
import { $, $$, ago, ask, clock, count, h, hold, leave, loader, tabKeys } from "./_dom.js";
import { line } from "./_plot.js";

const note = (text = "") => {
  $("[data-note]").textContent = text;
};
let open = false,
  mine = "";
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
  let first;
  let wrong;
  try {
    first = await api("/admin/overview");
  } catch (e) {
    // only "you are not an admin" keeps this a missing page; a service that is down says so
    if ([401, 403, 404].includes(e.status) && e.code !== "sign_in_again") return;
    wrong = e;
  }
  document.title = "Admin · Portal Launcher";
  $("[data-lost]").remove();
  document.body.classList.remove("bar-clear");
  $("[data-app]").hidden = false;
  open = true;
  if (!first && wrong.code !== "sign_in_again") {
    note(wrong.message);
    return;
  }
  if (!first) {
    $("[data-again]").hidden = false;
    $("[data-body]").hidden = true;
    $("[data-refresh]").hidden = true;
    return;
  }
  overview(first);
  days().catch(() => {});
}
$("[data-out]").addEventListener("click", () => leave(signOut));
// signed out here or in another tab: stop showing what was on screen, and be a missing page again
guard(() => location.reload());

// Any call can run into the 12 hour limit.
async function call(path, opt) {
  try {
    note();
    return await api(path, opt);
  } catch (e) {
    if (e.code === "sign_in_again") {
      $("[data-again]").hidden = false;
      $("[data-body]").hidden = true;
    } else note(e.message);
    throw e;
  }
}
const stamp = () => {
  $("[data-stamp]").textContent = `As of ${new Date().toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;
};

function overview(o) {
  const tiles = [
    ["Accounts", o.accounts],
    ["Online now", o.online],
    ["Playing now", o.playing],
    ["Worlds open", o.worldsOpen],
    ["Active today", o.activeDay],
    ["Active this week", o.activeWeek],
    ["Active this month", o.activeMonth],
    ["Friendships", o.friendships],
    ["Requests waiting", o.requestsWaiting],
    ["Invited, not joined yet", o.invitedPlayers],
    ["Modrinth connected", o.modrinthLinked],
  ];
  $("[data-tiles]").replaceChildren(...tiles.map(([k, v]) => h("div", { class: "tile" }, h("dt", {}, k), h("dd", {}, count(v ?? 0)))));
  stamp();
}
async function days() {
  const { days: rows } = shaped(await call("/admin/days?days=30"), "days:list");
  const short = (iso) => new Date(iso + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short" });
  // every day of the last 30, with 0 where nothing was counted
  const all = Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * 864e5).toISOString().slice(0, 10));
  for (const metric of ["active", "new"]) {
    const by = new Map(rows.filter((r) => r.metric === metric).map((r) => [r.day, r.n]));
    line(
      $(`[data-plot="${metric}"]`),
      all.map((d) => ({ label: short(d), value: by.get(d) ?? 0 })),
      { unit: metric === "active" ? "active" : "new" },
    );
  }
  for (const metric of ["version", "os"]) {
    const mine = rows.filter((r) => r.metric === metric),
      last = mine.at(-1)?.day,
      list = mine
        .filter((r) => r.day === last)
        .sort((a, b) => b.n - a.n)
        .slice(0, 8),
      max = Math.max(1, ...list.map((r) => r.n));
    $(`[data-day="${metric}"]`).textContent = last ? short(last) : "";
    $(`[data-ranks="${metric}"]`).replaceChildren(
      ...(list.length
        ? list.map((r) =>
            h(
              "div",
              { class: "rank" },
              h(
                "strong",
                {},
                metric === "os" ? ({ windows: "Windows", macos: "macOS", linux: "Linux" }[r.item] ?? r.item) : r.item || "Unknown",
              ),
              h("span", {}, count(r.n)),
              h("i", {}, h("b", { style: `width:${(r.n / max) * 100}%` })),
            ),
          )
        : [h("p", { class: "empty" }, "Nothing counted yet.")]),
    );
  }
}

const NAMES = { online: "People online now", worlds: "Open worlds", people: "Accounts", log: "What admins did" };
function table(key, heads, rows, empty) {
  const box = $(`[data-table="${key}"]`);
  if (!rows.length) return box.replaceChildren(h("p", { class: "empty" }, empty));
  box.replaceChildren(
    h(
      "table",
      { class: "grid-t", "aria-label": NAMES[key] },
      h(
        "thead",
        {},
        h(
          "tr",
          {},
          heads.map((t) => h("th", { scope: "col" }, t)),
        ),
      ),
      h(
        "tbody",
        {},
        rows.map((cells) =>
          h(
            "tr",
            {},
            cells.map((c) => h("td", {}, c)),
          ),
        ),
      ),
    ),
  );
}
const playing = (g) => (g ? [g.name || "Minecraft", [g.minecraft, loader(g.loader)].filter(Boolean).join(" · ")] : ["", ""]);
const id = (s) => h("span", { class: "mono", title: s }, s);
const STATE = { playing: ["In game", "tag tag--live"], idle: ["Online", "tag"], open: ["Online", "tag"] };

const load = {
  async overview() {
    overview(await call("/admin/overview"));
    await days();
  },
  async online() {
    const { online } = shaped(await call("/admin/online"), "online:list");
    $('[data-count="online"]').textContent = online.length;
    table(
      "online",
      ["Name", "State", "Playing", "Version", "Since", "Minecraft ID"],
      online
        .sort((a, b) => (a.state === "playing" ? 0 : 1) - (b.state === "playing" ? 0 : 1) || a.name.localeCompare(b.name))
        .map((p) => [
          p.name,
          h("span", { class: STATE[p.state]?.[1] ?? "tag" }, STATE[p.state]?.[0] ?? p.state),
          playing(p.game)[0],
          playing(p.game)[1],
          ago(p.since),
          id(p.id),
        ]),
      "Nobody is online.",
    );
  },
  async worlds() {
    const { worlds } = shaped(await call("/admin/worlds"), "worlds:list");
    $('[data-count="worlds"]').textContent = worlds.length;
    const to = { friends: "Friends", ask: "Friends, asks first", list: "Chosen friends" };
    table(
      "worlds",
      ["Host", "Playing", "Version", "Open to", "Opened", "Minecraft ID"],
      worlds.map((w) => [w.name, playing(w.game)[0], playing(w.game)[1], to[w.audience] ?? w.audience, ago(w.opened), id(w.host)]),
      "No world is open.",
    );
  },
  async people() {
    people = [];
    await more();
  },
  async log() {
    const { audit } = shaped(await call("/admin/audit"), "audit:list");
    const what = {
      online: "Looked at who is online",
      worlds: "Looked at open worlds",
      list: "Looked at the list of accounts",
      search: "Searched for",
      suspend: "Suspended",
      unsuspend: "Lifted the suspension of",
    };
    table(
      "log",
      ["When", "Admin", "What", "About"],
      audit.map((a) => [clock(a.at), a.name ?? a.admin, what[a.action] ?? a.action, a.target ? id(a.target) : ""]),
      "Nothing yet.",
    );
  },
};

// ---- people ----
let people = [],
  query = "";
const press = (b, run) => {
  b.addEventListener("click", hold(b, run));
  return b;
};
function drawPeople() {
  table(
    "people",
    ["Name", "Status", "Last seen", "Joined", "Minecraft ID", "Action"],
    people.map((u) => [
      u.name,
      u.suspended ? h("span", { class: "tag tag--bad" }, "Suspended") : "",
      ago(u.seen),
      new Date(u.created).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }),
      id(u.id),
      u.id === mine
        ? h("span", { class: "tag" }, "You")
        : press(
            h(
              "button",
              {
                class: "btn btn--sm btn--quiet",
                type: "button",
                "aria-label": u.suspended ? `Lift the suspension of ${u.name}` : `Suspend ${u.name}`,
              },
              u.suspended ? "Lift" : "Suspend",
            ),
            () => suspend(u),
          ),
    ]),
    query ? "Nobody by that name or ID." : "No accounts yet.",
  );
}
let turn = 0;
async function more() {
  const t = ++turn,
    before = people.at(-1)?.seen,
    { users } = shaped(await call(`/admin/users?q=${encodeURIComponent(query)}${before ? `&before=${before}` : ""}`), "users:list");
  if (t !== turn) return;
  people = [...people, ...users];
  $("[data-older]").hidden = users.length < 50;
  drawPeople();
}
async function suspend(u) {
  const on = !u.suspended;
  const sure = await ask(
    on
      ? {
          title: `Suspend ${u.name}?`,
          body: "They are signed out everywhere and can't use their Portal account until you lift it. Their launcher and their game keep working. This is written to the log.",
          yes: "Suspend",
          danger: true,
        }
      : { title: `Lift the suspension of ${u.name}?`, body: "They can sign in again. This is written to the log.", yes: "Lift" },
  );
  if (!sure) return;
  try {
    await call(`/admin/users/${u.id}`, { method: "PATCH", body: { suspended: on } });
    u.suspended = on ? 1 : 0;
    drawPeople();
    seen.delete("log");
  } catch {}
}
$("[data-search]").addEventListener("submit", (e) => {
  e.preventDefault();
  query = e.target.elements.q.value.trim();
  load.people().catch(() => {});
});
$("[data-older]").addEventListener(
  "click",
  hold($("[data-older]"), () => more().catch(() => {})),
);

// ---- tabs: each loads when opened, and again only when asked, because looking is logged ----
const tabs = $$("[data-tab]"),
  seen = new Set(["overview"]);
let at = "overview";
function go(name) {
  at = name;
  for (const t of tabs) {
    const on = t.dataset.tab === name;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
  }
  for (const p of $$("[data-panel]")) p.hidden = p.dataset.panel !== name;
  if (!seen.has(name)) {
    seen.add(name);
    load[name]().then(stamp, () => {});
  }
}
tabs.forEach((t, i) => {
  t.tabIndex = i ? -1 : 0;
  t.addEventListener("click", () => go(t.dataset.tab));
});
// the arrow keys only move along the tabs; Enter or Space opens one, because opening one is logged
tabKeys(tabs);
$("[data-refresh]").addEventListener(
  "click",
  hold($("[data-refresh]"), async () => {
    if (open) await load[at]().then(stamp, () => {});
  }),
);
begin();
