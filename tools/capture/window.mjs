// The launcher's own window, taken out of its repository at a release, for a lab build to draw.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { playing } from "./cast.mjs";
export const RELEASE = "2.3.2";
const slash = (p) => p.replaceAll("\\", "/");
// The few places where the window is not as the launcher ships it, because of what a picture is for.
const LAB = `        // Where something is, for cutting close-ups out: panel is the whole dialog or card around it.
        case "box": {
            let item = LayoutProbe.find(Window.window.contentItem, c.object)
            if (!item)
                return "{}"
            while (c.panel && item.parent && item.parent.width < Window.window.width - 2)
                item = item.parent
            const at = item.mapToItem(null, 0, 0)
            return JSON.stringify({ x: at.x, y: at.y, w: item.width, h: item.height })
        }
        // Brings something to the top of its page.
        case "scroll": {
            const item = LayoutProbe.find(Window.window.contentItem, c.object)
            let flick = item
            while (flick && flick.contentY === undefined)
                flick = flick.parent
            if (flick)
                flick.contentY = item.mapToItem(flick.contentItem, 0, 0).y - (c.above || 24)
            break
        }
        // Takes the keyboard's ring off whatever the page put it on.
        case "blur": Window.window.contentItem.forceActiveFocus(); break
`;
const FOR_PICTURES = [
  // They stay up all year, so it is never the season here: no snow, no button for it and no line in Settings.
  ["controls/Winter.qml", [/function inSeason\(\) \{[^}]*\}/g, "function inSeason() {\n        return false\n    }"]],
  // Friends come from written-down answers, which do not say how long somebody has been in a game (cast.mjs does).
  [
    "home/HomeFriendRow.qml",
    ["row.span(row.friend.since)", `row.span(row.friend.since || (${JSON.stringify(playing)})[row.friend.name] || 0)`],
  ],
  [
    "friends/ShareManageView.qml",
    // The box for a note stands in a pack shared through Portal; the made-up one came from a written-down answer.
    ["visible: Sharing.capabilities.changelog", "visible: true"],
    // 2.3.2 draws two buttons over each other where the words are long: Close, which the cross does too, makes room.
    ['objectName: "shareStop"', 'id: stopButton\n            objectName: "shareStop"'],
    ['objectName: "shareCrew"', 'id: crewButton\n                objectName: "shareCrew"'],
    ['objectName: "sharePush"', 'id: pushButton\n                objectName: "sharePush"'],
    [
      'text: qsTr("Close")\n                onClicked: view.finished()',
      'text: qsTr("Close")\n                visible: stopButton.implicitWidth + crewButton.implicitWidth + pushButton.implicitWidth + implicitWidth + 32 < footer.width\n                onClicked: view.finished()',
    ],
  ],
  // A PC with 16 GB, whichever one the pictures are taken on.
  ["instance/InstanceOverviewTab.qml", ["facts.prefs.systemMemoryMb", "16384"]],
  ["instance/InstanceSettingsTab.qml", ["tab.prefs.systemMemoryMb", "16384"], ["tab.prefs.memoryCeilingMb", "16384"]],
  // The row for snow is not there, so it does not count as a changed setting either.
  ["settings/SettingsPaneAppearance.qml", ['settingKey: "snow"', 'settingKey: ""']],
  // A lab build looks only in the folders it is given and takes Prism Launcher's instances for MultiMC's, as both keep
  // them the same way. This tells them apart again, with the folders as they are on a real PC.
  [
    "onboarding/ImportPanel.qml",
    ["backend.launchers", "apart"],
    ["panel.backend.notFound", 'panel.backend.notFound.filter(name => name !== "Prism Launcher")'],
    [
      "readonly property string phase: backend.importState",
      `readonly property var apart: {
        const list = []
        for (const l of backend.launchers) {
            if (l.launcherId !== "multimc") {
                list.push(l)
                continue
            }
            const part = (id, name, place, tint, from, to) => {
                const mine = l.instances.slice(from, to)
                return { launcherId: id, name: name, place: place, folder: place, mark: "", tint: Qt.color(tint), instances: mine, selectedCount: mine.length, doneCount: 0,
                         totalBytes: mine.reduce((sum, i) => sum + i.bytes, 0) }
            }
            list.push(part("prism", "Prism Launcher", "%APPDATA%\\\\PrismLauncher\\\\instances", "#7aa8ff", 0, 5))
            list.push(part("multimc", "MultiMC", "%LOCALAPPDATA%\\\\Programs\\\\MultiMC\\\\instances", "#9db0cf", 5, 7))
        }
        return list
    }
    readonly property string phase: backend.importState`,
    ],
  ],
  ["shell/Main.qml", [/( +)case "probe": \{/g, (all) => LAB + all]],
];

// Makes <beside>/qml-<ref> unless it is there. Delete it after a change to FOR_PICTURES.
export function exported(repo, beside, ref = RELEASE) {
  const qml = join(beside, "qml-" + ref),
    root = join(qml, "Portal");
  if (existsSync(join(root, "qmldir"))) return qml;
  rmSync(qml, { recursive: true, force: true });
  mkdirSync(qml, { recursive: true });
  writeFileSync(
    join(qml, "p.tar"),
    execFileSync("git", ["-C", repo, "archive", "--format=tar", ref, "launcher/qml/Portal"], { maxBuffer: 1 << 29 }),
  );
  execFileSync("tar", ["-xf", "p.tar", "--strip-components=2"], { cwd: qml });
  rmSync(join(qml, "p.tar"));
  const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
  let dir = "module Portal\n";
  for (const file of walk(root)
    .filter((f) => f.endsWith(".qml"))
    .sort()) {
    const single = /pragma Singleton/.test(readFileSync(file, "utf8").split("\n").slice(0, 3).join("\n")) ? "singleton " : "";
    dir += `${single}${file.split(/[\\/]/).pop().slice(0, -4)} 1.0 ${slash(relative(root, file))}\n`;
  }
  for (const [file, ...changes] of FOR_PICTURES) {
    let text = readFileSync(join(root, file), "utf8").replaceAll("\r\n", "\n");
    for (const [from, to] of changes) {
      const now = text.replaceAll(from, to);
      if (now === text) throw new Error(`${file} is not written the way FOR_PICTURES expects any more: ${from}`);
      text = now;
    }
    writeFileSync(join(root, file), text);
  }
  writeFileSync(join(root, "qmldir"), dir);
  return qml;
}
