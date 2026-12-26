// What Discover lists in the pictures: made-up packs with Portal's own art, never anybody's real ones. It answers the
// way Modrinth does, on this PC only; run.mjs points the launcher at it when PORTAL_CONTENT_STANDIN names it.
//   node tools/capture/discover.mjs <folder with the pictures> <fixture> [port]
//   UPDATES=1  the mods of Cherry Valley SMP have newer versions (mods.mjs); without it nothing is new
// The names were looked up and belong to no pack on Modrinth. No numbers here say anything about a real project: the
// mods Marlow's own pack is made of are only named, so Discover can say what a pack has in common with it.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { mods, projectOf } from "./mods.mjs";
import { wordsOf } from "./words.mjs";

const [art, fixture] = process.argv.slice(2, 4).map((p) => resolve(p)),
  { language, hashes } = JSON.parse(readFileSync(join(fixture, "site-mods.json"), "utf8")),
  words = wordsOf(language),
  port = Number(process.argv[4] ?? 8893),
  base = `http://127.0.0.1:${port}`,
  DAY = 86400_000;
// slug, picture, name, by, kinds, loader, minecraft, days old, downloads, followers, where its icon is cropped from
const packs = [
  [
    "amber-ridge",
    "autumn-morning",
    "Amber Ridge",
    "Halden Mills",
    ["adventure", "multiplayer"],
    "fabric",
    "1.21.1",
    410,
    184200,
    1960,
    [0.72, 0.62],
  ],
  [
    "the-long-harvest",
    "village-evening",
    "The Long Harvest",
    "Oatfield",
    ["adventure", "quests"],
    "fabric",
    "1.21.1",
    300,
    96400,
    1210,
    [0.27, 0.6],
  ],
  [
    "tidewater-reef",
    "glowing-reef",
    "Tidewater Reef",
    "Low Lantern",
    ["adventure", "lightweight"],
    "fabric",
    "1.21.1",
    34,
    21800,
    412,
    [0.76, 0.42],
  ],
  ["deep-winter", "snow-peaks", "Deep Winter", "Norrland", ["challenging", "adventure"], "fabric", "1.21.1", 520, 41300, 903, [0.57, 0.4]],
  [
    "brasswick",
    "brass-works",
    "Brasswick",
    "Cogsworth & Daughters",
    ["technology", "multiplayer"],
    "neoforge",
    "1.21.1",
    260,
    152700,
    1740,
    [0.78, 0.36],
  ],
  [
    "wick-and-willow",
    "cherry-spring",
    "Wick & Willow",
    "Tilly Marsh",
    ["lightweight", "adventure"],
    "fabric",
    "1.21.1",
    21,
    12900,
    288,
    [0.7, 0.4],
  ],
  [
    "glowmoss-hollow",
    "blue-fungus",
    "Glowmoss Hollow",
    "Underleaf",
    ["magic", "adventure"],
    "fabric",
    "1.21.1",
    47,
    18400,
    351,
    [0.52, 0.34],
  ],
  ["canyon-post", "red-canyon", "Canyon Post", "Dustline", ["adventure", "quests"], "fabric", "1.21.1", 62, 26100, 397, [0.66, 0.3]],
  [
    "sandlight",
    "desert-night",
    "Sandlight",
    "Kestrel Row",
    ["adventure", "multiplayer"],
    "fabric",
    "1.21.1",
    380,
    37600,
    811,
    [0.66, 0.42],
  ],
  ["nightwood", "hollow-woods", "Nightwood", "Pale Birch", ["challenging", "combat"], "fabric", "1.21.1", 440, 44900, 870, [0.82, 0.68]],
  [
    "emberfall-crossing",
    "ember-hall",
    "Emberfall Crossing",
    "Red Lantern Guild",
    ["combat", "challenging"],
    "forge",
    "1.20.1",
    350,
    88300,
    1105,
    [0.35, 0.55],
  ],
  ["violet-deep", "amethyst-cave", "Violet Deep", "Underleaf", ["magic", "adventure"], "fabric", "1.21.1", 29, 9700, 243, [0.85, 0.7]],
  [
    "lanternlight",
    "river-dusk",
    "Lanternlight",
    "Stillwater",
    ["lightweight", "adventure"],
    "fabric",
    "1.21.1",
    610,
    29800,
    742,
    [0.78, 0.6],
  ],
  [
    "quiet-valley",
    "plains",
    "Quiet Valley",
    "Halden Mills",
    ["lightweight", "optimization"],
    "fabric",
    "1.21.1",
    700,
    91500,
    1140,
    [0.8, 0.3],
  ],
  ["fernhollow", "village", "Fernhollow", "Oatfield", ["quests", "multiplayer"], "fabric", "1.21.1", 330, 33200, 690, [0.8, 0.5]],
];
const now = Date.now(),
  iso = (days) => new Date(now - days * DAY).toISOString(),
  pic = (file) => ({
    url: `${base}/pic/${file}`,
    raw_url: `${base}/full/${file}`,
    featured: true,
    title: "",
    description: "",
    created: iso(30),
    ordering: 0,
  });
const hits = packs.map(([slug, file, title, author, kinds, loader, version, old, downloads, follows]) => ({
  project_id: "Site" + slug.replaceAll("-", "").slice(0, 4),
  project_type: "modpack",
  slug,
  title,
  author,
  author_id: "by" + author.replace(/\W/g, "").slice(0, 6),
  description: words.packs[slug],
  categories: [...kinds, loader],
  display_categories: kinds,
  versions: [version],
  downloads,
  follows,
  icon_url: `${base}/icon/${slug}`,
  date_created: iso(old),
  date_modified: iso(2 + (old % 9)),
  latest_version: "",
  license: "ARR",
  client_side: "required",
  server_side: "optional",
  gallery: [`${base}/pic/${file}`],
  featured_gallery: `${base}/pic/${file}`,
  color: null,
}));
const project = (h) => ({
  ...h,
  id: h.project_id,
  project_id: undefined,
  followers: h.follows,
  loaders: [h.categories.at(-1)],
  game_versions: h.versions,
  published: h.date_created,
  updated: h.date_modified,
  body: h.description,
  gallery: [pic(packs.find((p) => p[0] === h.slug)[1])],
  versions: [],
  status: "approved",
  license: { id: "ARR", name: "" },
});
// Only what says something about a pack; the rest of its mods are libraries and speed.
const says = { waystones: ["adventure", "transportation"], "farmers-delight": ["food"], terralith: ["worldgen"] },
  own = Object.entries(mods).map(([slug, [title]]) => ({
    project_id: projectOf(slug),
    project_type: "mod",
    slug,
    title,
    author: "",
    description: words.mods[slug],
    categories: says[slug] ?? ["library"],
    versions: ["1.21.1"],
    downloads: 1,
    follows: 1,
    icon_url: "",
    gallery: [],
    date_created: iso(900),
    date_modified: iso(20),
  })),
  shares = Object.fromEntries(own.filter((m) => says[m.slug]).map((m) => [m.project_id, m.slug]));
// Which of Marlow's telling mods each pack has.
const carry = {
  "amber-ridge": "wft",
  "the-long-harvest": "wf",
  sandlight: "wt",
  lanternlight: "ft",
  fernhollow: "wf",
  "deep-winter": "wt",
};

function search(q) {
  const facets = JSON.parse(q.get("facets") || "[]").flat(),
    has = (start) => facets.filter((f) => f.startsWith(start)).map((f) => f.slice(start.length)),
    limit = Number(q.get("limit") ?? 20),
    offset = Number(q.get("offset") ?? 0);
  let rows;
  const ids = has("project_id:"),
    needs = has("dependency_project_ids:");
  if (ids.length) rows = [...own, ...hits].filter((h) => ids.includes(h.project_id));
  else if (!facets.some((f) => /^project_types?:modpack$/.test(f))) rows = [];
  else {
    rows = hits.filter((h) => needs.every((id) => shares[id] && carry[h.slug]?.includes(shares[id][0])));
    if (needs.length === 1) return { hits: rows.slice(0, limit), offset, limit, total_hits: 40 + rows.length };
    const after = has("created_timestamp>")[0],
      most = has("downloads<")[0],
      kind = has("categories:").filter((k) => !["fabric", "forge", "quilt", "neoforge"].includes(k));
    if (after) rows = rows.filter((h) => Date.parse(h.date_created) / 1000 > Number(after));
    if (most) rows = rows.filter((h) => h.downloads < Number(most));
    rows = rows.filter((h) => kind.every((k) => h.categories.includes(k)));
    const text = (q.get("query") ?? "").toLowerCase();
    if (text) rows = rows.filter((h) => h.title.toLowerCase().includes(text));
    const by = q.get("index") === "follows" ? "follows" : "downloads";
    rows = [...rows].sort((a, b) => b[by] - a[by]);
  }
  return { hits: rows.slice(offset, offset + limit), offset, limit, total_hits: rows.length };
}
const file = (name) =>
  ["jpg", "png"]
    .map((e) => join(art, `${name}.${e}`))
    .find((f) => {
      try {
        readFileSync(f);
        return true;
      } catch {
        return false;
      }
    });
const made = {};
async function picture(kind, name) {
  if (kind !== "icon")
    return (made[kind + name] ??= await sharp(file(name))
      .resize(kind === "full" ? 1920 : 960)
      .jpeg({ quality: 95 })
      .toBuffer());
  const p = packs.find((one) => one[0] === name);
  if (made[name]) return made[name];
  const src = file(p[1]),
    m = await sharp(src).metadata(),
    side = Math.round(m.height * 0.42),
    at = p[10],
    clamp = (v, max) => Math.max(0, Math.min(max, Math.round(v)));
  return (made[name] = await sharp(src)
    .extract({
      left: clamp(m.width * at[0] - side / 2, m.width - side),
      top: clamp(m.height * at[1] - side / 2, m.height - side),
      width: side,
      height: side,
    })
    .resize(256)
    .jpeg({ quality: 95 })
    .toBuffer());
}
const body = async (req) => {
  const parts = [];
  for await (const part of req) parts.push(part);
  return Buffer.concat(parts).toString() || "{}";
};
// A version of a mod: the one that is there, or the newer one.
const build = (slug, hash, newest) => {
  const [title, had, next] = mods[slug],
    newer = newest && next,
    number = newer || had,
    file = `${slug}-${number}.jar`;
  return {
    id: `${projectOf(slug)}-${number}`,
    project_id: projectOf(slug),
    name: `${title} ${number}`,
    version_number: number,
    version_type: "release",
    status: "listed",
    date_published: iso(newer ? 2 : 60),
    game_versions: ["1.21.1"],
    loaders: ["fabric"],
    changelog: "",
    dependencies: [],
    files: [
      {
        filename: file,
        primary: true,
        size: 640_000,
        url: `${base}/none/${file}`,
        hashes: { sha512: newer ? "0".repeat(120) + "1" : hash },
      },
    ],
  };
};
createServer(async (req, res) => {
  const url = new URL(req.url, base),
    say = (body, code = 200) => (res.writeHead(code, { "content-type": "application/json" }), res.end(JSON.stringify(body)));
  try {
    const [, kind, name] = /^\/(pic|full|icon)\/([\w-]+)$/.exec(url.pathname) ?? [];
    if (kind) return (res.writeHead(200, { "content-type": "image/jpeg" }), res.end(await picture(kind, name)));
    const path = url.pathname.replace(/^\/modrinth\/v\d/, "");
    if (process.env.TALK) console.log(req.method, decodeURIComponent(req.url).slice(0, 220));
    if (path.startsWith("/curseforge/")) return say({ data: [], pagination: { index: 0, pageSize: 0, resultCount: 0, totalCount: 0 } });
    if (path === "/search") return say(search(url.searchParams));
    if (path === "/projects") {
      const ids = JSON.parse(url.searchParams.get("ids") || "[]");
      return say(hits.filter((h) => ids.includes(h.project_id)).map(project));
    }
    if (path === "/version_files" || path === "/version_files/update") {
      const asked = JSON.parse(await body(req)).hashes ?? [];
      return say(
        Object.fromEntries(
          asked.filter((h) => hashes[h]).map((h) => [h, build(hashes[h], h, path.endsWith("update") && process.env.UPDATES)]),
        ),
      );
    }
    if (path.startsWith("/tag/") || path === "/versions" || path === "/users") return say([]);
    const one = /^\/project\/([\w-]+)$/.exec(path),
      hit = one && hits.find((h) => h.project_id === one[1] || h.slug === one[1]);
    return hit ? say(project(hit)) : say({ error: "not_found" }, 404);
  } catch (e) {
    console.log("trouble", req.url, String(e));
    say({ error: "trouble" }, 500);
  }
}).listen(port, "127.0.0.1", () => console.log("listening", base));
