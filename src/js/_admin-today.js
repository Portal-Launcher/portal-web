// Today: what needs somebody, who is here, how the newest release does, and the last 30 days.
import { bars } from "./_admin-charts.js";
import { crashes, marks, settled, sum } from "./_admin-figures.js";
import {
  LATE,
  dayStarts,
  eachStarts,
  DAY,
  change,
  count,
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
  card,
  range,
  say,
  share,
  short,
  sinceYesterday,
  soFar,
} from "./_admin-kit.js";
import { about, failure, limits } from "./_admin-service.js";
import { shaped } from "./_api.js";
import { gameName, losing, rated, release as byRelease, since as reach } from "./_admin-hardware.js";
import { h } from "./_dom.js";
import { bust } from "./_figure.js";
import { pic } from "./_packs.js";
import { plural, t } from "./_say.js";

const TO = {
  friends: t("adm.here.world.friends"),
  ask: t("adm.here.world.ask"),
  list: t("adm.here.world.list"),
};
const IN_GAME = t("adm.here.inGame"),
  IN_LAUNCHER = t("adm.here.inLauncher");
export const HIDDEN = t("adm.here.hidden");
// everybody here now, with the world they have open: those in a game first, then those who opened a world
export async function here(call) {
  const [{ online, total }, { worlds, total: open }] = await Promise.all([
    call("/admin/online").then((r) => shaped(r, "online:list")),
    call("/admin/worlds").then((r) => shaped(r, "worlds:list")),
  ]);
  const by = new Map(worlds.map((w) => [w.host, w]));
  const list = online.map((p) => ({ ...p, world: by.get(p.id) }));
  list.sort((a, b) => (b.state === "playing") - (a.state === "playing") || !!b.world - !!a.world || a.name.localeCompare(b.name, LANG));
  return { online: list, worlds, total: total ?? online.length, open: open ?? worlds.length };
}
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
const CROWD = 7;
function crowd(list) {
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
          title:
            p.state !== "playing"
              ? t("adm.crowd.launcher", p.name)
              : g
                ? t("adm.colon", p.name, g[0])
                : t("adm.crowd.game", p.name),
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
// who opened Portal since the UTC day began, and how many did in the one before: `before` is said in the second part
function opened(n, before) {
  const time = dayStarts(),
    b = count(before);
  if (!time) return t(plural("adm.crowd.today", n), null, null, b);
  return sinceYesterday()
    ? t(plural("adm.crowd.sinceYesterday", n), null, time, b)
    : t(plural("adm.crowd.since", n), null, time, b);
}

const lost = (rate, game, since) => t("adm.todo.lost", rate, game, since);

export function today({ call, box, swap, title, figures, waits, badge }) {
  const saying = h("p", { class: "crowd__say" }),
    lot = h("div", { class: "crowd__lot" }),
    front = h(
      "section",
      { class: "crowd", "aria-label": t("adm.crowd.label") },
      h(
        "div",
        { class: "crowd__back", "aria-hidden": "true" },
        pic(`/valley/dusk.avif?v=${FILES.valley?.["dusk.avif"] ?? ""}`, "", { eager: true }),
      ),
      h("div", { class: "crowd__words" }, saying),
      lot,
    ),
    needs = h("div", { class: "needs" }),
    release = h("section", { class: "card release", hidden: true }),
    month = h("section", { class: "bit" });
  let o = null,
    asked = 0;
  let stood = "";
  box.append(front, h("div", { class: "today" }, h("div", {}, needs), release), month);

  async function live() {
    const [over, now, days] = await Promise.all([
      call("/admin/overview"),
      here(call),
      figures.daily(62).then(
        (d) => new Map(d.days.filter((r) => r.metric === "active").map((r) => [r.day, r.n])),
        () => null,
      ),
    ]);
    o = over;
    const inGame = now.total <= now.online.length ? now.online.filter((p) => p.state === "playing").length : o.playing;
    const n = now.total,
      words = !n
        ? [t("adm.crowd.none")]
        : inGame === n
          ? say(plural("adm.crowd.playing", form(n)), count(n))
          : inGame
            ? say(plural("adm.crowd.some", form(n)), count(n), [count(inGame)])
            : say(plural("adm.crowd.here", form(n)), count(n));
    swap(
      saying,
      h("strong", {}, ...words),
      days && h("span", {}, opened(days.get(iso(Date.now())) ?? 0, days.get(iso(Date.now() - DAY)) ?? 0)),
      n ? h("a", { class: "btn btn--sm", href: "#people/online" }, t("adm.crowd.who")) : null,
    );
    badge("people", now.total, t("adm.menu.online"));
    // the same people as half a minute ago stay as they are, instead of being drawn again
    const all = now.online
      .slice(0, CROWD)
      .map((p) => p.id + p.state)
      .join();
    if (all !== stood) lot.replaceChildren(crowd(now.online));
    stood = all;
  }
  // What somebody has to look at, the most pressing first. Each line says what it means and goes where it is dealt with.
  async function wants() {
    const quiet = (p) => p.catch(() => null);
    const [trouble, relay, agent, door, s, ...others] = await Promise.all([
      quiet(call("/admin/trouble")),
      quiet(call("/admin/relay")),
      quiet(call("/admin/stats-agent")),
      quiet(call("/admin/door")),
      // as few days as it gives, which is this month mostly: a version that was put right leaves the list by itself
      quiet(figures.stats(7)),
      ...waits.map((w) => quiet(w())),
    ]);
    const list = [],
      since = Date.now() - DAY,
      late = (trouble?.trouble ?? []).filter((one) => (one.last ?? one.hour) >= since),
      failed = late.filter((one) => one.kind !== "nightly"),
      n = sum(failed, "n"),
      WHAT = t("adm.todo.failed.go"),
      SWITCHES = t("adm.todo.switches");
    for (const one of late.filter((one) => one.kind === "nightly"))
      list.push([t("adm.todo.nightly", failure(one)), "#service", WHAT]);
    list.push(...limits(o?.pace).map((words) => [words, "#service", t("adm.todo.limits")]));
    if (n) {
      const most = [...failed].sort((a, b) => b.n - a.n)[0].what,
        words = plural("adm.todo.failed", n);
      list.push([t(words, null, about(most)), "#service", WHAT]);
    }
    list.push(...others.filter((w) => w?.n).map((w) => [w.words, w.href, w.go ?? t("adm.todo.look")]));
    if (relay && !relay.on)
      list.push([
        t("adm.todo.relay"),
        "#service",
        SWITCHES,
      ]);
    if (agent && !agent.on) list.push([t("adm.todo.counting"), "#service", SWITCHES]);
    else if (agent && s)
      for (const r of losing(s, agent.off))
        list.push([lost(rated(r), gameName(r.key), reach(s)), "#service", SWITCHES]);
    if (door?.on && door.keys.length === 1)
      list.push([
        t("adm.todo.passkey"),
        "#service/passkeys",
        t("adm.todo.passkey.go"),
      ]);
    if (!trouble)
      list.push([t("adm.todo.unread"), "#service", t("adm.todo.unread.go")]);
    badge("today", list.length);
    swap(
      needs,
      ...(list.length
        ? [
            h(
              "section",
              { class: "card" },
              h("h2", {}, t("adm.todo.title")),
              h(
                "ul",
                {},
                list.map(([words, href, go]) => h("li", {}, h("span", {}, words), h("a", { class: "link", href }, go))),
              ),
            ),
          ]
        : [h("p", { class: "needs__none" }, t("adm.todo.none"))]),
    );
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
        last >= r.day &&
          (all < 50
            ? t("adm.release.ofThose", short(last))
            : t("adm.release.ofAll", count(all), short(last))),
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
      const line = (v) => [
        t("adm.release.wrong", v.key),
        rated(v),
        t("adm.release.starts", count(v.starts), people(v.people)),
      ];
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
        since.of >= 50
          ? t("adm.release.anyOf", ofAll(since.n, since.of))
          : since.of
            ? t("adm.release.any")
            : null,
      ]);
      if (before.of)
        rows.push([
          k === 1 ? t("adm.release.dayBefore") : plural("adm.release.before", k),
          share(before.n, before.of),
          before.of >= 50 && ofAll(before.n, before.of),
        ]);
      if (since.of >= 50 && before.of >= 50) verdict = VERDICT(way);
    }
    release.hidden = false;
    swap(
      release,
      h("p", { class: "release__out" }, out < 1 ? t("adm.release.today") : plural("adm.release.out", out)),
      h("h2", { class: "release__v" }, r.version),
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
    month.replaceChildren(
      h("h2", {}, t("adm.month.title")),
      h(
        "p",
        { class: "bit__about" },
        flow(
          say(
            plural("adm.month.about", form(a / full.length)),
            count(a / full.length),
            change(moved(a, b), count(b / 30)),
          ),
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
  return {
    live: true,
    async open(_, { again } = {}) {
      title(t("adm.tab.today"));
      await live();
      // what needs somebody and how the release does are read again every five minutes, the rest when asked for; each
      // on its own, so one that can't be read leaves the others standing
      if (again && Date.now() - asked < 5 * 60_000) return;
      asked = Date.now();
      await Promise.allSettled([wants(), newest(), ...(again ? [] : [thirty()])]);
    },
  };
}
