// Statistics: five pages over one span of days. Each starts with the answer in a sentence, then shows what it is made
// of. Players and Games come from people who keep statistics; Features, Crashes and PCs from people who help make
// Portal better; how many opened Portal or are new counts every account.
import { bars, spread, stack } from "./_admin-charts.js";
import { compare, crashedPeople, crashKinds, failures, newcomers, owned, since, trouble } from "./_admin-hardware.js";
import { crashes, marks, sum, told, yearDays } from "./_admin-figures.js";
import { statistic } from "./_admin-game.js";
import {
  NOTHING,
  TOO_FEW,
  UNKNOWN,
  and,
  byVersion,
  change,
  choose,
  coming,
  commas,
  count,
  days as inDays,
  LATE,
  SOURCES,
  aside,
  crowdIs,
  enough,
  eachStarts,
  empty,
  facts,
  flow,
  fold,
  form,
  games as inGames,
  gb,
  hours,
  iso,
  lead,
  long,
  maker,
  minutes,
  moved,
  movedShare,
  nice,
  ofAll,
  pair,
  part,
  parts,
  pct,
  people,
  projectOf,
  put,
  range,
  country,
  say,
  seconds,
  secs,
  share,
  sheet,
  short,
  soFar,
  system,
  tally,
  times,
  useGroup,
  used,
  words,
  USES,
  USE_GROUPS,
} from "./_admin-kit.js";
import { h, loader } from "./_dom.js";
import { plural, t } from "./_say.js";
import { javaName } from "./_admin-hardware.js";
import { SAVE, save } from "./_admin-csv.js";

const PAGES = {
  players: t("adm.stats.players"),
  features: t("adm.stats.features"),
  crashes: t("adm.stats.crashes"),
  games: t("adm.col.games"),
  pcs: t("adm.stats.pcs"),
};
const SPANS = [
  [7, inDays(7)],
  [30, inDays(30)],
  [90, inDays(90)],
  ["year", t("adm.stats.year")],
];
// the heads of the lists
const VERSION = t("adm.col.version"),
  LOADER = t("adm.inst.loader"),
  MOD = t("adm.col.mod"),
  TIMES = t("adm.col.times"),
  PEOPLE = t("adm.col.people"),
  BEFORE = t("adm.col.before"),
  SHARE = t("adm.col.share"),
  GAMES = t("adm.col.games"),
  WHAT = t("adm.col.what");
const UNREAD = t("adm.stats.countsUnread"),
  VERSIONS = t("adm.stats.versions"),
  USED = t("adm.feat.title"),
  FROM = t("adm.from"),
  CRASHING = t("adm.crashes.what"),
  SYSTEMS = t("adm.pcs.systems"),
  BACK = t("adm.back.title"),
  MEMORY = t("adm.hw.memory");
// The short links in vercel.json, by what each one is on
const PLACES = {
  ph: "Product Hunt",
  reddit: "Reddit",
  yt: "YouTube",
  hn: "Hacker News",
  itch: "itch.io",
  peerlist: "Peerlist",
  alt: "AlternativeTo",
  blog: t("adm.link.blog"),
  dc: t("adm.link.discord"),
};
const KEEP = t("adm.stats.keep"),
  HELP = t("adm.stats.help");

export function statistics({ call, box, title, figures }) {
  let turn = 0,
    span = 30;
  const to = (page, s = span) => `#statistics/${page}${s === 30 ? "" : `/${s}`}`;
  const nav = h("div", {}),
    spans = h("div", {}),
    whose = h("div", { hidden: true }),
    note = h("p", { class: "bit__about bit__span" }),
    main = h("div", { class: "figures" });
  box.append(h("div", { class: "bar-l" }, nav, spans, whose), note, main);

  async function open([page, asked]) {
    const mine = ++turn;
    page = page in PAGES ? page : "players";
    // a year of a few days is not one yet
    const spansNow = SPANS.filter(([n]) => n !== "year" || yearDays() >= 7);
    span = asked === "year" && spansNow.length === SPANS.length ? "year" : SPANS.some(([n]) => n === Number(asked)) ? Number(asked) : 30;
    title(t("adm.tab.statistics"));
    nav.replaceChildren(
      parts(
        t("adm.tab.statistics"),
        Object.entries(PAGES).map(([key, name]) => [to(key), name]),
        to(page),
      ),
    );
    const csv = h("button", { class: "btn btn--sm", type: "button" }, SAVE);
    csv.addEventListener("click", () => save(main, `portal-${page}-${span}`));
    spans.replaceChildren(
      choose(t("adm.stats.back"), spansNow, span, (s) => (location.hash = to(page, s))),
      csv,
    );
    main.setAttribute("aria-busy", "true");
    let f;
    try {
      f = await figures.span(span, figures.everyone());
      crowdIs(f.now.activeMonth);
      const made = await PAGE[page](f);
      if (mine !== turn) return;
      whose.hidden = !f.s.team;
      if (f.s.team)
        whose.replaceChildren(
          choose(
            t("adm.stats.whose"),
            [
              [false, t("adm.stats.players")],
              [true, t("adm.stats.everyone")],
            ],
            figures.everyone(),
            (on) => {
              figures.everyone(on);
              open([page, String(span)]);
            },
          ),
        );
      // whose days these are: see _admin-figures.js
      const theirs = page in { features: 1, crashes: 1, games: 1 },
        over = range(f.from, f.to);
      note.textContent = flow(
        theirs ? t("adm.stats.spanOwn", over) : t("adm.stats.span", over),
        !theirs && eachStarts(),
        f.before && plural("adm.stats.compared", f.n),
        t("adm.stats.since"),
        f.s.team && (f.s.team.counted ? t("adm.stats.withTeam") : t("adm.stats.withoutTeam", count(f.s.team.people))),
      );
      main.replaceChildren(...made.flat().filter(Boolean));
    } catch (e) {
      if (mine === turn && !main.children.length) main.replaceChildren(empty(t("adm.stats.unread")));
      throw e;
    } finally {
      if (mine === turn) main.removeAttribute("aria-busy");
    }
  }
  const PAGE = {
    async players(f) {
      const [releases, daily, clicks, back] = await Promise.all([
        figures.releases(),
        figures.daily(f.n + f.open.length + 1, figures.everyone()).catch(() => null),
        figures.clicks(f.n + 1).catch(() => null),
        figures.retention().catch(() => null),
      ]);
      const { days, before, now } = f,
        all = [...days, ...f.open],
        played = all.filter((d) => d.day <= f.to || d.plays),
        opened = sum(days, "active"),
        was = before && sum(before, "active"),
        fresh = sum(days, "new"),
        wasNew = before && sum(before, "new"),
        time = sum(days, "seconds"),
        wasTime = before && sum(before, "seconds"),
        clicked = (clicks?.clicks ?? []).slice().sort((a, b) => b.n - a.n),
        day = (field, told) => (d) => ({
          ...{ label: short(d.day), long: long(d.day), value: d[field], open: d.day === iso(Date.now()) },
          text: d.day === iso(Date.now()) ? soFar(told(d[field])) : told(d[field]),
        }),
        aDay = change(moved(opened, was), before && count(was / before.length)),
        inNew = change(moved(fresh, wasNew), before && count(wasNew)),
        inTime = change(
          moved(time, wasTime, { n: sum(days, "plays"), was: before && sum(before, "plays"), slack: f.slack }),
          before && hours(wasTime),
        );
      return [
        lead(
          count(opened / days.length),
          plural("adm.players.lead", Math.round(opened / days.length)),
          ...flow(
            aDay ? put(t("adm.players.opened"), null, aDay) : [t("adm.players.average")],
            inNew
              ? say(plural("adm.players.new", form(fresh)), count(fresh), inNew)
              : say(plural("adm.players.newTime", form(fresh)), count(fresh)),
          ),
        ),
        part(
          t("adm.players.each"),
          t("adm.players.each.about"),
          bars(all.map(day("active", people)), {
            ...{ caption: t("adm.stats.openedBy"), height: 230, marks: marks(releases, all) },
            about: (i) => dayOf(all[i], releases, f.to, to("crashes")),
          }),
        ),
        adoption(f, daily?.days ?? []),
        pair(
          part(
            t("adm.players.fresh"),
            t("adm.players.fresh.about"),
            bars(all.map(day("new", (n) => plural("adm.players.newPeople", n))), {
              ...{ caption: t("adm.players.fresh.caption"), height: 170 },
            }),
          ),
          part(
            t("adm.players.hours"),
            flow(KEEP, t("adm.players.ownDay"), LATE),
            bars(
              played.map((d) => ({
                ...{ label: short(d.day), long: long(d.day), open: d.day > f.to },
                value: Math.round(d.seconds / 3600),
                text: coming(
                  knowsPlayers(d)
                    ? t("adm.players.hoursBy", hours(d.seconds), inGames(d.plays ?? 0), people(d.players))
                    : t("adm.players.hoursIn", hours(d.seconds), inGames(d.plays ?? 0)),
                  d.day > f.to,
                ),
              })),
              { caption: t("adm.players.hours.caption"), height: 170, blocks: false },
            ),
            h(
              "p",
              { class: "bit__about" },
              ...(inTime ? say(t("adm.players.inAll"), hours(time), inTime) : say(t("adm.players.inAllTime"), hours(time))),
            ),
          ),
        ),
        newcomers(f.s),
        downloaded(f.s.downloads),
        comingBack(back?.cohorts ?? []),
        pair(
          part(
            t("adm.people.all"),
            null,
            facts([
              [t("adm.players.accounts"), count(now.accounts)],
              [t("adm.players.week"), count(now.activeWeek)],
              [t("adm.players.month"), count(now.activeMonth)],
              [t("adm.players.keep"), share(now.statsOn, now.accounts), people(now.statsOn)],
              now.helping !== undefined && [t("adm.players.help"), share(now.helping, now.accounts), people(now.helping)],
            ]),
          ),
          part(
            t("adm.players.links"),
            t("adm.players.links.about"),
            clicks
              ? tally(
                  clicked.map((r) => [PLACES[r.link] ?? r.link, r.n]),
                  count,
                  5,
                )
              : empty(UNREAD),
          ),
        ),
        part(
          t("adm.players.countries"),
          flow(HELP, t("adm.players.countries.about")),
          counted(t("adm.col.country"), f, "country", country),
        ),
      ];
    },

    async features(f) {
      const o = await call("/admin/overview").catch(() => null),
        behind = new Map((f.s.behind?.use ?? []).map((r) => [r.key, r.people])),
        rows = (f.top.use ?? []).filter((r) => !aside(r.key)).map((r) => ({ ...r, was: f.was("use", r.key) })),
        found = (f.s.behind?.use ?? []).filter((r) => r.key.startsWith("from.")),
        asked = (key) => (f.top.use ?? []).find((r) => r.key === key)?.n ?? 0,
        blank = (where) => share(asked(`search.none.${where}`), asked(`search.${where}`)),
        // every feature Portal counts has a line: one nobody used is worth knowing about too
        missing = Object.values(USES)
          .flatMap(Object.keys)
          .filter((key) => !rows.some((r) => r.key === key)),
        all = rows.length ? [...rows, ...missing.map((key) => ({ key, n: 0, was: f.was("use", key) }))] : [],
        most = rows.filter((r) => !r.key.startsWith("accent.") && !r.key.startsWith("theme."));
      const grew = rows
        .filter((r) => r.was != null && moved(r.n, r.was, { slack: f.slack }) > 0)
        .sort((a, b) => b.n / (b.was || 1) - a.n / (a.was || 1))[0];
      const unused = and([
        ...missing.slice(0, 2).map((k) => t("adm.quoted", used(k))),
        ...(missing.length > 2 ? [plural("adm.feat.more", missing.length - 2)] : []),
      ]);
      return [
        h(
          "p",
          { class: "saying" },
          ...(most.length
            ? flow(
                say(t("adm.feat.most"), used(most[0].key), times(most[0].n)),
                !missing.length
                  ? say(t("adm.feat.least"), used(most.at(-1).key), times(most.at(-1).n))
                  : span === "year"
                    ? [t("adm.feat.unusedYear", unused)]
                    : [t(plural("adm.feat.unused", f.n), null, unused)],
                grew && say(t("adm.feat.grew"), used(grew.key), count(grew.was), count(grew.n)),
              )
            : [NOTHING]),
        ),
        part(
          USED,
          flow(t("adm.feat.about"), HELP, behind.size && t("adm.feat.counted", since(f.s))),
          sheet({
            label: USED,
            rows: all,
            group: (r) => useGroup(r.key),
            groups: USE_GROUPS,
            cols: [
              { head: t("adm.col.feature"), value: (r) => used(r.key) },
              { head: TIMES, value: (r) => r.n },
              // by whole months, unlike the times beside it: the line above says so
              ...(behind.size
                ? [
                    {
                      head: PEOPLE,
                      value: (r) => behind.get(r.key) ?? 0,
                      // used, and nobody known for it: that was before people were counted
                      show: (r) => (behind.has(r.key) || !r.n ? count(behind.get(r.key) ?? 0) : UNKNOWN),
                    },
                  ]
                : []),
              ...(f.before
                ? [
                    {
                      head: BEFORE,
                      value: (r) => r.was,
                      // more use of Fix it may only be more trouble, so it is neither good nor bad
                      show: (r) =>
                        change(moved(r.n, r.was, { slack: f.slack }), r.was != null ? count(r.was) : null, {
                          better: r.key === "fix.run" ? 0 : 1,
                          short: true,
                        }) ?? "",
                    },
                  ]
                : []),
            ],
          }),
        ),
        f.s.behind &&
          pair(
            part(
              FROM,
              t("adm.from.about", since(f.s)),
              sheet({
                ...{ label: FROM, rows: found, nothing: t("adm.from.none") },
                cols: [
                  { head: t("adm.from.col"), value: (r) => SOURCES[r.key.slice(5)] ?? r.key.slice(5) },
                  { head: t("adm.from.installs"), value: (r) => r.n },
                  { head: PEOPLE, value: (r) => r.people },
                ],
              }),
            ),
            part(
              t("adm.blank"),
              t("adm.blank.about"),
              facts([
                [t("adm.blank.discover"), blank("discover")],
                [t("adm.blank.library"), blank("library")],
              ]),
            ),
          ),
        o &&
          part(
            t("adm.feat.friends"),
            t("adm.feat.friends.about"),
            facts([
              [t("adm.feat.friendships"), count(o.friendships)],
              [t("adm.feat.requests"), count(o.requestsWaiting)],
              [t("adm.feat.invited"), count(o.invitedPlayers)],
              [t("adm.feat.modrinth"), count(o.modrinthLinked)],
            ]),
          ),
      ];
    },

    async crashes(f) {
      const { days, before, s } = f,
        releases = await figures.releases(),
        c = crashes(days),
        b = before && crashes(before),
        shown = [...days, ...f.open].filter((d) => d.day <= f.to || d.plays),
        alone = sum(days, "alone"),
        // the lists reach until now, so what they are a share of does too
        listed = sum([...days, ...f.open], "crashes") + sum([...days, ...f.open], "alone"),
        way = b ? movedShare(c.n, c.of, b.n, b.of) : 0,
        causes = f.top.crashCause ?? [],
        rate = (label, list, name) =>
          sheet({
            label,
            rows: list.map((r) => ({ ...r, of: told(r, r.n) })),
            cols: [
              { head: label, value: name },
              { head: t("adm.inst.crashed"), value: (r) => r.crashes ?? 0 },
              { head: GAMES, value: (r) => r.of },
              {
                head: SHARE,
                value: (r) => (r.of ? r.crashes / r.of : null),
                show: (r) => share(r.crashes, r.of),
              },
            ],
          });
      const blamed = causes[0] && [causes[0].title || causes[0].key, times(causes[0].n)],
        fixed = s.sum.fixTried && share(s.sum.fixed, s.sum.fixTried),
        few = !enough(s.sum.fixTried);
      return [
        !c.of
          ? h("p", { class: "saying" }, sum(days, "plays") ? t("adm.crashes.silent") : t("adm.crashes.none"))
          : lead(
              enough(c.of) ? pct(c.n, c.of) : count(c.n),
              enough(c.of) ? t("adm.crashes.leadShare") : plural("adm.crashes.lead", c.n),
              ...flow(
                b?.of
                  ? say(
                      plural("adm.crashes.ofBefore", form(c.of)),
                      ...[count(c.of), count(c.n), change(way, share(b.n, b.of), { better: -1 })],
                    )
                  : say(plural("adm.crashes.of", form(c.of)), count(c.of), count(c.n)),
                blamed && say(t("adm.crashes.blamed"), ...blamed),
                !fixed
                  ? null
                  : blamed
                    ? say(few ? t("adm.crashes.fixFew") : t("adm.crashes.fix"), fixed)
                    : say(few ? t("adm.crashes.fixFewSince") : t("adm.crashes.fixSince"), fixed),
              ),
            ),
        crashedPeople(s),
        trouble(s),
        part(
          t("adm.crashes.each"),
          flow(HELP, LATE, alone && plural("adm.crashes.alone", alone)),
          bars(
            shown.map((d) => {
              const of = told(d, d.plays),
                late = d.day > f.to;
              return {
                ...{ label: short(d.day), long: long(d.day), open: late },
                value: of || !d.plays ? d.crashes : null,
                text: of
                  ? coming(t(plural("adm.crashes.day", of), null, count(d.crashes)), late)
                  : d.plays
                    ? t("adm.crashes.day.silent")
                    : t("adm.crashes.day.none"),
              };
            }),
            { caption: t("adm.crashes.caption"), marks: marks(releases, shown), about: (i) => dayOf(shown[i], releases, f.to) },
          ),
        ),
        part(
          CRASHING,
          t("adm.crashes.what.about"),
          sheet({
            label: CRASHING,
            nothing: t("adm.crashes.what.none"),
            rows: causes.map((r) => ({ ...r, was: f.was("crashCause", r.key) })),
            href: projectOf,
            cols: [
              { head: MOD, value: (r) => r.title || r.key },
              { head: TIMES, value: (r) => r.n },
              { head: t("adm.col.ofCrashes"), value: (r) => r.n, show: (r) => share(r.n, listed) },
              ...(f.before
                ? [
                    {
                      head: BEFORE,
                      value: (r) => r.was,
                      show: (r) =>
                        change(moved(r.n, r.was, { slack: f.slack }), r.was != null ? count(r.was) : null, { better: -1, short: true }) ??
                        "",
                    },
                  ]
                : []),
            ],
          }),
        ),
        crashKinds(s),
        failures(s),
        compare(s),
        // once the service names enough versions with their loaders above, a second count of them only confuses
        (s.hardware?.game?.rows.length ?? 0) < 3 &&
          pair(
            part(
              t("adm.crashes.byVersion"),
              null,
              rate(VERSION, f.top.version ?? [], (r) => r.key),
            ),
            part(
              t("adm.crashes.byLoader"),
              null,
              rate(LOADER, f.top.loader ?? [], (r) => loader(r.key)),
            ),
          ),
      ];
    },

    async games(f) {
      const { days, before, top } = f,
        time = sum(days, "seconds"),
        was = before && sum(before, "seconds"),
        plays = sum(days, "plays"),
        launch = f.s.sum.launch ?? {},
        packs = [...(top.pack ?? [])].sort((a, b) => b.seconds - a.seconds),
        g = f.s.game ?? {},
        // the lists reach until now. Days from before the service counted players don't say who played their games,
        // and then a share of the players would be made up.
        reach = [...days, ...f.open],
        players = reach.some((d) => d.plays && !knowsPlayers(d)) ? 0 : sum(reach, "players"),
        turned = change(moved(time, was, { n: plays, was: before && sum(before, "plays"), slack: f.slack }), before && hours(was));
      return [
        lead(
          count(time / 3600),
          plural("adm.games.lead", Math.round(time / 3600)),
          ...flow(
            turned
              ? say(plural("adm.games.in", form(plays)), count(plays), turned)
              : say(plural("adm.games.inTime", form(plays)), count(plays)),
            packs[0] && packs[0].n >= 10 && say(t("adm.games.leads"), packs[0].title || packs[0].key, hours(packs[0].seconds)),
          ),
        ),
        part(
          PACKS,
          flow(KEEP, t("adm.games.packs.about")),
          sheet({
            label: PACKS,
            rows: packs,
            href: projectOf,
            cols: [
              { head: t("adm.crash.pack"), value: (r) => r.title || r.key },
              { head: t("adm.col.time"), value: (r) => r.seconds, show: (r) => hours(r.seconds) },
              { head: GAMES, value: (r) => r.n },
              {
                head: t("adm.col.lasts"),
                value: (r) => r.seconds / Math.max(1, r.n),
                show: (r) => (r.n < 10 ? TOO_FEW : minutes(r.seconds / r.n / 60)),
              },
            ],
          }),
        ),
        part(
          t("adm.starts.title"),
          t("adm.starts.about"),
          launch.p50
            ? [
                h("p", { class: "bit__say" }, ...say(t("adm.starts.say"), seconds(launch.p50), seconds(launch.p90))),
                starts(f.s.launch, launch),
              ]
            : empty(NOTHING),
        ),
        part(
          t("adm.kind.mod"),
          flow(players ? t("adm.games.mods.share") : t("adm.games.mods.times"), KEEP),
          sheet({
            label: t("adm.kind.mod"),
            rows: top.mod ?? [],
            href: projectOf,
            cols: [
              { head: MOD, value: (r) => r.title || r.key },
              players
                ? { head: t("adm.col.ofPlayers"), value: (r) => r.n, show: (r) => share(r.n, players) }
                : { head: TIMES, value: (r) => r.n },
              ...(f.before && !players ? [{ head: BEFORE, value: (r) => f.was("mod", r.key), show: (r) => changed(f, "mod", r) }] : []),
            ],
          }),
        ),
        folded(t("adm.games.versions"), () => [
          pair(
            part(
              t("adm.play.versions"),
              null,
              counted(VERSION, f, "version", (k) => k, GAMES),
            ),
            part(t("adm.play.loaders"), null, counted(LOADER, f, "loader", loader, GAMES)),
          ),
        ]),
        folded(t("adm.place.server"), () => [
          h("p", { class: "bit__about" }, t("adm.games.servers.about")),
          counted(t("adm.col.server"), f, "host", (k) => k, GAMES, t("adm.games.servers.none")),
        ]),
        folded(t("adm.games.inside"), () => [
          h("p", { class: "bit__about" }, t("adm.games.inside.about")),
          pair(
            part(t("adm.game.mined"), null, inside(t("adm.col.block"), g.mined)),
            part(t("adm.game.killed"), null, inside(t("adm.col.mob"), g.killed)),
            part(t("adm.games.killedBy"), null, inside(t("adm.col.by"), g.killedBy)),
            part(t("adm.game.crafted"), null, inside(t("adm.col.item"), g.crafted)),
            part(t("adm.game.advancements"), t("adm.games.adv.about"), inside(t("adm.col.advancement"), g.adv)),
            part(t("adm.use.group.rest"), null, inside(WHAT, g.custom, statistic)),
          ),
        ]),
      ];
    },

    async pcs(f) {
      const { top } = f,
        // what people have now, each once; a service from before that only counts opens
        now = owned(f.s),
        // sizes that fewer than five people have are not sent: enough people, and hardly any left out, or no sentence
        sizes = f.s.pcs?.ram,
        tells = now && f.s.pcs.people >= 50 && sizes?.rows.length && sizes.few * 4 <= f.s.pcs.people / 50,
        smaller = (sizes?.rows ?? []).reduce((t, r) => t + (Number(r.key) <= 8 ? r.n : 0), 0),
        all = (list) => (list ?? []).reduce((t, r) => t + r.n, 0),
        ram = (top.ram ?? []).map((r) => ({ gb: Number(r.key), n: r.n })).sort((a, b) => a.gb - b.gb),
        [memory, gpus, systems] = [all(ram), all(top.gpu), all(top.os)],
        little = ram.filter((r) => r.gb <= 8).reduce((t, r) => t + r.n, 0),
        kind = (k) => (/^windows/i.test(k) ? "windows" : /^mac/i.test(k) ? "mac" : "linux"),
        oses = [
          ["linux", t("adm.pcs.linux")],
          ["windows", "Windows"],
          ["mac", "macOS"],
        ],
        daily = t("adm.pcs.daily"),
        less = words(gb(8)),
        makers = part(
          t("adm.pc.gpu"),
          t("adm.pcs.makers.about"),
          tally(
            (top.gpu ?? []).map((r) => [maker(r.key), r.n]),
            (n) => share(n, gpus),
          ),
        ),
        java = part(
          "Java",
          t("adm.pcs.java.about"),
          tally(
            (top.java ?? []).map((r) => [javaName(r.key), r.n]),
            (n) => share(n, all(top.java)),
          ),
        ),
        os = part(
          SYSTEMS,
          null,
          sheet({
            label: SYSTEMS,
            rows: top.os ?? [],
            group: (r) => kind(r.key),
            groups: oses,
            cols: [
              { head: VERSION, value: (r) => system(r.key) },
              { head: SHARE, value: (r) => r.n, show: (r) => share(r.n, systems) },
            ],
          }),
        );
      const MAKES = t("adm.pcs.makes"),
        [by, most] = top.gpu?.[0] ? [maker(top.gpu[0].key), share(top.gpu[0].n, gpus)] : [];
      return [
        h(
          "p",
          { class: "saying" },
          ...(gpus && memory
            ? !now
              ? flow(say(t("adm.pcs.common"), most, by), say(t("adm.pcs.less"), share(little, memory), less))
              : tells
                ? flow(say(t("adm.pcs.lessPeople"), share(smaller, f.s.pcs.people), less), say(MAKES, by, most))
                : flow(say(!enough(gpus) ? t("adm.pcs.makesFew") : MAKES, by, most), say(t("adm.pcs.had"), share(little, memory), less))
            : [NOTHING]),
        ),
        ...(now
          ? [
              h("p", { class: "bit__about" }, HELP),
              h("h2", { class: "over" }, t("adm.pcs.now")),
              h("p", { class: "bit__about" }, plural("adm.pcs.now.about", f.s.pcs.people)),
              ...now,
              h("h2", { class: "over" }, t("adm.pcs.opened")),
              h("p", { class: "bit__about" }, daily),
              pair(os, h("div", {}, makers, java)),
            ]
          : [
              h("p", { class: "bit__about" }, flow(HELP, daily)),
              pair(
                part(
                  MEMORY,
                  null,
                  memory
                    ? bars(
                        ram.map((r) => ({
                          label: gb(r.gb),
                          value: r.n,
                          text: commas([share(r.n, memory), enough(memory) && times(r.n)]),
                        })),
                        { caption: t("adm.hw.ram"), head: MEMORY, height: 200 },
                      )
                    : empty(NOTHING),
                ),
                makers,
              ),
              pair(os, java),
            ]),
      ];
    },
  };
  return { open };
}

const PACKS = t("adm.games.packs");
// whether a day says how many played: not before the service counted them
const knowsPlayers = (d) => d.players > 0;

const changed = (f, list, r) => {
  const was = f.was(list, r.key);
  return change(moved(r.n, was, { slack: f.slack }), was != null ? count(was) : null, { better: 0, short: true }) ?? "";
};
// These lists count a person once a day, so one who comes every day is many; the test goes by people (`visits`).
// One who is new and comes every day moves a share by as much as the span has days, so three of them are no news yet.
// a share moves on its own: when everybody plays more, no country's or mod's share has to
const shifted = (n, of, was, before, { visits, n: days }) =>
  was == null || !before
    ? ""
    : change(
        Math.abs(n - (of * was) / before) <= 3 * days ? "?" : movedShare(n / visits, of / visits, was / visits, before / visits),
        share(was, before),
        { better: 0, short: true },
      );
// Everything known of one day, for the line under a chart. Games are added up the night after.
function dayOf(d, releases, to, crashed) {
  const out = releases.filter((r) => r.day === d.day).map((r) => r.version),
    of = told(d, d.plays),
    n = d.active ?? 0,
    opened = d.day === iso(Date.now()) ? plural("adm.day.openedNow", form(n)) : plural("adm.day.opened", form(n)),
    late = d.day > to;
  return flow(
    h("b", {}, t("adm.day.title", long(d.day))),
    say(opened, count(n), count(d.new ?? 0)),
    // who opened Portal goes by UTC, games by the day it was where they were played
    ...(d.plays
      ? [
          knowsPlayers(d)
            ? say(plural("adm.day.played", form(d.players)), ...[count(d.players), inGames(d.plays), hours(d.seconds)])
            : say(t("adm.day.took"), inGames(d.plays), hours(d.seconds)),
          of ? say(t("adm.day.crashed"), count(d.crashes), count(of)) : [t("adm.day.silent")],
          late && [t("adm.day.more")],
        ]
      : [[late ? t("adm.day.late") : t("adm.day.none")]]),
    out.length && [t(plural("adm.day.out", out.length), null, and([...out].reverse()))],
    // where to go on from here: the newest people first, and what crashed
    d.new && h("a", { class: "link", href: "#people/new" }, t("adm.day.new")),
    d.crashes && crashed && h("a", { class: "link", href: crashed }, CRASHING),
  );
}
// one of the service's lists as it is: a name, how many, what share of all of them, and how that moved. Where a
// person counts once for every day, the counts are nobody's idea of people, so no `unit` leaves only the shares.
function counted(what, f, list, name, unit, nothing) {
  const rows = f.top[list] ?? [],
    all = rows.reduce((t, r) => t + r.n, 0),
    before = f.before ? f.wasAll(list) : 0,
    moves = (r) => {
      const was = f.was(list, r.key);
      if (unit) return changed(f, list, r);
      return shifted(r.n, all, was, before, f);
    };
  return sheet({
    label: what,
    rows,
    nothing,
    limit: 5,
    cols: [
      { head: what, value: (r) => name(r.key) },
      ...(unit ? [{ head: unit, value: (r) => r.n }] : []),
      { head: SHARE, value: (r) => r.n, show: (r) => share(r.n, all) },
      ...(f.before ? [{ head: BEFORE, value: (r) => f.was(list, r.key), show: moves }] : []),
    ],
  });
}
const inside = (what, list, name = nice) =>
  sheet({
    label: what,
    rows: list ?? [],
    limit: 5,
    cols: [
      { head: what, value: (r) => name(r.key) },
      { head: TIMES, value: (r) => r.n },
    ],
  });
function folded(title, build) {
  const d = fold(title);
  d.addEventListener("toggle", () => d.open && d.children.length === 1 && d.append(...build()));
  return d;
}

// Launch times arrive in steps of a quarter of a second, each named by where it starts. Shown two seconds at a time.
function starts(list, { p50, p90 }) {
  const WIDE = 2000,
    LAST = 30,
    bins = Array.from({ length: LAST + 1 }, () => 0),
    all = list.reduce((t, b) => t + b.n, 0);
  for (const b of list) bins[Math.min(LAST, Math.floor(b.ms / WIDE))] += b.n;
  const at = (ms) => Math.min(LAST + 0.5, ms / WIDE);
  return spread(
    bins.map((n, i) => ({
      n,
      label: i === LAST ? t("adm.starts.last", secs(count(60))) : secs(count(i * 2)),
      long: i === LAST ? t("adm.starts.longest") : t(plural("adm.starts.range", i * 2 + 2), null, count(i * 2)),
      text: commas([inGames(n), enough(all) && pct(n, all)]),
    })),
    {
      ...{ caption: t("adm.starts.caption"), head: t("adm.col.time") },
      marks: [
        { at: at(p50), label: t("adm.starts.half") },
        { at: at(p90), label: t("adm.starts.nine") },
      ],
    },
  );
}

// How often Portal was downloaded, as GitHub counts it. An installer is somebody new or on another PC; the zips are
// mostly what launchers fetch to update themselves.
function downloaded(d) {
  if (!d?.releases?.length) return null;
  const kind = (f) => (/\.appimage$/i.test(f.file) ? "linux" : /setup|install|\.(dmg|msix)$/i.test(f.file) ? "setup" : "other"),
    of = (r, which) => r.files.filter((f) => kind(f) === which).reduce((n, f) => n + f.total, 0),
    rows = [...d.releases].sort((a, b) => byVersion(a.tag, b.tag)),
    title = t("adm.down");
  return part(
    title,
    t("adm.down.about", long(d.since)),
    sheet({
      ...{ label: title, rows, sort: 0 },
      cols: [
        { head: VERSION, value: (r) => r.tag },
        { head: t("adm.down.installers"), value: (r) => of(r, "setup") },
        { head: t("adm.down.linux"), value: (r) => of(r, "linux") },
        { head: t("adm.down.rest"), value: (r) => of(r, "other") },
      ],
    }),
  );
}

// Who is on which launcher, day by day: the newest in the accent, the ones before it quieter
function adoption(f, daily) {
  // versions are told as Portal is opened, so every day before the one that is running is whole
  const whole = [...f.days, ...f.open].filter((d) => d.day < iso(Date.now())),
    rows = daily.filter((d) => d.metric === "version" && whole.some((w) => w.day === d.day)),
    title = VERSIONS;
  if (!rows.length) return part(title, null, empty(NOTHING));
  const versions = [...new Set(rows.map((r) => r.item))].sort(byVersion),
    newest = versions.slice(0, 3),
    older = versions.length > 3,
    // every older one together has no version of its own
    ids = [...(older ? [null] : []), ...newest.slice().reverse()],
    series = ids.map((v) => v ?? t("adm.stats.older")),
    days = whole.map((d) => {
      const of = rows.filter((r) => r.day === d.day);
      return {
        ...{ label: short(d.day), long: long(d.day) },
        parts: ids.map((v) =>
          sum(
            of.filter((r) => (v === null ? !newest.includes(r.item) : r.item === v)),
            "n",
          ),
        ),
      };
    }),
    last = days.findLast((d) => d.parts.some(Boolean)),
    all = last.parts.reduce((a, n) => a + n, 0);
  return part(
    title,
    t("adm.stats.versions.about"),
    h(
      "p",
      { class: "bit__say" },
      ...say(!enough(all) ? t("adm.stats.hadFew") : t("adm.stats.had"), ...[share(last.parts.at(-1), all), newest[0], last.label]),
    ),
    h("ul", { class: "legend" }, series.map((v, i) => h("li", {}, h("i", { class: `s${series.length - 1 - i}` }), v)).reverse()),
    stack(days, series, { caption: VERSIONS }),
  );
}

// Of the people who joined in a week, how many were back later: a square for each person while they can be counted
function comingBack(cohorts) {
  const WHEN = [
      ["1", t("adm.back.week1")],
      ["7", t("adm.back.week2")],
      ["30", t("adm.back.month")],
      ["90", t("adm.back.months")],
    ],
    // each is a week long: it starts 1, 7, 30 or 90 days after somebody joined
    LATER = {
      1: (n) => plural("adm.back.say1", n),
      7: (n) => plural("adm.back.say7", n),
      30: (n) => plural("adm.back.say30", n),
      90: (n) => plural("adm.back.say90", n),
    };
  const list = [...cohorts].reverse().filter((c) => c.size),
    saying = h("p", { class: "bit__say" }),
    rows = h("ol", { class: "weeks" }),
    foot = h("div", { class: "sheet__foot" });
  if (!list.length) return part(BACK, null, empty(t("adm.back.nobody")));
  let when = "7",
    whole = false;
  const draw = () => {
    const over = list.filter((c) => c.kept[when] != null),
      size = sum(over, "size"),
      kept = over.reduce((a, c) => a + c.kept[when], 0);
    saying.replaceChildren(
      ...(over.length ? say(LATER[when](form(size)), count(size), short(over.at(-1).week), share(kept, size)) : [t("adm.back.early")]),
    );
    rows.replaceChildren(
      ...(whole ? list : list.slice(0, 8)).map((c) => {
        const k = c.kept[when],
          many_ = c.size > 50;
        return h(
          "li",
          {},
          h("span", { class: "weeks__when" }, t("adm.back.weekOf", short(c.week))),
          h(
            "span",
            { class: "weeks__who", "aria-hidden": "true" },
            ...(many_
              ? [h("span", { class: "meter" }, h("i", { style: `width:${((k ?? 0) / c.size) * 100}%` }))]
              : Array.from({ length: c.size }, (_, i) => h("i", { class: k != null && i < k ? "is-back" : k == null ? "is-soon" : null }))),
          ),
          h(
            "span",
            { class: "weeks__n" },
            k == null ? plural("adm.back.tooEarly", c.size) : many_ ? t("adm.of", pct(k, c.size), count(c.size)) : ofAll(k, c.size),
          ),
        );
      }),
    );
    const b = h("button", { class: "link", type: "button" }, whole ? t("adm.back.fewer") : plural("adm.back.all", list.length));
    b.addEventListener("click", () => {
      whole = !whole;
      draw();
      foot.firstChild?.focus({ preventScroll: true });
    });
    foot.replaceChildren(...(list.length > 8 ? [b] : []));
  };
  draw();
  return part(
    BACK,
    flow(t("adm.back.about"), KEEP),
    choose(t("adm.back.when"), WHEN, when, (w) => ((when = w), draw())),
    saying,
    rows,
    foot,
  );
}
