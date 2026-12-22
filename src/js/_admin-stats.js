// Statistics: five pages over one span of days. Each starts with the answer in a sentence, then shows what it is made
// of. Players and Games come from people who keep statistics; Features, Crashes and PCs from people who help make
// Portal better; how many opened Portal or are new counts every account.
import { bars, spread, stack } from "./_admin-charts.js";
import { crashes, marks, sum, told } from "./_admin-figures.js";
import {
  byVersion,
  change,
  choose,
  count,
  empty,
  facts,
  fold,
  hours,
  iso,
  lead,
  long,
  maker,
  many,
  moved,
  movedShare,
  nice,
  pair,
  part,
  parts,
  pct,
  people,
  projectOf,
  region,
  say,
  seconds,
  share,
  sheet,
  short,
  system,
  tally,
  useGroup,
  used,
  words,
  USES,
} from "./_admin-kit.js";
import { h, loader } from "./_dom.js";

const PAGES = { players: "Players", features: "Features", crashes: "Crashes", games: "Games", pcs: "PCs" };
const SPANS = [
  [7, "7 days"],
  [30, "30 days"],
  [90, "90 days"],
  ["year", "This year"],
];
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
const KEEP = "From people who keep statistics.",
  HELP = "From people who help make Portal better.";

export function statistics({ call, box, title, figures }) {
  let turn = 0,
    span = 30;
  const to = (page, s = span) => `#statistics/${page}${s === 30 ? "" : `/${s}`}`;
  const nav = h("div", {}),
    spans = h("div", {}),
    note = h("p", { class: "bit__about" }),
    main = h("div", { class: "figures" });
  box.append(h("div", { class: "bar-l" }, nav, spans), note, main);

  async function open([page, asked]) {
    const t = ++turn;
    page = page in PAGES ? page : "players";
    span = asked === "year" ? "year" : SPANS.some(([n]) => n === Number(asked)) ? Number(asked) : 30;
    title("Statistics");
    nav.replaceChildren(
      parts(
        "Statistics",
        Object.entries(PAGES).map(([key, name]) => [to(key), name]),
        to(page),
      ),
    );
    spans.replaceChildren(choose("How far back", SPANS, span, (s) => (location.hash = to(page, s))));
    main.setAttribute("aria-busy", "true");
    let f;
    try {
      f = await figures.span(span);
      const made = await PAGE[page](f);
      if (t !== turn) return;
      note.textContent = `${short(f.from)} to ${short(f.to)}, full days only.${f.before ? ` Compared with the ${many(f.n, "day")} before.` : ""}`;
      main.replaceChildren(...made.flat().filter(Boolean));
    } catch (e) {
      if (t === turn && !main.children.length) main.replaceChildren(empty("The statistics could not be read just now."));
      throw e;
    } finally {
      if (t === turn) main.removeAttribute("aria-busy");
    }
  }
  const PAGE = {
    async players(f) {
      const [releases, clicks, back] = await Promise.all([
        figures.releases(),
        figures.clicks(f.n + 1).catch(() => null),
        figures.retention().catch(() => null),
      ]);
      const { days, before, now } = f,
        all = [...days, ...f.open],
        opened = sum(days, "active"),
        was = before && sum(before, "active"),
        fresh = sum(days, "new"),
        wasNew = before && sum(before, "new"),
        time = sum(days, "seconds"),
        wasTime = before && sum(before, "seconds"),
        clicked = (clicks?.clicks ?? []).slice().sort((a, b) => b.n - a.n),
        day = (field, told) => (d) => ({
          ...{ label: short(d.day), long: long(d.day), value: d[field], open: f.open.includes(d) },
          text: `${told(d[field])}${d.day === iso(Date.now()) ? " so far" : ""}`,
        });
      return [
        lead(
          count(opened / days.length),
          "people a day",
          ...say`opened Portal, `,
          change(moved(opened, was), before && count(was / before.length)) ?? "on average",
          ...say`. ${count(fresh)} ${words(fresh === 1 ? "is" : "are")} new, `,
          change(moved(fresh, wasNew), before && count(wasNew)) ?? "in this time",
          ".",
        ),
        part(
          "Opened Portal each day",
          "Every account, whether they played or not.",
          bars(all.map(day("active", people)), { caption: "People who opened Portal", height: 230, marks: marks(releases, all) }),
        ),
        pair(
          part(
            "New each day",
            "First sign-ins.",
            bars(all.map(day("new", (n) => many(n, "new person", "new people"))), { caption: "New people", height: 170 }),
          ),
          part(
            "Hours played each day",
            KEEP,
            bars(
              days.map((d) => ({
                label: short(d.day),
                long: long(d.day),
                value: Math.round(d.seconds / 3600),
                text: `${hours(d.seconds)} in ${many(d.plays ?? 0, "game")}`,
              })),
              { caption: "Hours played", height: 170, blocks: false },
            ),
            h(
              "p",
              { class: "bit__about" },
              ...say`${hours(time)} in all, `,
              change(moved(time, wasTime, { n: sum(days, "plays"), was: before && sum(before, "plays") }), before && hours(wasTime)) ??
                "in this time",
              ".",
            ),
          ),
        ),
        comingBack(back?.cohorts ?? []),
        pair(
          part(
            "Everybody",
            null,
            facts([
              ["Accounts", count(now.accounts)],
              ["Opened Portal in the last 24 hours", count(now.activeDay)],
              ["In the last 7 days", count(now.activeWeek)],
              ["In the last 30 days", count(now.activeMonth)],
              ["Keep statistics", share(now.statsOn, now.accounts), `${count(now.statsOn)} people`],
              now.helping !== undefined && ["Help make Portal better", share(now.helping, now.accounts), `${count(now.helping)} people`],
            ]),
          ),
          part(
            "Where visitors came from",
            "Clicks on the short links, like portallauncher.com/ph. Nothing about who.",
            clicks
              ? tally(
                  clicked.map((r) => [PLACES[r.link] ?? r.link, r.n]),
                  count,
                )
              : empty("The counts could not be read just now."),
          ),
        ),
        part("Countries", "Where people sign in from, counted once a day for each person.", counted("Country", f, "country", region)),
      ];
    },

    async features(f) {
      const o = await call("/admin/overview").catch(() => null),
        rows = (f.top.use ?? []).map((r) => ({ ...r, was: f.was("use", r.key) })),
        groups = [...Object.keys(USES), "Everything else"],
        // every feature Portal counts has a line: one nobody used is worth knowing about too
        missing = Object.values(USES)
          .flatMap(Object.keys)
          .filter((key) => !rows.some((r) => r.key === key)),
        all = rows.length ? [...rows, ...missing.map((key) => ({ key, n: 0, was: null }))] : [],
        most = rows.filter((r) => !r.key.startsWith("accent.") && !r.key.startsWith("theme."));
      const grew = rows.filter((r) => r.was != null && moved(r.n, r.was) > 0).sort((a, b) => b.n / (b.was || 1) - a.n / (a.was || 1))[0];
      return [
        h(
          "p",
          { class: "saying" },
          ...(most.length
            ? [
                ...say`${used(most[0].key)} is used most, ${many(most[0].n, "time")}. `,
                ...(missing.length
                  ? say`Nobody has used ${words(
                      missing
                        .slice(0, 2)
                        .map((k) => `“${used(k)}”`)
                        .join(missing.length > 2 ? ", " : " or "),
                    )}${words(missing.length > 2 ? ` and ${count(missing.length - 2)} more` : "")}. `
                  : say`${used(most.at(-1).key)} is used least, ${many(most.at(-1).n, "time")}. `),
                ...(grew ? say`${used(grew.key)} grew the most, from ${count(grew.was)} to ${count(grew.n)}.` : []),
              ]
            : ["Nothing counted yet."]),
        ),
        part(
          "What people use",
          `Times used. ${HELP}`,
          sheet({
            label: "What people use",
            rows: all,
            group: (r) => useGroup(r.key),
            groups,
            cols: [
              { head: "Feature", value: (r) => used(r.key) },
              { head: "Times", value: (r) => r.n },
              ...(f.before
                ? [
                    {
                      head: "Change",
                      value: (r) => (r.was == null ? null : r.n - r.was),
                      show: (r) => change(moved(r.n, r.was), r.was != null ? count(r.was) : null, { short: true }) ?? "",
                    },
                  ]
                : []),
            ],
          }),
        ),
        o &&
          part(
            "Friends right now",
            "Every account.",
            facts([
              ["Friendships", count(o.friendships)],
              ["Requests waiting for an answer", count(o.requestsWaiting)],
              ["Invited, and not here yet", count(o.invitedPlayers)],
              ["Have Modrinth connected", count(o.modrinthLinked)],
            ]),
          ),
      ];
    },

    async crashes(f) {
      const { days, before, s } = f,
        [releases, daily] = await Promise.all([figures.releases(), figures.daily(f.n + f.open.length + 1).catch(() => null)]),
        c = crashes(days),
        b = before && crashes(before),
        alone = sum(days, "alone"),
        way = b ? movedShare(c.n, c.of, b.n, b.of) : 0,
        causes = f.top.crashCause ?? [],
        launch = s.sum.launch ?? {},
        rate = (label, list, name) =>
          sheet({
            label,
            rows: list.map((r) => ({ ...r, of: told(r, r.n) })),
            cols: [
              { head: label, value: name },
              { head: "Crashed", value: (r) => r.crashes ?? 0 },
              { head: "Games", value: (r) => r.of },
              {
                head: "Share",
                value: (r) => (r.of ? r.crashes / r.of : null),
                show: (r) => (r.of ? (r.of < 50 ? "Too few to say" : pct(r.crashes, r.of)) : "Not known"),
              },
            ],
          });
      return [
        lead(
          c.of >= 50 ? pct(c.n, c.of) : count(c.n),
          c.of >= 50 ? "of games crashed" : c.n === 1 ? "game crashed" : "games crashed",
          ...say`${count(c.n)} of ${count(c.of)} games`,
          ...(b?.of ? [", ", change(way, share(b.n, b.of), { better: -1 })] : []),
          ". ",
          ...(causes[0] ? say`${causes[0].title || causes[0].key} is blamed most, ${many(causes[0].n, "time")}. ` : []),
          ...(s.sum.fixTried
            ? say`Fix it worked ${share(s.sum.fixed, s.sum.fixTried)}${words(s.sum.fixTried < 50 ? " times" : " of the time")}.`
            : []),
        ),
        part(
          "Crashes each day",
          `${HELP}${alone ? ` ${many(alone, "more crash", "more crashes")} came from people who keep no statistics, and ${alone === 1 ? "is" : "are"} not in the share.` : ""}`,
          bars(
            days.map((d) => {
              const of = told(d, d.plays);
              return {
                label: short(d.day),
                long: long(d.day),
                value: of || !d.plays ? d.crashes : null,
                text: of ? `${count(d.crashes)} of ${many(of, "game")}` : d.plays ? "Nobody who played says how it ended" : "No games",
              };
            }),
            { caption: "Games that crashed", marks: marks(releases, days) },
          ),
        ),
        part(
          "What crashes",
          "The mod a crash report blamed, when Portal could tell.",
          sheet({
            label: "What crashes",
            nothing: "Nothing was blamed for a crash.",
            rows: causes.map((r) => ({ ...r, was: f.was("crashCause", r.key) })),
            href: projectOf,
            cols: [
              { head: "Mod", value: (r) => r.title || r.key },
              { head: "Times", value: (r) => r.n },
              { head: "Of all crashes", value: (r) => r.n, show: (r) => share(r.n, c.n + alone) },
              ...(f.before
                ? [
                    {
                      head: "Change",
                      value: (r) => (r.was == null ? null : r.n - r.was),
                      show: (r) => change(moved(r.n, r.was), r.was != null ? count(r.was) : null, { better: -1, short: true }) ?? "",
                    },
                  ]
                : []),
            ],
          }),
        ),
        pair(
          part(
            "By Minecraft version",
            null,
            rate("Version", f.top.version ?? [], (r) => r.key),
          ),
          part(
            "By mod loader",
            null,
            rate("Loader", f.top.loader ?? [], (r) => loader(r.key)),
          ),
        ),
        ...hardware(s),
        part(
          "How long games take to start",
          "From pressing Play to the game's window.",
          launch.p50
            ? [
                h(
                  "p",
                  { class: "bit__say" },
                  ...say`Half start within ${seconds(launch.p50)}. One in ten takes longer than ${seconds(launch.p90)}.`,
                ),
                starts(s.launch, launch),
              ]
            : empty("Nothing counted yet."),
        ),
        adoption(f, daily?.days ?? []),
      ];
    },

    async games(f) {
      const { days, before, top } = f,
        time = sum(days, "seconds"),
        was = before && sum(before, "seconds"),
        plays = sum(days, "plays"),
        opened = sum(days, "active"),
        packs = [...(top.pack ?? [])].sort((a, b) => b.seconds - a.seconds),
        g = f.s.game ?? {};
      return [
        lead(
          count(time / 3600),
          "hours played",
          ...say`in ${many(plays, "game")}, `,
          change(moved(time, was, { n: plays, was: before && sum(before, "plays") }), before && hours(was)) ?? "in this time",
          ". ",
          ...(packs[0] && packs[0].n >= 10 ? say`${packs[0].title || packs[0].key} leads the packs with ${hours(packs[0].seconds)}.` : []),
        ),
        part(
          "Packs",
          `${KEEP} Packs made by hand in the launcher are left out.`,
          sheet({
            label: "Packs",
            rows: packs,
            href: projectOf,
            cols: [
              { head: "Pack", value: (r) => r.title || r.key },
              { head: "Time", value: (r) => r.seconds, show: (r) => hours(r.seconds) },
              { head: "Games", value: (r) => r.n },
              {
                head: "A game lasts",
                value: (r) => r.seconds / Math.max(1, r.n),
                show: (r) => (r.n < 10 ? "Too few to say" : `${count(r.seconds / r.n / 60)} min`),
              },
            ],
          }),
        ),
        part(
          "Mods",
          "Of the people who opened Portal on a day, how many had it loaded.",
          sheet({
            label: "Mods",
            rows: top.mod ?? [],
            href: projectOf,
            cols: [
              { head: "Mod", value: (r) => r.title || r.key },
              { head: "Share", value: (r) => r.n, show: (r) => share(r.n, opened) },
              ...(f.before
                ? [
                    {
                      head: "Change",
                      value: (r) => delta(f, "mod", r),
                      show: (r) => shifted(r.n, opened, f.was("mod", r.key), sum(f.before, "active")),
                    },
                  ]
                : []),
            ],
          }),
        ),
        pair(
          part(
            "Minecraft versions",
            null,
            counted("Version", f, "version", (k) => k, "Games"),
          ),
          part("Mod loaders", null, counted("Loader", f, "loader", loader, "Games")),
        ),
        part(
          "Servers",
          "Games that joined a public server. One is named once 3 people have played there.",
          counted("Server", f, "host", (k) => k, "Games", "Nobody joined a public server."),
        ),
        folded("Inside the game", () => [
          h("p", { class: "bit__about" }, "Minecraft's own counts, every world and player together."),
          pair(
            part("Blocks mined", null, inside("Block", g.mined)),
            part("Mobs defeated", null, inside("Mob", g.killed)),
            part("What defeats players", null, inside("By", g.killedBy)),
            part("Things crafted", null, inside("Item", g.crafted)),
            part("Advancements", "How often each was made.", inside("Advancement", g.adv)),
            part("Everything else", null, inside("What", g.custom)),
          ),
        ]),
      ];
    },

    async pcs(f) {
      const { top } = f,
        ram = (top.ram ?? []).map((r) => ({ gb: Number(r.key), n: r.n })).sort((a, b) => a.gb - b.gb),
        all = (list) => (list ?? []).reduce((t, r) => t + r.n, 0),
        [memory, gpus, systems] = [all(ram), all(top.gpu), all(top.os)],
        little = ram.filter((r) => r.gb <= 8).reduce((t, r) => t + r.n, 0),
        kind = (k) => (/^windows/i.test(k) ? "Windows" : /^mac/i.test(k) ? "macOS" : "Linux and others");
      const oses = [...new Set((top.os ?? []).map((r) => kind(r.key)))].sort();
      return [
        h(
          "p",
          { class: "saying" },
          ...(gpus && memory
            ? say`${share(top.gpu[0].n, gpus)} have ${maker(top.gpu[0].key)} graphics, the most common. ${share(little, memory)} have 8 GB of memory or less.`
            : ["Nothing counted yet."]),
        ),
        h("p", { class: "bit__about" }, `${HELP} Each person is counted once for every day they opened Portal.`),
        ...["cpu", "gpuName"]
          .filter((k) => top[k]?.length)
          .map((k) =>
            part(
              k === "cpu" ? "Processors" : "Graphics cards",
              null,
              counted("Name", f, k, (x) => x),
            ),
          ),
        pair(
          part(
            "Memory",
            null,
            memory
              ? bars(
                  ram.map((r) => ({
                    label: `${r.gb} GB`,
                    value: r.n,
                    text: `${share(r.n, memory)}${memory < 50 ? "" : `, ${count(r.n)} times`}`,
                  })),
                  { caption: "Memory in the PC", head: "Memory", height: 200 },
                )
              : empty("Nothing counted yet."),
          ),
          part(
            "Graphics",
            "Who made the card.",
            tally(
              (top.gpu ?? []).map((r) => [maker(r.key), r.n]),
              (n) => share(n, gpus),
            ),
          ),
        ),
        pair(
          part(
            "Systems",
            null,
            sheet({
              label: "Systems",
              rows: top.os ?? [],
              group: (r) => kind(r.key),
              groups: oses,
              cols: [
                { head: "Version", value: (r) => system(r.key) },
                { head: "Share", value: (r) => r.n, show: (r) => share(r.n, systems) },
              ],
            }),
          ),
          part(
            "Java",
            "What games were started with.",
            tally(
              (top.java ?? []).map((r) => [`Java ${r.key}`, r.n]),
              (n) => share(n, all(top.java)),
            ),
          ),
        ),
      ];
    },
  };
  return { open };
}

const delta = (f, list, r) => {
  const was = f.was(list, r.key);
  return was == null ? null : r.n - was;
};
const changed = (f, list, r) => {
  const was = f.was(list, r.key);
  return change(moved(r.n, was), was != null ? count(was) : null, { better: 0, short: true }) ?? "";
};
// a share moves on its own: when everybody plays more, no country's or mod's share has to
const shifted = (n, of, was, before) =>
  was == null || !before ? "" : change(movedShare(n, of, was, before), share(was, before), { better: 0, short: true });
// one of the service's lists as it is: a name, how many, what share of all of them, and how that moved. Where a
// person counts once for every day, the counts are nobody's idea of people, so no `unit` leaves only the shares.
function counted(what, f, list, name, unit, nothing) {
  const rows = f.top[list] ?? [],
    all = rows.reduce((t, r) => t + r.n, 0),
    before = f.before ? f.wasAll(list) : 0,
    moves = (r) => {
      const was = f.was(list, r.key);
      if (unit) return changed(f, list, r);
      return shifted(r.n, all, was, before);
    };
  return sheet({
    label: what,
    rows,
    nothing,
    cols: [
      { head: what, value: (r) => name(r.key) },
      ...(unit ? [{ head: unit, value: (r) => r.n }] : []),
      { head: "Share", value: (r) => r.n, show: (r) => share(r.n, all) },
      ...(f.before ? [{ head: "Change", value: (r) => delta(f, list, r), show: moves }] : []),
    ],
  });
}
const inside = (what, list) =>
  sheet({
    label: what,
    rows: list ?? [],
    limit: 5,
    cols: [
      { head: what, value: (r) => nice(r.key) },
      { head: "Times", value: (r) => r.n },
    ],
  });
function folded(title, build) {
  const d = fold(title);
  d.addEventListener("toggle", () => d.open && d.children.length === 1 && d.append(...build()));
  return d;
}

// Crashes and start times by the PC they happened on, once the service counts them: `hardware: {gpu, cpu}`, each
// [{key, n, told, crashes, p50}].
function hardware(s) {
  return [
    ["gpu", "By graphics card"],
    ["cpu", "By processor"],
  ]
    .filter(([k]) => s.hardware?.[k]?.length)
    .map(([k, title]) =>
      part(
        title,
        null,
        sheet({
          label: title,
          rows: s.hardware[k],
          cols: [
            { head: k === "gpu" ? "Card" : "Processor", value: (r) => r.key },
            { head: "Crashed", value: (r) => r.crashes ?? 0 },
            { head: "Games", value: (r) => told(r, r.n) },
            {
              head: "Share",
              value: (r) => (told(r, r.n) ? r.crashes / told(r, r.n) : null),
              show: (r) => (told(r, r.n) < 50 ? "Too few to say" : pct(r.crashes, told(r, r.n))),
            },
            { head: "Half start within", value: (r) => r.p50 ?? null, show: (r) => (r.p50 ? seconds(r.p50) : "Not counted") },
          ],
        }),
      ),
    );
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
      label: i === LAST ? "60 s +" : `${i * 2} s`,
      long: i === LAST ? "A minute or longer" : `${i * 2} to ${i * 2 + 2} seconds`,
      text: `${many(n, "game")}${all >= 50 ? `, ${pct(n, all)}` : ""}`,
    })),
    {
      ...{ caption: "Games by how long they took to start", head: "Time" },
      marks: [
        { at: at(p50), label: "Half are open" },
        { at: at(p90), label: "Nine in ten are open" },
      ],
    },
  );
}

// Who is on which launcher, day by day: the newest in the accent, the ones before it quieter
function adoption(f, daily) {
  const rows = daily.filter((d) => d.metric === "version" && d.day >= f.from && d.day <= f.to),
    title = "Launcher versions";
  if (!rows.length) return part(title, null, empty("Nothing counted yet."));
  const versions = [...new Set(rows.map((r) => r.item))].sort(byVersion),
    newest = versions.slice(0, 3),
    older = versions.length > 3,
    series = [...(older ? ["Older"] : []), ...newest.slice().reverse()],
    days = f.days.map((d) => {
      const of = rows.filter((r) => r.day === d.day);
      return {
        ...{ label: short(d.day), long: long(d.day) },
        parts: series.map((v) =>
          of.filter((r) => (v === "Older" && older ? !newest.includes(r.item) : r.item === v)).reduce((t, r) => t + r.n, 0),
        ),
      };
    }),
    last = days.findLast((d) => d.parts.some(Boolean)),
    all = last.parts.reduce((t, n) => t + n, 0);
  return part(
    title,
    "How many opened Portal with each one.",
    h(
      "p",
      { class: "bit__say" },
      ...say`${share(last.parts.at(-1), all)}${words(all < 50 ? " people" : " of people")} had ${newest[0]} on ${last.label}.`,
    ),
    h("ul", { class: "legend" }, series.map((v, i) => h("li", {}, h("i", { class: `s${series.length - 1 - i}` }), v)).reverse()),
    stack(days, series, { caption: "Launcher versions" }),
  );
}

// Of the people who joined in a week, how many were back later: a square for each person while they can be counted
function comingBack(cohorts) {
  const WHEN = [
      ["1", "A day"],
      ["7", "A week"],
      ["30", "A month"],
      ["90", "Three months"],
    ],
    LATER = { 1: "a day", 7: "a week", 30: "a month", 90: "three months" };
  const list = [...cohorts].reverse().filter((c) => c.size),
    saying = h("p", { class: "bit__say" }),
    rows = h("ol", { class: "weeks" }),
    foot = h("div", { class: "sheet__foot" });
  if (!list.length) return part("Coming back", null, empty("Nobody has signed in yet."));
  let when = "7",
    whole = false;
  const draw = () => {
    const over = list.filter((c) => c.kept[when] != null),
      size = sum(over, "size"),
      kept = over.reduce((t, c) => t + c.kept[when], 0);
    saying.replaceChildren(
      ...(over.length
        ? say`Of ${people(size)} who joined since ${short(over.at(-1).week)}, ${share(kept, size)} played again ${words(LATER[when])} later.`
        : ["Too early to say. That much time has not passed for any week yet."]),
    );
    rows.replaceChildren(
      ...(whole ? list : list.slice(0, 8)).map((c) => {
        const k = c.kept[when],
          many_ = c.size > 50;
        return h(
          "li",
          {},
          h("span", { class: "weeks__when" }, `Week of ${short(c.week)}`),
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
            k == null
              ? `${count(c.size)} joined, too early`
              : many_
                ? `${pct(k, c.size)} of ${count(c.size)}`
                : `${count(k)} of ${count(c.size)}`,
          ),
        );
      }),
    );
    const b = h("button", { class: "link", type: "button" }, whole ? "Show fewer weeks" : `Show all ${count(list.length)} weeks`);
    b.addEventListener("click", () => {
      whole = !whole;
      draw();
      foot.firstChild?.focus({ preventScroll: true });
    });
    foot.replaceChildren(...(list.length > 8 ? [b] : []));
  };
  draw();
  return part(
    "Coming back",
    `People who joined in the same week, and how many of them played again later. ${KEEP}`,
    choose("How much later", WHEN, when, (w) => ((when = w), draw())),
    saying,
    rows,
    foot,
  );
}
