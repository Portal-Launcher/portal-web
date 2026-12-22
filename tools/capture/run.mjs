// Takes the site's pictures from the installed launcher.
//   node tools/capture/run.mjs <launcher repo> <fixture> <steps.json> <out> [git ref of the QML, default the newest tag]
import { execFileSync, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const [repo, fixture, stepsFile, out] = process.argv.slice(2, 6).map((p) => resolve(p));
const ref = process.argv[6] ?? "2.0.2";
const qml = join(fixture, "..", "qml");
rmSync(qml, { recursive: true, force: true });
mkdirSync(qml, { recursive: true });
mkdirSync(out, { recursive: true });
const tar = execFileSync("git", ["-C", repo, "archive", "--format=tar", ref, "launcher/qml/Portal"], { maxBuffer: 1 << 28 });
writeFileSync(join(qml, "p.tar"), tar);
execFileSync("tar", ["-xf", "p.tar", "--strip-components=2"], { cwd: qml });
const root = join(qml, "Portal");
cpSync(join(here, "stage"), join(root, "stage"), { recursive: true });
// Each other launcher's own icon. The launcher reads it from that launcher's program, which the
// made-up PC beside the fixture does not have, so the picture would show the stand-in folder tile.
// These are the same icons (marks/README.md says where each came from).
cpSync(join(here, "marks"), join(root, "stage", "marks"), { recursive: true });
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
// [file or "" for every file, what to find, what to put]: see the loop below.
const hidden = new Set();
const keyHints = [
  // tooltips and menu items name their key through a "shortcut" string: none, so they show the words alone
  ["", /\bshortcut: "[^"]+"/g, 'shortcut: ""'],
  ["wardrobe/SkinStage.qml", 'shortcut: stage.wide ? "Esc" : "F"', 'shortcut: ""'],
  ["settings/SettingsUndoBar.qml", 'tip: "Ctrl Z"', 'tip: ""'],
  // "Ctrl K" chip in the top bar's search button
  ["shell/TopBar.qml", /visible: command\.width > 150(\s+anchors\.right: parent\.right)/, "visible: false$1"],
  // "Ctrl F" in every filter field (library, instance content and logs, settings), "/" in Discover's search
  ["controls/SearchField.qml", "visible: field.hint.length > 0 && field.text.length === 0", "visible: false"],
  ["discover/DiscoverSearchField.qml", 'property string hint: "/"', 'property string hint: ""'],
  // the "Enter" keycap beside setup's buttons and the big "Ctrl K" caps on its last step
  ["onboarding/SetupKeyHint.qml", "property bool large: false", "property bool large: false\n    visible: false"],
  ["onboarding/SetupKeyHint.qml", "model: hint.keys", "model: []"],
  ["onboarding/SetupFlow.qml", "visible: primaryButton.visible && primaryButton.enabled", "visible: false"],
  // "Ctrl V" beside a way to add a skin, the "F2" cap over an empty screenshots tab, the key list in the skin editor
  ["controls/WayList.qml", 'readonly property string hint: modelData.hint || ""', 'readonly property string hint: ""'],
  ["instance/InstanceScreenshotsTab.qml", 'keyCap: "F2"', 'keyCap: ""'],
  ["wardrobe/SkinEditor.qml", "visible: side.height - sideColumn.y - sideColumn.height > height + 34", "visible: false"],
  // the palette: the key at the end of each row, and the strip of keys under the list, whose room the list takes
  ["shell/CommandPalette.qml", 'text: row.current ? qsTr("Enter  %1").arg(row.modelData.verb) : row.modelData.keys', 'text: ""'],
  ["shell/CommandPalette.qml", "anchors.bottomMargin: 40", "anchors.bottomMargin: 40\n            visible: false"],
  ["shell/CommandPalette.qml", "anchors.bottomMargin: 13", "anchors.bottomMargin: 13\n            visible: false"],
  ["shell/CommandPalette.qml", "63 + listHeight + 41", "63 + listHeight + 1"],
  ["shell/CommandPalette.qml", /height: parent\.height - 63 - 40/g, "height: parent.height - 63 - 1"],
];
let dir = "module Portal\n";
for (const file of walk(root).sort()) {
  if (!file.endsWith(".qml")) continue;
  const rel = relative(root, file).replaceAll("\\", "/");
  let text = readFileSync(file, "utf8");
  if (!rel.startsWith("stage/")) {
    const was = text;
    text = text
      .replace(/(?<![\w."'/-])Friends\./g, "StageFriends.")
      .replace(/(?<![\w."'/-])Sharing\./g, "StageSharing.")
      .replace(/target: Friends\b/g, "target: StageFriends")
      .replace(/target: Sharing\b/g, "target: StageSharing")
      .replace(/\bFriendsView \{/g, "StageFriendsView {");
    text = text.replace(/\bLibrary\.playBlock\b/g, "StageFriends.playBlock");
    if (rel === "friends/FriendsPage.qml")
      text = text
        .replace(/\bslot\.members\b/g, "StageFriends.membersOf(slot.name)")
        .replace(/\br\.members\b/g, "StageFriends.membersOf(r.name)")
        .replace(/\bmodelData\.members\b/g, "StageFriends.membersOf(modelData.name)");
    if (rel === "shell/AppWindow.qml") {
      // out of the way of whoever is using this PC
      text = text.replace(
        "visible: false",
        "visible: false\n    opacity: 0.02\n    flags: Qt.Tool | Qt.FramelessWindowHint | Qt.WindowDoesNotAcceptFocus | Qt.WindowTransparentForInput",
      );
      text = text.replace(
        /\}\s*$/,
        "\n    Capture { win: window; main: window.stageMain }\n    readonly property var stageMain: main\n}\n",
      );
    }
    // No keyboard-shortcut hints in the pictures (the launcher is dropping them). Each rule hides one
    // kind of hint so the layout closes up; a rule that no longer matches the QML is reported below.
    for (const [only, find, put] of keyHints) {
      if (only && only !== rel) continue;
      const next = text.replace(find, put);
      if (next !== text) hidden.add(String(find));
      else if (only) console.log("key hint rule did not apply:", rel, String(find));
      text = next;
    }
    // a finished launcher starts games and nothing else, so a running one is staged here
    if (rel === "controls/LaunchState.qml")
      text = text.replace("instance.running === true", "(instance.running === true || instance.name === StageFriends.running)");
    if (rel === "home/HomeHero.qml")
      text = text.replace("hero.instance !== null && hero.instance.running", 'hero.launch.phase === "running"');
    if (rel === "onboarding/ImportPanel.qml") {
      const next = text.replace(
        "source: row.launcher.mark",
        'source: row.launcher.mark.toString() !== "" ? row.launcher.mark : "../stage/marks/" + row.launcher.launcherId + ".png"',
      );
      if (next === text) console.log("launcher icon rule did not apply:", rel);
      text = next;
    }
    if (text !== was) writeFileSync(file, text);
  }
  const single = /pragma Singleton/.test(text.split("\n").slice(0, 3).join("\n")) ? "singleton " : "";
  dir += `${single}${rel.split("/").pop().slice(0, -4)} 1.0 ${rel}\n`;
}
writeFileSync(join(root, "qmldir"), dir);
console.log("key hint rules applied:", hidden.size, "of", keyHints.length);
const slash = (p) => p.replaceAll("\\", "/");
writeFileSync(
  join(root, "stage", "capture.json"),
  JSON.stringify({ out: slash(out), faces: slash(join(fixture, "faces")), steps: JSON.parse(readFileSync(stepsFile, "utf8")) }),
);
const exe = process.env.PORTAL_EXE ?? join(process.env.LOCALAPPDATA, "Programs", "PortalLauncher", "portallauncher.exe");
// Made-up other launchers beside the fixture (launchers.mjs), for setup's Import step: the launcher
// then looks for other launchers in there, and never in the real %APPDATA% of this PC.
const others = join(fixture, "..", "other-launchers", "AppData");
const places = existsSync(join(others, "Roaming")) ? { APPDATA: join(others, "Roaming"), LOCALAPPDATA: join(others, "Local") } : {};
const p = spawn(exe, ["-d", fixture], {
  env: {
    ...process.env,
    ...places,
    PORTAL_QML_DIR: qml,
    QML_XHR_ALLOW_FILE_READ: "1",
    QT_LOGGING_RULES: "qml.debug=true;js.debug=true",
    QT_FORCE_STDERR_LOGGING: "1",
  },
  stdio: ["ignore", "pipe", "pipe"],
});
let log = "";
const take = (d) => {
  log += d;
};
p.stdout.on("data", take);
p.stderr.on("data", take);
const limit = setTimeout(
  () => {
    console.log("timed out, closing the launcher this script started");
    p.kill();
  },
  Number(process.env.CAPTURE_LIMIT ?? 180) * 1000,
);
p.on("close", (code) => {
  clearTimeout(limit);
  writeFileSync(join(out, "log.txt"), log);
  console.log("exit", code);
  console.log(
    log
      .split("\n")
      .filter((l) => /capture|saved|rror|no such|Cannot|not a /.test(l))
      .slice(0, 60)
      .join("\n"),
  );
});
