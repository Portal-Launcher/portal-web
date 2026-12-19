// Builds a throwaway folder that looks like the data of four other launchers, for the
// picture of setup's Import step. Made-up instances only; nothing here is read from or
// written to the real launchers on this PC.
//   node tools/capture/launchers.mjs <out folder>
// Keep <out> beside the capture fixture, named "other-launchers": run.mjs then starts the
// launcher with %APPDATA% and %LOCALAPPDATA% pointing into it, so the launcher's own look
// for other launchers finds these where it really looks, and shows them the way it really
// shows them ("%APPDATA%\PrismLauncher\instances"). It must not be inside the fixture:
// the launcher leaves out anything that sits in its own data folder.
//   AppData/Roaming/PrismLauncher/instances/<5>     instance.cfg + mmc-pack.json + minecraft/
//   AppData/Local/Programs/MultiMC/instances/<2>    the same layout, .minecraft/
//   AppData/Roaming/ModrinthApp                     app.db (profiles table) + profiles/<3>
//   AppData/Roaming/.minecraft                      launcher_profiles.json with 2 profiles
// The game files are sparse: they have a believable size and take no room on the disk.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, truncateSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

const out = resolve(process.argv[2]),
  marker = ".portal-fake-launchers";
if (existsSync(out) && !existsSync(join(out, marker)) && readdirSync(out).length) throw new Error(`${out} was not made by this script`);
rmSync(out, { recursive: true, force: true });
const put = (path, body) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
};
put(join(out, marker), "Made by portal-web/tools/capture/launchers.mjs. Safe to delete.\n");
const MB = 1048576;
// An empty file of that size. Sparse where the disk can do it (NTFS), so it costs nothing.
const filler = (path, bytes) => {
  put(path, "");
  if (process.platform === "win32") execFileSync("fsutil", ["sparse", "setflag", path], { stdio: "ignore" });
  truncateSync(path, Math.round(bytes));
};
// What a played instance holds: mods and packs (the part the launcher can link), a world, settings.
const game = (dir, { mods = 0, packs = 0, world = 0, save = "New World" }) => {
  const jars = [
    "sodium-fabric-0.6.13.jar",
    "lithium-fabric-0.15.1.jar",
    "iris-fabric-1.8.8.jar",
    "fabric-api-0.116.4.jar",
    "jei-19.21.0.247.jar",
    "create-6.0.4.jar",
  ];
  if (mods) jars.forEach((jar, i) => filler(join(dir, "mods", jar), mods * MB * [0.08, 0.05, 0.12, 0.1, 0.15, 0.5][i]));
  if (packs) {
    filler(join(dir, "resourcepacks", "Faithful 32x.zip"), packs * MB * 0.4);
    filler(join(dir, "shaderpacks", "ComplementaryReimagined_r5.5.1.zip"), packs * MB * 0.6);
  }
  if (world) {
    put(join(dir, "saves", save, "level.dat"), Buffer.alloc(2048));
    for (let i = 0; i < 4; i++) filler(join(dir, "saves", save, "region", `r.${i % 2}.${i >> 1}.mca`), (world * MB) / 4);
  }
  put(join(dir, "options.txt"), "version:3955\nfov:0.5\nrenderDistance:16\n");
};
const uid = {
  Fabric: "net.fabricmc.fabric-loader",
  Forge: "net.minecraftforge",
  NeoForge: "net.neoforged",
  Quilt: "org.quiltmc.quilt-loader",
};
// A MultiMC-format instance, as Prism Launcher and MultiMC both keep them.
const mmc = (root, gameFolder, [name, mc, loader, loaderVersion, sizes]) => {
  const dir = join(root, "instances", name);
  put(join(dir, "instance.cfg"), `[General]\nConfigVersion=1.2\nInstanceType=OneSix\nname=${name}\niconKey=default\n`);
  const components = [{ cachedName: "Minecraft", cachedVersion: mc, important: true, uid: "net.minecraft", version: mc }];
  if (loader) components.push({ cachedVersion: loaderVersion, uid: uid[loader], version: loaderVersion });
  put(join(dir, "mmc-pack.json"), JSON.stringify({ components, formatVersion: 1 }, null, 2) + "\n");
  game(join(dir, gameFolder), sizes);
};
const roaming = join(out, "AppData", "Roaming"),
  local = join(out, "AppData", "Local");

const prism = join(roaming, "PrismLauncher");
put(join(prism, "prismlauncher.cfg"), "[General]\nLanguage=en_US\n");
for (const inst of [
  ["Create Factory", "1.20.1", "Forge", "47.4.0", { mods: 690, packs: 240, world: 2300, save: "Factory Floor" }],
  ["Hardcore Season 4", "1.21.4", null, "", { world: 880, save: "Season 4" }],
  ["Speedrun Practice", "1.16.1", "Fabric", "0.16.14", { mods: 38, world: 270, save: "Practice Seed" }],
  ["Sunday Server", "1.21.1", "Fabric", "0.16.14", { mods: 310, packs: 420, world: 1400, save: "Sunday Server" }],
  ["Vanilla Plus", "1.21.1", "Quilt", "0.27.1", { mods: 150, packs: 180, world: 900, save: "Long Term World" }],
])
  mmc(prism, "minecraft", inst);

const multimc = join(local, "Programs", "MultiMC");
put(join(multimc, "multimc.cfg"), "[General]\nLanguage=en_US\n");
for (const inst of [
  ["Beta Nostalgia", "b1.7.3", null, "", { world: 140, save: "World1" }],
  ["Old Survival World", "1.12.2", "Forge", "14.23.5.2860", { mods: 820, packs: 90, world: 3800, save: "Survival 2019" }],
])
  mmc(multimc, ".minecraft", inst);

// Modrinth App keeps its list in a database; the launcher reads the profiles table from a copy.
const modrinth = join(roaming, "ModrinthApp");
mkdirSync(modrinth, { recursive: true });
const db = new DatabaseSync(join(modrinth, "app.db"));
db.exec(
  "CREATE TABLE profiles (path TEXT PRIMARY KEY, name TEXT NOT NULL, icon_path TEXT, game_version TEXT NOT NULL, mod_loader TEXT NOT NULL, mod_loader_version TEXT)",
);
const add = db.prepare("INSERT INTO profiles VALUES (?, ?, NULL, ?, ?, ?)");
for (const [name, mc, loader, loaderVersion, sizes] of [
  ["Cozy Cottage", "1.21.1", "fabric", "0.16.14", { mods: 260, packs: 330, world: 1250, save: "Cottage" }],
  ["Shader Showcase", "1.21.4", "fabric", "0.16.14", { mods: 190, packs: 1500, world: 1050, save: "Showcase" }],
  ["Tech & Magic", "1.20.1", "neoforge", "47.1.106", { mods: 1900, packs: 300, world: 3300, save: "Tech World" }],
]) {
  add.run(name, name, mc, loader, loaderVersion);
  game(join(modrinth, "profiles", name), sizes);
}
db.close();

// The Minecraft Launcher: two profiles that share the one game folder, as its own profiles do.
const dot = join(roaming, ".minecraft");
put(
  join(dot, "launcher_profiles.json"),
  JSON.stringify(
    {
      profiles: {
        "6c1f0a52b3a94d6e8f1d3b7a9e2c4d10": {
          name: "",
          type: "latest-release",
          lastVersionId: "latest-release",
          created: "2025-03-02T10:00:00.000Z",
          lastUsed: "2026-11-30T19:12:00.000Z",
        },
        "0e9d7c3ab1f2485c9a6b4d2e8f7a1c35": {
          name: "fabric-loader-1.21.1",
          type: "custom",
          lastVersionId: "fabric-loader-0.16.14-1.21.1",
          created: "2025-06-14T10:00:00.000Z",
          lastUsed: "2026-12-06T21:40:00.000Z",
        },
      },
      settings: {},
      version: 3,
    },
    null,
    2,
  ) + "\n",
);
put(
  join(dot, "versions", "version_manifest_v2.json"),
  JSON.stringify({ latest: { release: "26.2", snapshot: "26.2" }, versions: [] }) + "\n",
);
put(
  join(dot, "versions", "fabric-loader-0.16.14-1.21.1", "fabric-loader-0.16.14-1.21.1.json"),
  JSON.stringify({ id: "fabric-loader-0.16.14-1.21.1", inheritsFrom: "1.21.1", type: "release" }) + "\n",
);
game(dot, { mods: 120, packs: 380, world: 1800, save: "My World" });
console.log("other launchers ready:", out);
