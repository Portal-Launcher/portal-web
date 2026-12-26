// Takes the site's pictures: the launcher players have, drawing a made-up library.
//   PORTAL_LAB_EXE=<lab build>/portallauncher.exe node tools/capture/run.mjs <launcher repo> <fixture> <steps.json> <out> [git ref]
// The window comes from the launcher's own files at that ref (RELEASE in window.mjs unless said), with only the few
// changes window.mjs lists. The program under it is a lab build made from the same release or a little later: the real launcher with the driver that takes
// pictures and never shows a window (tools/dev/LAB.md in the launcher's repository says how to get one and what the
// steps are). Two things on top of the driver's own steps: "{fixture}" in a step becomes the fixture's folder, and
// { "do": "look", "dark": true, "accent": "#b46cff" } is short for the theme command.
//   PORTAL_ACCOUNT  the lab-account.txt friends.mjs wrote: signed in to that service on this PC, friends and all
//   LIVE_DISCOVER   1: Discover's front page from Portal's public list, signed in nowhere
//   LIVE_SITES      1: asks Modrinth for mod updates, as the launcher does by itself
//   OTHERS          a folder of launchers.mjs: the made-up other launchers setup finds
//   SCALE           picture pixels per launcher pixel (2.5)
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { constants, setPriority } from "node:os";
import { join, resolve } from "node:path";
import { RELEASE, exported } from "./window.mjs";
const [repo, fixture, stepsFile, out] = process.argv.slice(2, 6).map((p) => resolve(p));
const ref = process.argv[6] ?? RELEASE,
  exe = process.env.PORTAL_LAB_EXE,
  slash = (p) => p.replaceAll("\\", "/");
if (!exe || !existsSync(exe)) throw new Error("PORTAL_LAB_EXE has to name the portallauncher.exe of a lab build");
// A lab run never gets near anybody's real launcher.
if (!existsSync(join(fixture, ".portal-fixture"))) throw new Error(`${fixture} was not made by fixture.mjs`);

const qml = exported(repo, join(fixture, ".."), ref);

mkdirSync(out, { recursive: true });
rmSync(join(out, "results.json"), { force: true });
const steps = JSON.parse(readFileSync(stepsFile, "utf8").replaceAll("{fixture}", slash(fixture))).map((s) =>
  s.do === "look" ? { do: "call", cmd: "theme", dark: s.dark, accent: s.accent ?? "#b46cff" } : s,
);
const script = join(out, "steps.json");
writeFileSync(script, JSON.stringify(steps));
const local = join(out, "localappdata");
rmSync(local, { recursive: true, force: true });
mkdirSync(local, { recursive: true });
const others = process.env.OTHERS && join(resolve(process.env.OTHERS), "AppData"),
  roaming = others ? join(others, "Roaming") : join(out, "appdata");
mkdirSync(roaming, { recursive: true });
const account = process.env.PORTAL_ACCOUNT ? readFileSync(process.env.PORTAL_ACCOUNT, "utf8").trim().split(/\r?\n/) : null;
if (account && !/^http:\/\/127\.0\.0\.1:\d+\/v1$/.test(account[1])) throw new Error("the account has to be on a service on this PC");
const limit = Number(process.env.CAPTURE_LIMIT ?? 240);
const p = spawn(exe, ["-d", fixture], {
  env: {
    ...process.env,
    APPDATA: roaming,
    // A scripted run looks for other launchers only where it is told to.
    ...(others
      ? {
          PORTAL_IMPORT_ROOTS: ["Roaming/PrismLauncher", "Local/Programs/MultiMC", "Roaming/ModrinthApp", "Roaming/.minecraft"]
            .map((f) => join(others, f))
            .join(";"),
        }
      : {}),
    LOCALAPPDATA: others ? join(others, "Local") : local,
    PORTAL_QML_DIR: qml,
    QML_DISK_CACHE: "aot",
    PORTAL_UI_SCRIPT: script,
    PORTAL_UI_OUT: out,
    PORTAL_UI_TIMEOUT: String(limit),
    PORTAL_LAB_PICTURES: "1",
    QT_SCALE_FACTOR: String(Number(process.env.SCALE ?? 2.5) / Number(process.env.SCREEN_SCALE ?? 1.25)),
    // With no account it is told of a service that is not there, so nothing goes out.
    ...(process.env.LIVE_DISCOVER ? {} : { PORTAL_API_URL: account ? account[1] : "http://127.0.0.1:9/v1" }),
    ...(account && !process.env.LIVE_DISCOVER ? { PORTAL_LAB_ACCOUNT: account[0] } : {}),
    ...(process.env.LIVE_SITES ? { PORTAL_LIVE_SITES: "1" } : {}),
  },
  stdio: ["ignore", "pipe", "pipe"],
  windowsHide: true,
});
// Pictures are decoded on the window's lowest thread, which gets nothing on a PC where something else is busy: a step
// up, and that thread stands beside everybody else's ordinary ones.
try {
  setPriority(p.pid, constants.priority.PRIORITY_ABOVE_NORMAL);
} catch {}
let log = "";
p.stdout.on("data", (d) => (log += d));
p.stderr.on("data", (d) => (log += d));
const timer = setTimeout(() => (console.log("timed out, closing the launcher this script started"), p.kill()), (limit + 30) * 1000);
p.on("close", (code) => {
  clearTimeout(timer);
  writeFileSync(join(out, "log.txt"), log);
  console.log("exit", code);
  if (!existsSync(join(out, "results.json"))) return console.log("no results; see log.txt");
  const r = JSON.parse(readFileSync(join(out, "results.json"), "utf8"));
  if (r.shell !== "launcher") console.log("not the new window:", r.shell, r.fellBack ?? "");
  for (const s of r.steps ?? []) {
    if (s.error) console.log("failed:", s.do, s.object ?? s.cmd ?? "", s.error);
    if (s.do === "shot") console.log(s.name, `${s.w}x${s.h}`, s.unsettled ? "UNSETTLED " + s.unsettled : "");
  }
  for (const w of (r.qmlWarnings ?? []).slice(0, 8)) console.log("warning:", w);
});
