// Builds a throwaway data folder the launcher can run against, full of believable
// instances. Never reads or touches the real data folder.
//   node tools/capture/fixture.mjs <out folder> <worlds folder>
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync, utimesSync, readdirSync } from "node:fs";
import { hostname } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.argv[2]),
  worlds = resolve(process.argv[3]);
const cacheDir = join(out, "..", "mod-cache");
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
  now = Date.now();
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
  ["vanilla", "Vanilla", null, "26.2", null, 30, 71, "", null],
];

const groups = {};
for (const [id, name, pic, mc, loader, ago, hours, group, at] of instances) {
  const dir = join(out, "instances", id);
  let icon = "grass";
  if (pic && existsSync(join(worlds, pic + ".png"))) {
    const src = join(worlds, pic + ".png"),
      m = await sharp(src).metadata();
    const side = Math.round(m.height * 0.42),
      left = Math.max(0, Math.min(m.width - side, Math.round(m.width * at[0] - side / 2))),
      top = Math.max(0, Math.min(m.height - side, Math.round(m.height * at[1] - side / 2)));
    icon = "site-" + pic;
    put(join(out, "icons", icon + ".png"), await sharp(src).extract({ left, top, width: side, height: side }).resize(256).png().toBuffer());
    const shot = join(dir, "minecraft", "screenshots", "2026-12-1" + (id.length % 6) + "_20.14.0" + (id.length % 9) + ".png");
    mkdirSync(dirname(shot), { recursive: true });
    copyFileSync(src, shot);
  }
  put(
    join(dir, "instance.cfg"),
    `[General]\nConfigVersion=1.3\nInstanceType=OneSix\nname="${name}"\niconKey=${icon}\nlastLaunchTime=${now - ago * H}\ntotalTimePlayed=${hours * 3600 + 720}\nlastTimePlayed=${Math.round(5400 + hours * 11)}\n`,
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
for (const [folder, name, pic, mode, ago] of [
  ["Cherry Valley", "Cherry Valley", "cherry", 0, 2],
  ["Castle plans", "Castle plans", "castle", 1, 50],
  ["Deep dark dig", "Deep dark dig", "cave", 0, 120],
]) {
  const dir = join(out, "instances", "cherry-valley", "minecraft", "saves", folder);
  put(join(dir, "level.dat"), level(name, mode, now - ago * H, "1.21.1"));
  put(join(dir, "region", "r.0.0.mca"), Buffer.alloc(8192 * 900 * (1 + (ago % 3))));
  if (existsSync(join(worlds, pic + ".png")))
    put(
      join(dir, "icon.png"),
      await sharp(join(worlds, pic + ".png"))
        .resize(64, 64, { fit: "cover" })
        .png()
        .toBuffer(),
    );
}

// Real mods from Modrinth for the main instance, with the metadata the launcher writes
// itself. The few marked old are a version behind, so the update review has something to show.
const mods = [
  "sodium*",
  "lithium*",
  "iris",
  "fabric-api*",
  "modmenu",
  "jei*",
  "jade",
  "xaeros-minimap*",
  "xaeros-world-map",
  "simple-voice-chat",
  "appleskin",
  "mouse-tweaks",
  "ferrite-core",
  "entityculling*",
  "immediatelyfast",
  "continuity",
  "lambdynamiclights",
  "farmers-delight-refabricated",
  "waystones",
  "balm",
  "terralith",
  "chat-heads",
  "cloth-config",
  "forge-config-api-port",
  "zoomify",
];
const UA = { headers: { "user-agent": "portal-web-capture" } };
mkdirSync(cacheDir, { recursive: true });
for (const spec of mods) {
  const slug = spec.replace("*", ""),
    old = spec.endsWith("*");
  try {
    const metaFile = join(cacheDir, slug + ".json");
    if (!existsSync(metaFile)) {
      const list = await (
        await fetch(`https://api.modrinth.com/v2/project/${slug}/version?loaders=["fabric"]&game_versions=["1.21.1"]`, UA)
      ).json();
      const stable = list.filter((v) => v.version_type === "release"),
        pickFrom = stable.length ? stable : list;
      const v = pickFrom[old ? Math.min(2, pickFrom.length - 1) : 0];
      const p = await (await fetch(`https://api.modrinth.com/v2/project/${slug}`, UA)).json();
      writeFileSync(metaFile, JSON.stringify({ v, title: p.title }));
    }
    const { v, title } = JSON.parse(readFileSync(metaFile, "utf8"));
    const file = v.files.find((f) => f.primary) ?? v.files[0],
      jar = join(cacheDir, file.filename);
    if (!existsSync(jar)) writeFileSync(jar, Buffer.from(await (await fetch(file.url, UA)).arrayBuffer()));
    const bytes = readFileSync(jar);
    if (createHash("sha512").update(bytes).digest("hex") !== file.hashes.sha512) throw new Error("checksum");
    const dir = join(out, "instances", "cherry-valley", "minecraft", "mods");
    put(join(dir, file.filename), bytes);
    put(
      join(dir, ".index", slug + ".pw.toml"),
      `filename = '${file.filename}'\nname = '${title.replaceAll("'", "")}'\nside = 'both'\n\n[download]\nhash = '${file.hashes.sha512}'\nhash-format = 'sha512'\nmode = 'url'\nurl = '${file.url}'\n\n[update.modrinth]\nmod-id = '${v.project_id}'\nversion = '${v.id}'\n`,
    );
  } catch (e) {
    console.log("skipped", slug, String(e));
  }
}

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

// One made-up account with no tokens.
const skin = (name) => readFileSync(join(here, "skins", name + ".png")).toString("base64");
put(
  join(out, "accounts.json"),
  JSON.stringify({
    formatVersion: 3,
    accounts: [
      {
        type: "MSA",
        active: true,
        entitlement: { ownsMinecraft: true, canPlayMinecraft: true },
        profile: {
          id: "5f0c2b8e1d744a9b9c3e7a21d6f48b10",
          name: "Marlow",
          skin: { id: "site", url: "https://textures.minecraft.net/texture/site0001", variant: "SLIM", data: skin("makena") },
          capes: [],
        },
      },
    ],
  }),
);
for (const name of ["ari", "efe", "kai", "noor", "sunny", "zuri", "steve", "alex"])
  put(join(out, "skins", name[0].toUpperCase() + name.slice(1) + ".png"), readFileSync(join(here, "skins", name + ".png")));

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

put(
  join(out, "portal-library.json"),
  JSON.stringify({
    version: 1,
    pinned: ["cherry-valley", "cogs-and-copper"],
    covers: {},
    groups: { Adventures: { icon: "compass", color: "#b46cff" }, Building: { icon: "hammer", color: "#c08416" } },
    details: {},
    misc: {},
  }),
);
put(
  join(out, "portallauncher.cfg"),
  [
    "[General]",
    "Language=en_US",
    "ApplicationTheme=dark",
    "IconTheme=pe_colored",
    "InstanceDir=" + join(out, "instances").replaceAll("\\", "/"),
    "IgnoreJavaWizard=true",
    "AutomaticJavaDownload=false",
    "AutomaticJavaSwitch=false",
    "UserAskedAboutAutomaticJavaDownload=true",
    "LastHostname=" + hostname(),
    "DownloadGameFilesDuringInstanceCreation=false",
    "ShellOnboarding=returning",
    "",
  ].join("\n"),
);
put(join(out, "portallauncher_update.cfg"), "[General]\nauto_check=false\nupdate_interval=86400\n");
console.log("fixture ready:", out);
