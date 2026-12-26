// Answers for service routes the demo service does not have yet, in the shape portal-stats-plan.md gives them.
// Only `node build.mjs --serve --demo` asks this; nothing here reaches dist.
// The numbers are made up but hang together: every day, top list and player is drawn from one seeded roll.

const DAY = 864e5;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
}
const hash = (str) => [...str].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const pick = (r, list) => list[Math.floor(r() * list.length)];
const weighted = (r, list) => {
  const all = list.reduce((s, x) => s + x[1], 0);
  let at = r() * all;
  for (const x of list) if ((at -= x[1]) < 0) return x[0];
  return list.at(-1)[0];
};

const PACKS = [
  ["modrinth:1KVo5zza", "Fabulously Optimized", 30],
  ["modrinth:Jkb29YJU", "Cobblemon Official Modpack", 18],
  ["curseforge:715572", "All the Mods 9", 14],
  ["modrinth:shFhR8Vx", "Better MC [FABRIC]", 11],
  ["curseforge:466901", "Prominence II", 7],
  ["modrinth:BYfVnHa7", "Simply Optimized", 9],
  ["curseforge:520914", "Create: Above and Beyond", 5],
  ["curseforge:711537", "Vault Hunters 3rd Edition", 4],
  ["modrinth:lz3ryGPQ", "Additive", 6],
  ["curseforge:285109", "RLCraft", 3],
  ["", "", 40],
];
const MODS = [
  ["modrinth:AANobbMI", "Sodium", 62],
  ["modrinth:P7dR8mSH", "Fabric API", 60],
  ["modrinth:YL57xq9U", "Iris Shaders", 48],
  ["modrinth:gvQqBUqZ", "Lithium", 44],
  ["modrinth:mOgUt4GM", "Mod Menu", 40],
  ["modrinth:NNAgCjsB", "Entity Culling", 33],
  ["modrinth:uXXizFIs", "FerriteCore", 31],
  ["modrinth:1bokaNcj", "Xaero's Minimap", 27],
  ["curseforge:238222", "Just Enough Items", 26],
  ["modrinth:nvQzSEkH", "Jade", 22],
  ["modrinth:LNytGWDc", "Create", 19],
  ["modrinth:EsAfCjCV", "AppleSkin", 18],
  ["modrinth:uCdwusMi", "Distant Horizons", 15],
  ["modrinth:9eGKb6K1", "Simple Voice Chat", 14],
  ["modrinth:MPCX6s5C", "Cobblemon", 12],
  ["modrinth:R2OftAxM", "Farmer's Delight", 10],
];
const VERSIONS = [
  ["1.21.11", 26],
  ["1.21.10", 12],
  ["1.21.1", 22],
  ["1.20.1", 24],
  ["1.21.4", 8],
  ["1.19.2", 4],
  ["1.16.5", 3],
  ["1.12.2", 3],
  ["1.8.9", 2],
];
const LOADERS = [
  ["fabric", 46],
  ["neoforge", 17],
  ["forge", 19],
  ["quilt", 3],
  ["", 15],
];
const HOSTS = [
  ["mc.hypixel.net", 30],
  ["play.cubecraft.net", 9],
  ["2b2t.org", 3],
  ["play.wynncraft.com", 6],
  ["mc.complex.gg", 5],
  ["", 47],
];
const USES = [
  ["discover.open", 90],
  ["pack.install", 30],
  ["mod.update", 55],
  ["discover.install", 40],
  ["wardrobe.skin", 22],
  ["friends.join", 14],
  ["friends.add", 9],
  ["import.done", 7],
  ["share.pack", 6],
  ["fix.run", 8],
  ["sync.on", 5],
  ["search.used", 84],
  ["search.discover", 60],
  ["search.none.discover", 7],
  ["search.library", 24],
  ["search.none.library", 5],
  ["friends.open", 31],
  ["profile.open", 17],
  ["stats.open", 12],
  ["collection.open", 11],
  ["review.write", 2],
  ["theme.light", 4],
  ["accent.cherry", 3],
];
const CAUSES = [
  ["modrinth:uCdwusMi", "Distant Horizons", 9],
  ["modrinth:YL57xq9U", "Iris Shaders", 7],
  ["curseforge:238222", "Just Enough Items", 3],
  ["modrinth:LNytGWDc", "Create", 4],
  ["", "", 14],
];
const COUNTRIES = [
  ["US", 34],
  ["GB", 9],
  ["DE", 8],
  ["BR", 7],
  ["CA", 5],
  ["FR", 5],
  ["PL", 4],
  ["AU", 3],
  ["NL", 3],
  ["SE", 2],
];
const SETUP = {
  launcher: [
    ["2.0.2", 52],
    ["2.0.1", 30],
    ["2.0.0", 12],
    ["1.9.4", 6],
  ],
  os: [
    ["windows 11", 71],
    ["windows 10", 29],
  ],
  ram: [
    ["8", 18],
    ["16", 46],
    ["32", 27],
    ["64", 6],
    ["4", 3],
  ],
  gpu: [
    ["nvidia", 58],
    ["amd", 21],
    ["intel", 20],
    ["other", 1],
  ],
  java: [
    ["21", 64],
    ["17", 27],
    ["8", 9],
  ],
};

const CARDS = [
  ["NVIDIA GeForce RTX 3060", 141],
  ["NVIDIA GeForce RTX 4060", 122],
  ["NVIDIA GeForce GTX 1650", 87],
  ["AMD Radeon RX 6600", 71],
  ["Intel UHD Graphics 620", 58],
  ["Apple M2", 33],
  ["AMD Radeon RX 580", 27],
];
const CHIPS = [
  ["AMD Ryzen 5 5600X", 118],
  ["Intel Core i5-12400F", 109],
  ["AMD Ryzen 7 5800X", 84],
  ["Intel Core i7-9750H", 51],
  ["AMD Ryzen 7 7800X3D", 49],
  ["Apple M2", 33],
];
const rows2 = (list) => list.map(([key, n]) => ({ key, n }));
// people, share that crashed, seconds to start; the last ones too few to say
const hard = (list, few = 0) => ({
  rows: list.map(([key, people, rate, seconds, starts = people * 14]) => ({
    key,
    people,
    starts,
    // the crashes of one person come together
    hit: Math.round(people * (1 - (1 - (rate ?? 0) / 100) ** ((starts / people) * 0.6))),
    rate,
    seconds,
  })),
  few,
});
// starts during which the whole PC went off
const off = (list, down) => ({ ...list, rows: list.rows.map((r) => ({ ...r, down: down[r.key] ?? 0 })) });
// frames a second, and in the slow moments; launchers measure it since the version that asks the service for downloads
const ran = (list, frames) => ({
  ...list,
  rows: list.rows.map((r) => ({ ...r, fps: frames[r.key]?.[0] ?? null, low: frames[r.key]?.[1] ?? null })),
});
const BEHIND = {
  use: [
    ...[
      ["fail.install.network", 61, 38],
      ["fail.install.missing", 24, 19],
      ["fail.install.blocked", 18, 16],
      ["fail.install.full", 6, 4],
    ],
    ...[
      ["fail.update.network", 22, 17],
      ["fail.update.version", 9, 8],
      ["fail.import.damaged", 4, 4],
      ["fail.signin.expired", 41, 29],
    ],
    ...[
      ["fail.join.network", 13, 9],
      ["fail.join.version", 5, 5],
    ],
    ...[
      ["from.search", 910, 402],
      ["from.front", 688, 371],
      ["from.browse", 505, 260],
      ["from.home", 212, 140],
      ["from.collection", 164, 97],
    ],
    ...[
      ["from.related", 71, 40],
      ["from.favorites", 22, 13],
      ["from.link", 19, 15],
    ],
    ...[
      ["discover.open", 4120, 1210],
      ["discover.install", 1890, 804],
      ["search.used", 3840, 1022],
      ["search.discover", 2740, 911],
      ["friends.open", 1400, 498],
    ],
    ...[
      ["stats.open", 540, 301],
      ["wardrobe.skin", 990, 377],
      ["pack.install", 1380, 690],
      ["mod.update", 2510, 702],
    ],
  ].map(([key, n, people]) => ({ key, n, people })),
  crash: [
    ["mixin", 88, 61],
    ["dependency", 74, 52],
    ["memory", 51, 33],
    ["driver", 29, 21],
    ["mismatch", 24, 19],
    ["unknown", 90, 57],
  ].map(([key, n, people]) => ({ key, n, people })),
};
const DOWNLOADS = [
  ["2.3.2", 1210, 3322],
  ["2.3.1", 840, 2904],
  ["2.2.0", 2210, 5100],
].map(([tag, setup, update]) => ({
  ...{ tag, total: setup + update + Math.round(setup / 5) },
  files: [
    { file: `PortalLauncher-Setup-${tag}.exe`, total: setup, span: Math.round(setup / 3) },
    { file: `PortalLauncher-Linux-x86_64-${tag}.AppImage`, total: Math.round(setup / 5), span: Math.round(setup / 15) },
    { file: `PortalLauncher-Windows-MSVC-${tag}.zip`, total: update, span: Math.round(update / 3) },
  ],
}));
const HARDWARE = {
  pack: ran(
    {
      few: 212,
      rows: hard([
        ["modrinth:1KVo5zza", 164, 2.4, 14],
        ["modrinth:5FFgwNNP", 131, 2.9, 17],
        ["curseforge:925200", 77, 6.1, 96],
      ]).rows.map((r, i) => ({
        ...r,
        title: ["Fabulously Optimized", "Cobblemon Official", "All the Mods 10"][i],
      })),
    },
    { "modrinth:1KVo5zza": [212, 118], "modrinth:5FFgwNNP": [121, 64], "curseforge:925200": [61, 22] },
  ),
  gpu: ran(
    off(
      hard(
        [
          ["NVIDIA GeForce RTX 3060", 141, 2.8, 13],
          ["NVIDIA GeForce RTX 4060", 122, 2.5, 11],
          ["NVIDIA GeForce GTX 1650", 87, 3.4, 19],
          ["AMD Radeon RX 6600", 71, 3.1, 14],
          ["Intel UHD Graphics 620", 58, 9.6, 41],
          ["Apple M2", 33, 2.1, 12],
          ["AMD Radeon RX 580", 6, null, null, 44],
        ],
        61,
      ),
      { "Intel UHD Graphics 620": 3, "NVIDIA GeForce RTX 4060": 1 },
    ),
    {
      "NVIDIA GeForce RTX 3060": [164, 88],
      "NVIDIA GeForce RTX 4060": [181, 97],
      "NVIDIA GeForce GTX 1650": [92, 41],
      "Intel UHD Graphics 620": [38, 14],
    },
  ),
  cpu: hard(
    [
      ["AMD Ryzen 5 5600X", 118, 2.7, 13],
      ["Intel Core i5-12400F", 109, 3, 12],
      ["AMD Ryzen 7 5800X", 84, 2.9, 12],
      ["Intel Core i7-9750H", 51, 5.2, 27],
    ],
    74,
  ),
  game: hard(
    [
      ["1.21.1 fabric", 402, 2.2, 11],
      ["1.20.1 forge", 377, 5.9, 48],
      ["1.21.1 neoforge", 214, 4.1, 39],
      ["26.1 vanilla", 160, 1.1, 8],
      ["1.12.2 forge", 61, 8.9, 55],
      ["1.7.10 forge", 19, 6.6, 33],
    ],
    22,
  ),
  os: hard([
    ["windows", 1604, 3.4, 18],
    ["linux", 171, 2.9, 16],
    ["macos", 137, 3.8, 15],
  ]),
  java: hard([
    ["21", 1201, 3, 15],
    ["17", 644, 4.4, 31],
    ["8", 84, 7.0, 52],
  ]),
  ram: hard([
    ["16", 902, 3.4, 18],
    ["32", 611, 2.6, 14],
    ["8", 274, 6.8, 37],
  ]),
  memory: hard([
    ["4", 720, 4.1, 21],
    ["6", 512, 3, 19],
    ["8", 402, 2.8, 22],
    ["2", 77, 8.8, 25],
  ]),
  // which Java the game ran on, with what it ran
  javaGame: hard([
    ["21 1.21.1 fabric", 398, 2.1, 11],
    ["17 1.20.1 forge", 369, 5.7, 48],
    ["8 1.12.2 forge", 61, 8.9, 55],
  ]),
  launcher: hard(
    [
      ["2.2.0", 612, 3.1, 15],
      ["2.1.2", 1180, 4.2, 18],
      ["2.1.1", 240, 4.6, 19],
    ],
    3,
  ),
  server: {
    rows: [
      ["1.21.1 fabric", 201, 98.7],
      ["1.20.1 forge", 166, 97.2],
      ["1.12.2 forge", 24, 61.4],
    ].map(([key, people, rate]) => ({ key, people, starts: people * 9, hit: Math.round((people * 9 * rate) / 100), rate, seconds: null })),
    few: 4,
  },
};

// everybody the demo knows, each in one of the states a person can be in: played, never played, has not said yes
function account(id) {
  const kind = hash(id) % 4,
    ago = (d) => Date.now() - d * DAY,
    yes = kind !== 2;
  const pc = {
    tag: "a",
    launcher: "2.3.0",
    osBuild: "Windows 11 25H2",
    ramGb: 32,
    cores: 8,
    gpu: "nvidia",
    displays: 2,
    scale: 1.25,
    country: "DE",
    updated: ago(1),
    cpu: kind === 3 ? "" : "AMD Ryzen 7 5800X",
    gpus: kind === 3 ? [] : [{ name: "NVIDIA GeForce RTX 3080", used: true }, { name: "AMD Radeon Graphics" }],
    steps: kind === 1 ? { instance: ago(1), play: ago(1), stopped: "java" } : { instance: ago(40), play: ago(40), up: ago(40) },
  };
  return {
    account: { id, prefs: { stats: true, help: yes, names: yes ? (kind === 3 ? null : true) : null } },
    devices: [
      { device: "Windows PC", created: ago(20), used: ago(0.1), pc: yes ? pc : null },
      ...(kind === 0 ? [{ device: "Linux PC", created: ago(9), used: ago(3), pc: null }] : []),
    ],
    vault: { counted: { plays: kind === 1 ? 0 : 60 } },
  };
}

function admin(days, everyone) {
  const to = Date.now() - (Date.now() % DAY),
    r = rng(7 + days),
    rows = [];
  for (let i = days - 1; i >= 0; i--) {
    const t = to - i * DAY,
      wd = new Date(t).getUTCDay(),
      growth = 1 + (days - i) / (days * 4),
      weekend = wd === 0 || wd === 6 ? 1.35 : 1,
      active = Math.round((300 + r() * 60) * growth * weekend),
      plays = Math.round(active * (1.6 + r() * 0.5));
    rows.push({
      day: iso(t),
      active,
      new: Math.round((14 + r() * 10) * growth * (wd === 6 ? 1.5 : 1)),
      // whoever was active and also played; not known before the service counted them
      players: i > 24 ? null : Math.round(active * 0.72),
      plays,
      seconds: Math.round(plays * (3400 + r() * 1400)),
      // two in three help make Portal better: only their games say whether they crashed
      // (and on one day nobody's did)
      told: i === 9 ? 0 : Math.round(plays * 0.66),
      crashes: i === 9 ? 0 : Math.round(plays * 0.66 * (0.028 + r() * 0.02)),
      alone: r() > 0.7 ? 1 : 0,
    });
  }
  const sum = (k) => rows.reduce((s, d) => s + d[k], 0),
    plays = sum("plays"),
    seconds = sum("seconds"),
    crashes = sum("crashes"),
    share = (list, total, extra = () => ({})) => {
      const all = list.reduce((s, x) => s + x.at(-1), 0);
      return list
        .filter((x) => x[0])
        .map((x) => ({ key: x[0], ...(x.length > 2 ? { title: x[1] } : {}), n: Math.round((total * x.at(-1)) / all), ...extra(x) }))
        .sort((a, b) => b.n - a.n);
    };
  const playerDays = sum("active");
  const fixTried = Math.round(crashes * 0.41);
  return {
    from: rows[0].day,
    to: rows.at(-1).day,
    now: { accounts: 4127, statsOn: 3391, helping: 2714, activeDay: rows.at(-1).active, activeWeek: 1384, activeMonth: 2462 },
    days: rows,
    sum: {
      seconds,
      plays,
      crashes,
      told: sum("told"),
      alone: sum("alone"),
      fixTried,
      fixed: Math.round(fixTried * 0.78),
      newAccounts: sum("new"),
      playerDays,
      launch: { p50: 11800, p90: 31400 },
    },
    top: {
      pack: share(PACKS, plays, (x) => ({ seconds: Math.round((seconds * x[2]) / 147) })),
      mod: share(MODS, playerDays * 2.2),
      version: share(VERSIONS, plays, (x) => ({
        told: Math.round((plays * x[1] * 0.66) / 104),
        crashes: Math.round(((plays * x[1] * 0.66) / 104) * (x[0] < "1.17" ? 0.06 : 0.032)),
      })),
      loader: share(LOADERS, plays, (x) => ({
        // nobody who plays on Quilt says
        told: x[0] === "quilt" ? 0 : Math.round((plays * x[1] * 0.66) / 100),
        crashes: x[0] === "quilt" ? 0 : Math.round(((plays * x[1] * 0.66) / 100) * (x[0] === "forge" ? 0.055 : 0.03)),
      })),
      crashCause: share(CAUSES, crashes),
      host: share(HOSTS, Math.round(plays * 0.31)),
      use: share(USES, playerDays * 1.9),
      country: share(COUNTRIES, playerDays),
      ...Object.fromEntries(Object.entries(SETUP).map(([k, list]) => [k, share(list, playerDays)])),
    },
    hardware: HARDWARE,
    team: { counted: everyone, people: everyone ? null : 6 },
    wrong: { people: 1804, hit: 311, times: 742, most: 48 },
    behind: BEHIND,
    downloads: { since: iso(Date.now() - 6 * DAY), releases: DOWNLOADS },
    hardwareSince: `${rows[0].day.slice(0, 7)}-01`,
    pcs: {
      people: 1912,
      gpu: { rows: rows2(CARDS), few: 61 },
      cpu: { rows: rows2(CHIPS), few: 74 },
      ram: { rows: rows2(SETUP.ram).map((r) => ({ ...r, n: r.n * 19 })), few: 3 },
    },
    start: { signedIn: 412, instance: 371, play: 338, up: 311, stopped: { java: 4, download: 9, crash: 7, account: 3, cancelled: 4 } },
    launch: [4, 8, 12, 16, 20, 30, 45, 60, 90].map((s, i) => ({
      ms: s * 1000,
      n: Math.round(plays * [0.04, 0.17, 0.27, 0.19, 0.11, 0.11, 0.06, 0.03, 0.02][i]),
    })),
  };
}

function retention() {
  const r = rng(11),
    now = Date.now(),
    monday = now - (((new Date(now).getUTCDay() + 6) % 7) * DAY + (now % DAY));
  return {
    cohorts: Array.from({ length: 12 }, (_, i) => {
      const week = monday - (11 - i) * 7 * DAY,
        size = Math.round(95 + r() * 60 + i * 9),
        age = (now - week) / DAY,
        kept = (d, base) => (age >= d + 7 ? Math.round(size * (base + r() * 0.06)) : null);
      return { week: iso(week), size, kept: { 1: kept(1, 0.62), 7: kept(7, 0.41), 30: kept(30, 0.29), 90: kept(90, 0.21) } };
    }),
  };
}

function player(id, year) {
  const r = rng(hash(id) + year),
    start = Date.UTC(year, 0, 1),
    last = Math.min(Date.now(), Date.UTC(year + 1, 0, 1)),
    days = [],
    hours = Array.from({ length: 7 }, () => Array(24).fill(0)),
    months = Array.from({ length: 12 }, () => ({ seconds: 0, plays: 0 })),
    packs = new Map(),
    versions = new Map(),
    loaders = new Map(),
    crashes = [];
  const mine = [0, 1, 2].map(() => PACKS[Math.floor(r() * 8)]);
  let plays = 0,
    seconds = 0,
    longest = 0,
    first = null,
    lastPlay = null;
  for (let t = start; t < last; t += DAY) {
    if (r() > 0.55) continue;
    const n = r() > 0.8 ? 2 : 1;
    let daySec = 0;
    for (let k = 0; k < n; k++) {
      const s = Math.round(900 + r() * 9000),
        p = pick(r, mine),
        v = weighted(r, VERSIONS),
        l = weighted(r, LOADERS),
        hr = 15 + Math.floor(r() * 9),
        at = t + hr * 36e5,
        wd = (new Date(at).getUTCDay() + 6) % 7,
        m = new Date(at).getUTCMonth();
      plays++;
      seconds += s;
      daySec += s;
      longest = Math.max(longest, s);
      hours[wd][hr % 24] += s;
      months[m].seconds += s;
      months[m].plays++;
      const name = p[1] || "My world";
      first ??= { start: at, pack: name, minecraft: v };
      lastPlay = { start: at, pack: name, minecraft: v };
      for (const [map, key] of [
        [packs, name],
        [versions, v],
        [loaders, l],
      ]) {
        const e = map.get(key) ?? { name: key, seconds: 0, plays: 0 };
        e.seconds += s;
        e.plays++;
        map.set(key, e);
      }
      if (r() < 0.04) {
        const c = weighted(
          r,
          CAUSES.map((x) => [x, x[2]]),
        );
        crashes.push({
          start: at,
          pack: name,
          minecraft: v,
          loader: l,
          code: pick(r, [1, -1, -805306369]),
          cause: c[0],
          causeTitle: c[1],
          fixed: r() < 0.7,
        });
      }
    }
    days.push({ day: iso(t), seconds: daySec, plays: n });
  }
  const top = (m) => [...m.values()].sort((a, b) => b.seconds - a.seconds);
  // every third player does not help make Portal better: nothing says that a game of theirs crashed
  const helps = hash(id) % 3 !== 0;
  if (!helps) crashes.length = 0;
  return {
    year,
    plays,
    seconds,
    crashes: crashes.length,
    ended: { closed: helps ? plays - crashes.length : 0, crashed: crashes.length, killed: 0, lost: 0 },
    longest,
    first,
    last: lastPlay,
    streak: { days: 6, from: iso(start + 40 * DAY), to: iso(start + 45 * DAY) },
    days,
    hours,
    months,
    packs: top(packs),
    versions: top(versions),
    loaders: top(loaders),
    admin: {
      country: weighted(r, COUNTRIES),
      setup: {
        launcher: weighted(r, SETUP.launcher),
        osBuild: pick(r, ["Windows 11 24H2", "Windows 11 25H2", "Windows 10 22H2"]),
        ramGb: Number(weighted(r, SETUP.ram)),
        cores: pick(r, [6, 8, 12, 16]),
        gpu: weighted(r, SETUP.gpu),
        java: Number(weighted(r, SETUP.java)),
        displays: pick(r, [1, 1, 2]),
        scale: pick(r, [1, 1.25, 1.5]),
      },
      instances: mine.map((p, i) => ({
        instance: (hash(id + i) >>> 0).toString(16).padStart(8, "0"),
        pack: p[1] || "My world",
        title: p[1] || "",
        site: p[0].split(":")[0] || "",
        project: p[0].split(":")[1] || "",
        minecraft: weighted(r, VERSIONS),
        loader: weighted(r, LOADERS),
        loaderVersion: "0.16.10",
        mods: Math.round(10 + r() * 240),
        shader: r() > 0.5 ? "Complementary Reimagined" : "",
        created: start + Math.round(r() * 200) * DAY,
        updated: last - Math.round(r() * 30) * DAY,
        played: {
          seconds: Math.round(p.seconds ?? 90000 / (i + 1)),
          plays: 40 - i * 9,
          crashes: i ? 1 : 3,
          fixed: 1,
          launchMs: 14200 + i * 6100,
          memoryMb: 6144,
          last: Date.now() - (i * 6 + 1) * DAY,
          hosts: i ? [] : [{ host: "mc.hypixel.net", plays: 5 }],
        },
        modList: ["Sodium", "Lithium", "Iris Shaders", "Fabric API", "Mod Menu", "Jade"].map((t) => ({
          key: `modrinth:${t.toLowerCase()}`,
          version: "",
          title: t,
        })),
      })),
      uses: Object.fromEntries(USES.map(([k, w]) => [k, Math.round(w * r() * 2)]).filter(([, n]) => n)),
      crashes: crashes.slice(-20).reverse(),
    },
  };
}

// method and path after /api; the answer as [status, body], or null to ask the demo service
export function ahead(method, path) {
  if (method !== "GET") return null;
  const u = new URL(path, "http://x");
  if (u.pathname === "/admin/stats")
    return [200, admin(Math.min(366, Math.max(7, Number(u.searchParams.get("days")) || 30)), u.searchParams.has("team"))];
  if (u.pathname === "/admin/stats/retention") return [200, retention()];
  const m = u.pathname.match(/^\/admin\/users\/([\w-]+)\/stats\/(\d{4})$/);
  if (m)
    return hash(m[1]) % 4 === 1
      ? [404, { error: "empty", message: "This player keeps no play statistics." }]
      : [200, player(m[1], Number(m[2]))];
  const one = u.pathname.match(/^\/admin\/users\/([\w-]+)$/);
  if (one) return [200, account(one[1])];
  if (u.pathname === "/admin/stats-agent") return [200, { on: true, off: ["forge 1.12.2"], switch: true, env: true }];
  return null;
}
