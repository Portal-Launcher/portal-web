// One person: what somebody asks who has to help them. Their PC first, whether they played or not, then what went
// wrong, then what they play. Their statistics are the same year they see themselves. Each look is written to the log.
import { shaped } from "./_api.js";
import { ask, clock, count, h, hold, loader, span } from "./_dom.js";
import { nameOf } from "./_admin-badges.js";
import { art, marks } from "./_badges.js";
import { bust } from "./_figure.js";
import { LET } from "./_profiles.js";
import { rove, svg, table, tip } from "./_plot.js";
import {
  BAD,
  DAY,
  ago,
  bytes,
  choose,
  date,
  empty,
  facts,
  fold,
  hours,
  long,
  maker,
  many,
  nice,
  pair,
  part,
  region,
  say,
  seconds,
  share,
  sheet,
  siteOf,
  system,
  tally,
  used,
  words,
  ended,
  iso,
  lastDay,
  playing,
} from "./_admin-kit.js";
import { STOPPED, cardsOf } from "./_admin-hardware.js";
import { here } from "./_admin-today.js";

const PLACE = { single: "Their own worlds", server: "Servers", realms: "Realms", lan: "LAN" };
const listOf = (o) =>
  Object.entries(o ?? {})
    .map(([key, n]) => ({ key, n: typeof n === "number" ? n : 0 }))
    .sort((a, b) => b.n - a.n);
const sumOf = (o) => listOf(o).reduce((t, x) => t + x.n, 0);

export function person({ call, box, title, meet, known, mine, changed, logOf, badges }) {
  let u = null,
    turn = 0;
  // Who this is: from a list this page has already read when it can be. Otherwise it is a search, and written down.
  async function find(id) {
    const had = known.get(id);
    if (had?.created) return had;
    const near = (await call("/admin/users?q=")).users ?? [];
    meet(near);
    if (!known.get(id)?.created) meet((await call(`/admin/users?q=${id}`)).users ?? []);
    return known.get(id)?.created ? known.get(id) : null;
  }

  async function open([id, asked]) {
    const t = ++turn,
      now = new Date().getFullYear(),
      year = Number(asked) || now;
    title("Person");
    box.replaceChildren(empty("Loading."));
    if (!/^[0-9a-f]{32}$/.test(id ?? "")) return void box.replaceChildren(empty("That is not a Minecraft ID."));
    const got = await find(id);
    if (t !== turn) return;
    if (!got) return void box.replaceChildren(empty("Nobody with that ID has a Portal account."));
    u = got;
    title(u.name, true, bust(u));
    const head = h("header", { class: "person" }),
      about = h("p", { class: "person__about" }),
      main = h("div", {}),
      status = h("span", {}),
      years = Array.from({ length: now - new Date(u.created).getFullYear() + 1 }, (_, i) => now - i);
    const act = h("div", { class: "person__act" }),
      copy = h("button", { class: "btn btn--sm", type: "button", hidden: true }, "Copy for support");
    const flag = () => {
      status.replaceChildren(
        ...[u.suspended && "Suspended", u.muted && "May not write", u.id === mine() && "You"]
          .filter(Boolean)
          .map((x) => h("em", { class: BAD.has(x) ? "is-bad" : null }, x)),
      );
      act.replaceChildren(
        h("a", { class: "btn btn--sm", href: `/account#person/${u.id}` }, "Open their profile"),
        copy,
        ...(u.muted ? [write] : []),
        ...(u.id === mine() ? [] : [suspend]),
      );
      suspend.textContent = u.suspended ? "Lift the suspension" : "Suspend";
    };
    const suspend = h("button", { class: "btn btn--sm btn--quiet", type: "button" });
    suspend.addEventListener(
      "click",
      hold(suspend, async () => {
        if (await setSuspended(u)) flag();
      }),
    );
    // they were stopped from writing on their profile, after a report or more
    const write = h("button", { class: "btn btn--sm", type: "button" }, "Let them write");
    write.addEventListener(
      "click",
      hold(write, async () => {
        if (!(await ask(LET(u.name)))) return;
        try {
          await call(`/admin/reports/${u.id}`, { method: "PATCH", body: { what: "unmute", wordsAt: 0, last: 0 } });
        } catch {
          return; // said at the top of the page
        }
        u.muted = 0;
        changed("log");
        flag();
      }),
    );
    flag();
    const last = h("span", {}, `Last opened Portal ${lastDay(u.seen, { exact: true })}.`);
    about.append(last, ` Joined ${date(u.created)}.`);
    // whoever is here now is on the list Today shows
    const live = here(call).then(
      ({ online }) => {
        const p = online.find((o) => o.id === u.id),
          g = p && playing(p.game);
        if (!p || t !== turn) return null;
        last.replaceChildren(
          h("strong", {}, "Online now"),
          p.state === "playing" ? `, playing ${g ? [g[0], g[1]].filter(Boolean).join(" on ") : "Minecraft"}.` : ", in the launcher.",
        );
        return p;
      },
      () => null,
    );
    head.append(h("div", { class: "person__who" }, h("p", { class: "person__tags" }, status), about, h("p", { class: "mono" }, u.id)), act);
    const account = h("div", {}, empty("Looking at their account.")),
      worn = h("div", {});
    wears(u, worn, () => t === turn);
    box.replaceChildren(
      head,
      worn,
      ...(years.length > 1
        ? [
            choose(
              "Year",
              years.map((y) => [y, String(y)]),
              year,
              (y) => (location.hash = `#person/${u.id}${y === now ? "" : `/${y}`}`),
            ),
          ]
        : []),
      main,
      account,
      story(u, logOf),
    );
    // Both are written to the log, once an hour at most. Their PCs come with the account, so that they show for
    // somebody who has not played too. Nothing of one person is drawn once another was opened.
    const [info, played, line] = await Promise.all([
      call(`/admin/users/${u.id}`).catch(() => null),
      call(`/admin/users/${u.id}/stats/${year}`, { quiet: [403, 404] })
        .then((r) => ({ y: shaped(r, "days:list") }))
        .catch((e) => ({ e })),
      live,
    ]);
    if (t !== turn) return;
    changed("log");
    account.replaceChildren(info ? held(info) : part("Their account", null, empty("It could not be read just now.")));
    const inGame = line?.state === "playing",
      { y, e } = played,
      a = y?.admin ?? {},
      newest = knownOf(info)[0]?.pc,
      setup = { ...a.setup, ...newest },
      where = a.country ?? newest?.country;
    if (where) about.append(` ${region(where)}.`);
    copy.hidden = !setup.launcher && !y;
    copy.onclick = async () => {
      await navigator.clipboard.writeText(summary(setup, a)).then(
        () => (copy.textContent = "Copied"),
        () => (copy.textContent = "Could not copy"),
      );
      setTimeout(() => (copy.textContent = "Copy for support"), 2500);
    };
    if (e) {
      // no games ever is not the same as none kept: statistics that were deleted leave none either
      const never = info?.vault?.counted?.plays === 0 && info.devices?.length && info.devices.every((d) => d.pc && stuck(d.pc));
      const said =
        e.code === "stats_off"
          ? "They keep no statistics, so there is nothing about what they play."
          : e.code === "empty"
            ? inGame
              ? "No games recorded yet. The one they are in shows here some hours after it ends."
              : never
                ? `They hadn't played yet when their launcher last told${newest?.updated ? `, ${ago(newest.updated)}` : ""}.`
                : "No games recorded yet."
            : e.message;
      main.replaceChildren(machines(info, null, inGame) ?? "", part("What they play", null, empty(said)));
      return;
    }
    main.replaceChildren(
      ...[machines(info, a.setup ?? {}, inGame), ...theirs(y, a, year, info?.account ? helping(info.account.prefs) : "unread")].filter(
        Boolean,
      ),
    );
  }

  // Every badge there is, whether they have it and why, and the way to give it or remove it.
  async function wears(u, out, here) {
    const all = await badges.book().catch(() => null);
    if (!all || !here()) return;
    const beside = document.querySelector("[data-title] .marks");
    beside?.remove();
    const has = marks(badges.of(all, u));
    if (has) document.querySelector("[data-title]").append(has);
    out.replaceChildren(
      part(
        "Badges",
        null,
        h(
          "ul",
          { class: "wears" },
          all.badges.map((one) => {
            const is = badges.standing(all, one.id, u),
              b = h("button", { class: "btn btn--sm", type: "button" }, is.has ? "Remove" : "Give it"),
              wrong = h("p", { class: "note-line is-bad", role: "alert" });
            b.addEventListener(
              "click",
              hold(b, async () => {
                wrong.textContent = "";
                try {
                  if (await badges[is.has ? "take" : "give"](one, u)) await wears(u, out, here);
                } catch (e) {
                  wrong.textContent = e.message;
                }
              }),
            );
            return h(
              "li",
              { class: is.has ? "is-worn" : null },
              art(one.id, 64),
              h(
                "div",
                {},
                h("strong", {}, nameOf(one.id)),
                h(
                  "span",
                  {},
                  is.how === "team"
                    ? "Comes with access to this page"
                    : is.how === "hand"
                      ? `Has it since ${date(is.at)}`
                      : is.how === "asked"
                        ? `Got it ${ago(is.at)}, when Modrinth said they made something`
                        : is.how === "day"
                          ? "Opened Portal on that day"
                          : is.how === "age"
                            ? `Has it because their account is from before ${date(is.at)}`
                            : "Doesn't have it",
                ),
                wrong,
              ),
              is.how === "team" || one.fixed ? null : b,
            );
          }),
        ),
      ),
    );
  }

  async function setSuspended(u) {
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
    if (!sure) return false;
    try {
      await call(`/admin/users/${u.id}`, { method: "PATCH", body: { suspended: on } });
    } catch {
      return false;
    }
    u.suspended = on ? 1 : 0;
    changed("log");
    return true;
  }

  // What each part of the service holds about the account, for when somebody is stuck.
  function held(r) {
    const p = r.account?.prefs ?? {},
      hub = r.hub ?? {},
      v = r.vault,
      yes = (x) => (x ? "Yes" : "No"),
      full = v && Object.entries(v.budgets ?? {}).filter(([k, most]) => typeof v.spent?.[k] === "number" && v.spent[k] / most >= 0.8);
    return more("Their account", () => [
      h("p", { class: "bit__about" }, "Sign-ins, connections and limits, for when they are stuck. Nothing of what they synced."),
      pair(
        facts(
          [
            ["Keeps statistics", yes(p.stats)],
            ["Helps make Portal better", { yes: "Yes", no: "No", open: "Not answered yet" }[helping(p)]],
            ["Friends", count(hub.friends ?? 0)],
            ["Requests sent and waiting", `${count(hub.requestsSent ?? 0)} and ${count(hub.requestsWaiting ?? 0)}`],
            ["Has blocked", many(hub.blocks ?? 0, "person", "people")],
            [
              "World open now",
              hub.world ? `Since ${ago(hub.world.opened)}${hub.world.connected ? "" : ", but its launcher is gone"}` : "No",
            ],
            ["Being deleted", r.account?.leaving ? "Yes" : null],
          ].filter(([, x]) => x != null),
        ),
        facts([
          ...(r.sessions ?? []).map((s) => [
            `Signed in on ${s.kind === "web" ? "the website" : "a launcher"}`,
            s.n > 1 ? `${count(s.n)} times` : "Once",
            s.used && `last used ${ago(s.used)}`,
          ]),
          ["Live connections", count(hub.lines?.length ?? 0), hub.lines?.[0]?.heard && `last heard ${ago(hub.lines[0].heard)}`],
          ["Relay passes handed out", count(hub.relay?.length ?? 0)],
          v && ["Kept for them", bytes(v.stored ?? 0), v.documents?.length ? `${many(v.documents.length, "synced document")}` : null],
          v && [
            "Used up today",
            full.length ? full.map(([k]) => k).join(", ") : "Nothing",
            full.length ? "over 80% of a daily limit" : null,
          ],
          v?.closed && ["Their storage", "Closed"],
        ]),
      ),
    ]);
  }
  function story(u, logOf) {
    const out = h("div", {});
    logOf(u.id, out);
    return part("In the log", "What was changed about them, and who looked.", out);
  }
  return { open };
}

// why nothing says how their games ended
const SILENT = {
  yes: "Their launcher hasn't said yet how their games ended.",
  no: "They said no to helping make Portal better, so nothing says how their games ended.",
  open: "They haven't answered yet whether they help make Portal better, so nothing says how their games ended.",
  unread: "Nothing says how their games ended.",
};
/* What they said to "Help make Portal better": "yes", "no", or "open" while they have not answered, and until then nothing
   is sent. A service from before the question does not have it, and there it went with the statistics. */
export const helping = ({ help, stats } = {}) =>
  help === undefined ? (stats ? "yes" : "no") : help === null ? "open" : help ? "yes" : "no";

// ---- their statistics ----
function theirs(y, a, year, helps) {
  const crashes = a.crashes ?? [],
    // the games that say how they ended: only those of somebody who helps make Portal better do
    told = Object.values(y.ended ?? {}).reduce((t, n) => t + n, 0),
    silent = !told && !crashes.length && SILENT[helps],
    out = [];
  if (!y.plays) {
    out.push(part(`Played in ${year}`, null, empty(`No games that Portal knows of in ${year}.`)));
    if (listOf(a.uses).length) out.push(part("What they use", "In the launcher, this year.", uses(a)));
    return out;
  }
  const back = crashes.filter((c) => c.fixed).length;
  out.push(
    part(
      "What went wrong",
      null,
      h(
        "p",
        { class: "bit__about" },
        ...(silent
          ? [silent]
          : crashes.length
            ? say`${share(y.crashes, told)}${words(told < 50 ? " games" : " of games")} crashed. Fix it got ${count(back)} of the last ${count(crashes.length)} going again.`
            : say`None of ${many(told, "game")} crashed.`),
      ),
      crashes.length
        ? sheet({
            label: "Their crashes",
            limit: 5,
            line: 0,
            cols: [
              {
                head: "Blamed",
                value: (c) => c.causeTitle || "Not known",
                // under it how the game ended, in words, and the number for whoever wants to look it up
                show: (c) => [
                  c.causeTitle || "Not known",
                  h(
                    "small",
                    { class: "why" },
                    ended(c.code) ?? "How it ended is not known",
                    c.code != null && h("span", { class: "mono" }, String(c.code)),
                  ),
                ],
              },
              { head: "When", value: (c) => c.start, show: (c) => clock(c.start) },
              { head: "Pack", value: (c) => c.pack, show: (c) => h("span", { class: "as-written" }, c.pack || "No name") },
              { head: "Minecraft", value: (c) => c.minecraft, show: (c) => [c.minecraft, loader(c.loader)].filter(Boolean).join(" ") },
              { head: "Fixed", value: (c) => (c.fixed ? "Yes" : "No"), show: (c) => (c.fixed ? "Yes" : "No") },
            ],
            rows: crashes,
          })
        : null,
    ),
    part(
      "What they play",
      null,
      h(
        "p",
        { class: "bit__about" },
        ...say`${hours(y.seconds)} in ${many(y.plays, "session")} on ${many(y.days.length, "day")}. The longest was ${span(y.longest ?? 0)}.`,
      ),
      calendar(y),
      instances(a, silent),
    ),
    pair(
      part("Minecraft versions", null, tally((y.versions ?? []).map((v) => [v.name, v.seconds]).slice(0, 8), span)),
      part(
        "Mod loaders",
        null,
        tally(
          (y.loaders ?? []).map((v) => [loader(v.name), v.seconds]),
          span,
        ),
      ),
    ),
    more("What they use in Portal", () => [uses(a)]),
    more("In the game", () => [game(y)]),
    more("Servers and worlds", () => [places(y)]),
    more("Mods and packs from sites", () => [
      pair(
        part(
          "Mods",
          "By time played with each one loaded.",
          timed(y.mods, (x) => x.name || x.title || x.project || x.key, "No mods named."),
        ),
        part(
          "Packs from sites",
          null,
          timed(y.sources, (x) => x.name || x.project, "None from a site."),
        ),
      ),
    ]),
  );
  return out;
}
// folded, and only built when it is opened
function more(title, build) {
  const d = fold(title);
  d.addEventListener("toggle", () => d.open && d.children.length === 1 && d.append(...build()));
  return d;
}
const timed = (list, name, nothing) =>
  sheet({
    label: nothing,
    nothing,
    cols: [
      { head: "Name", value: name },
      { head: "Time", value: (x) => x.seconds ?? 0, show: (x) => span(x.seconds ?? 0) },
      { head: "Sessions", value: (x) => x.plays ?? 0 },
    ],
    rows: list ?? [],
  });
const uses = (a) =>
  sheet({
    label: "What they use",
    cols: [
      { head: "What", value: (r) => used(r.key) },
      { head: "Times", value: (r) => r.n },
    ],
    rows: listOf(a.uses),
  });

// the PCs something is known of, the one used last first
const knownOf = (info) => (info?.devices ?? []).filter((d) => d.pc).sort((p, q) => (q.used ?? 0) - (p.used ?? 0));
// a sign-in's last use is written down once a day, so it is never known to the hour
const lately = (t) =>
  Date.now() - t < DAY ? "used in the last day" : Date.now() - t < 2 * DAY ? "used today or yesterday" : `last used ${ago(t)}`;
/* Every PC somebody is signed in on, the one they used last first and large, whether they have played or not. `info` is
   the account as the service holds it; one from before it kept each PC names none, and then there is only what came
   with the games of a year (`setup`). A PC is known only of those who help make Portal better. */
function machines(info, setup, playing) {
  const prefs = info?.account?.prefs ?? {};
  if (!info?.devices) return setup ? pc(setup) : null;
  const known = knownOf(info),
    first = known[0],
    // without a game on record, how far they got says something; with one, only that the launcher is new to telling it
    // and the game they are in now is on record only hours after it ends
    fresh = !playing && info.vault?.counted?.plays === 0 && prefs.stats !== false,
    // what is known of the others before what is not
    others = [...known.slice(1), ...info.devices.filter((d) => !d.pc)],
    when = (d) => [d.used && lately(d.used), d.created && `signed in ${ago(d.created)}`].filter(Boolean).join(", "),
    // why there is nothing about a PC
    why = {
      yes: "Its launcher has sent nothing about it yet.",
      no: "They said no to helping make Portal better, so it isn't known what kind of PC it is.",
      open: "They haven't answered yet whether they help make Portal better, so it isn't known what kind of PC it is.",
    }[helping(prefs)],
    unnamed =
      prefs.names === true
        ? "The names of its parts have not come yet."
        : prefs.names === false
          ? "They said no to naming its parts."
          : "They have not been asked yet whether its parts may be named.";
  if (!info.devices.length) return part("Their PC", null, empty("They are not signed in on any PC now."));
  if (!first)
    return part(
      info.devices.length > 1 ? "Their PCs" : "Their PC",
      why,
      facts(
        info.devices.map((d) => [h("span", { class: "as-written" }, d.device || "A PC"), d.used ? upper(lately(d.used)) : "Not used yet"]),
      ),
    );
  return h(
    "div",
    {},
    // the Java of the game played last comes with the games, not with the PC
    pc({ java: setup?.java, ...first.pc }, { about: [first.device, when(first)].filter(Boolean).join(", "), unnamed, fresh }),
    others.map((d) =>
      d.pc
        ? more(`${d.device || "Another PC"}, ${when(d)}`, () => [pc(d.pc, { title: d.device || "Another PC", unnamed, fresh })])
        : h("p", { class: "pc__other" }, h("b", { class: "as-written" }, d.device || "Another PC"), ` ${when(d)}. ${why}`),
    ),
  );
}
/* How somebody whose game never opened got as far as they did, as of when their launcher last said so: it tells such
   things hours apart, and they may have played since. */
function stuck({ steps, updated }) {
  if (!steps || steps.up) return null;
  const then = updated ? `When its launcher last told, ${ago(updated)}, ` : "When its launcher last told, ";
  return `${then}${
    steps.stopped
      ? `no game had opened on it yet. The last try: ${lower(STOPPED[steps.stopped] ?? steps.stopped)}.`
      : steps.play
        ? "they had pressed Play, and no game had opened on it yet."
        : steps.instance
          ? "they had made an instance, and not pressed Play yet."
          : "they had not made an instance on it yet."
  }`;
}
const upper = (t) => t[0].toUpperCase() + t.slice(1);
// the first letter small, unless the word is a name
const lower = (t) => (/^(It|They|Not|No|Something|The|A) /.test(t) ? t[0].toLowerCase() + t.slice(1) : t);

/* One PC: the two parts people ask about large, the rest beside them. */
function pc(st, { title = "Their PC", about, unnamed, fresh } = {}) {
  const cards = cardsOf(st),
    cpu = st.cpu || st.cpuName,
    no = fresh ? stuck(st) : null,
    named = cpu || st.gpus?.length,
    // threads alone say little: until a processor has a name, memory has its place
    rest = [
      cpu ? ["Memory", st.ramGb && `${st.ramGb} GB`] : ["Processor", st.cores && `${st.cores} threads`],
      ["System", st.osBuild && system(String(st.osBuild))],
      ["Launcher", st.launcher],
      ["Java", st.java],
      ["Screens", st.displays && `${st.displays} at ${Math.round((st.scale || 1) * 100)}%`],
    ].filter(([, v]) => v);
  if (!cards.length && !cpu && !st.ramGb && !rest.length)
    return part(title, about, empty("Their launcher has not sent anything about this PC."));
  return h(
    "section",
    { class: "card pc" },
    h("h2", {}, title),
    about && h("p", { class: "pc__about as-written" }, about),
    no && h("p", { class: "pc__stuck" }, no),
    h(
      "div",
      { class: "pc__in" },
      h(
        "dl",
        { class: "pc__big" },
        h(
          "div",
          {},
          h("dt", {}, cpu ? "Processor" : "Memory"),
          h("dd", {}, cpu || (st.ramGb ? `${st.ramGb} GB` : "Not sent"), cpu && st.cores ? h("small", {}, `${st.cores} threads`) : null),
        ),
        h(
          "div",
          {},
          h("dt", {}, cards.length > 1 ? "Graphics cards" : "Graphics"),
          ...(cards.length
            ? cards.map((c) => h("dd", {}, c.name, cards.length > 1 && c.used ? h("small", {}, "the game runs on this one") : null))
            : [h("dd", {}, "Not sent")]),
        ),
      ),
      facts(rest),
    ),
    unnamed && !named && h("p", { class: "pc__note" }, unnamed),
  );
}

function instances(a, silent) {
  // the one played most first; opened, what it was played for, where, and with which mods
  const list = [...(a.instances ?? [])].sort((p, q) => (q.played?.seconds ?? -1) - (p.played?.seconds ?? -1) || q.updated - p.updated);
  if (!list.length) return empty("No instances sent.");
  const from = (i) => {
    const to = i.site && siteOf(i.site, i.project);
    return to ? h("a", { class: "link", href: to, target: "_blank", rel: "noopener" }, i.title || i.project) : "Made in Portal";
  };
  const one = (i) => {
    const p = i.played,
      mods = (i.modList ?? []).map((m) => m.title || m.key.split(":")[1]).sort((x, z) => x.localeCompare(z));
    return h(
      "details",
      { class: "inst" },
      h(
        "summary",
        {},
        h("strong", { class: "as-written" }, i.pack || "No name"),
        h("span", { class: "inst__what" }, [i.minecraft, loader(i.loader)].filter(Boolean).join(" ")),
        h("span", { class: "inst__time" }, p ? span(p.seconds) : "Not played this year"),
      ),
      h(
        "div",
        { class: "inst__body" },
        pair(
          facts([
            ["From", from(i)],
            ["Loader", [loader(i.loader), i.loaderVersion].filter(Boolean).join(" ")],
            ["Mods", count(i.mods ?? 0)],
            i.resourcepacks != null && ["Resource packs", count(i.resourcepacks)],
            i.shaderpacks != null && ["Shader packs", count(i.shaderpacks), i.shader && `${i.shader} on`],
            i.created && ["Made", date(i.created)],
            ["Changed", ago(i.updated)],
          ]),
          p &&
            facts([
              ["Sessions", count(p.plays), `${span(p.seconds / Math.max(1, p.plays))} on average`],
              ["Crashed", silent ? "Not known" : share(p.crashes, p.plays), !silent && p.crashes ? `${count(p.fixed)} fixed` : null],
              p.launchMs && ["Starts in", seconds(p.launchMs), "on average"],
              p.memoryMb && ["Memory given", `${(p.memoryMb / 1024).toFixed(p.memoryMb % 1024 ? 1 : 0)} GB`],
              ["Last played", ago(p.last)],
              p.hosts?.length && ["Servers", p.hosts.map((x) => x.host).join(", ")],
            ]),
        ),
        mods.length
          ? [
              h("h3", {}, `Mods (${count(mods.length)}${i.mods > mods.length ? ` of ${count(i.mods)}` : ""})`),
              h("p", { class: "inst__mods" }, mods.join(", ")),
            ]
          : null,
      ),
    );
  };
  const box = h("div", { class: "insts" }, list.slice(0, 6).map(one));
  if (list.length > 6) {
    const b = h("button", { class: "link", type: "button" }, `Show all ${count(list.length)}`);
    b.addEventListener("click", () => b.replaceWith(...list.slice(6).map(one)));
    box.append(b);
  }
  return box;
}

function game(y) {
  const g = y.game ?? {},
    cu = g["minecraft:custom"] ?? {},
    far = (...keys) => `${count(keys.reduce((t, k) => t + (cu[`minecraft:${k}_one_cm`] ?? 0), 0) / 100000)} km`,
    most = (k) => {
      const t = listOf(g[`minecraft:${k}`])[0];
      return t?.n ? `mostly ${nice(t.key).toLowerCase()}` : null;
    };
  return pair(
    facts([
      ["Blocks mined", count(sumOf(g["minecraft:mined"])), most("mined")],
      ["Mobs defeated", count(sumOf(g["minecraft:killed"])), most("killed")],
      ["Deaths", count(cu["minecraft:deaths"] ?? 0), most("killed_by")],
      ["Things crafted", count(sumOf(g["minecraft:crafted"])), most("crafted")],
    ]),
    facts([
      ["On foot", far("walk", "sprint", "crouch")],
      ["By elytra", far("aviate")],
      ["Advancements", count(y.advancements?.count ?? 0)],
      ["Screenshots", count(y.shots ?? 0)],
    ]),
  );
}
function places(y) {
  const where = Object.entries(y.joins ?? {})
    .filter(([k, v]) => k !== "hosts" && typeof v === "number" && v > 0)
    .sort((p, q) => q[1] - p[1])
    .map(([k, v]) => [PLACE[k] ?? k, v]);
  const modes = Object.entries(y.worldsByMode ?? {})
    .filter(([, v]) => v?.worlds)
    .map(([k, v]) => [nice(k), v.worlds]);
  return h(
    "div",
    {},
    pair(
      part("Where they played", null, tally(where, span)),
      part(
        "Their worlds",
        null,
        tally(modes, (n) => many(n, "world")),
      ),
    ),
    part(
      "Servers",
      null,
      timed(y.joins?.hosts, (x) => x.host, "No public servers."),
    ),
  );
}

// One square a day, a column a week. On a narrow screen the last half year.
function calendar(y) {
  const box = h("div", { class: "plot plot--cal" }),
    by = new Map(y.days.map((d) => [d.day, d])),
    most = Math.max(1, ...y.days.map((d) => d.seconds)),
    narrow = matchMedia("(max-width: 640px)").matches,
    C = 13,
    G = 3,
    left = 34,
    head = 20,
    start = new Date(Date.UTC(y.year, 0, 1)),
    all = (Date.UTC(y.year + 1, 0, 1) - start) / 864e5,
    pad = start.getUTCDay(),
    weeks = Math.ceil((all + pad) / 7),
    today = Math.floor((Date.now() - start) / 864e5),
    last = Math.min(weeks - 1, Math.floor((Math.min(today, all - 1) + pad) / 7)),
    first = narrow ? Math.max(0, Math.min(weeks - 20, last - 19)) : 0,
    shown = narrow ? 20 : weeks,
    W = left + shown * (C + G),
    H = head + 7 * (C + G),
    s = svg("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "group",
      "aria-label": `Time played on each day of ${y.year}. The arrow keys move from day to day.`,
    }),
    cells = [];
  for (const [i, name] of [
    [1, "Mon"],
    [3, "Wed"],
    [5, "Fri"],
  ])
    s.append(svg("text", { x: 0, y: head + i * (C + G) + C - 3 }, name));
  for (let i = 0; i < all; i++) {
    const col = Math.floor((i + pad) / 7) - first;
    if (col < 0 || col >= shown) continue;
    const d = new Date(start.getTime() + i * 864e5),
      day = d.toISOString().slice(0, 10),
      got = by.get(day);
    // what is still to come this year has no square
    if (day > iso(Date.now())) break;
    if (d.getUTCDate() === 1 && col < shown - 1)
      s.append(svg("text", { x: left + col * (C + G), y: head - 8 }, d.toLocaleDateString(undefined, { month: "short", timeZone: "UTC" })));
    const cell = svg("rect", {
      class: got ? "cell" : "cell cell--0",
      x: left + col * (C + G),
      y: head + d.getUTCDay() * (C + G),
      width: C,
      height: C,
      rx: 2,
      "fill-opacity": got ? (0.3 + 0.7 * Math.sqrt(got.seconds / most)).toFixed(2) : 1,
    });
    tip(box, cell, () => [long(day), got ? `${span(got.seconds)} in ${many(got.plays, "session")}` : "Didn't play"]);
    s.append(cell);
    cells.push(cell);
  }
  rove(s, cells, { across: 7, down: 1 });
  box.append(
    s,
    table(
      `Time played on each day of ${y.year}`,
      ["Day", "Time played", "Sessions"],
      [...y.days].sort((p, q) => p.day.localeCompare(q.day)).map((d) => [long(d.day), span(d.seconds), String(d.plays)]),
    ),
  );
  return box;
}

// What to paste into a support thread: their setup and their last crash, and no ID
function summary(st, a) {
  const c = a.crashes?.[0],
    cards = (st.gpus ?? []).map((g) => g.name + (g.used ? " (used by the game)" : "")).join(", ");
  return [
    `Portal ${st.launcher ?? "not known"}${st.osBuild ? `, ${system(String(st.osBuild))}` : ""}`,
    [
      st.cpu ?? st.cpuName,
      st.cores && `${st.cores} threads`,
      st.ramGb && `${st.ramGb} GB memory`,
      cards || st.gpuName || (st.gpu && `${maker(st.gpu)} graphics`),
      st.java && `Java ${st.java}`,
    ]
      .filter(Boolean)
      .join(", "),
    c &&
      `Last crash: ${clock(c.start)}, ${c.pack || "an instance"} (${[c.minecraft, loader(c.loader)].filter(Boolean).join(" ")}), blamed: ${c.causeTitle || "not known"}, ${c.code == null ? "" : `exit code ${c.code}${ended(c.code) ? ` (${ended(c.code).toLowerCase()})` : ""}, `}${c.fixed ? "fixed since" : "not fixed"}`,
  ]
    .filter(Boolean)
    .join("\n");
}
