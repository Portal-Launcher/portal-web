// One run with its helpers: starts what it needs, takes the pictures and stops all of it again, so nothing is left open.
//   node tools/capture/session.mjs <launcher repo> <fixture> <steps.json> <out> [git ref]
//   FRIENDS=<portal-api repo>  Marlow's friends from the real service on this PC (friends.mjs)
//   SIGNED_IN=1                Marlow signed in, without the service (signed-in.mjs)
//   SHELF=<folder>             Discover lists made-up packs with the pictures in that folder (discover.mjs)
//   UPDATES=1                  and the mods have newer versions
//   PORT=8971                  the helpers answer on this port and the next one, so two sessions can run side by side
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)),
  args = process.argv.slice(2),
  beside = join(resolve(args[1]), ".."),
  env = { ...process.env },
  port = Number(env.PORT ?? 8971),
  helpers = [];
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
const helper = (...a) => helpers.push(spawn(process.execPath, a, { stdio: "inherit", windowsHide: true }));
// A helper and what it started, by its number.
const stop = () =>
  helpers.splice(0).forEach((h) => (process.platform === "win32" ? spawnSync("taskkill", ["/T", "/F", "/PID", String(h.pid)]) : h.kill()));
process.on("exit", stop);
if (env.SHELF) {
  helper(join(here, "discover.mjs"), env.SHELF, resolve(args[1]), String(port));
  env.PORTAL_CONTENT_STANDIN = `http://127.0.0.1:${port}`;
}
if (env.FRIENDS || env.SIGNED_IN) {
  const folder = join(beside, "acc-" + port),
    account = join(folder, "lab-account.txt");
  mkdirSync(folder, { recursive: true });
  rmSync(account, { force: true });
  if (env.FRIENDS) helper(join(here, "friends.mjs"), env.FRIENDS, folder);
  else helper(join(here, "signed-in.mjs"), folder, String(port + 1));
  for (let n = 0; n < 240 && !existsSync(account); n++) await pause(500);
  if (!existsSync(account)) throw new Error("the friends service did not start");
  // Everybody is in their game before the launcher opens, or it says so in a corner of the first picture.
  if (env.FRIENDS) await pause(6000);
  env.PORTAL_ACCOUNT = account;
}
spawnSync(process.execPath, [join(here, "run.mjs"), ...args], { stdio: "inherit", env });
stop();
