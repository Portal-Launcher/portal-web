// The admin page. To everybody else this address is an ordinary "not found" page: that is what
// the HTML shows, and nothing here changes it unless the service itself says this person is an admin.
// The service checks every request again; hiding the page is courtesy, not the lock.
import { api, guard, hinted, me, shaped, signOut } from "./_api.js";
import { $, $$, ago, ask, clock, count, h, hold, leave, loader, span, tabKeys } from "./_dom.js";
import { columns, line } from "./_plot.js";
import { addPasskey, canPasskey, showPasskey } from "./_passkey.js";
import { face } from "./_face.js";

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
  let first;
  let wrong;
  try {
    first = await api("/admin/overview");
  } catch (e) {
    // only "you are not an admin" keeps this a missing page; a service that is down says so
    if ([401, 403, 404].includes(e.status) && e.code !== "sign_in_again" && !DOOR.includes(e.code)) return;
    wrong = e;
  }
  document.title = "Admin - Portal Launcher";
  $("[data-lost]").remove();
  document.body.classList.remove("bar-clear");
  $("[data-app]").hidden = false;
  open = true;
  if (!first && DOOR.includes(wrong.code)) return atDoor();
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
  keys();
}
// signs this sign-in out, then in again, and comes back here
$("[data-out]").addEventListener("click", () => leave(signOut, "/signin?next=/admin"));
// signed out here or in another tab: stop showing what was on screen, and be a missing page again
guard(() => location.reload());

// Any call can find the sign-in too old for the admin page: the service says how old is too old.
async function call(path, opt) {
  try {
    note();
    try {
      return await api(path, opt);
    } catch (e) {
      // what changes something wants the passkey once more: shown here and now, and then the change goes through
      if (e.code !== "key_again") throw e;
      keysDrawn(await showPasskey());
      return await api(path, opt);
    }
  } catch (e) {
    if (e.code === "key_needed") atDoor();
    else if (e.code === "sign_in_again") {
      $("[data-again]").hidden = false;
      $("[data-body]").hidden = true;
    } else note(e.message);
    throw e;
  }
}
// ---- the passkey: a second lock on this page, when it is switched on (src/keys.ts in portal-api)

const door = $("[data-door]");
// The page is locked: what to do next depends on whether there is a passkey, and whether a one-time code is set.
async function atDoor(state) {
  $("[data-body]").hidden = true;
  $("[data-refresh]").hidden = true;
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
  $("h2", door).textContent = has ? "Show your passkey" : "Add your passkey";
  $("[data-door-about]").textContent = !able
    ? "This page asks for a passkey, and this browser cannot use one. Open it in another browser or on another device."
    : has
      ? "Confirm it's you with the passkey you added for this page."
      : state.code
        ? "This page asks for a passkey, and there is none yet. Add one on this device with your one-time code."
        : "This page asks for a passkey, and there is none yet. To add one, first set a one-time code for the service (ADMIN_ENROL, in its README), then open this page again.";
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
      if (!code.value.trim()) throw new Error("Type the one-time code first.");
      await addPasskey({
        person: myName,
        name: name.value,
        code: code.value.trim(),
        alone: !$("[data-door-alone]").hidden && alone.checked,
      });
    }),
  ),
);

// The passkeys there are, on the overview: add one more, take one away.
async function keys() {
  try {
    keysDrawn(await api("/admin/door"));
  } catch {
    // the rest of the page does not wait for this card
  }
}
function keysDrawn(state) {
  const card = $("[data-keys]");
  card.hidden = !state.on;
  if (!state.on) return;
  $("[data-keys-list]").replaceChildren(
    ...state.keys.map((key) =>
      h(
        "li",
        {},
        h("span", { class: "as-written" }, key.name),
        h("span", { class: "muted" }, `Added ${ago(key.created)}${key.used ? `, last used ${ago(key.used)}` : ""}`),
        state.keys.length > 1
          ? h(
              "button",
              { class: "btn btn--sm btn--ghost", type: "button", "aria-label": `Remove ${key.name}`, onclick: () => dropKey(key) },
              "Remove",
            )
          : "",
      ),
    ),
  );
  $("[data-keys-one]").hidden = state.keys.length !== 1;
  $("[data-keys-form]").hidden = !canPasskey() || state.keys.length >= state.most;
}
async function dropKey(key) {
  const sure = await ask({
    title: `Remove ${key.name}?`,
    body: "It no longer opens the admin page, and every other browser has to show a passkey again. This is written to the log.",
    yes: "Remove",
    danger: true,
    back: $("[data-keys] h2"),
  });
  if (!sure) return;
  try {
    keysDrawn(await call("/admin/door/keys", { method: "DELETE", body: { id: key.id } }));
    seen.delete("log");
  } catch {}
}
const addForm = $("[data-keys-form]");
addForm.addEventListener("submit", (e) => e.preventDefault());
addForm.addEventListener(
  "submit",
  hold($("button", addForm), async () => {
    const said = $("[data-keys-said]");
    said.textContent = "";
    const add = () => addPasskey({ person: myName, name: addForm.elements.name.value });
    try {
      keysDrawn(
        await add().catch(async (e) => {
          if (e.code !== "key_again") throw e;
          await showPasskey();
          return add();
        }),
      );
      addForm.reset();
      seen.delete("log");
    } catch (e) {
      said.textContent = e.message;
    }
  }),
);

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

// ---- the player base: daily rollups the service counts once a night, never one player at a time ----
const short = (iso) => new Date(iso + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short" });
const pct = (part, all) => (all ? `${((part / all) * 100).toFixed(part / all < 0.1 ? 1 : 0)}%` : "None");
const hours = (s) => `${count(s / 3600)} h`;
// Minecraft's own names, as people say them: "minecraft:deepslate_iron_ore" is "Deepslate iron ore"
const nice = (key) => {
  const t = String(key ?? "")
    .replace(/^[\w.-]+:/, "")
    .replace(/^(story|adventure|nether|end|husbandry)\//, "")
    .replace(/[_/]+/g, " ")
    .trim();
  return t ? t[0].toUpperCase() + t.slice(1) : String(key ?? "");
};
// a ranked list as the service sends it: [{key, n}], [[key, n]] or {key: n}
const listOf = (v) =>
  (Array.isArray(v)
    ? v.map((x) =>
        Array.isArray(x) ? { key: x[0], n: x[1] } : { ...x, key: x.key ?? x.name ?? x.id, n: x.n ?? x.count ?? x.seconds ?? 0 },
      )
    : Object.entries(v ?? {}).map(([key, n]) => ({ key, n: typeof n === "number" ? n : 0 }))
  ).sort((a, b) => b.n - a.n);
const sumOf = (o) => Object.values(o ?? {}).reduce((t, n) => t + (typeof n === "number" ? n : 0), 0);
const SITE = {
  modrinth: (id) => `https://modrinth.com/project/${id}`,
  curseforge: (id) => `https://www.curseforge.com/projects/${id}`,
};
const USE = {
  "discover.open": "Opened Discover",
  "discover.install": "Installed from Discover",
  "pack.install": "Installed a modpack",
  "pack.update": "Updated a modpack",
  "mod.update": "Updated a mod",
  "wardrobe.skin": "Changed skin",
  "wardrobe.cape": "Changed cape",
  "friends.add": "Added a friend",
  "friends.join": "Joined a friend",
  "share.pack": "Shared a pack",
  "import.done": "Imported from another launcher",
  "fix.run": "Used Fix it",
  "sync.on": "Turned on sync",
  "search.used": "Searched",
  "theme.light": "Light theme",
};
const GPU = { nvidia: "NVIDIA", amd: "AMD", intel: "Intel", other: "Other" };
const SYSTEM = { windows: "Windows", macos: "macOS", linux: "Linux" };
// why somebody's game never came up, as their launcher says it
const STOPPED = {
  download: "A download failed",
  java: "No Java that fits",
  memory: "Not enough memory",
  crash: "The game crashed before its window",
  account: "The Minecraft sign-in failed",
  cancelled: "They stopped it themselves",
  other: "Something else",
};
const region = (code) => {
  try {
    return new Intl.DisplayNames(undefined, { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};
const named = {
  use: (k) => USE[k] ?? (k.startsWith("accent.") ? `Accent: ${k.slice(7)}` : k),
  country: region,
  os: (k) => k.replace(/^windows/, "Windows"),
  ram: (k) => `${k} GB`,
  gpu: (k) => GPU[k] ?? k,
  java: (k) => `Java ${k}`,
  loader: (k) => loader(k),
};
// one ranked list: a name, what it counts, and a bar against the biggest
function ranks(box, list, { name = (r) => r.title || r.key, value, empty = "Nothing counted yet.", link } = {}) {
  const max = Math.max(1, ...list.map((r) => r.n));
  box.replaceChildren(
    ...(list.length
      ? list.slice(0, 10).map((r) => {
          const label = name(r),
            href = link?.(r);
          return h(
            "div",
            { class: "rank" },
            h("strong", { title: label }, href ? h("a", { href, target: "_blank", rel: "noopener" }, label) : label),
            h("span", {}, value ? value(r) : count(r.n)),
            h("i", {}, h("b", { style: `width:${(r.n / max) * 100}%` })),
          );
        })
      : [h("p", { class: "empty" }, empty)]),
  );
}
const sinceYear = () => Math.ceil((Date.now() - Date.UTC(new Date().getUTCFullYear(), 0, 1)) / 864e5);
let span_ = 30;
// a number against the same number for the span before it: up or down, and whether that is good news
function trend(now, before, { better = "up", points = false } = {}) {
  if (before == null || !Number.isFinite(before) || (!points && !before)) return null;
  const change = points ? (now - before) * 100 : ((now - before) / before) * 100;
  if (Math.abs(change) < (points ? 0.1 : 1)) return h("span", { class: "trend" }, "Same as before");
  const up = change > 0,
    good = up === (better === "up");
  return h(
    "span",
    { class: `trend ${good ? "trend--good" : "trend--bad"}`, title: "Against the span before this one" },
    `${up ? "\u25B2" : "\u25BC"} ${Math.abs(change).toFixed(Math.abs(change) < 10 ? 1 : 0)}${points ? " points" : "%"}`,
  );
}
const tile = ([k, v, t]) => h("div", { class: "tile" }, h("dt", {}, k), h("dd", {}, v), t ? h("dd", { class: "tile__trend" }, t) : null);
// The games crashes are a share of: those of people who help make Portal better. The others do not say if a game
// crashed. A service from before that choice counts every game.
const told = (r, all) => r.told ?? all;
// totals of a list of days: what the tiles and their trends are made of
const totalOf = (days) => {
  const t = days.reduce(
    (o, d) => ({
      active: o.active + d.active,
      new: o.new + d.new,
      plays: o.plays + (d.plays ?? 0),
      seconds: o.seconds + d.seconds,
      crashes: o.crashes + (d.crashes ?? 0),
      told: o.told + told(d, d.plays ?? 0),
      alone: o.alone + (d.alone ?? 0),
    }),
    {
      active: 0,
      new: 0,
      plays: 0,
      seconds: 0,
      crashes: 0,
      told: 0,
      alone: 0,
    },
  );
  return { ...t, perDay: days.length ? t.active / days.length : 0, crashRate: t.told ? t.crashes / t.told : 0, days: days.length };
};
// the highest version number in a list, as Portal numbers its releases
const newest = (keys) =>
  [...keys].sort((a, b) => {
    const [x, y] = [a, b].map((k) => k.split(/[.-]/).map((n) => Number(n) || 0));
    for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (y[i] ?? 0) - (x[i] ?? 0);
    return 0;
  })[0];
// What Portal's own features were used for: the few that say whether people play together and share
const FEATURES = [
  ["friends.add", "Friends added"],
  ["friends.join", "Joined a friend"],
  ["share.pack", "Packs shared"],
  ["discover.install", "Installs from Discover"],
  ["pack.install", "Modpacks installed"],
  ["import.done", "Imports from other launchers"],
  ["fix.run", "Fix it used"],
  ["sync.on", "Sync turned on"],
];
async function stats() {
  const days = span_ === "year" ? sinceYear() : span_;
  // The span before this one, for the arrows: the same number of days again, asked for as one longer span (the
  // service keeps up to a year, and keeps each answer an hour). A whole year has nothing before it to compare with here.
  const both = span_ !== "year" && days * 2 <= 366;
  const [s, wide] = await Promise.all([
    call(`/admin/stats?days=${days}`),
    both ? call(`/admin/stats?days=${days * 2}`).catch(() => null) : null,
  ]);
  shaped(s, "days:list");
  const { now, sum, top } = s;
  const list = s.days,
    cur = totalOf(list),
    earlier = wide?.days?.filter((d) => d.day < (list[0]?.day ?? s.from)) ?? [],
    prev = earlier.length ? totalOf(earlier) : null,
    from = s.from;
  $("[data-span-note]").textContent =
    `${short(from)} to ${short(s.to)}. Counted once a night, from the players who keep statistics.${now.helping === undefined ? "" : " Crashes, features and PCs are from those who help make Portal better."}${prev ? " Arrows compare with the same number of days before." : ""}`;
  $("[data-stat-tiles]").replaceChildren(
    ...[
      ["Players today", count(now.activeDay)],
      ["This week", count(now.activeWeek)],
      ["This month", count(now.activeMonth)],
      ["Players a day", count(cur.perDay), trend(cur.perDay, prev?.perDay)],
      ["New players", count(cur.new), trend(cur.new, prev?.new)],
      ["Hours played", count(cur.seconds / 3600), trend(cur.seconds, prev?.seconds)],
      [
        "Games crashed",
        cur.told ? pct(cur.crashes, cur.told) : "Not known",
        cur.told && prev?.told ? trend(cur.crashRate, prev.crashRate, { better: "down", points: true }) : null,
      ],
      ["Fix it worked", pct(sum.fixed, sum.fixTried)],
      ["Launch time", sum.launch.p50 ? `${(sum.launch.p50 / 1000).toFixed(1)} s` : "Not counted"],
      ["Keep statistics", pct(now.statsOn, now.accounts), h("span", { class: "trend" }, `of ${count(now.accounts)} accounts`)],
      ...(now.helping === undefined
        ? []
        : [
            [
              "Help make Portal better",
              pct(now.helping, now.accounts),
              h("span", { class: "trend" }, `of ${count(now.accounts)} accounts`),
            ],
          ]),
    ].map(tile),
  );
  line(
    $('[data-plot="s-active"]'),
    list.map((d) => ({ label: short(d.day), value: d.active })),
    { unit: "players" },
  );
  line(
    $('[data-plot="s-new"]'),
    list.map((d) => ({ label: short(d.day), value: d.new })),
    { unit: "new" },
  );
  line(
    $('[data-plot="s-hours"]'),
    list.map((d) => ({ label: short(d.day), value: Math.round(d.seconds / 3600) })),
    { unit: "hours" },
  );
  line(
    $('[data-plot="s-crash"]'),
    list.map((d) => {
      const of = told(d, d.plays ?? 0);
      return { label: short(d.day), value: of ? Math.round(((d.crashes ?? 0) / of) * 1000) / 10 : null };
    }),
    { unit: "% crashed" },
  );
  $("[data-s-crash-note]").textContent =
    now.helping === undefined
      ? `${count(cur.crashes)} of ${count(cur.plays)} games crashed.`
      : `${count(cur.crashes)} of ${count(cur.told)} games crashed, from people who help make Portal better.${cur.alone ? ` ${count(cur.alone)} more came from people who keep no statistics, and are not in the share.` : ""}`;

  // Launcher health: who is on the newest launcher, what crashes, how fast the game starts
  const launchers = top.launcher ?? [],
    latest = newest(launchers.map((r) => r.key)),
    onLatest = launchers.find((r) => r.key === latest)?.n ?? 0,
    allDays = launchers.reduce((t, r) => t + r.n, 0);
  $("[data-s-adopt]").textContent = latest ? `${pct(onLatest, allDays)} of player days were on ${latest}, the newest.` : "By player days.";
  ranks($('[data-s-ranks="launcher"]'), launchers, { value: (r) => pct(r.n, allDays) });
  const link = (r) => {
    const [site, id] = r.key.split(":");
    return SITE[site]?.(id);
  };
  const rate = (r) => (told(r, r.n) ? `${pct(r.crashes, told(r, r.n))} crashed` : "Not known");
  ranks($('[data-s-ranks="crashCause"]'), top.crashCause, {
    value: (r) => `${count(r.n)} · ${pct(r.n, sum.crashes + (sum.alone ?? 0))}`,
    link,
    empty: "No crashes.",
  });
  // the most played first, each with how often it crashed: a version or loader that crashes more than the rest stands out
  ranks($('[data-s-ranks="version"]'), top.version, { value: rate });
  ranks($('[data-s-ranks="loader"]'), top.loader, { name: (r) => loader(r.key), value: rate });
  const all = s.launch.reduce((t, b) => t + b.n, 0);
  ranks(
    $('[data-s-ranks="launch"]'),
    s.launch.map((b, i) => ({ key: i ? `${s.launch[i - 1].ms / 1000} to ${b.ms / 1000} s` : `Under ${b.ms / 1000} s`, n: b.n })),
    { value: (r) => pct(r.n, all) },
  );

  // Portal's own features, each as a number, then everything that was used
  const uses = new Map((top.use ?? []).map((r) => [r.key, r.n]));
  $("[data-s-features]").replaceChildren(...FEATURES.map(([key, k]) => tile([k, count(uses.get(key) ?? 0)])));
  ranks($('[data-s-ranks="use"]'), top.use ?? [], { name: (r) => named.use(r.key) });

  // what people play: by hours for packs, and for a mod the share of the day's players who had it loaded
  ranks($('[data-s-ranks="pack"]'), top.pack, { value: (r) => hours(r.seconds), link });
  ranks($('[data-s-ranks="mod"]'), top.mod, { value: (r) => pct(r.n / Math.max(1, list.length), cur.perDay), link });
  ranks($('[data-s-ranks="host"]'), top.host, { empty: "Nobody joined a public server." });

  for (const k of ["country", "os", "ram", "gpu", "java"])
    ranks($(`[data-s-ranks="${k}"]`), top[k] ?? [], { name: (r) => (named[k] ?? String)(r.key) });
  // Minecraft's own statistics, everybody together
  const g = s.game ?? {};
  for (const k of ["mined", "killed", "killedBy", "crafted", "adv", "custom"])
    ranks($(`[data-s-game="${k}"]`), listOf(g[k]), { name: (r) => nice(r.key), empty: "Nothing counted yet." });
  hardware(s);
  retention().catch(() => {});
  clicks(days).catch(() => $("[data-clicks]").replaceChildren(h("p", { class: "empty" }, "The counts could not be read just now.")));
}
// "1.21.1 fabric" as people say it
const gameName = (key) => {
  const [version, kind] = key.split(" ");
  return `${version} ${kind === "vanilla" ? "vanilla" : loader(kind)}`;
};
// Which PCs, versions and settings have trouble, each against what is usual for its list; and how far new people got.
// A service from before this was counted sends none of it, and then none of it shows.
const HEAD = { gpu: "Graphics card", cpu: "Processor", game: "Version", os: "System", java: "Java", ram: "Memory", memory: "Memory" };
function hardware(s) {
  $("[data-s-hardware]").hidden = !s.hardware;
  for (const box of $$("[data-owned]")) box.hidden = !s.pcs;
  if (s.pcs) {
    ranks($('[data-s-ranks="gpus"]'), s.pcs.gpu.rows);
    ranks($('[data-s-ranks="cpus"]'), s.pcs.cpu.rows);
  }
  if (!s.hardware) return;
  const name = { game: gameName, os: (k) => SYSTEM[k] ?? k, java: (k) => `Java ${k}`, ram: (k) => `${k} GB`, memory: (k) => `${k} GB` };
  for (const [kind, head] of Object.entries(HEAD)) {
    const { rows: found = [], few = 0 } = s.hardware[kind] ?? {},
      // sizes and numbers in their own order, everything else by how many people have it
      rows = ["java", "ram", "memory"].includes(kind) ? [...found].sort((a, b) => a.key - b.key) : found,
      rated = rows.filter((r) => r.rate != null),
      starts = rated.reduce((t, r) => t + r.starts, 0),
      usual = starts ? rated.reduce((t, r) => t + r.rate * r.starts, 0) / starts : 0;
    table(
      `h-${kind}`,
      [head, "People", "Starts", "Crashed", "Time to start"],
      rows.map((r) => [
        (name[kind] ?? String)(r.key),
        count(r.people),
        count(r.starts),
        r.rate == null
          ? h("span", { class: "muted" }, "Too few to say")
          : h(
              "span",
              {},
              `${r.rate}%`,
              // said only where there is something to compare with, and the difference is not a hair
              rated.length > 1 && usual > 0 && r.rate >= usual * 1.5 && r.rate - usual >= 1
                ? h("span", { class: "trend trend--bad beside" }, `${(r.rate / usual).toFixed(1)} times the usual ${usual.toFixed(1)}%`)
                : null,
            ),
        r.seconds == null ? h("span", { class: "muted" }, "Too few to say") : `${r.seconds} s`,
      ]),
      few ? "Fewer than five people for each one so far." : "Nothing counted yet.",
      "grid-t--rates",
    );
    const note = $(`[data-few="${kind}"]`);
    if (note)
      note.textContent =
        few && rows.length
          ? `${count(few)} more ${few === 1 ? "has" : "have"} fewer than five people, and ${few === 1 ? "is" : "are"} not named.`
          : "";
  }
  const { signedIn = 0, instance = 0, play = 0, up = 0, stopped = {} } = s.start ?? {};
  ranks(
    $('[data-s-ranks="steps"]'),
    signedIn
      ? [
          { key: "Signed in", n: signedIn },
          { key: "Has an instance", n: instance },
          { key: "Pressed Play", n: play },
          { key: "The game came up", n: up },
        ]
      : [],
    { value: (r) => `${count(r.n)} · ${pct(r.n, signedIn)}`, empty: "Nobody new shares their PC yet." },
  );
  ranks($('[data-s-ranks="stopped"]'), listOf(stopped), { name: (r) => STOPPED[r.key] ?? r.key, empty: "Nothing stopped anybody." });
  agent(s.hardware.server?.rows ?? []).catch(() => {});
}
// The helper that counts on servers: where it goes, whether the numbers came back, and the switch for one game or all.
async function agent(rows) {
  const box = $("[data-agent]"),
    state = await call("/admin/stats-agent");
  // a service from before single games could be switched off
  box.hidden = !Array.isArray(state.off);
  if (box.hidden) return;
  const set = async (body, title, text, yes) => {
    if (!(await ask({ title, body: `${text} This is written to the log.`, yes, back: $("h2", box) }))) return;
    try {
      await call("/admin/stats-agent", { method: "PUT", body });
      seen.delete("log");
      await agent(rows);
    } catch {}
  };
  const all = $("[data-agent-all]"),
    off = new Set(state.off.map((pair) => pair.split(" ").reverse().join(" "))),
    list = [...rows, ...[...off].filter((key) => !rows.some((r) => r.key === key)).map((key) => ({ key }))];
  $("[data-agent-about]").textContent = state.on
    ? "Of the games played on a server, how many brought the player's in-game statistics back. Switched off for one version, launchers start it without the helper from the next game on."
    : "Switched off: every launcher starts games without the helper, and nothing is counted on servers.";
  all.textContent = state.on ? "Switch off everywhere" : "Switch on";
  // with STATS_AGENT "off" in the service's settings no switch here changes anything
  all.disabled = !state.env;
  all.onclick = () =>
    state.on
      ? set({ on: false }, "Stop counting on servers?", "Every launcher starts games without the helper from now on.", "Switch off")
      : set({ on: true }, "Count on servers again?", "Launchers add the helper to the games it was tested with.", "Switch on");
  table(
    "h-server",
    ["Version", "People", "Games on a server", "Counted", "Helper"],
    list.map((r) => {
      const out = off.has(r.key),
        pair = r.key.split(" ").reverse().join(" "),
        said = gameName(r.key);
      return [
        said,
        r.people == null ? "" : count(r.people),
        r.starts == null ? "" : count(r.starts),
        r.rate == null ? h("span", { class: "muted" }, "Too few to say") : `${r.rate}%`,
        press(
          h(
            "button",
            { class: "btn btn--sm", type: "button", "aria-label": `${out ? "Switch on" : "Switch off"} for ${said}` },
            out ? "Switch on" : "Switch off",
          ),
          () =>
            out
              ? set(
                  { on: state.switch, off: state.off.filter((x) => x !== pair) },
                  `Count on servers in ${said} again?`,
                  "Launchers add the helper to this version again.",
                  "Switch on",
                )
              : set(
                  { on: state.switch, off: [...state.off, pair] },
                  `Stop counting in ${said}?`,
                  "Launchers start this version without the helper from now on.",
                  "Switch off",
                ),
        ),
      ];
    }),
    "Nobody has played on a server with the helper yet.",
  );
}
// The short links in vercel.json, by what each one is on
const PLACES = {
  ph: "Product Hunt",
  reddit: "Reddit",
  yt: "YouTube",
  hn: "Hacker News",
  itch: "itch.io",
  peerlist: "Peerlist",
  alt: "AlternativeTo",
  blog: "Articles and blogs",
  dc: "Get Portal on Discord cards",
};
async function clicks(days) {
  const got = shaped(await call(`/admin/clicks?days=${days}`), "clicks:list");
  ranks($("[data-clicks]"), got.clicks, {
    name: (r) => PLACES[r.link] ?? r.link,
    empty: "No clicks on the short links yet.",
  });
}
async function retention() {
  const { cohorts } = shaped(await call("/admin/stats/retention"), "cohorts:list");
  const cell = (kept, size) =>
    kept == null ? h("td", { class: "num dim" }, "Not yet") : h("td", { class: "num heat", style: `--k:${kept / size}` }, pct(kept, size));
  $("[data-retention]").replaceChildren(
    cohorts.length
      ? h(
          "table",
          { class: "grid-t", "aria-label": "Coming back, by the week people first signed in" },
          h(
            "thead",
            {},
            h(
              "tr",
              {},
              ["Week of", "Joined", "After a day", "A week", "A month", "Three months"].map((t, i) =>
                h("th", { scope: "col", class: i ? "num" : null }, t),
              ),
            ),
          ),
          h(
            "tbody",
            {},
            cohorts
              .slice()
              .reverse()
              .map((c) =>
                h(
                  "tr",
                  {},
                  h("td", {}, short(c.week)),
                  h("td", { class: "num" }, count(c.size)),
                  ...[1, 7, 30, 90].map((d) => cell(c.kept[d], c.size)),
                ),
              ),
          ),
        )
      : h("p", { class: "empty" }, "Nobody has signed in yet."),
  );
}
$("[data-span]").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-days]");
  if (!b || b.getAttribute("aria-pressed") === "true") return;
  for (const o of $$("[data-span] button")) o.setAttribute("aria-pressed", String(o === b));
  span_ = b.dataset.days === "year" ? "year" : Number(b.dataset.days);
  stats().then(stamp, () => {});
});

// ---- one player's statistics: the same year they see, and what only an admin sees. Each look is logged ----
let viewing = null;
// What is known of each PC somebody is signed in on, whether they have played or not.
function pcs(u, about, setup) {
  const prefs = about?.account?.prefs ?? {},
    // a service from before it kept each PC says only what the newest one was, and only beside a year that was played
    devices = about?.devices ?? (setup ? [{ device: "Their newest PC", pc: setup }] : []);
  const why =
    prefs.help === true
      ? "Nothing about this PC yet. It comes when an up-to-date launcher next connects."
      : "They have not said yes to sharing their PC.";
  const unnamed = !about?.devices
    ? ""
    : prefs.names === true
      ? "name not known"
      : prefs.names === false
        ? "they said no to naming it"
        : "not named: they have not been asked yet";
  const first = (steps = {}) =>
    steps.up
      ? `Came up ${ago(steps.up)}`
      : steps.stopped
        ? `Not yet. ${STOPPED[steps.stopped] ?? steps.stopped}`
        : steps.play
          ? "Pressed Play, and it has not come up"
          : steps.instance
            ? "Has an instance, has not pressed Play"
            : "No instance yet";
  $("[data-p-pcs]").replaceChildren(
    ...(devices.length
      ? devices.map((d) => {
          const pc = d.pc,
            cards = pc?.gpus ?? [],
            facts = !pc
              ? []
              : [
                  ["Launcher", pc.launcher],
                  ["System", pc.osBuild],
                  ["Processor", [pc.cpu, pc.cores && `${pc.cores} cores`, !pc.cpu && unnamed].filter(Boolean).join(", ")],
                  [
                    "Graphics",
                    cards.length
                      ? cards.map((c) => (c.used && cards.length > 1 ? `${c.name} (the game runs on it)` : c.name)).join(", ")
                      : [GPU[pc.gpu] ?? pc.gpu, unnamed].filter(Boolean).join(", "),
                  ],
                  ["Memory", pc.ramGb && `${pc.ramGb} GB`],
                  ["Screens", pc.displays && `${pc.displays} at ${Math.round((pc.scale || 1) * 100)}%`],
                  ["Country", pc.country && region(pc.country)],
                  about?.devices ? ["First game", first(pc.steps)] : ["Java", pc.java],
                ];
          return h(
            "div",
            { class: "mach" },
            h(
              "div",
              { class: "mach__head" },
              h("strong", { class: "as-written" }, d.device || "A PC"),
              d.used ? h("span", {}, `Last seen ${ago(d.used)}, signed in ${ago(d.created)}`) : null,
            ),
            pc
              ? h(
                  "dl",
                  { class: "facts" },
                  ...facts.map(([k, v]) =>
                    h("div", { class: "fact" }, h("dt", {}, k), h("dd", { class: "note" }, v ? String(v) : "Not sent")),
                  ),
                )
              : h("p", { class: "empty" }, why),
          );
        })
      : [h("p", { class: "empty" }, about ? "Not signed in on any PC now." : "Not known.")]),
  );
}
async function player(u, year) {
  // the PCs are the same for every year: asked for once, as each look at one account is written down
  const about = viewing?.u === u ? viewing.about : call(`/admin/users/${u.id}`).catch(() => null);
  viewing = { u, year, about };
  const box = $("[data-player]"),
    body = $("[data-p-body]"),
    wait = $("[data-p-wait]");
  box.hidden = false;
  const head = face(u, "", { eager: true });
  head.dataset.pFace = "";
  $("[data-p-face]").replaceWith(head);
  $("[data-p-name]").textContent = u.name;
  $("[data-p-note]").textContent = "Their PCs, and their statistics as they see them. Looking is written to the log, once an hour.";
  const first = new Date(u.created).getFullYear(),
    years = Array.from({ length: new Date().getFullYear() - first + 1 }, (_, i) => first + i).reverse();
  $("[data-p-years]").replaceChildren(
    ...years.map((y) =>
      h("button", { type: "button", "aria-pressed": String(y === year), onclick: () => y !== viewing.year && player(u, y) }, String(y)),
    ),
  );
  wait.textContent = "Counting";
  $("[data-p-name]").focus();
  box.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const info = await about;
  if (viewing.u !== u || viewing.year !== year) return;
  pcs(u, info);
  const never = info?.vault?.counted?.plays === 0;
  let y;
  try {
    y = shaped(await call(`/admin/users/${u.id}/stats/${year}`), "days:list");
  } catch (e) {
    if (viewing.u !== u || viewing.year !== year) return;
    wait.textContent =
      e.code === "stats_off"
        ? `${u.name} keeps no play statistics.`
        : e.status === 404 || never
          ? `${u.name} hasn't played yet.`
          : e.message;
    body.hidden = true;
    return;
  }
  if (viewing.u !== u || viewing.year !== year) return;
  seen.delete("log");
  if (!y.plays) {
    wait.textContent = never ? `${u.name} hasn't played yet.` : `Nothing played in ${year}.`;
    if (!info?.devices) pcs(u, info, y.admin?.setup && { ...y.admin.setup, country: y.admin.country });
    body.hidden = true;
    return;
  }
  wait.textContent = "";
  body.hidden = false;
  const a = y.admin ?? {},
    crashes = a.crashes ?? [],
    // the games that say how they ended: only those of somebody who helps make Portal better do
    known = Object.values(y.ended ?? {}).reduce((sum, n) => sum + n, 0),
    silent = !known && !crashes.length;
  const tiles = [
    ["Time played", hours(y.seconds)],
    ["Sessions", count(y.plays)],
    ["Longest sitting", span(y.longest)],
    ["Longest streak", `${y.streak?.days ?? 0} days`],
    ["Crashed", known ? pct(y.crashes, known) : "Not known"],
    ["Fix it worked", silent ? "Not known" : crashes.length ? pct(crashes.filter((c) => c.fixed).length, crashes.length) : "No crashes"],
    ["Days played", count(y.days?.length ?? 0)],
    ["Late nights", count(y.nights?.late ?? 0)],
    ["Time to start, median", y.launch?.p50 ? `${(y.launch.p50 / 1000).toFixed(1)} s` : "Not counted"],
    ["Screenshots", count(y.shots ?? 0)],
    ["Advancements", count(y.advancements?.count ?? 0)],
    ["First played", y.first ? clock(y.first.start) : "Not this year"],
  ];
  $("[data-p-tiles]").replaceChildren(...tiles.map(([k, v]) => h("div", { class: "tile" }, h("dt", {}, k), h("dd", {}, v))));
  const months = y.months ?? [];
  columns(
    $('[data-plot="p-months"]'),
    months.map((m, i) => {
      const d = new Date(year, i, 1);
      return {
        label: d.toLocaleDateString(undefined, { month: "narrow" }),
        long: d.toLocaleDateString(undefined, { month: "long" }),
        value: m.seconds,
        text: `${span(m.seconds)}, ${m.plays} ${m.plays === 1 ? "session" : "sessions"}`,
      };
    }),
    { caption: `Hours played each month of ${year}` },
  );
  const asRank = (list) => list.map((x) => ({ key: x.name, n: x.seconds }));
  ranks($('[data-p-ranks="packs"]'), asRank(y.packs ?? []), { value: (r) => span(r.n) });
  ranks($('[data-p-ranks="versions"]'), asRank(y.versions ?? []), { value: (r) => span(r.n) });
  ranks(
    $('[data-p-ranks="uses"]'),
    Object.entries(a.uses ?? {})
      .map(([key, n]) => ({ key, n }))
      .sort((p, q) => q.n - p.n),
    { name: (r) => named.use(r.key) },
  );
  const bySeconds = (list, name) => (list ?? []).map((x) => ({ key: name(x), n: x.seconds ?? 0, plays: x.plays }));
  const timed = { value: (r) => (r.plays ? `${span(r.n)} · ${count(r.plays)}` : span(r.n)) };
  ranks(
    $('[data-p-ranks="loaders"]'),
    bySeconds(y.loaders, (x) => loader(x.name)),
    timed,
  );
  ranks(
    $('[data-p-ranks="sources"]'),
    bySeconds(y.sources, (x) => x.name || x.project),
    { ...timed, empty: "None from a site." },
  );
  ranks(
    $('[data-p-ranks="mods"]'),
    bySeconds(y.mods, (x) => x.name || x.title || x.project || x.key),
    { ...timed, empty: "No mods named." },
  );
  const PLACE = { single: "Their own worlds", server: "Servers", realms: "Realms", lan: "LAN" };
  ranks(
    $('[data-p-ranks="joins"]'),
    Object.entries(y.joins ?? {})
      .filter(([k, v]) => k !== "hosts" && typeof v === "number" && v > 0)
      .map(([k, v]) => ({ key: PLACE[k] ?? k, n: v }))
      .sort((p, q) => q.n - p.n),
    { value: (r) => span(r.n), empty: "Nothing counted yet." },
  );
  ranks(
    $('[data-p-ranks="hosts"]'),
    bySeconds(y.joins?.hosts, (x) => x.host),
    { ...timed, empty: "No public servers." },
  );
  ranks(
    $('[data-p-ranks="modes"]'),
    Object.entries(y.worldsByMode ?? {})
      .filter(([, v]) => v?.worlds)
      .map(([k, v]) => ({ key: nice(k), n: v.worlds }))
      .sort((p, q) => q.n - p.n),
    { value: (r) => `${count(r.n)} ${r.n === 1 ? "world" : "worlds"}`, empty: "No worlds counted." },
  );
  const gm = y.game ?? {},
    cu = gm["minecraft:custom"] ?? {},
    walked = (cu["minecraft:walk_one_cm"] ?? 0) + (cu["minecraft:sprint_one_cm"] ?? 0) + (cu["minecraft:crouch_one_cm"] ?? 0);
  const most = (o) => listOf(o)[0];
  const inGame = [
    ["Blocks mined", sumOf(gm["minecraft:mined"]), most(gm["minecraft:mined"])],
    ["Mobs defeated", sumOf(gm["minecraft:killed"]), most(gm["minecraft:killed"])],
    ["Deaths", cu["minecraft:deaths"] ?? 0, most(gm["minecraft:killed_by"])],
    ["Crafted", sumOf(gm["minecraft:crafted"]), most(gm["minecraft:crafted"])],
    ["On foot", `${count(walked / 100000)} km`],
    ["By elytra", `${count((cu["minecraft:aviate_one_cm"] ?? 0) / 100000)} km`],
    ["Jumps", cu["minecraft:jump"] ?? 0],
    ["Worlds", (y.worlds ?? []).length],
  ];
  $("[data-p-game]").replaceChildren(
    ...inGame.map(([k, v, top]) =>
      h(
        "div",
        { class: "fact" },
        h("dt", {}, k),
        h("dd", {}, typeof v === "number" ? count(v) : v),
        h("dd", { class: "note" }, top?.n ? `Mostly ${nice(top.key).toLowerCase()}: ${count(top.n)}` : ""),
      ),
    ),
  );
  if (!info?.devices) pcs(u, info, a.setup && { ...a.setup, country: a.country });
  const from = (i) =>
    i.site && SITE[i.site]
      ? h("a", { href: SITE[i.site](i.project), target: "_blank", rel: "noopener" }, i.title || i.project)
      : "Made in Portal";
  const date = (ms) => new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  // each instance on one line, the one played most first; opened, what it was played for, where, and with which mods
  const insts = [...(a.instances ?? [])].sort((p, q) => (q.played?.seconds ?? -1) - (p.played?.seconds ?? -1) || q.updated - p.updated);
  $("[data-p-instances]").replaceChildren(
    ...(insts.length
      ? insts.map((i) => {
          const p = i.played;
          const facts = [
            ["From", from(i)],
            ["Minecraft", i.minecraft || "Not sent"],
            ["Loader", [loader(i.loader), i.loaderVersion].filter(Boolean).join(" ") || "Vanilla"],
            ["Mods", count(i.mods ?? 0)],
            ["Resource packs", i.resourcepacks == null ? "Not sent" : count(i.resourcepacks)],
            ["Shader packs", i.shaderpacks == null ? "Not sent" : count(i.shaderpacks)],
            ["Shader on", i.shader || "None"],
            ["Made", i.created ? date(i.created) : "Not sent"],
            ["Changed", ago(i.updated)],
            ...(p
              ? [
                  ["Sessions", count(p.plays)],
                  ["Average session", span(p.seconds / Math.max(1, p.plays))],
                  ["Crashed", silent ? "Not known" : `${count(p.crashes)}, ${pct(p.crashes, p.plays)}`],
                  ["Fix it worked", silent ? "Not known" : p.crashes ? `${count(p.fixed)} of ${count(p.crashes)}` : "No crashes"],
                  ["Launch, average", p.launchMs ? `${(p.launchMs / 1000).toFixed(1)} s` : "Not counted"],
                  ["Memory given", p.memoryMb ? `${(p.memoryMb / 1024).toFixed(p.memoryMb % 1024 ? 1 : 0)} GB` : "Not sent"],
                  ["Screenshots", count(p.shots)],
                  ["First this year", clock(p.first)],
                  ["Last played", ago(p.last)],
                ]
              : []),
          ];
          const mods = (i.modList ?? []).map((m) => m.title || m.key.split(":")[1]).sort((x, z) => x.localeCompare(z));
          return h(
            "details",
            { class: "inst" },
            h(
              "summary",
              {},
              h("strong", { class: "as-written" }, i.pack || "No name"),
              h(
                "span",
                {},
                p ? `${span(p.seconds)} this year · ${count(p.plays)} ${p.plays === 1 ? "session" : "sessions"}` : "Not played this year",
              ),
            ),
            h(
              "div",
              { class: "inst__body" },
              h("dl", { class: "facts" }, ...facts.map(([k, v]) => h("div", { class: "fact" }, h("dt", {}, k), h("dd", {}, v)))),
              p?.hosts?.length
                ? [h("h3", {}, "Servers"), h("p", { class: "inst__mods" }, p.hosts.map((x) => `${x.host} (${count(x.n)})`).join(", "))]
                : null,
              mods.length
                ? [
                    h("h3", {}, `Mods (${count(mods.length)}${i.mods > mods.length ? ` of ${count(i.mods)}` : ""})`),
                    h("p", { class: "inst__mods" }, mods.join(", ")),
                  ]
                : null,
            ),
          );
        })
      : [h("p", { class: "empty" }, "No instances sent.")]),
  );
  table(
    "p-crashes",
    ["When", "Pack", "Minecraft", "Blamed", "Exit code", "Fixed"],
    crashes.map((c) => [
      clock(c.start),
      c.pack,
      [c.minecraft, loader(c.loader)].filter(Boolean).join(" · "),
      c.causeTitle || "Not known",
      h("span", { class: "mono" }, String(c.code)),
      c.fixed ? "Yes" : "No",
    ]),
    silent ? "Not known. They do not help make Portal better." : "No crashes.",
  );
}
$("[data-p-close]").addEventListener("click", () => {
  $("[data-player]").hidden = true;
  viewing = null;
});

const NAMES = {
  online: "People online now",
  worlds: "Open worlds",
  people: "Accounts",
  log: "What admins did",
  "p-crashes": "Their crashes",
  "h-gpu": "Graphics cards: how often the game crashed and how long it took to start",
  "h-cpu": "Processors: how often the game crashed and how long it took to start",
  "h-game": "Versions and loaders: how often the game crashed and how long it took to start",
  "h-os": "Systems: how often the game crashed and how long it took to start",
  "h-java": "Java versions: how often the game crashed and how long it took to start",
  "h-ram": "Memory in the PC: how often the game crashed and how long it took to start",
  "h-memory": "Memory the game got: how often it crashed and how long it took to start",
  "h-server": "Counting on servers, by version",
};
function table(key, heads, rows, empty, cls = "") {
  const box = $(`[data-table="${key}"]`);
  if (!rows.length) return box.replaceChildren(h("p", { class: "empty" }, empty));
  box.replaceChildren(
    h(
      "table",
      { class: `grid-t ${cls}`.trim(), "aria-label": NAMES[key] },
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
// The names this page has been told, by Minecraft ID, so the log can say whom an entry is about without asking
// the service (asking would be a search, and a search is written down).
const known = new Map();
const meet = (list, key = "id") => {
  for (const p of list) if (p?.[key] && p.name) known.set(p[key], p.name);
};
// A person in a table: their head and their name, as they write it.
const who = (p) => h("span", { class: "who" }, face(p, "xs"), h("span", { class: "as-written" }, p.name || "No name"));

// What each line of the log means. A change is always written down; a look at one person once an hour, and those
// have a list of their own so the rest of the log stays about what matters.
const ACTIONS = {
  key_added: "Added a passkey:",
  key_removed: "Removed the passkey",
  suspend: "Suspended",
  unsuspend: "Lifted the suspension of",
  close_lines: "Closed everybody's live connections",
  relay_on: "Turned the relay on",
  relay_off: "Turned the relay off",
  agent_on: "Turned the stats agent on",
  agent_off: "Turned the stats agent off",
  search: "Searched for",
  inspect: "Looked into the account of",
  "stats.view": "Looked at the statistics of",
  // written down before December 2026, when opening a page was a look too
  online: "Looked at who is online",
  worlds: "Looked at open worlds",
  list: "Looked at the list of accounts",
  stats: "Looked at the player base",
  retention: "Looked at who comes back",
};
const ACCOUNT_ACTIONS = new Set(["suspend", "unsuspend", "inspect", "stats.view"]);

const load = {
  stats: () => stats(),
  async overview() {
    overview(await call("/admin/overview"));
    await days();
  },
  async online() {
    const { online } = shaped(await call("/admin/online"), "online:list");
    meet(online);
    $('[data-count="online"]').textContent = online.length;
    table(
      "online",
      ["Name", "State", "Playing", "Version", "Since", "Minecraft ID"],
      online
        .sort((a, b) => (a.state === "playing" ? 0 : 1) - (b.state === "playing" ? 0 : 1) || a.name.localeCompare(b.name))
        .map((p) => [
          who(p),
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
    meet(worlds, "host");
    $('[data-count="worlds"]').textContent = worlds.length;
    const to = { friends: "Friends", ask: "Friends, asks first", list: "Chosen friends" };
    table(
      "worlds",
      ["Host", "Playing", "Version", "Open to", "Opened", "Minecraft ID"],
      worlds.map((w) => [
        who({ id: w.host, name: w.name }),
        playing(w.game)[0],
        playing(w.game)[1],
        to[w.audience] ?? w.audience,
        ago(w.opened),
        id(w.host),
      ]),
      "No world is open.",
    );
  },
  async people() {
    people = [];
    await more();
  },
  log: () => logPage(true),
};

// ---- the log: what failed on Portal's side, what admins changed, the looks at one person; and one account ----
const filter = { kind: "problems", target: "" };
let entries = [],
  next = null,
  asking = 0,
  // the names of the accounts seen most lately, once: the plain list is not written down, so asking costs nothing
  names = null;
// what failed on Portal's side, an hour of the same failure as one line
let trouble = [];
async function problemsPage(fresh, t) {
  const q = new URLSearchParams();
  if (!fresh && next) q.set("before", next);
  const got = shaped(await call(`/admin/trouble${q.size ? "?" + q : ""}`), "trouble:list");
  if (t !== asking) return;
  trouble = fresh ? got.trouble : [...trouble, ...got.trouble];
  next = got.next ?? null;
  $("[data-log-more]").hidden = !next;
  drawProblems();
}
const STEP = {
  expired: "clearing out old sign-ins",
  tidy: "tidying the live service",
  roll: "adding up yesterday's statistics",
  stuck: "finishing deleted accounts",
  members: "checking accounts",
  index: "making the database's indexes",
  trouble: "clearing out old problems",
};
function drawProblems() {
  table(
    "log",
    ["When", "Times", "What failed"],
    trouble.map((t) => [
      h("time", { datetime: new Date(t.hour).toISOString(), title: `Last at ${clock(t.last)}` }, clock(t.hour)),
      h("strong", { class: "num" }, count(t.n)),
      h(
        "span",
        { class: "said said--problem" },
        t.kind === "nightly" ? `The nightly run, ${STEP[t.what] ?? t.what}` : h("span", { class: "mono" }, t.what),
        h("span", { class: "muted" }, `${t.code} · last request ${t.request}`),
      ),
    ]),
    "Nothing failed on Portal's side.",
    "grid-t--log grid-t--problems",
  );
  const n = trouble.reduce((all, t) => all + t.n, 0),
    status = $("[data-log-said]");
  status.textContent = "";
  requestAnimationFrame(() => (status.textContent = `${n}${next ? " or more" : ""} ${n === 1 ? "problem" : "problems"}`));
  $("[data-log-only]").hidden = true;
}
async function logPage(fresh) {
  const t = ++asking,
    q = new URLSearchParams();
  if (filter.kind === "problems" && !filter.target) return problemsPage(fresh, t);
  if (filter.kind && filter.kind !== "problems") q.set("kind", filter.kind);
  if (filter.target) q.set("target", filter.target);
  if (!fresh && next) q.set("before", next);
  names ??= call("/admin/users?q=").then(
    (r) => meet(r.users ?? []),
    () => {},
  );
  const [got] = await Promise.all([shaped(await call(`/admin/audit${q.size ? "?" + q : ""}`), "audit:list"), names]);
  if (t !== asking) return;
  for (const a of got.audit) if (a.name) known.set(a.admin, a.name);
  entries = fresh ? got.audit : [...entries, ...got.audit];
  next = got.next ?? null;
  $("[data-log-more]").hidden = !next;
  drawLog();
}
// an account in a line of the log: by name where this page knows it, and a press shows everything about it
function account(target) {
  const name = known.get(target),
    b = h(
      "button",
      { class: "who who--go", type: "button", title: target, "aria-label": `${name ?? target}: only entries about this account` },
      face({ id: target, name: name ?? "?" }, "xs"),
      name ? h("span", { class: "as-written" }, name) : h("span", { class: "mono" }, brief(target)),
    );
  b.addEventListener("click", () => only(target));
  return b;
}
const brief = (target) => `${target.slice(0, 8)}…`;
// one line of the log as one sentence: what was done, and to whom or to what (the gap between them is the space)
function said(a) {
  const what = ACTIONS[a.action] ?? a.action;
  if (!a.target) return what;
  if (a.action === "search") return h("span", { class: "said" }, what, h("span", { class: "as-written" }, `“${a.target}”`));
  if (ACCOUNT_ACTIONS.has(a.action) || /^[0-9a-f]{32}$/.test(a.target)) {
    // the last word stays with the head and name, so a narrow screen never leaves the name alone on a line
    const cut = what.lastIndexOf(" ");
    return h(
      "span",
      { class: "said" },
      cut > 0 ? what.slice(0, cut) : null,
      h("span", { class: "said__end" }, what.slice(cut + 1), account(a.target)),
    );
  }
  return h("span", { class: "said" }, what, h("span", {}, a.target));
}
// Looks one after another by the same admin at the same person on the same day are one line: "3 times".
function grouped(list) {
  const out = [];
  for (const a of list) {
    const last = out.at(-1),
      day = new Date(a.at).toDateString();
    if (last && LOOKS.has(a.action) && last.action === a.action && last.admin === a.admin && last.target === a.target && last.day === day)
      last.times++;
    else out.push({ ...a, day, times: 1 });
  }
  return out;
}
const LOOKS = new Set(["search", "inspect", "stats.view"]);
const KINDS = {
  "": ["No changes yet.", "change", "changes"],
  problems: ["No changes yet.", "change", "changes"],
  looks: ["No looks at one person yet.", "look", "looks"],
};
function drawLog() {
  const name = filter.target ? (known.get(filter.target) ?? brief(filter.target)) : "";
  const [empty, one, many] = filter.target ? ["Nothing about this account.", "entry", "entries"] : KINDS[filter.kind];
  table(
    "log",
    ["When", "Admin", "What"],
    grouped(entries).map((a) => [
      h("time", { datetime: new Date(a.at).toISOString() }, clock(a.at)),
      a.name ? who({ id: a.admin, name: a.name }) : id(a.admin),
      a.times > 1 ? h("span", { class: "said" }, said(a), h("span", { class: "muted" }, `${a.times} times`)) : said(a),
    ]),
    empty,
    "grid-t--log",
  );
  const n = entries.length;
  // emptied first, so the same count is said again after each new filter
  const status = $("[data-log-said]"),
    words = `${n}${next ? " or more" : ""} ${n === 1 ? one : many}${filter.target ? ` about ${name}` : ""}`;
  status.textContent = "";
  requestAnimationFrame(() => (status.textContent = words));
  $("[data-log-only]").hidden = !filter.target;
  if (filter.target)
    $("[data-log-who]").replaceChildren(
      "Only entries about ",
      h(
        "span",
        { class: "who", title: filter.target },
        face({ id: filter.target, name: known.get(filter.target) ?? "?" }, "xs"),
        known.has(filter.target) ? h("strong", { class: "as-written" }, name) : h("span", { class: "mono" }, name),
      ),
    );
}
// everything about one account, from its row in People, from a line of the log, or typed
function only(target) {
  filter.target = target;
  // all of it: what was changed and who looked (the service sends looks too when the log is about one account)
  filter.kind = "";
  for (const o of $$("[data-log-kind] button")) o.setAttribute("aria-pressed", String(o.dataset.kind === ""));
  find.elements.target.value = known.get(target) ?? target;
  if (at !== "log") {
    seen.add("log");
    go("log");
  }
  logPage(true).then(stamp, () => {});
  $("#a-log").focus({ preventScroll: true });
}
$("[data-log-kind]").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-kind]");
  if (!b || b.getAttribute("aria-pressed") === "true") return;
  for (const o of $$("[data-log-kind] button")) o.setAttribute("aria-pressed", String(o === b));
  filter.kind = b.dataset.kind;
  logPage(true).then(stamp, () => {});
});
const find = $("[data-log-find]");
// A Minecraft ID is used as it is, and so is a name this page has seen. Any other name is looked up: that is a
// search, and like every search it is written to the log.
const hunt = hold($("button", find), async () => {
  const typed = find.elements.target.value.trim(),
    plain = typed.replaceAll("-", "").toLowerCase(),
    same = (n) => n.toLowerCase() === typed.toLowerCase();
  let target = !typed ? "" : /^[0-9a-f]{32}$/.test(plain) ? plain : [...known].find(([, n]) => same(n))?.[0];
  if (target === undefined) {
    if (!/^[A-Za-z0-9_]{1,16}$/.test(typed)) return note("Type a Minecraft name or ID.");
    const found = await call(`/admin/users?q=${encodeURIComponent(typed)}`).catch(() => null);
    if (!found) return;
    meet(found.users ?? []);
    target = (found.users ?? []).find((u) => same(u.name))?.id;
    if (!target) return note(`Nobody called ${typed} has a Portal account.`);
  }
  note();
  filter.target = target;
  // about one account: what was changed and who looked, as from People
  if (target && filter.kind === "problems") {
    filter.kind = "";
    for (const o of $$("[data-log-kind] button")) o.setAttribute("aria-pressed", String(o.dataset.kind === ""));
  }
  await logPage(true).then(stamp, () => {});
});
find.addEventListener("submit", (e) => {
  e.preventDefault();
  hunt();
});
$("[data-log-all]").addEventListener("click", () => {
  filter.target = "";
  find.elements.target.value = "";
  logPage(true).then(stamp, () => {});
  find.elements.target.focus();
});
$("[data-log-more]").addEventListener(
  "click",
  hold($("[data-log-more]"), () => logPage(false).catch(() => {})),
);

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
    ["Name", "Status", "Last seen", "Joined", "Minecraft ID", "Actions"],
    people.map((u) => [
      who(u),
      u.suspended ? h("span", { class: "tag tag--bad" }, "Suspended") : "",
      ago(u.seen),
      new Date(u.created).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }),
      id(u.id),
      h(
        "span",
        { class: "acts" },
        press(h("button", { class: "btn btn--sm", type: "button", "aria-label": `Statistics of ${u.name}` }, "Statistics"), () =>
          player(u, new Date().getFullYear()),
        ),
        press(h("button", { class: "btn btn--sm", type: "button", "aria-label": `Log entries about ${u.name}` }, "Log"), () => only(u.id)),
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
  meet(users);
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

// ---- tabs: each loads once when first opened, and again when Refresh is pressed. Only who is online and
// which worlds are open change by the minute: those two look again every 30 seconds while the page is in front ----
const tabs = $$("[data-tab]"),
  seen = new Set(["overview"]),
  LIVE = new Set(["online", "worlds"]),
  EVERY = 30_000,
  loaded = {};
let at = "overview",
  timer = 0;
// loads a tab and notes when, so a live one is not asked again sooner than it needs to be
function fetchTab(name) {
  loaded[name] = Date.now();
  return load[name]().then(stamp, () => {});
}
function go(name) {
  at = name;
  for (const t of tabs) {
    const on = t.dataset.tab === name;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
  }
  for (const p of $$("[data-panel]")) p.hidden = p.dataset.panel !== name;
  if (!seen.has(name) || (LIVE.has(name) && Date.now() - (loaded[name] ?? 0) >= EVERY)) {
    seen.add(name);
    fetchTab(name);
  }
  live();
}
// the next look at a live tab: only while it is the tab in front, the page can be seen and no question is open
function live() {
  clearTimeout(timer);
  if (!open || !LIVE.has(at) || document.visibilityState !== "visible") return;
  timer = setTimeout(
    async () => {
      if (LIVE.has(at) && document.visibilityState === "visible" && !$("dialog[open]")) await fetchTab(at);
      live();
    },
    Math.max(0, (loaded[at] ?? 0) + EVERY - Date.now()),
  );
}
document.addEventListener("visibilitychange", live);
tabs.forEach((t, i) => {
  t.tabIndex = i ? -1 : 0;
  t.addEventListener("click", () => go(t.dataset.tab));
});
// the arrow keys only move along the tabs; Enter or Space opens one
tabKeys(tabs);
$("[data-refresh]").addEventListener(
  "click",
  hold($("[data-refresh]"), async () => {
    if (!open) return;
    if (at === "log") await logPage(true).then(stamp, () => {});
    else await fetchTab(at);
    live();
  }),
);
begin();
