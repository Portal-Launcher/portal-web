// Today: what needs somebody, who is here, how the newest release does, and the last 30 days.
import { bars } from "./_admin-charts.js";
import { crashes, marks, settled, sum } from "./_admin-figures.js";
import {
  crowdIs,
  enough,
  DAY,
  LATE,
  NO_NAME,
  UNKNOWN,
  ago,
  card,
  change,
  count,
  dayOnly,
  eachStarts,
  flow,
  form,
  iso,
  lasting,
  long,
  moved,
  movedShare,
  ofAll,
  people,
  playing,
  range,
  say,
  share,
  short,
  soFar,
  row,
} from "./_admin-kit.js";
import { about, failure, limits } from "./_admin-service.js";
import { shaped } from "./_api.js";
import { gameName, losing, rated, release as byRelease, since as reach } from "./_admin-hardware.js";
import { facts, h } from "./_dom.js";
import { face } from "./_face.js";
import { inShort } from "./_admin-health.js";
import { bust } from "./_figure.js";
import { pic } from "./_packs.js";
import { plural, region, t } from "./_say.js";

const TO = {
  friends: t("adm.here.world.friends"),
  ask: t("adm.here.world.ask"),
  list: t("adm.here.world.list"),
};
const IN_GAME = t("adm.here.inGame"),
  IN_LAUNCHER = t("adm.here.inLauncher");
export const HIDDEN = t("adm.here.hidden");
// everybody here now, with the world they have open: those in a game first, then those who opened a world
// One call for both, so each refresh asks the server once; a server without it yet still answers the two old ones.
export async function here(call) {
  const both = await call("/admin/live", { quiet: [404] })
    .then((r) => shaped(r, "online:list", "worlds:list"))
    .catch((e) => {
      if (e?.status !== 404) throw e;
      return Promise.all([
        call("/admin/online").then((r) => shaped(r, "online:list")),
        call("/admin/worlds").then((r) => shaped(r, "worlds:list")),
      ]).then(([o, w]) => ({ ...o, worlds: w.worlds, worldsTotal: w.total }));
    });
  const { online, total, worlds, worldsTotal: open } = both;
  const by = new Map(worlds.map((w) => [w.host, w]));
  const list = online.map((p) => ({ ...p, world: by.get(p.id) }));
  list.sort((a, b) => (b.state === "playing") - (a.state === "playing") || !!b.world - !!a.world || a.name.localeCompare(b.name, region()));
  return { online: list, worlds, total: total ?? online.length, open: open ?? worlds.length };
}
// the same in a list, a line for each
export const hereRow = (p, has) => {
  const g = p.state === "playing" ? (playing(p.game) ?? [IN_GAME]) : [IN_LAUNCHER],
    time = lasting(p.since);
  return row(p, {
    words: facts(g[0], g[1] ?? ""),
    tags: [p.hidden && HIDDEN],
    more: (p.world && TO[p.world.audience]) || "\u00a0",
    side: time ? t("adm.here.for", time) : t("adm.here.now"),
    has,
  });
};
export const hereCard = (p, has) => {
  const g = p.state === "playing" ? (playing(p.game) ?? [IN_GAME]) : [IN_LAUNCHER],
    time = lasting(p.since);
  return card(p, {
    words: g[0],
    more: g[1],
    tags: [p.world && TO[p.world.audience], p.hidden && HIDDEN],
    side: time ? t("adm.here.for", time) : t("adm.here.now"),
    has,
  });
};
// everybody who is here, side by side in Portal's own valley: those in a game first, as many as there is room for
const clockOnly = (ms) => new Date(ms).toLocaleTimeString(region(), { hour: "numeric", minute: "2-digit" });
const FULL = 500,
  CROWD = 7,
  HERE = 7;
export function crowd(list) {
  return h(
    "div",
    { class: "crowd__all" },
    list.slice(0, CROWD).map((p) => {
      const g = playing(p.game);
      return h(
        "a",
        {
          class: "crowd__one",
          href: `#person/${p.id}`,
          title: p.state !== "playing" ? t("adm.crowd.launcher", p.name) : g ? t("adm.colon", p.name, g[0]) : t("adm.crowd.game", p.name),
        },
        bust(p),
        h("span", { class: "as-written" }, p.name),
      );
    }),
  );
}

const VERDICT = (way) =>
  way > 0
    ? [t("adm.release.worse"), "is-bad"]
    : way < 0
      ? [t("adm.release.better"), ""]
      : [way ? t("adm.release.unclear") : t("adm.release.same"), ""];
const VISIT = "portal-admin-visit";
const lost = (rate, game, since) => t("adm.todo.lost", rate, game, since);

// What Today opens with: one sentence, four numbers, what waits for somebody, and who is here.
export function today({ call, box, swap, title, figures, waits, badge, health, log, meet }) {
  const saying = h("p", { class: "now" }),
    strip = h("ul", { class: "stats4", "aria-label": t("adm.today.numbers") }),
    needs = h("section", { class: "box todos", "aria-label": t("adm.todo.title") }),
    around = h("section", { class: "box heres-now", "aria-label": t("adm.crowd.label") }),
    month = h("section", { class: "bit" }),
    release = h("section", { class: "bit release", hidden: true }),
    fresh = h("section", { class: "bit" }),
    done = h("section", { class: "bit lately" });
  // the room the numbers and the lists will take is kept until they are there, so nothing under them jumps
  const wait = (part, name) => part.append(h("h2", {}, name));
  wait(needs, t("adm.todo.title"));
  wait(around, t("adm.crowd.label"));
  wait(done, t("adm.done.title"));
  wait(fresh, t("adm.fresh.title"));
  const cards = [strip, needs, around, done, fresh, month],
    there = (part) => {
      part.classList.remove("is-soon");
      part.hidden = false;
    },
    // what could not be read is not on the page: an empty card would look as if it were still coming
    leaveOut = () => {
      for (const part of cards) if (part.classList.contains("is-soon")) part.hidden = true;
    };
  for (const part of cards) part.classList.add("is-soon");
  const column = (...parts) => h("div", { class: "today__col" }, parts);
  box.append(saying, h("div", { class: "today" }, strip, column(needs, done), column(around, fresh)), month, release);
  let asked = 0,
    stood = "";

  async function live() {
    const [now, state] = await Promise.all([here(call), health.read()]);
    meet(now.online);
    const inGame = now.total <= now.online.length ? now.online.filter((p) => p.state === "playing").length : (state.over?.playing ?? 0),
      n = now.total,
      who = !n
        ? t("adm.today.nobody")
        : inGame === n
          ? plural("adm.today.playing", n)
          : inGame
            ? t(plural("adm.today.some", n), null, count(inGame))
            : plural("adm.today.here", n),
      [, bad] = inShort(state);
    const service = !bad ? t("adm.today.fine") : h("a", { class: "link is-bad", href: "#service" }, t("adm.today.look"));
    swap(saying, ...flow(document.createTextNode(who), service));
    badge("people", n, t("adm.menu.online"));
    // the same people as half a minute ago stay as they are, instead of being drawn again
    const all = now.online
      .slice(0, HERE)
      .map((p) => p.id + p.state + (lasting(p.since) ?? ""))
      .join();
    if (all === stood && around.children.length) return;
    stood = all;
    there(around);
    swap(
      around,
      h("h2", {}, t("adm.crowd.label")),
      n
        ? h(
            "ul",
            { class: "nows" },
            now.online.slice(0, HERE).map((p) => {
              const g = p.state === "playing" ? (playing(p.game) ?? [IN_GAME]) : null;
              return h(
                "li",
                {},
                h(
                  "a",
                  { class: "nows__one", href: `#person/${p.id}` },
                  bust(p),
                  h(
                    "span",
                    { class: "nows__say" },
                    h("strong", { class: "as-written" }, p.name || NO_NAME),
                    h("span", { class: "as-written" }, g ? g[0] : IN_LAUNCHER),
                  ),
                  h("small", {}, lasting(p.since) ?? t("adm.here.just")),
                ),
              );
            }),
          )
        : h("p", { class: "box__none" }, t("adm.crowd.none")),
      n > HERE ? h("a", { class: "link", href: "#people/online" }, t("adm.showAll", count(n))) : null,
      n && n <= HERE ? h("a", { class: "link", href: "#people/online" }, t("adm.crowd.who")) : null,
    );
  }

  const cell = (name, when, value, more) =>
    h(
      "li",
      {},
      h("span", { class: "stats4__name" }, name),
      h("small", {}, when ?? ""),
      h("strong", {}, value ?? UNKNOWN),
      more ? h("span", { class: "stats4__more" }, more) : null,
    );
  for (const name of [t("adm.today.opened"), t("adm.today.new"), t("adm.today.games"), t("adm.today.crashed")])
    strip.append(cell(name, "\u00a0", "\u00a0", "\u00a0"));

  /* Four numbers, each with the days it is about. A day that is not over is never held against a whole one: beside it
     stands what the same weekday came to, from the last four of them, and nothing while there are fewer. */
  async function numbers() {
    const quiet = (p) => p.catch(() => null),
      [d, f] = await Promise.all([quiet(figures.daily(62)), quiet(figures.span(7))]);
    if (f) crowdIs(f.now.activeMonth);
    const of = (metric) => new Map((d?.days ?? []).filter((r) => r.metric === metric).map((r) => [r.day, r.n])),
      day = (back) => iso(Date.now() - back * DAY),
      active = of("active"),
      joined = of("new"),
      same = [7, 14, 21, 28].map((back) => active.get(day(back))),
      usual = same.every((n) => n != null)
        ? sum(
            same.map((n) => ({ n })),
            "n",
          ) / 4
        : null,
      week = (from) =>
        sum(
          Array.from({ length: 7 }, (_, i) => ({ n: joined.get(day(from + i)) ?? 0 })),
          "n",
        ),
      [news, before] = [week(0), week(7)],
      against = (way, was) => (way != null ? was : null);
    there(strip);
    const span = f && range(f.from, f.to),
      games = f && sum(f.days, "plays"),
      gamesWere = f?.before && sum(f.before, "plays"),
      c = f && crashes(f.days),
      cWas = f?.before && crashes(f.before);
    swap(
      strip,
      cell(
        // the day the numbers go by begins at midnight UTC, which is another time on most clocks
        t("adm.today.opened"),
        t("adm.today.since", clockOnly(new Date().setUTCHours(0, 0, 0, 0))),
        d && count(active.get(day(0)) ?? 0),
        usual != null && t("adm.today.usual", count(usual)),
      ),
      cell(
        t("adm.today.new"),
        t("adm.today.week"),
        d && count(news),
        d && against(moved(news, before), change(moved(news, before), count(before))),
      ),
      cell(
        t("adm.today.games"),
        span,
        f && count(games),
        gamesWere != null && against(moved(games, gamesWere), change(moved(games, gamesWere), count(gamesWere))),
      ),
      cell(
        t("adm.today.crashed"),
        span,
        f && (c.of ? share(c.n, c.of) : t("adm.release.none")),
        c?.of >= 50 && cWas?.of >= 50
          ? against(
              movedShare(c.n, c.of, cWas.n, cWas.of),
              change(movedShare(c.n, c.of, cWas.n, cWas.of), share(cWas.n, cWas.of), { better: -1 }),
            )
          : null,
      ),
    );
  }

  // What somebody has to look at, the most pressing first. Each line says what it means and goes where it is dealt with.
  async function wants() {
    const quiet = (p) => p.catch(() => null);
    const [{ over, trouble, relay, agent, door, failed, nightly }, s, ...others] = await Promise.all([
      health.read(),
      // as few days as it gives, which is this month mostly: a version that was put right leaves the list by itself
      quiet(figures.stats(7)),
      ...waits.map((w) => quiet(w())),
    ]);
    const list = [],
      n = sum(failed, "n"),
      WHAT = t("adm.todo.failed.go"),
      SWITCHES = t("adm.todo.switches");
    for (const one of nightly) list.push([t("adm.todo.nightly", failure(one)), "#service", WHAT]);
    list.push(...limits(over?.pace).map((words) => [words, "#service", t("adm.todo.limits")]));
    if (n) {
      const most = [...failed].sort((a, b) => b.n - a.n)[0].what,
        words = plural("adm.todo.failed", n);
      list.push([t(words, null, about(most)), "#service", WHAT]);
    }
    list.push(...others.filter((w) => w?.n).map((w) => [w.words, w.href, w.go ?? t("adm.todo.look")]));
    if (relay && !relay.on) list.push([t("adm.todo.relay"), "#service", SWITCHES]);
    if (agent && !agent.on) list.push([t("adm.todo.counting"), "#service", SWITCHES]);
    else if (agent && s) for (const r of losing(s, agent.off)) list.push([lost(rated(r), gameName(r.key), reach(s)), "#service", SWITCHES]);
    if (door?.on && door.keys.length === 1) list.push([t("adm.todo.passkey"), "#service/passkeys", t("adm.todo.passkey.go")]);
    if (!trouble) list.push([t("adm.todo.unread"), "#service", t("adm.todo.unread.go")]);
    there(needs);
    swap(
      needs,
      h("h2", {}, t("adm.todo.title")),
      list.length
        ? h(
            "ul",
            { class: "todo" },
            list.map(([words, href, go]) => h("li", {}, h("a", { class: "todo__one", href }, h("span", {}, words), h("b", {}, go)))),
          )
        : h("p", { class: "box__none" }, t("adm.todo.none")),
    );
  }

  // Who joined lately, and how many since this browser was here before.
  async function joinedLately() {
    const { users } = await call("/admin/users?q=");
    meet(users);
    const list = users.filter((u) => u.created > Date.now() - 30 * DAY).sort((a, b) => b.created - a.created),
      since = list.filter((u) => u.created > before).length;
    // the service gives those who were here last: once there are more than it sends, somebody new may be missing
    there(fresh);
    fresh.hidden = !list.length || users.length >= FULL;
    swap(
      fresh,
      h("h2", {}, t("adm.fresh.title")),
      before && since ? h("p", { class: "bit__about" }, t(plural("adm.fresh.since", since), null, ago(before))) : null,
      h(
        "ul",
        { class: "fresh" },
        list
          .slice(0, 3)
          .map((u) =>
            h(
              "li",
              {},
              h(
                "a",
                { class: "fresh__one", href: `#person/${u.id}` },
                face(u, "s"),
                h("strong", { class: "as-written" }, u.name),
                h("small", {}, dayOnly(u.created)),
              ),
            ),
          ),
      ),
      h("a", { class: "link", href: "#people/new" }, t("adm.people.new")),
    );
  }
  async function doneLately() {
    const out = h("div", {}),
      any = await log.latest(out, 6);
    there(done);
    done.hidden = !any;
    swap(done, h("h2", {}, t("adm.done.title")), out, h("a", { class: "link", href: "#service/log" }, t("adm.done.all")));
  }
  // The newest release: who is on it, and whether games crash more since it came out than in as many days before. The
  // service does not say which launcher a crashed game was started from, so these are everybody's games, and say so.
  // A release that has been out for two months is compared by its last 30 days with the 30 before them.
  async function newest() {
    const [releases, { days }] = await Promise.all([figures.releases(), figures.daily(31)]);
    const r = releases[0];
    if (!r) return;
    const end = settled(),
      on = days.filter((d) => d.metric === "version"),
      last = [...new Set(on.map((d) => d.day))].filter((d) => d <= iso(Date.now() - DAY)).at(-1),
      then = on.filter((d) => d.day === last),
      all = sum(then, "n"),
      its = then.find((d) => d.item === r.version)?.n ?? 0,
      n = Math.round((Date.parse(end) - Date.parse(r.day)) / DAY) + 1,
      out = Math.floor((Date.now() - r.at) / DAY);
    const rows = [
      [
        t("adm.release.who"),
        !last || last < r.day ? t("adm.release.tomorrow") : share(its, all),
        last >= r.day && (!enough(all) ? t("adm.release.ofThose", short(last)) : t("adm.release.ofAll", count(all), short(last))),
      ],
    ];
    let verdict = [t("adm.release.early"), ""];
    // from the starts of each release, once the service counts them; until then from everybody's games
    const own = await figures.stats(Math.max(31, Math.min(62, n * 2 + 3))).then(
      (s) => byRelease(s, r.version),
      () => null,
    );
    // without a release to compare it with, everybody's games before and after say more
    const capped = !!own?.was;
    if (capped) {
      const line = (v) => [t("adm.release.wrong", v.key), rated(v), t("adm.release.starts", count(v.starts), people(v.people))];
      rows.push(line(own.now), line(own.was));
      verdict = VERDICT(own.way);
    } else if (n > 0) {
      const old = n > 60,
        k = old ? 30 : n,
        start = old ? iso(Date.parse(end) - (k - 1) * DAY) : r.day,
        s = await figures.stats(Math.max(31, k * 2 + 3)),
        since = crashes(s.days.filter((d) => d.day >= start && d.day <= end)),
        from = iso(Date.parse(start) - k * DAY),
        before = crashes(s.days.filter((d) => d.day >= from && d.day < start)),
        way = movedShare(since.n, since.of, before.n, before.of);
      rows.push([
        start === end ? t("adm.release.crashedOn", short(end)) : t("adm.release.crashed", range(start, end)),
        since.of ? share(since.n, since.of) : t("adm.release.none"),
        enough(since.of) ? t("adm.release.anyOf", ofAll(since.n, since.of)) : since.of ? t("adm.release.any") : null,
      ]);
      if (before.of)
        rows.push([
          k === 1 ? t("adm.release.dayBefore") : plural("adm.release.before", k),
          share(before.n, before.of),
          enough(before.of) && ofAll(before.n, before.of),
        ]);
      if (since.of >= 50 && before.of >= 50) verdict = VERDICT(way);
    }
    release.hidden = false;
    swap(
      release,
      h("h2", {}, t("adm.release.title")),
      h("p", { class: "release__v" }, r.version, h("small", {}, out < 1 ? t("adm.release.today") : plural("adm.release.out", out))),
      all && last >= r.day ? h("div", { class: "meter", "aria-hidden": "true" }, h("i", { style: `width:${(its / all) * 100}%` })) : null,
      h("dl", {}, ...rows.map(([k, v, more]) => h("div", {}, h("dt", {}, k), h("dd", {}, v, more && h("small", {}, more))))),
      h("p", { class: `release__say ${verdict[1]}` }, verdict[0]),
      h("p", { class: "release__late" }, flow(capped && t("adm.hw.capped"), LATE)),
      h("a", { class: "link", href: "#statistics/crashes" }, t("adm.release.all")),
    );
  }
  async function thirty() {
    const [{ days }, releases] = await Promise.all([figures.daily(62), figures.releases()]);
    const now = iso(Date.now()),
      all = Array.from({ length: 61 }, (_, i) => iso(Date.now() - (60 - i) * DAY)),
      by = new Map(days.filter((d) => d.metric === "active").map((d) => [d.day, d.n])),
      list = all.map((day) => ({ day, n: by.get(day) ?? 0 })),
      shown = list.slice(30),
      full = shown.slice(0, -1),
      before = list.slice(0, 30),
      a = sum(full, "n"),
      b = sum(before, "n");
    there(month);
    month.replaceChildren(
      h("h2", {}, t("adm.month.title")),
      h(
        "p",
        { class: "bit__about" },
        flow(
          say(plural("adm.month.about", form(a / full.length)), count(a / full.length), change(moved(a, b), count(b / 30))),
          eachStarts(),
        ),
      ),
      bars(
        shown.map((d) => ({
          label: short(d.day),
          long: long(d.day),
          value: d.n,
          open: d.day === now,
          text: d.day === now ? soFar(people(d.n)) : people(d.n),
        })),
        { caption: t("adm.stats.openedBy"), marks: marks(releases, shown) },
      ),
      h("a", { class: "link", href: "#statistics/players" }, t("adm.month.more")),
    );
  }
  // when this browser had this page open before; a reload within the hour is the same visit
  let before = 0;
  try {
    const seen = Number(localStorage.getItem(VISIT)) || 0,
      mine = Number(sessionStorage.getItem(VISIT));
    before = mine || (Date.now() - seen > 36e5 ? seen : 0);
    if (before) sessionStorage.setItem(VISIT, String(before));
    localStorage.setItem(VISIT, String(Date.now()));
  } catch {}
  return {
    live: true,
    async open(_, { again } = {}) {
      title(t("adm.tab.today"));
      await live().catch((e) => {
        leaveOut();
        throw e;
      });
      // what needs somebody and how the release does are read again every five minutes, the rest when asked for; each
      // on its own, so one that can't be read leaves the others standing
      if (again && Date.now() - asked < 5 * 60_000) return;
      const first = !asked;
      asked = Date.now();
      await Promise.allSettled([wants(), numbers(), newest(), ...(again && !first ? [] : [thirty(), joinedLately(), doneLately()])]);
      leaveOut();
    },
  };
}
