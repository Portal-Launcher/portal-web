// One person: what somebody asks who has to help them. Their PC first, whether they played or not, then what went
// wrong, then what they play. Their statistics are the same year they see themselves. Each look is written to the log.
import { shaped } from "./_api.js";
import { ask, clock, count, h, hold, icon, loader, span } from "./_dom.js";
import { nameOf } from "./_admin-badges.js";
import { art, marks } from "./_badges.js";
import { bust } from "./_figure.js";
import { LET } from "./_profiles.js";
import { rove, svg, table, tip } from "./_plot.js";
import { at as page, plural, region, t } from "./_say.js";
import {
  menu,
  enough,
  DAY,
  GAP,
  MUTED,
  NO_NAME,
  SUSPENDED,
  UNKNOWN,
  ago,
  bytes,
  cap,
  choose,
  commas,
  date,
  empty,
  exact,
  facts,
  flow,
  fold,
  form,
  gb,
  hours,
  km,
  long,
  maker,
  nice,
  ofAll,
  pair,
  part,
  parts,
  percent,
  put,
  country,
  say,
  seconds,
  share,
  sheet,
  siteOf,
  system,
  tag,
  tally,
  times,
  used,
  written,
  ended,
  iso,
  lastDay,
  playing,
} from "./_admin-kit.js";
import { STOPPED, cardsOf, javaName } from "./_admin-hardware.js";
import { here } from "./_admin-today.js";
import { looked } from "./_admin-find.js";
import { VALLEY } from "./_scenes.js";
import { pic } from "./_packs.js";
import back from "../icons/arrow-right.svg";

const PLACE = { single: t("adm.place.single"), server: t("adm.place.server"), realms: "Realms", lan: "LAN" };
const MODES = {
  survival: t("adm.mode.survival"),
  creative: t("adm.mode.creative"),
  adventure: t("adm.mode.adventure"),
  spectator: t("adm.mode.spectator"),
  hardcore: t("adm.mode.hardcore"),
  unknown: t("adm.mode.unknown"),
};
// what a launcher may send in a day, by the name the service has for it
const BUDGET = {
  plays: t("adm.budget.plays"),
  clears: t("adm.budget.clears"),
  saves: t("adm.budget.saves"),
  files: t("adm.budget.files"),
  asked: t("adm.budget.asked"),
  worlds: t("adm.budget.worlds"),
  reads: t("adm.budget.reads"),
  copies: t("adm.budget.copies"),
  instances: t("adm.budget.instances"),
  uses: t("adm.budget.uses"),
  starts: t("adm.budget.starts"),
  crashes: t("adm.budget.crashes"),
  advancements: t("adm.budget.advancements"),
  writes: t("adm.budget.writes"),
  rolled: t("adm.budget.rolled"),
};
const PARTS = {
  account: t("adm.person.account"),
  played: t("adm.person.played"),
  pc: t("adm.person.pc"),
  history: t("adm.person.history"),
};
// a button that copies and says so
const copies = (b, text, name) =>
  (b.onclick = async () => {
    b.textContent = await navigator.clipboard.writeText(text()).then(
      () => t("adm.copied"),
      () => t("adm.copyFailed"),
    );
    setTimeout(() => (b.textContent = name), 2500);
  });
const YES = t("adm.yes"),
  NO = t("adm.no"),
  NOTYET = t("adm.helps.open"),
  COPY = t("adm.person.copy"),
  LETTHEM = t("adm.let"),
  SUSPEND = t("adm.suspend"),
  THEIRS = t("adm.held.title"),
  PLAY = t("adm.play.title"),
  USE = t("adm.play.uses"),
  THEIR_PC = t("adm.pc.title"),
  MEMORY = t("adm.hw.memory"),
  PROCESSOR = t("adm.hw.cpu"),
  UNSENT = t("adm.pc.notSent");
const version = (minecraft, l) => [minecraft, loader(l)].filter(Boolean).join(" ");
const listOf = (o) =>
  Object.entries(o ?? {})
    .map(([key, n]) => ({ key, n: typeof n === "number" ? n : 0 }))
    .sort((a, b) => b.n - a.n);
const sumOf = (o) => listOf(o).reduce((sum, x) => sum + x.n, 0);

export function person({ call, box, title, meet, known, mine, changed, log, badges }) {
  let u = null,
    turn = 0,
    // whose page stands there, and the way to another part of it without reading it all again
    stands = null;
  // Who this is: from a list this page has already read when it can be. Otherwise it is a search, and written down.
  async function find(id) {
    const had = known.get(id);
    if (had?.created) return had;
    const near = (await call("/admin/users?q=")).users ?? [];
    meet(near);
    if (!known.get(id)?.created) meet((await call(`/admin/users?q=${id}`)).users ?? []);
    return known.get(id)?.created ? known.get(id) : null;
  }

  async function open([id, part_, asked], { fresh } = {}) {
    // an address from before the parts had a year in this place
    if (/^\d{4}$/.test(part_ ?? "")) [part_, asked] = ["played", part_];
    const now = new Date().getFullYear(),
      year = Number(asked) || now,
      view = Object.hasOwn(PARTS, part_) ? part_ : "account";
    // on the way back to somebody the heading was another page's meanwhile
    const heading = () => title(u.name, true, h("a", { class: "adm__up", href: "#people" }, icon(back), t("adm.tab.people")));
    if (!fresh && stands?.key === `${id} ${year}`) {
      heading();
      return stands.show(view);
    }
    const round = ++turn;
    stands = null;
    title(t("adm.tab.person"));
    box.replaceChildren(empty(t("adm.loading")));
    if (!/^[0-9a-f]{32}$/.test(id ?? "")) return void box.replaceChildren(empty(t("adm.person.noId")));
    const got = await find(id);
    if (round !== turn) return;
    if (!got) return void box.replaceChildren(empty(t("adm.person.nobody")));
    u = got;
    heading();
    looked(u);
    const about = h("p", { class: "pban__about" }),
      badged = h("span", { class: "pban__marks" }),
      main = h("div", {}),
      status = h("span", {}),
      years = Array.from({ length: now - new Date(u.created).getFullYear() + 1 }, (_, i) => now - i);
    const act = h("div", { class: "pban__act" }),
      idCopy = h("button", { type: "button", title: u.id }, t("adm.person.copyId")),
      copy = h("button", { type: "button", hidden: true }, COPY),
      more = menu(t("acc.c.moreFor", u.name), idCopy, copy);
    const flag = () => {
      status.replaceChildren(...[u.suspended && SUSPENDED, u.muted && MUTED, u.id === mine() && t("adm.you")].filter(Boolean).map(tag));
      act.replaceChildren(
        h("a", { class: "btn btn--sm", href: `${page("/account")}#person/${u.id}` }, t("adm.person.profile")),
        ...(u.muted ? [write] : []),
        more,
      );
      suspend.textContent = u.suspended ? t("adm.suspend.lift") : SUSPEND;
    };
    const suspend = h("button", { class: "is-danger", type: "button" });
    if (u.id !== mine()) more.lastChild.append(suspend);
    suspend.addEventListener(
      "click",
      hold(suspend, async () => {
        more.open = false;
        if (await setSuspended(u)) flag();
      }),
    );
    // they were stopped from writing on their profile, after a report or more
    const write = h("button", { class: "btn btn--sm", type: "button" }, LETTHEM);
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
    copies(idCopy, () => u.id, t("adm.person.copyId"));
    const last = h("span", {}, t("adm.person.last", lastDay(u.seen, { exact: true })));
    about.append(last, GAP, t("adm.person.joined", date(u.created)));
    // whoever is here now is on the list Today shows
    const live = here(call).then(
      ({ online }) => {
        const p = online.find((o) => o.id === u.id),
          g = p && playing(p.game);
        if (!p || round !== turn) return null;
        const strong = (word) => h("strong", {}, word);
        last.replaceChildren(
          ...(p.state !== "playing"
            ? put(t("adm.person.inLauncher"), strong)
            : g?.[1]
              ? put(t("adm.person.playingOn"), strong, g[0], g[1])
              : put(t("adm.person.playing"), strong, g ? g[0] : "Minecraft")),
        );
        return p;
      },
      () => null,
    );
    const account = h("div", {}, empty(t("adm.person.looking"))),
      worn = h("div", {}),
      machine = h("div", {}, empty(t("adm.person.looking")));
    wears(u, worn, badged, () => round === turn);
    const nav = h("div", {}),
      boxes = {
        account: h("div", {}, account, worn),
        played: h("div", {}, main),
        pc: h("div", {}, machine),
        history: h("div", {}),
      },
      show = (view) => {
        nav.replaceChildren(
          parts(
            u.name,
            Object.entries(PARTS).map(([key, name]) => [`#person/${u.id}${key === "account" ? "" : `/${key}`}`, name]),
            `#person/${u.id}${view === "account" ? "" : `/${view}`}`,
          ),
        );
        for (const [key, one] of Object.entries(boxes)) one.hidden = key !== view;
        if (view === "history" && !boxes.history.children.length) boxes.history.append(...story(u));
      };
    main.append(empty(t("adm.person.looking")));
    stands = { key: `${id} ${year}`, show };
    show(view);
    const chooseYear =
      years.length > 1
        ? choose(
            t("adm.person.year"),
            years.map((y) => [y, String(y)]),
            year,
            (y) => (location.hash = `#person/${u.id}/played${y === now ? "" : `/${y}`}`),
          )
        : null;
    if (chooseYear) boxes.played.prepend(chooseYear);
    box.replaceChildren(
      h(
        "header",
        { class: "pban night" },
        h("div", { class: "pban__back", "aria-hidden": "true" }, pic(VALLEY(), "", { eager: true })),
        bust(u),
        h(
          "div",
          { class: "pban__say" },
          // the page's heading has the name already
          h(
            "div",
            { class: "pban__line" },
            h("p", { class: "pban__name as-written", "aria-hidden": "true" }, u.name),
            h("p", { class: "pban__tags" }, status, badged),
          ),
          about,
        ),
        act,
      ),
      nav,
      ...Object.values(boxes),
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
    if (round !== turn) return;
    changed("log");
    account.replaceChildren(info ? held(info) : part(THEIRS, null, empty(t("adm.person.unread"))));
    const inGame = line?.state === "playing",
      { y, e } = played,
      a = y?.admin ?? {},
      newest = knownOf(info)[0]?.pc,
      setup = { ...a.setup, ...newest },
      where = a.country ?? newest?.country;
    if (where) about.append(GAP, t("adm.person.country", country(where)));
    copy.hidden = !setup.launcher && !y;
    copies(copy, () => summary(setup, a), COPY);
    if (e) {
      // no games ever is not the same as none kept: statistics that were deleted leave none either
      const never = info?.vault?.counted?.plays === 0 && info.devices?.length && info.devices.every((d) => d.pc && stuck(d.pc));
      const said =
        e.code === "stats_off"
          ? t("adm.play.off")
          : e.code === "empty"
            ? inGame
              ? t("adm.play.now")
              : never
                ? newest?.updated
                  ? t("adm.play.neverAt", ago(newest.updated))
                  : t("adm.play.never")
                : t("adm.play.none")
            : e.message;
      machine.replaceChildren(machines(info, null, inGame) ?? empty(t("adm.person.unread")));
      main.replaceChildren(part(PLAY, null, empty(said)));
      return;
    }
    const { crash, rest } = theirs(y, a, year, info?.account ? helping(info.account.prefs) : "unread");
    machine.replaceChildren(...[machines(info, a.setup ?? {}, inGame), crash].filter(Boolean));
    main.replaceChildren(...rest);
  }

  // Every badge there is, whether they have it and why, and the way to give it or remove it.
  async function wears(u, out, badged, here) {
    const all = await badges.book().catch(() => null);
    if (!all || !here()) return;
    badged.replaceChildren(marks(badges.shown(all, u)) ?? "");
    const line = (one) => {
      const is = badges.standing(all, one.id, u),
        b = h("button", { class: "btn btn--sm", type: "button" }, is.has ? t("adm.remove") : t("adm.badge.give")),
        wrong = h("p", { class: "note-line is-bad", role: "alert" });
      b.addEventListener(
        "click",
        hold(b, async () => {
          wrong.textContent = "";
          try {
            if (await badges[is.has ? "take" : "give"](one, u)) await wears(u, out, badged, here);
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
              ? t("adm.wears.team")
              : is.how === "hand"
                ? t("adm.wears.hand")
                : is.how === "asked"
                  ? t("adm.wears.asked")
                  : is.how === "day"
                    ? t("adm.wears.day")
                    : is.how === "age"
                      ? t("adm.wears.age", date(is.before))
                      : t("adm.wears.not"),
          ),
          is.at ? h("small", {}, t("adm.wears.at", exact(is))) : null,
          wrong,
        ),
        is.how === "team" || one.fixed ? null : b,
      );
    };
    // what they have first; the rest is behind one line, as giving is rare
    const theirs_ = all.badges.filter((one) => badges.standing(all, one.id, u).has),
      rest = all.badges.filter((one) => !theirs_.includes(one)),
      open = !!out.querySelector("details[open]");
    let giving = null;
    out.replaceChildren(
      part(
        t("adm.badges"),
        null,
        theirs_.length ? h("ul", { class: "wears" }, theirs_.map(line)) : empty(t("adm.badge.none")),
        rest.length ? (giving = fold(t("adm.badge.giveOne"), h("ul", { class: "wears" }, rest.map(line)))) : null,
      ),
    );
    if (giving && open) giving.open = true;
  }

  async function setSuspended(u) {
    const on = !u.suspended;
    const sure = await ask(
      on
        ? {
            title: t("adm.suspend.title", u.name),
            body: written(t("adm.suspend.body")),
            yes: SUSPEND,
            danger: true,
          }
        : {
            title: t("adm.suspend.lift.title", u.name),
            body: written(t("adm.suspend.lift.body")),
            yes: t("adm.suspend.lift.yes"),
          },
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
      yes = (x) => (x ? YES : NO),
      last = (at) => t("adm.held.used", ago(at)),
      full = v && Object.entries(v.budgets ?? {}).filter(([k, most]) => typeof v.spent?.[k] === "number" && v.spent[k] / most >= 0.8);
    return part(
      THEIRS,
      t("adm.held.about"),
      pair(
        facts(
          [
            [t("adm.held.stats"), yes(p.stats)],
            [t("adm.held.helps"), { yes: YES, no: NO, open: NOTYET }[helping(p)]],
            [t("adm.held.friends"), count(hub.friends ?? 0)],
            [t("adm.held.requests"), t("adm.held.both", count(hub.requestsSent ?? 0), count(hub.requestsWaiting ?? 0))],
            [t("adm.held.blocked"), plural("adm.held.blockedCount", hub.blocks ?? 0)],
            [
              t("adm.held.world"),
              !hub.world
                ? NO
                : hub.world.connected
                  ? t("adm.held.world.since", ago(hub.world.opened))
                  : t("adm.held.world.gone", ago(hub.world.opened)),
            ],
            [t("adm.held.leaving"), r.account?.leaving ? YES : null],
          ].filter(([, x]) => x != null),
        ),
        facts([
          ...(r.sessions ?? []).map((s) => [
            s.kind === "web" ? t("adm.held.web") : t("adm.held.launcher"),
            s.n > 1 ? times(s.n) : t("adm.held.once"),
            s.used && last(s.used),
          ]),
          [t("adm.lines.name"), count(hub.lines?.length ?? 0), hub.lines?.[0]?.heard && t("adm.held.heard", ago(hub.lines[0].heard))],
          [t("adm.held.relay"), count(hub.relay?.length ?? 0)],
          v && [t("adm.held.kept"), bytes(v.stored ?? 0), v.documents?.length ? plural("adm.held.documents", v.documents.length) : null],
          v && [
            t("adm.held.full"),
            full.length ? commas(full.map(([k]) => BUDGET[k] ?? k)) : t("adm.held.full.none"),
            full.length ? t("adm.held.full.about", percent(80)) : null,
          ],
          v?.closed && [t("adm.held.storage"), t("adm.held.closed")],
        ]),
      ),
    );
  }
  // what was done to the account, and folded under it who looked: looking is most of a log and says the least
  function story(u) {
    const out = h("div", {}),
      looks = h("div", {}),
      d = fold(t("adm.person.looks"), looks);
    log.about(u.id, out);
    d.addEventListener("toggle", () => d.open && !looks.children.length && log.looks(u.id, looks));
    return [part(t("adm.person.history"), t("adm.person.log.about"), out), d];
  }
  return { open };
}

// why nothing says how their games ended
const SILENT = {
  yes: t("adm.silent.yes"),
  no: t("adm.silent.no"),
  open: t("adm.silent.open"),
  unread: t("adm.silent.unread"),
};
/* What they said to "Help make Portal better": "yes", "no", or "open" while they have not answered, and until then nothing
   is sent. A service from before the question does not have it, and there it went with the statistics. */
export const helping = ({ help, stats } = {}) =>
  help === undefined ? (stats ? "yes" : "no") : help === null ? "open" : help ? "yes" : "no";

// ---- their statistics ----
function theirs(y, a, year, helps) {
  const crashes = a.crashes ?? [],
    // the games that say how they ended: only those of somebody who helps make Portal better do
    told = Object.values(y.ended ?? {}).reduce((sum, n) => sum + n, 0),
    silent = !told && !crashes.length && SILENT[helps],
    out = [];
  let crash = silent ? part(t("adm.crash.title"), null, h("p", { class: "bit__about" }, silent)) : null;
  if (!y.plays) {
    out.push(part(t("adm.play.year", year), null, empty(t("adm.play.noYear", year))));
    if (listOf(a.uses).length) out.push(part(USE, t("adm.play.uses.about"), uses(a)));
    return { crash, rest: out };
  }
  const back = crashes.filter((c) => c.fixed).length;
  crash = part(
    t("adm.crash.title"),
    null,
    h(
      "p",
      { class: "bit__about" },
      ...(silent
        ? [silent]
        : crashes.length
          ? flow(
              say(!enough(told) ? t("adm.crash.outOf") : t("adm.crash.share"), share(y.crashes, told)),
              say(plural("adm.crash.back", form(crashes.length)), count(crashes.length), count(back)),
            )
          : say(plural("adm.crash.none", form(told)), count(told))),
    ),
    crashes.length
      ? sheet({
          label: t("adm.crash.label"),
          limit: 5,
          line: 0,
          cols: [
            {
              head: t("adm.crash.blamed"),
              value: (c) => c.causeTitle || UNKNOWN,
              // under it how the game ended, in words, and the number for whoever wants to look it up
              show: (c) => [
                c.causeTitle || UNKNOWN,
                h(
                  "small",
                  { class: "why" },
                  ended(c.code) ?? t("adm.crash.noEnd"),
                  c.code != null && h("span", { class: "mono" }, String(c.code)),
                ),
              ],
            },
            { head: t("adm.crash.when"), value: (c) => c.start, show: (c) => clock(c.start) },
            { head: t("adm.crash.pack"), value: (c) => c.pack, show: (c) => h("span", { class: "as-written" }, c.pack || NO_NAME) },
            { head: "Minecraft", value: (c) => c.minecraft, show: (c) => version(c.minecraft, c.loader) },
            { head: t("adm.crash.fixed"), value: (c) => (c.fixed ? 1 : 0), show: (c) => (c.fixed ? YES : NO) },
          ],
          rows: crashes,
        })
      : null,
  );
  out.push(
    part(
      PLAY,
      null,
      h(
        "p",
        { class: "bit__about" },
        ...say(t("adm.play.about"), hours(y.seconds), inSessions(y.plays), plural("adm.play.days", y.days.length), span(y.longest ?? 0)),
      ),
      calendar(y),
      instances(a, silent),
    ),
    pair(
      part(t("adm.play.versions"), null, tally((y.versions ?? []).map((v) => [v.name, v.seconds]).slice(0, 8), span)),
      part(
        t("adm.play.loaders"),
        null,
        tally(
          (y.loaders ?? []).map((v) => [loader(v.name), v.seconds]),
          span,
        ),
      ),
    ),
    more(t("adm.play.uses.title"), () => [uses(a)]),
    more(t("adm.game.title"), () => [game(y)]),
    more(t("adm.places.title"), () => [places(y)]),
    more(t("adm.play.sites"), () => [
      pair(
        part(
          t("adm.kind.mod"),
          t("adm.play.mods.about"),
          timed(y.mods, (x) => x.name || x.title || x.project || x.key, t("adm.kind.mod"), t("adm.play.mods.none")),
        ),
        part(
          t("adm.play.packs"),
          null,
          timed(y.sources, (x) => x.name || x.project, t("adm.play.packs"), t("adm.play.packs.none")),
        ),
      ),
    ]),
  );
  return { crash, rest: out };
}
// folded, and only built when it is opened
function more(title, build) {
  const d = fold(title);
  d.addEventListener("toggle", () => d.open && d.children.length === 1 && d.append(...build()));
  return d;
}
const inSessions = (n) => plural("adm.play.sessions", n);
const timed = (list, name, label, nothing) =>
  sheet({
    label,
    nothing,
    cols: [
      { head: t("adm.col.name"), value: name },
      { head: t("adm.col.time"), value: (x) => x.seconds ?? 0, show: (x) => span(x.seconds ?? 0) },
      { head: t("adm.col.sessions"), value: (x) => x.plays ?? 0 },
    ],
    rows: list ?? [],
  });
const uses = (a) =>
  sheet({
    label: USE,
    cols: [
      { head: t("adm.col.what"), value: (r) => used(r.key) },
      { head: t("adm.col.times"), value: (r) => r.n },
    ],
    rows: listOf(a.uses),
  });

// the PCs something is known of, the one used last first
const knownOf = (info) => (info?.devices ?? []).filter((d) => d.pc).sort((p, q) => (q.used ?? 0) - (p.used ?? 0));
// a sign-in's last use is written down once a day, so it is never known to the hour
const lately = (ms) =>
  Date.now() - ms < DAY ? t("adm.pc.usedDay") : Date.now() - ms < 2 * DAY ? t("adm.pc.usedTwo") : t("adm.held.used", ago(ms));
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
    when = (d) => commas([d.used && lately(d.used), d.created && t("adm.pc.signedIn", ago(d.created))]),
    // why there is nothing about a PC
    why = {
      yes: t("adm.pc.why.yes"),
      no: t("adm.pc.why.no"),
      open: t("adm.pc.why.open"),
    }[helping(prefs)],
    unnamed = prefs.names === true ? t("adm.pc.names.yes") : prefs.names === false ? t("adm.pc.names.no") : t("adm.pc.names.open"),
    another = (d) => d.device || t("adm.pc.another");
  if (!info.devices.length) return part(THEIR_PC, null, empty(t("adm.pc.none")));
  if (!first)
    return part(
      info.devices.length > 1 ? t("adm.pc.titles") : THEIR_PC,
      why,
      facts(
        info.devices.map((d) => [
          h("span", { class: "as-written" }, d.device || t("adm.pc.unnamed")),
          d.used ? cap(lately(d.used)) : t("adm.pc.unused"),
        ]),
      ),
    );
  return h(
    "div",
    {},
    // the Java of the game played last comes with the games, not with the PC
    pc({ java: setup?.java, ...first.pc }, { about: commas([first.device, when(first)]), unnamed, fresh }),
    others.map((d) =>
      d.pc
        ? more(commas([another(d), when(d)]), () => [pc(d.pc, { title: another(d), unnamed, fresh })])
        : h("p", { class: "pc__other" }, ...put(t("adm.pc.line"), null, h("b", { class: "as-written" }, another(d)), when(d), why)),
    ),
  );
}
/* How somebody whose game never opened got as far as they did, as of when their launcher last said so: it tells such
   things hours apart, and they may have played since. */
function stuck({ steps, updated }) {
  if (!steps || steps.up) return null;
  const at = updated && ago(updated);
  if (steps.stopped)
    return flow(
      at ? t("adm.stuck.stoppedAt", at) : t("adm.stuck.stopped"),
      LAST_TRY[steps.stopped] ?? t("adm.stuck.try", STOPPED[steps.stopped] ?? steps.stopped),
    );
  if (steps.play) return at ? t("adm.stuck.playAt", at) : t("adm.stuck.play");
  if (steps.instance) return at ? t("adm.stuck.instanceAt", at) : t("adm.stuck.instance");
  return at ? t("adm.stuck.nothingAt", at) : t("adm.stuck.nothing");
}
const LAST_TRY = {
  download: t("adm.stuck.try.download"),
  java: t("adm.stuck.try.java"),
  memory: t("adm.stuck.try.memory"),
  crash: t("adm.stuck.try.crash"),
  account: t("adm.stuck.try.account"),
  cancelled: t("adm.stuck.try.cancelled"),
  other: t("adm.stuck.try.else"),
};

/* One PC: the two parts people ask about large, the rest beside them. */
function pc(st, { title = THEIR_PC, about, unnamed, fresh } = {}) {
  const cards = cardsOf(st),
    cpu = st.cpu || st.cpuName,
    no = fresh ? stuck(st) : null,
    named = cpu || st.gpus?.length,
    threads = st.cores && threadsOf(st.cores),
    // threads alone say little: until a processor has a name, memory has its place
    rest = [
      cpu ? [MEMORY, st.ramGb && gb(st.ramGb)] : [PROCESSOR, threads],
      [t("adm.hw.os"), st.osBuild && system(String(st.osBuild))],
      [t("adm.pc.launcher"), st.launcher],
      ["Java", st.java],
      [t("adm.pc.screens"), st.displays && t("adm.pc.screensAt", count(st.displays), percent((st.scale || 1) * 100))],
    ].filter(([, v]) => v);
  if (!cards.length && !cpu && !st.ramGb && !rest.length) return part(title, about, empty(t("adm.pc.nothing")));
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
          h("dt", {}, cpu ? PROCESSOR : MEMORY),
          h("dd", {}, cpu || (st.ramGb ? gb(st.ramGb) : UNSENT), cpu && threads ? h("small", {}, threads) : null),
        ),
        h(
          "div",
          {},
          h("dt", {}, cards.length > 1 ? t("adm.hw.gpus") : t("adm.pc.gpu")),
          ...(cards.length
            ? cards.map((c) => h("dd", {}, c.name, cards.length > 1 && c.used ? h("small", {}, t("adm.pc.gpu.used")) : null))
            : [h("dd", {}, UNSENT)]),
        ),
      ),
      facts(rest),
    ),
    unnamed && !named && h("p", { class: "pc__note" }, unnamed),
  );
}

const threadsOf = (n) => plural("adm.pc.threads", n);

function instances(a, silent) {
  // the one played most first; opened, what it was played for, where, and with which mods
  const list = [...(a.instances ?? [])].sort((p, q) => (q.played?.seconds ?? -1) - (p.played?.seconds ?? -1) || q.updated - p.updated);
  if (!list.length) return empty(t("adm.inst.none"));
  const from = (i) => {
    const to = i.site && siteOf(i.site, i.project);
    return to ? h("a", { class: "link", href: to, target: "_blank", rel: "noopener" }, i.title || i.project) : t("adm.inst.own");
  };
  const one = (i) => {
    const p = i.played,
      mods = (i.modList ?? []).map((m) => m.title || m.key.split(":")[1]).sort((x, z) => x.localeCompare(z, region())),
      average = (what) => t("adm.inst.average", what);
    return h(
      "details",
      { class: "inst" },
      h(
        "summary",
        {},
        h("strong", { class: "as-written" }, i.pack || NO_NAME),
        h("span", { class: "inst__what" }, version(i.minecraft, i.loader)),
        h("span", { class: "inst__time" }, p ? span(p.seconds) : t("adm.inst.unplayed")),
      ),
      h(
        "div",
        { class: "inst__body" },
        pair(
          facts([
            [t("adm.inst.from"), from(i)],
            [t("adm.inst.loader"), [loader(i.loader), i.loaderVersion].filter(Boolean).join(" ")],
            [t("adm.kind.mod"), count(i.mods ?? 0)],
            i.resourcepacks != null && [t("adm.kind.resourcepack"), count(i.resourcepacks)],
            i.shaderpacks != null && [t("adm.inst.shaders"), count(i.shaderpacks), i.shader && t("adm.inst.shaderOn", i.shader)],
            i.created && [t("adm.inst.made"), date(i.created)],
            [t("adm.inst.changed"), ago(i.updated)],
          ]),
          p &&
            facts([
              [t("adm.col.sessions"), count(p.plays), average(span(p.seconds / Math.max(1, p.plays)))],
              [
                t("adm.inst.crashed"),
                silent ? UNKNOWN : share(p.crashes, p.plays),
                !silent && p.crashes ? plural("adm.inst.fixed", p.fixed) : null,
              ],
              p.launchMs && [t("adm.inst.starts"), seconds(p.launchMs), t("adm.inst.onAverage")],
              p.memoryMb && [t("adm.hw.given"), gb(p.memoryMb / 1024, p.memoryMb % 1024 ? 1 : 0)],
              [t("adm.inst.last"), ago(p.last)],
              p.hosts?.length && [t("adm.place.server"), commas(p.hosts.map((x) => x.host))],
            ]),
        ),
        mods.length
          ? [
              h("h3", {}, t("adm.inst.mods", i.mods > mods.length ? ofAll(mods.length, i.mods) : count(mods.length))),
              h("p", { class: "inst__mods" }, commas(mods)),
            ]
          : null,
      ),
    );
  };
  const box = h("div", { class: "insts" }, list.slice(0, 6).map(one));
  if (list.length > 6) {
    const b = h("button", { class: "link", type: "button" }, t("adm.showAll", count(list.length)));
    b.addEventListener("click", () => b.replaceWith(...list.slice(6).map(one)));
    box.append(b);
  }
  return box;
}

function game(y) {
  const g = y.game ?? {},
    cu = g["minecraft:custom"] ?? {},
    far = (...keys) => km(keys.reduce((sum, k) => sum + (cu[`minecraft:${k}_one_cm`] ?? 0), 0) / 100000),
    most = (k) => {
      const top = listOf(g[`minecraft:${k}`])[0];
      return top?.n ? t("adm.game.mostly", nice(top.key).toLowerCase()) : null;
    };
  return pair(
    facts([
      [t("adm.game.mined"), count(sumOf(g["minecraft:mined"])), most("mined")],
      [t("adm.game.killed"), count(sumOf(g["minecraft:killed"])), most("killed")],
      [t("adm.game.deaths"), count(cu["minecraft:deaths"] ?? 0), most("killed_by")],
      [t("adm.game.crafted"), count(sumOf(g["minecraft:crafted"])), most("crafted")],
    ]),
    facts([
      [t("adm.game.foot"), far("walk", "sprint", "crouch")],
      [t("adm.game.elytra"), far("aviate")],
      [t("adm.game.advancements"), count(y.advancements?.count ?? 0)],
      [t("adm.game.screenshots"), count(y.shots ?? 0)],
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
    .map(([k, v]) => [MODES[k] ?? nice(k), v.worlds]);
  return h(
    "div",
    {},
    pair(
      part(t("adm.places.where"), null, tally(where, span)),
      part(
        t("adm.places.worlds"),
        null,
        tally(modes, (n) => plural("adm.n.worlds", n)),
      ),
    ),
    part(
      t("adm.place.server"),
      null,
      timed(y.joins?.hosts, (x) => x.host, t("adm.place.server"), t("adm.places.none")),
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
      "aria-label": t("adm.cal.keys", y.year),
    }),
    cells = [];
  // Monday, Wednesday and Friday; the first of January 2024 was a Monday
  for (const i of [1, 3, 5]) {
    const name = new Date(Date.UTC(2024, 0, i)).toLocaleDateString(region(), { weekday: "short", timeZone: "UTC" });
    s.append(svg("text", { x: 0, y: head + i * (C + G) + C - 3 }, name));
  }
  for (let i = 0; i < all; i++) {
    const col = Math.floor((i + pad) / 7) - first;
    if (col < 0 || col >= shown) continue;
    const d = new Date(start.getTime() + i * 864e5),
      day = d.toISOString().slice(0, 10),
      got = by.get(day);
    // what is still to come this year has no square
    if (day > iso(Date.now())) break;
    if (d.getUTCDate() === 1 && col < shown - 1)
      s.append(svg("text", { x: left + col * (C + G), y: head - 8 }, d.toLocaleDateString(region(), { month: "short", timeZone: "UTC" })));
    const cell = svg("rect", {
      class: got ? "cell" : "cell cell--0",
      x: left + col * (C + G),
      y: head + d.getUTCDay() * (C + G),
      width: C,
      height: C,
      rx: 2,
      "fill-opacity": got ? (0.3 + 0.7 * Math.sqrt(got.seconds / most)).toFixed(2) : 1,
    });
    tip(box, cell, () => [long(day), got ? t("adm.cal.day", span(got.seconds), inSessions(got.plays)) : t("adm.cal.none")]);
    s.append(cell);
    cells.push(cell);
  }
  rove(s, cells, { across: 7, down: 1 });
  box.append(
    s,
    table(
      t("adm.cal.title", y.year),
      [t("adm.charts.day"), t("adm.cal.time"), t("adm.col.sessions")],
      [...y.days].sort((p, q) => (p.day < q.day ? -1 : 1)).map((d) => [long(d.day), span(d.seconds), count(d.plays)]),
    ),
  );
  return box;
}

// What to paste into a support thread: their setup and their last crash, and no ID
function summary(st, a) {
  const c = a.crashes?.[0],
    cards = commas((st.gpus ?? []).map((g) => (g.used ? t("adm.sum.used", g.name) : g.name)));
  const crash = () =>
    commas([
      clock(c.start),
      t("adm.sum.pack", c.pack || t("adm.sum.instance"), version(c.minecraft, c.loader)),
      c.causeTitle ? t("adm.sum.blamed", c.causeTitle) : t("adm.sum.blamed.none"),
      c.code != null && (ended(c.code) ? t("adm.sum.codeWhy", c.code, ended(c.code)) : t("adm.sum.code", c.code)),
      c.fixed ? t("adm.sum.fixed") : t("adm.sum.unfixed"),
    ]);
  return [
    commas([st.launcher ? `Portal ${st.launcher}` : t("adm.sum.noVersion"), st.osBuild && system(String(st.osBuild))]),
    commas([
      st.cpu ?? st.cpuName,
      st.cores && threadsOf(st.cores),
      st.ramGb && t("adm.sum.memory", gb(st.ramGb)),
      cards || st.gpuName || (st.gpu && t("adm.pc.graphics", maker(st.gpu))),
      st.java && javaName(st.java),
    ]),
    c && t("adm.sum.crash", crash()),
  ]
    .filter(Boolean)
    .join("\n");
}
