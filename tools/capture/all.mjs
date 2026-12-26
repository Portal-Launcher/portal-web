// Takes every picture of the launcher again, in every language the site speaks, and makes what the site serves of them.
//   npm run pictures                      all of it: everything that is not there yet, then src/img
//   npm run pictures -- de ja             only these languages
//   npm run pictures -- de --set=mods     only one set of pictures (steps.mjs), taken again even if it is there
//   npm run pictures -- --fresh           everything once more, after a new release
//   npm run pictures -- --cut             takes nothing: only makes src/img from what is there
// It can be stopped at any point; the next run goes on after the last finished set. Two launchers run side by side
// (WORKERS=1 for one). About eight minutes for each language, a little more than half that with two at a time.
//   PORTAL_LAB_EXE   the portallauncher.exe of a lab build of the release (tools/dev/LAB.md in the launcher's repository)
//   PORTAL_REPO      the launcher's repository, with the release's tag (default: ../PortalLauncher)
//   PORTAL_ART       the folder with worlds/ and shelf/, the paintings the made-up library is made of (default: .capture)
//   PORT             the helpers answer from this port up (8971)
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { images } from "../images.mjs";
import { sets, stepsOf } from "./steps.mjs";
import { exported } from "./window.mjs";
import { known } from "./words.mjs";
import { odd } from "./odd.mjs";
const here = dirname(fileURLToPath(import.meta.url)),
  root = join(here, "../.."),
  work = join(root, ".capture"),
  shots = join(work, "shots"),
  art = resolve(process.env.PORTAL_ART ?? work),
  repo = resolve(process.env.PORTAL_REPO ?? join(root, "../PortalLauncher")),
  port = Number(process.env.PORT ?? 8971),
  flags = process.argv.slice(2).filter((a) => a.startsWith("--")),
  only = flags.find((a) => a.startsWith("--set="))?.slice(6),
  web = JSON.parse(readFileSync(join(root, "i18n/languages.json"), "utf8"))
    .languages.filter((l) => l.web)
    .map((l) => l.code),
  asked = process.argv.slice(2).filter((a) => !a.startsWith("--")),
  codes = asked.length ? asked : web;
for (const c of codes)
  if (!web.includes(c)) throw new Error(`${c} is not a language of the site: i18n/languages.json has ${web.join(", ")}`);
if (only && !sets[only]) throw new Error(`the sets are ${Object.keys(sets).join(", ")}`);

// The set with updates and the one that starts setup leave their mark on the made-up library, so they come last.
const order = ["pages", "looks", "store", "windows", "mods", "setup"].filter((s) => !only || s === only);
const wanted = (set) => stepsOf([set]).flatMap((s) => (s.do === "shot" ? [s.name] : []));
const finished = (code, set) => {
  const results = join(shots, code, set, "results.json");
  if (!existsSync(results)) return false;
  const made = JSON.parse(readFileSync(results, "utf8")).steps.filter((s) => s.do === "shot");
  return wanted(set).every(
    (name) =>
      made.some((s) => s.name === name) &&
      !made.some((s) => s.name === name && (s.unsettled || s.error)) &&
      existsSync(join(shots, code, set, name + ".png")),
  );
};
const run = (args, env, log) =>
  new Promise((ok) => {
    let said = "";
    const p = spawn(process.execPath, args, { cwd: root, env: { ...process.env, ...env }, windowsHide: true });
    p.stdout.on("data", (d) => (said += d));
    p.stderr.on("data", (d) => (said += d));
    p.on("close", (code) => {
      if (log) writeFileSync(log, said);
      ok({ code, said });
    });
  });
async function take(code, n) {
  const mine = order.filter((s) => only || flags.includes("--fresh") || !finished(code, s));
  if (!mine.length) return console.log(code, "is all there");
  const fixture = join(work, "fixture-" + code),
    others = join(work, "launchers-" + n);
  const made = await run([join(here, "fixture.mjs"), fixture, art, code]);
  if (made.code) throw new Error(`the made-up library in ${code}: ${made.said}`);
  if (mine.includes("setup")) await run([join(here, "launchers.mjs"), others]);
  for (const set of mine) {
    const out = join(shots, code, set),
      from = Date.now();
    for (let tries = 2; tries; tries--) {
      rmSync(out, { recursive: true, force: true });
      mkdirSync(out, { recursive: true });
      const script = join(work, `steps-${code}-${set}.json`);
      writeFileSync(script, JSON.stringify(stepsOf([set])));
      await run(
        [join(here, "session.mjs"), repo, fixture, script, out],
        {
          PORT: String(port + 2 * n),
          SHELF: join(art, "shelf"),
          SIGNED_IN: "1",
          CAPTURE_LIMIT: "900",
          ...(set === "mods" ? { UPDATES: "1" } : {}),
          ...(set === "setup" ? { OTHERS: others } : {}),
        },
        join(out, "session.txt"),
      );
      if (finished(code, set)) break;
    }
    console.log(
      code,
      set,
      finished(code, set) ? `${Math.round((Date.now() - from) / 1000)} s` : `NOT FINISHED, see ${join(out, "session.txt")}`,
    );
  }
  rmSync(fixture, { recursive: true, force: true });
}

if (!flags.includes("--cut")) {
  if (!existsSync(join(art, "worlds")) || !existsSync(join(art, "shelf"))) throw new Error(`no worlds and shelf in ${art} (PORTAL_ART)`);
  mkdirSync(shots, { recursive: true });
  const window_ = exported(repo, work);
  // a changed list of what differs in the window is a reason to take it out of the repository again
  if (statSync(join(here, "window.mjs")).mtimeMs > statSync(join(window_, "Portal/qmldir")).mtimeMs) {
    rmSync(window_, { recursive: true, force: true });
    exported(repo, work);
  }
  for (const c of codes)
    if (!known(c)) console.log(`${c}: words.mjs has no descriptions of the made-up mods and packs yet, so they are in English`);
  const queue = [...codes];
  const worker = async (n) => {
    for (let code; (code = queue.shift());) await take(code, n);
  };
  await Promise.all(Array.from({ length: Number(process.env.WORKERS ?? 2) }, (_, n) => worker(n)));
}
const missing = await images(
  shots,
  codes.filter((c) => existsSync(join(shots, c))),
);
const unlike = await odd(
  shots,
  web.filter((c) => existsSync(join(shots, c))),
);
for (const name of unlike) console.log(`${name} looks different from the other languages: look at it, and take it again with --set`);
const { code } = await run([join(root, "tools/placeholders.mjs")]);
// Words that do not fit, as the launcher's own look for them says: faults of the launcher, to be mended there.
for (const c of codes)
  for (const set of order) {
    const results = join(shots, c, set, "results.json");
    if (!existsSync(results)) continue;
    for (const s of JSON.parse(readFileSync(results, "utf8")).steps)
      if (s.cmd === "layout" && s.value)
        for (const w of JSON.parse(s.value))
          if (w.what !== "instanceName") console.log(`${c} ${s.name}: ${w.what} ${w.kind} ${w.other ?? ""}`);
  }
process.exitCode = missing || code ? 1 : 0;
