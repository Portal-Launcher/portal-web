// Builds a throwaway data folder the launcher can run against, full of believable
// instances. Never reads or touches the real data folder, and asks nobody for anything.
//   node tools/capture/fixture.mjs <out folder> <art folder> [language]
// The art folder holds worlds/ (the pictures of the instances) and shelf/ (those of the packs in Discover).
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync, utimesSync, readdirSync } from "node:fs";
import { hostname } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import sharp from "sharp";
import { dashed, me, modrinthId, people } from "./cast.mjs";
import { mods, projectOf } from "./mods.mjs";
import { wordsOf } from "./words.mjs";
import { zip } from "./zip.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.argv[2]),
  art = resolve(process.argv[3]),
  worlds = join(art, "worlds"),
  language = process.argv[4] ?? "en_US",
  words = wordsOf(language);
if (existsSync(out) && !existsSync(join(out, ".portal-fixture")) && readdirSync(out).length)
  throw new Error(`${out} was not made by this script`);
rmSync(out, { recursive: true, force: true });
const put = (path, body) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
};
put(join(out, ".portal-fixture"), "Made by portal-web/tools/capture/fixture.mjs. Safe to delete.\n");

const H = 3600_000,
  D = 24 * H,
  // FIXTURE_NOW keeps a rebuilt library the same to the minute, so the hours a service on this PC was told stay true.
  now = Number(process.env.FIXTURE_NOW) || Date.now();
const fabric = { uid: "net.fabricmc.fabric-loader", name: "Fabric Loader", version: "0.16.14" };
const neo = { uid: "net.neoforged", name: "NeoForge", version: "21.1.172" };
const forge = { uid: "net.minecraftforge", name: "Forge", version: "47.4.0" };
const quilt = { uid: "org.quiltmc.quilt-loader", name: "Quilt Loader", version: "0.27.1" };
// id, name, world picture, minecraft, loader, hours ago, hours played, group, where its icon is cropped from (0..1)
const instances = [
  ["cherry-valley", "Cherry Valley SMP", "cherry", "1.21.1", fabric, 2, 214, "Adventures", [0.66, 0.55]],
  ["cogs-and-copper", "Cogs & Copper", "copper", "1.21.1", neo, 20, 131, "Adventures", [0.4, 0.45]],
  ["winterhold", "Winterhold", "winter", "1.20.1", forge, 44, 63, "Adventures", [0.55, 0.6]],
  ["nether-highway", "Nether Highway", "nether", "1.21.1", fabric, 71, 38, "Adventures", [0.5, 0.55]],
  ["outer-end", "The Outer End", "end", "26.1", quilt, 96, 27, "Adventures", [0.6, 0.4]],
  ["reef-base", "Reef Base", "ocean", "26.2", fabric, 140, 19, "Adventures", [0.5, 0.55]],
  ["high-keep", "High Keep", "castle", "1.20.1", forge, 200, 88, "Building", [0.6, 0.4]],
  ["cloud-nine", "Cloud Nine Skyblock", "sky", "1.21.1", fabric, 260, 46, "Building", [0.62, 0.55]],
  ["mossy-temple", "Mossy Temple", "jungle", "1.20.1", fabric, 400, 22, "Building", [0.55, 0.5]],
  ["lush-and-deep", "Lush & Deep", "cave", "26.1", fabric, 520, 12, "Adventures", [0.6, 0.5]],
  ["old-portal", "The Old Portal", "portal", "1.21.1", neo, 700, 9, "Building", [0.66, 0.5]],
  ["vanilla", "Vanilla", "meadow", "26.2", null, 30, 71, "", null],
];

// A square out of one of the pictures: its middle and its side, as parts of the picture's width and height.
async function crop(name, x, y, side) {
  const src = [".png", ".jpg"].map((e) => join(art, name + e)).find(existsSync);
  if (!src) throw new Error(`${name} is missing from ${art}`);
  const m = await sharp(src).metadata(),
    n = Math.round(m.height * side),
    at = (v, all) => Math.max(0, Math.min(all - n, Math.round(all * v - n / 2)));
  return sharp(src)
    .extract({ left: at(x, m.width), top: at(y, m.height), width: n, height: n })
    .resize(256)
    .png()
    .toBuffer();
}

// The evenings that add up to those hours. The same dice every time, so a retake looks like the picture before it.
const rest = new Set([10, 11, 24, 33, 34, 47, 62, 63, 64, 78, 91, 92, 105, 119, 120, 134, 149, 163, 164, 181, 196, 210, 211, 233]);
let seed = 20261223;
const dice = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff), seed / 0x7fffffff);
const sessions = [],
  taken = {};
// id: the days it was played between (days ago), most of it lately or most of it back then
const spans = {
  "cherry-valley": [160, 0],
  "cogs-and-copper": [230, 0],
  winterhold: [330, 1],
  "nether-highway": [90, 2],
  "outer-end": [120, 4],
  "reef-base": [60, 5],
  "high-keep": [400, 8],
  "cloud-nine": [380, 10],
  "mossy-temple": [350, 16],
  "lush-and-deep": [210, 21],
  "old-portal": [420, 29],
  vanilla: [420, 1],
};
for (const [id, , , mc, loader, ago, hours] of instances) {
  const key = loader ? loader.name.split(" ")[0].toLowerCase() : "";
  const add = (start, seconds, ended = "closed") => sessions.push({ id, start, seconds, ended, mc, ...(key ? { loader: key } : {}) });
  // the last one ends when the instance says it was played last
  const last = Math.round((0.8 + dice() * 1.1) * 3600);
  add(now - ago * H - last * 1000, last, id === "nether-highway" ? "crashed" : "closed");
  let left = hours * 3600 - last;
  const [from, to] = spans[id];
  for (let tries = 0; left > 600 && tries < 9000; tries++) {
    const back = to + 1 + Math.floor((from - to) * dice() ** 1.1),
      day = new Date(now - back * D);
    day.setHours(0, 0, 0, 0);
    const weekend = [0, 6].includes(day.getDay()),
      slot = (taken[day.getTime()] ??= weekend ? 10.5 : 17.2);
    // Nobody plays every evening.
    if (rest.has(back) || slot > 22.5 || (!weekend && dice() < 0.45)) continue;
    const seconds = Math.min(left, Math.round((weekend ? 0.8 + dice() * 2.6 : 0.5 + dice() * 1.7) * 3600)),
      start = day.getTime() + (slot + dice() * 0.6) * H;
    taken[day.getTime()] = slot + 0.8 + seconds / 3600 + dice();
    add(Math.round(start), seconds, dice() < 0.015 ? "crashed" : "closed");
    left -= seconds;
  }
}
sessions.sort((a, b) => a.start - b.start);
put(join(out, "portal-sessions.json"), JSON.stringify({ formatVersion: 1, sessions }));

const groups = {};
for (const [id, name, pic, mc, loader, ago, hours, group, at] of instances) {
  const dir = join(out, "instances", id);
  let icon = "grass";
  const src = join(worlds, pic + ".png"),
    shot = join(dir, "minecraft", "screenshots", "2026-12-1" + (id.length % 6) + "_20.14.0" + (id.length % 9) + ".png");
  if (!existsSync(src)) throw new Error(`${src} is missing`);
  mkdirSync(dirname(shot), { recursive: true });
  copyFileSync(src, shot);
  if (at) {
    icon = "site-" + pic;
    put(join(out, "icons", icon + ".png"), await crop("worlds/" + pic, ...at, 0.42));
  }
  put(
    join(dir, "instance.cfg"),
    `[General]\nConfigVersion=1.3\nInstanceType=OneSix\nname="${name}"\niconKey=${icon}\nlastLaunchTime=${now - ago * H}\ntotalTimePlayed=${sessions.filter((s) => s.id === id).reduce((n, s) => n + s.seconds, 0)}\nlastTimePlayed=${Math.round(5400 + hours * 11)}\n`,
  );
  const components = [{ cachedName: "Minecraft", cachedVersion: mc, important: true, uid: "net.minecraft", version: mc }];
  if (loader) components.push({ cachedName: loader.name, cachedVersion: loader.version, uid: loader.uid, version: loader.version });
  put(join(dir, "mmc-pack.json"), JSON.stringify({ components, formatVersion: 1 }, null, 2));
  if (group) (groups[group] ??= []).push(id);
}
put(
  join(out, "instances", "instgroups.json"),
  JSON.stringify({
    formatVersion: "1",
    groups: Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, { hidden: false, instances: v }])),
  }),
);

// More views of the main instance, newest last so the valley stays its cover.
const shots = join(out, "instances", "cherry-valley", "minecraft", "screenshots");
let n = 0;
for (const pic of ["portal", "cave", "castle", "ocean", "winter", "cherry2", "cherry3"]) {
  const src = join(worlds, pic + ".png");
  if (!existsSync(src)) continue;
  const to = join(shots, `2026-12-0${++n}_21.3${n}.12.png`);
  copyFileSync(src, to);
  const t = new Date(now - (n + 2) * D);
  utimesSync(to, t, t);
}

// Worlds: a level.dat with the fields the launcher shows, and a 64px picture.
const str = (s) => {
  const b = Buffer.from(s);
  const l = Buffer.alloc(2);
  l.writeUInt16BE(b.length);
  return Buffer.concat([l, b]);
};
const tag = (type, name, body) => Buffer.concat([Buffer.from([type]), str(name), body]);
const i32 = (v) => {
  const b = Buffer.alloc(4);
  b.writeInt32BE(v);
  return b;
};
const i64 = (v) => {
  const b = Buffer.alloc(8);
  b.writeBigInt64BE(BigInt(v));
  return b;
};
const obj = (...parts) => Buffer.concat([...parts, Buffer.from([0])]);
const level = (name, mode, played, mc) =>
  gzipSync(
    tag(
      10,
      "",
      obj(
        tag(
          10,
          "Data",
          obj(
            tag(8, "LevelName", str(name)),
            tag(3, "GameType", i32(mode)),
            tag(4, "LastPlayed", i64(played)),
            tag(4, "Time", i64(2_400_000)),
            tag(4, "DayTime", i64(6000)),
            tag(3, "version", i32(19133)),
            tag(3, "DataVersion", i32(3955)),
            tag(1, "hardcore", Buffer.from([0])),
            tag(1, "allowCommands", Buffer.from([0])),
            tag(1, "Difficulty", Buffer.from([2])),
            tag(10, "Version", obj(tag(8, "Name", str(mc)), tag(3, "Id", i32(3955)), tag(1, "Snapshot", Buffer.from([0])))),
            tag(10, "WorldGenSettings", obj(tag(4, "seed", i64(-4172144997902289642n)))),
          ),
        ),
      ),
    ),
  );
// What the game itself counts in a world, for Statistics: hours of play decide the rest.
const blocks =
  "stone deepslate dirt oak_log cherry_log iron_ore deepslate_iron_ore sand gravel coal_ore copper_ore spruce_log andesite deepslate_diamond_ore cherry_leaves tuff redstone_ore lapis_ore ancient_debris".split(
    " ",
  );
const placed =
  "cherry_planks stone_bricks torch glass cherry_stairs lantern oak_planks chest spruce_planks cherry_slab white_wool furnace dirt cobbled_deepslate".split(
    " ",
  );
const mobs = "zombie skeleton creeper spider enderman drowned witch pillager blaze wither_skeleton cow sheep ender_dragon".split(" ");
const goals =
  "story/root story/mine_stone story/upgrade_tools story/smelt_iron story/obtain_armor story/lava_bucket story/iron_tools story/form_obsidian story/mine_diamond story/enter_the_nether story/shiny_gear story/enchant_item adventure/root adventure/kill_a_mob adventure/sleep_in_bed adventure/trade adventure/shoot_arrow husbandry/root husbandry/plant_seed husbandry/breed_an_animal husbandry/tame_an_animal husbandry/fishy_business nether/root nether/find_fortress nether/obtain_blaze_rod nether/brew_potion story/follow_ender_eye story/enter_the_end end/root end/kill_dragon end/enter_end_gateway end/elytra".split(
    " ",
  );
const counts = (ids, most) =>
  Object.fromEntries(ids.map((id, i) => ["minecraft:" + id, Math.max(1, Math.round((most / (i + 1) ** 0.85) * (0.75 + dice() * 0.5)))]));
const stamp = (t) => {
  const d = new Date(t),
    two = (n) => String(n).padStart(2, "0"),
    off = -d.getTimezoneOffset();
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())} ${off < 0 ? "-" : "+"}${two(Math.floor(Math.abs(off) / 60))}${two(Math.abs(off) % 60)}`;
};
const played = (dir, hours, first, last, done) => {
  const id = dashed(me.id),
    many = (each) => Math.round(hours * each * (0.85 + dice() * 0.3)),
    custom = {
      play_time: hours * 72000,
      total_world_time: Math.round(hours * 74000),
      walk_one_cm: many(610000),
      sprint_one_cm: many(720000),
      crouch_one_cm: many(21000),
      swim_one_cm: many(48000),
      fly_one_cm: many(90000),
      aviate_one_cm: many(410000),
      boat_one_cm: many(82000),
      horse_one_cm: many(36000),
      minecart_one_cm: many(29000),
      climb_one_cm: many(6000),
      fall_one_cm: many(38000),
      jump: many(420),
      deaths: Math.max(1, many(0.21)),
      mob_kills: many(17),
      player_kills: 0,
      damage_dealt: many(3900),
      damage_taken: many(780),
      sleep_in_bed: many(0.9),
      fish_caught: many(1.1),
      animals_bred: many(1.9),
      traded_with_villager: many(2.4),
      enchant_item: many(0.7),
      open_chest: many(31),
      leave_game: many(0.5),
    };
  put(
    join(dir, "stats", id + ".json"),
    JSON.stringify({
      stats: {
        "minecraft:mined": counts(blocks, many(62)),
        "minecraft:used": counts(placed, many(38)),
        "minecraft:crafted": counts(placed.slice(0, 10), many(16)),
        "minecraft:picked_up": counts(blocks.slice(0, 9), many(50)),
        "minecraft:killed": counts(mobs, many(5)),
        "minecraft:killed_by": counts(["creeper", "skeleton", "zombie", "enderman"], Math.max(2, many(0.06))),
        "minecraft:custom": Object.fromEntries(Object.entries(custom).map(([k, v]) => ["minecraft:" + k, v])),
      },
      DataVersion: 3955,
    }),
  );
  const list = goals.slice(0, done);
  put(
    join(dir, "advancements", id + ".json"),
    JSON.stringify({
      ...Object.fromEntries(
        list.map((g, i) => [
          "minecraft:" + g,
          { criteria: { done: stamp(first + (last - first) * (i / Math.max(1, list.length - 1)) ** 1.5) }, done: true },
        ]),
      ),
      DataVersion: 3955,
    }),
  );
};
// instance, world, picture, game mode, hours ago, hours in it, days since it was made, advancements
for (const [id, name, pic, mode, ago, hours, old, done] of [
  ["cherry-valley", "Cherry Valley", "cherry", 0, 2, 182, 158, 30],
  ["cherry-valley", "Castle plans", "castle", 1, 50, 21, 90, 3],
  ["cherry-valley", "Deep dark dig", "cave", 0, 120, 9, 40, 14],
  ["cogs-and-copper", "Brass works", "copper", 0, 20, 118, 225, 24],
  ["winterhold", "Aurora Bay", "winter", 0, 44, 60, 320, 21],
  ["outer-end", "Purpur city", "end", 0, 96, 25, 118, 31],
  ["reef-base", "Glass dome", "ocean", 0, 140, 17, 58, 12],
  ["high-keep", "The Keep", "castle", 1, 200, 80, 390, 2],
]) {
  const dir = join(out, "instances", id, "minecraft", "saves", name);
  put(join(dir, "level.dat"), level(name, mode, now - ago * H, instances.find((i) => i[0] === id)[3]));
  put(join(dir, "region", "r.0.0.mca"), Buffer.alloc(8192 * 900 * (1 + (ago % 3))));
  if (mode === 0) played(dir, hours, now - old * D, now - ago * H, done);
  if (existsSync(join(worlds, pic + ".png")))
    put(
      join(dir, "icon.png"),
      await sharp(join(worlds, pic + ".png"))
        .resize(64, 64, { fit: "cover" })
        .png()
        .toBuffer(),
    );
}

// The mods, with the metadata the launcher writes itself. hashes.json tells discover.mjs which file is which.
const zeros = (n) => Buffer.alloc(n),
  hashes = {};
for (const [slug, [name, version, , ...picture]] of Object.entries(mods)) {
  const icon = await crop(...picture),
    file = `${slug}-${version}.jar`,
    about = {
      schemaVersion: 1,
      id: slug.replaceAll("-", "_"),
      version,
      name,
      description: words.mods[slug],
      icon: "icon.png",
      environment: "*",
    },
    bytes = zip({
      "fabric.mod.json": JSON.stringify(about),
      "icon.png": icon,
      "mod.bin": zeros(60_000 + ((slug.length * 7919) % 40) * 30_000),
    }),
    sha512 = createHash("sha512").update(bytes).digest("hex"),
    dir = join(out, "instances", "cherry-valley", "minecraft", "mods");
  hashes[sha512] = slug;
  put(join(dir, file), bytes);
  put(
    join(dir, ".index", slug + ".pw.toml"),
    `filename = '${file}'\nname = "${name}"\nside = 'both'\n\n[download]\nhash = '${sha512}'\nhash-format = 'sha512'\nmode = 'url'\nurl = 'https://cdn.modrinth.com/data/${projectOf(slug)}/versions/${version}/${file}'\n\n[update.modrinth]\nmod-id = '${projectOf(slug)}'\nversion = '${projectOf(slug)}-${version}'\n`,
  );
}
put(join(out, "site-mods.json"), JSON.stringify({ language, hashes }));

// Nether Highway lost a library one of its mods needs, for the page about fixing crashes.
{
  const src = join(out, "instances", "cherry-valley", "minecraft", "mods"),
    game = join(out, "instances", "nether-highway", "minecraft");
  for (const slug of ["sodium", "lithium", "modmenu", "jade", "appleskin", "zoomify"]) {
    const toml = join(src, ".index", slug + ".pw.toml");
    if (!existsSync(toml)) continue;
    const text = readFileSync(toml, "utf8"),
      file = /filename = '(.+)'/.exec(text)[1];
    put(join(game, "mods", file), readFileSync(join(src, file)));
    put(join(game, "mods", ".index", slug + ".pw.toml"), text);
  }
  put(
    join(game, "logs", "latest.log"),
    [
      "[20:14:02] [main/INFO]: Loading Minecraft 1.21.1 with Fabric Loader 0.16.14",
      "[20:14:03] [main/ERROR]: Incompatible mods found!",
      "net.fabricmc.loader.impl.FormattedException: Some of your mods are incompatible with the game or each other!",
      "A potential solution has been determined, this may resolve your problem:",
      "\t - Install yet_another_config_lib_v3, version 3.6.1 or later.",
      "More details:",
      "\t - Mod 'Zoomify' (zoomify) 2.14.0+1.21.1 requires version 3.6.1 or later of mod 'YetAnotherConfigLib' (yet_another_config_lib_v3), which is missing!",
      "",
    ].join("\n"),
  );
}

// One made-up account with no tokens. A lab build takes "lab-player" as signed in; no other build knows the word.
const skin = (name) => readFileSync(join(here, "skins", name + ".png")).toString("base64");
put(
  join(out, "accounts.json"),
  JSON.stringify({
    formatVersion: 3,
    accounts: [
      {
        type: "MSA",
        "msa-client-id": "lab-player",
        active: true,
        entitlement: { ownsMinecraft: true, canPlayMinecraft: true },
        profile: {
          id: me.id,
          name: me.name,
          skin: { id: "site", url: "https://textures.minecraft.net/texture/site0001", variant: "SLIM", data: skin("makena") },
          capes: [],
        },
      },
    ],
  }),
);
// The wardrobe: name, picture, thin arms, days since it was worn, which is the order it is shown in.
const wardrobe = [
  ["Alex", "alex", true, 12],
  ["Steve", "steve", false, 19],
  ["Kai", "kai", false, 26],
  ["Ari", "ari", true, 33],
  ["Radio", "radio", false, 40],
  ["Noor", "noor", true, 48],
  ["Sunny", "sunny", false, 71],
  ["Efe", "efe", true, 104],
  ["Zuri", "zuri", false, 160],
];
// (newest first, by when the file came: the last one written is the first one shown)
for (const [name, file, , days] of [...wardrobe].reverse()) {
  const to = join(out, "skins", name + ".png"),
    then = new Date(now - days * D);
  put(to, readFileSync(join(here, "skins", file + ".png")));
  utimesSync(to, then, then);
}
put(
  join(out, "skins", "index.json"),
  JSON.stringify({ skins: wardrobe.map(([name, , slim]) => ({ name, capeId: "", url: "", model: slim ? "SLIM" : "CLASSIC" })) }),
);

put(
  join(out, "portal-wardrobe-notes.json"),
  JSON.stringify({
    version: 1,
    skins: Object.fromEntries([[me.name, , , 3], ...wardrobe].map(([name, , , days]) => [name, { worn: now - days * D }])),
  }),
);

// Heads for the friends list.
for (const name of ["steve", "alex", "ari", "efe", "kai", "makena", "noor", "sunny", "zuri"]) {
  const src = join(here, "skins", name + ".png");
  const face = await sharp(src).extract({ left: 8, top: 8, width: 8, height: 8 }).png().toBuffer();
  const hat = await sharp(src).extract({ left: 40, top: 8, width: 8, height: 8 }).png().toBuffer();
  put(
    join(out, "faces", name + ".png"),
    await sharp(
      await sharp(face)
        .composite([{ input: hat }])
        .png()
        .toBuffer(),
    )
      .resize(128, 128, { kernel: "nearest" })
      .png()
      .toBuffer(),
  );
}

// What Mojang would say about each of them, for the faces in the friends list: a skin, no name, no address of anybody real.
const mojang = join(out, "mojang-replies");
for (const { id, name, skin: look, slim } of [me, ...people]) {
  const png = readFileSync(join(here, "skins", look + ".png")),
    texture = createHash("sha256").update(png).digest("hex"),
    textures = { SKIN: { url: "http://textures.minecraft.net/texture/" + texture, ...(slim ? { metadata: { model: "slim" } } : {}) } },
    value = Buffer.from(JSON.stringify({ timestamp: now, profileId: id, profileName: name, textures })).toString("base64");
  put(join(mojang, "textures", texture + ".png"), png);
  put(join(mojang, "profiles", id + ".json"), JSON.stringify({ id, name, properties: [{ name: "textures", value }] }));
  put(join(mojang, "names", name.toLowerCase() + ".json"), JSON.stringify({ id, name }));
}

// What Modrinth would say about the packs Marlow shares: Cherry Valley SMP, with three changes the others do not have
// yet, and brickmason_'s Cogs & Copper, with a new version waiting. The launcher's own replay of written-down answers
// reads these (its lab command "friends", what "replay"); see friends-fixture.ps1 in the launcher.
{
  const iso = (t) => new Date(t).toISOString(),
    user = (p) => ({ id: modrinthId(p), username: p.name, avatar_url: p.skin + ".png" }),
    by = Object.fromEntries([me, ...people].map((p) => [p.name, user(p)])),
    ids = (...names) => names.map((n) => ({ id: by[n].id })),
    game = join(out, "instances", "cherry-valley", "minecraft", "mods"),
    versions = [],
    projects = [],
    files = {},
    snapshot = [],
    sha1 = (b) => createHash("sha1").update(b).digest("hex"),
    known = (id, project, title, number, file, hash, size) => {
      if (!projects.some((p) => p.id === project)) projects.push({ id: project, title });
      const v = {
        id,
        project_id: project,
        name: `${title} ${number}`,
        version_number: number,
        files: [{ filename: file, primary: true, size, hashes: { sha1: hash } }],
      };
      versions.push(v);
      return v;
    };
  for (const toml of readdirSync(join(game, ".index")).sort()) {
    const text = readFileSync(join(game, ".index", toml), "utf8"),
      get = (k) => new RegExp(`^${k} = '(.*)'`, "m").exec(text)[1],
      file = get("filename"),
      body = readFileSync(join(game, file)),
      [title, number] = mods[toml.slice(0, -8)],
      hash = sha1(body),
      v = known(get("version"), get("mod-id"), title, number, file, hash, body.length);
    files[hash] = v;
    if (/^(waystones|farmers)/.test(toml)) continue; // added since the last push
    const old = toml.startsWith("sodium");
    snapshot.push({
      rel: "mods/" + file,
      sha1: old ? "0".repeat(39) + "1" : hash,
      size: body.length,
      source: "modrinth:" + (old ? "OldSodium" : v.id),
      projectId: v.project_id,
      name: title,
      version: old ? "0.8.12" : number,
    });
  }
  const share = (id, body) => put(join(out, "instances", id, "shared-instance.json"), JSON.stringify(body)),
    base = {
      configSpec: "",
      iconSha1: "",
      iconCheckedAt: 0,
      autoPush: false,
      lastPushEnvironment: "",
      lastChangeLog: [],
      lastChangeVersion: -1,
      lastInviteLink: "",
      managedFiles: [],
      managedConfigs: [],
      optionalProjects: [],
      optionalFiles: [],
      disabledOptional: [],
      sharedServers: [],
    };
  share("cherry-valley", {
    ...base,
    id: "SiteShare01",
    role: "owner",
    appliedVersion: 14,
    lastPushSignature: "site",
    quickFingerprint: "0123456789abcdef0123456789abcdef01234567",
    lastInviteLink: "https://modrinth.com/share/cherryvalley",
  });
  put(
    join(out, "instances", "cherry-valley", "portal-share.json"),
    JSON.stringify({
      format: 1,
      link: "https://modrinth.com/share/cherryvalley",
      linkMadeAt: now - 2 * D,
      linkDays: 7,
      linkMaxUses: 10,
      lastPushAt: now - 26 * H,
      snapshotVersion: 14,
      snapshot,
    }),
  );
  const had = [
      ["SiteCreate", "Create", "6.0.4"],
      ["SiteJei", "Just Enough Items", "19.21.0"],
      ["SiteJade", "Jade", "15.9.2"],
    ],
    now8 = [
      ["SiteFarmers", "Farmer's Delight", "1.2.7"],
      ["SiteDeco", "Create Deco", "2.0.2"],
      ["SiteCreate", "Create", "6.0.6"],
      ["SiteJei", "Just Enough Items", "19.21.2"],
      ["SiteJade", "Jade", "15.9.2"],
    ],
    add = ([project, title, n]) =>
      known(project + n, project, title, n, `${title.toLowerCase().replaceAll(/[^a-z]+/g, "-")}-${n}.jar`, "", 1_400_000).id;
  share("cogs-and-copper", {
    ...base,
    id: "SiteJoin02",
    role: "member",
    appliedVersion: 7,
    lastPushSignature: "",
    quickFingerprint: "",
    lastChangeVersion: 7,
    managedFiles: had.map(
      (m) => (
        add(m),
        { rel: `mods/${m[1].toLowerCase().replaceAll(/[^a-z]+/g, "-")}-${m[2]}.jar`, sha1: "", size: -1, source: "modrinth:" + m[0] + m[2] }
      ),
    ),
  });
  const version = (n, loader, loader_version, modrinth_ids, created) => ({
    version: n,
    ready: true,
    game_version: "1.21.1",
    loader,
    loader_version,
    created,
    modrinth_ids,
    external_files: [],
  });
  const packs = {
    SiteShare01: {
      members: { users: ids("Marlow", "Novaa", "KelpForest", "Juniper", "Wren") },
      version: version(14, "fabric", "0.16.14", [], iso(now - 26 * H)),
      info: { name: "Cherry Valley SMP" },
    },
    SiteJoin02: {
      members: { owner_id: by.brickmason_.id, users: ids("brickmason_", "Marlow", "Dusk", "Mossback") },
      version: version(
        8,
        "neoforge",
        "21.1.172",
        now8.map((m) => (versions.some((v) => v.id === m[0] + m[2]) ? m[0] + m[2] : add(m))),
        iso(now - 2 * H),
      ),
      info: { name: "Cogs & Copper" },
    },
  };
  const replies = join(out, "friends-replies", "site"),
    say = (name, body) => put(join(replies, name), JSON.stringify(body));
  say("me.json", by.Marlow);
  say("users.json", Object.values(by));
  say(
    "friends.json",
    people
      .filter((p) => p.name !== "Pim")
      .map((p, i) => ({ id: by.Marlow.id, friend_id: by[p.name].id, accepted: true, created: iso(now - (200 + i * 9) * D) })),
  );
  say("notifications.json", []);
  say("presence.json", [
    [
      {
        type: "friend_statuses",
        statuses: [
          ["Novaa", "Cherry Valley SMP"],
          ["KelpForest", "Cherry Valley SMP"],
          ["brickmason_", "Cogs & Copper"],
          ["Juniper", null],
          ["Wren", null],
        ].map(([n, p]) => ({ user_id: by[n].id, profile_name: p })),
      },
    ],
  ]);
  say("packs.json", packs);
  say("invites.json", {});
  say("catalog.json", { versions, projects, files });
}

put(
  join(out, "portal-library.json"),
  JSON.stringify({
    version: 1,
    pinned: ["cherry-valley", "cogs-and-copper"],
    covers: {},
    groups: { Adventures: { icon: "compass", color: "#b46cff" }, Building: { icon: "hammer", color: "#c08416" } },
    details: {},
    // The players met in a game lately, for the rail on Friends.
    misc: {
      // Which Minecraft player each friend is, for the figures and faces on Friends.
      minecraftFriends: { [modrinthId(me)]: Object.fromEntries(people.map((p) => [modrinthId(p), { uuid: dashed(p.id), name: p.name }])) },
      recentMinecraftPlayers: [
        ["Novaa", "Cherry Valley SMP", 3, 23],
        ["KelpForest", "Cherry Valley SMP", 3, 19],
        ["Juniper", "Cherry Valley SMP", 4, 17],
        ["brickmason_", "Cogs & Copper", 21, 14],
        ["Wren", "Cherry Valley SMP", 27, 8],
        ["Mossback", "Cogs & Copper", 45, 9],
        ["Dusk", "Cogs & Copper", 47, 5],
        ["Halcyon", "Winterhold", 70, 6],
      ].map(([name, instance, hours, days]) => ({
        uuid: dashed(people.find((p) => p.name === name).id),
        name,
        instance,
        lastSeen: now - hours * H,
        days,
      })),
    },
  }),
);
put(
  join(out, "portallauncher.cfg"),
  [
    "[General]",
    `Language=${language}`,
    "ApplicationTheme=dark",
    "IconTheme=pe_colored",
    "InstanceDir=" + join(out, "instances").replaceAll("\\", "/"),
    "IgnoreJavaWizard=true",
    "AutomaticJavaDownload=false",
    "AutomaticJavaSwitch=false",
    "UserAskedAboutAutomaticJavaDownload=true",
    "LastHostname=" + hostname(),
    "ShellOnboarding=returning",
    "PortalSnow=false",
    // Said once to everybody who is new, over the top of the window.
    "PortalAccountTold=true",
    "PortalAccountIntroduced=true",
    "",
  ].join("\n"),
);
put(join(out, "portallauncher_update.cfg"), "[General]\nauto_check=false\nupdate_interval=86400\n");
console.log("fixture ready:", out);
