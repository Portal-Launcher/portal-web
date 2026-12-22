pragma Singleton
import QtQuick
import Portal
// Stands in for the launcher's Sharing backend while the site's pictures are taken.
QtObject {
    id: s
    function face(n) { return StageFriends.face(n) }
    function member(id, name, f, role) { return { userId: id, name: name, avatar: face(f), role: role || "member" } }
    property QtObject mine: QtObject {
        property string packId: "p1"; property string instanceId: "cherry-valley"; property string name: "Cherry Valley SMP"; property string role: "owner"
        property string ownerId: "me"; property string ownerName: "Marlow"; property url ownerAvatar: s.face("makena")
        property var members: [s.member("me", "Marlow", "makena", "owner"), s.member("u1", "Novaa", "ari"), s.member("u2", "KelpForest", "kai"), s.member("u8", "Juniper", "alex"), s.member("u4", "Wren", "zuri")]
        property bool membersKnown: true
        property var pending: [{ userId: "u6", name: "Dusk", avatar: s.face("noor") }]
        property string link: "https://modrinth.com/share/cherryvalley"; property double linkExpires: Date.now() + 5 * 86400000; property int linkDays: 7; property int linkUses: 4; property int linkMaxUses: 10; property bool linkBusy: false
        property int version: 14; property double lastPush: Date.now() - 26 * 3600000; property string lastChangelog: ""
        property var changes: ({ added: [{ name: "Waystones", version: "21.1.20", source: "modrinth", size: 1210000 }, { name: "Farmer's Delight", version: "3.2.5", source: "modrinth", size: 3400000 }], updated: [{ name: "Sodium", from: "0.6.9", to: "0.6.13" }], removed: [] })
        property int changeCount: 3; property bool changesKnown: true; property var update: null; property bool updateAvailable: false; property bool ownerUploading: false
        property var optionalMods: []; property bool shareCrashes: true; property var health: ({ total: 0 }); property string busy: ""; property double progress: 0; property string stage: ""
    }
    property QtObject theirs: QtObject {
        property string packId: "p2"; property string instanceId: "cogs-and-copper"; property string name: "Cogs & Copper"; property string role: "member"
        property string ownerId: "u3"; property string ownerName: "brickmason_"; property url ownerAvatar: s.face("efe")
        property var members: [s.member("u3", "brickmason_", "efe", "owner"), s.member("me", "Marlow", "makena"), s.member("u6", "Dusk", "noor"), s.member("u10", "Mossback", "sunny")]
        property bool membersKnown: true; property var pending: []
        property string link: ""; property double linkExpires: 0; property int linkDays: 7; property int linkUses: 0; property int linkMaxUses: 10; property bool linkBusy: false
        property int version: 7; property double lastPush: Date.now() - 2 * 3600000; property string lastChangelog: ""
        property var changes: ({ added: [], updated: [], removed: [] }); property int changeCount: 0; property bool changesKnown: true
        property var update: ({ version: 8, added: [{ name: "Farmer's Delight", version: "1.2.7", source: "modrinth", size: 3400000 }, { name: "Create Deco", version: "2.0.2", source: "modrinth", size: 2100000 }], updated: [{ name: "Create", from: "6.0.4", to: "6.0.6" }, { name: "JEI", from: "19.21.0", to: "19.21.2" }], removed: [], size: 18400000 })
        property bool updateAvailable: true; property bool ownerUploading: false
        property var optionalMods: []; property bool shareCrashes: false; property var health: ({ total: 0 }); property string busy: ""; property double progress: 0; property string stage: ""
    }
    // the same pack from the other side: what a friend sees after Marlow pushes
    property QtObject friendView: QtObject {
        property string packId: "p3"; property string instanceId: "cogs-and-copper"; property string name: "Cherry Valley SMP"; property string role: "member"
        property string ownerId: "me"; property string ownerName: "Marlow"; property url ownerAvatar: s.face("makena")
        property var members: [s.member("me", "Marlow", "makena", "owner"), s.member("u1", "Novaa", "ari"), s.member("u2", "KelpForest", "kai"), s.member("u3", "brickmason_", "efe"), s.member("u8", "Juniper", "alex")]
        property bool membersKnown: true; property var pending: []
        property string link: ""; property double linkExpires: 0; property int linkDays: 7; property int linkUses: 0; property int linkMaxUses: 10; property bool linkBusy: false
        property int version: 14; property double lastPush: Date.now() - 60000; property string lastChangelog: ""
        property var changes: ({ added: [], updated: [], removed: [] }); property int changeCount: 0; property bool changesKnown: true
        property var update: ({ version: 15, added: s.mine.changes.added, updated: s.mine.changes.updated, removed: [], size: 5900000 })
        property bool updateAvailable: true; property bool ownerUploading: false
        property var optionalMods: []; property bool shareCrashes: false; property var health: ({ total: 0 }); property string busy: ""; property double progress: 0; property string stage: ""
    }
    property var packs: StageFriends.faces.length === 0 ? [] : [mine, theirs]
    property int updateCount: 1
    property int unpushedCount: 1
    property QtObject job: QtObject { property string instanceId: ""; property string phase: "idle"; property bool active: false; property var files: null; property int fileCount: 0; property int doneCount: 0; property int fileIndex: 0; property double sent: 0; property double total: 0; property double progress: 0; property double speed: 0; property int secondsLeft: 0; property string stage: ""; property string error: ""; property string failedFile: ""; property int skippedDisabled: 0; property var result: null }
    property var capabilities: ({ memberVersions: false, crashReports: false, health: false, crashes: false, optional: true, autoPush: true, linkUses: true })
    signal changed()
    function byId(id) { return id === "p3" ? friendView : packs.find(p => p.packId === id) || null }
    function packFor(i) { const id = typeof i === "string" ? i : i ? i.instanceId || i.id : ""; return packs.find(p => p.instanceId === id) || null }
    function manifest(i) { return null }
    function invite(p, ids) {} function cancelInvite(p, id) {} function copyLink(p) {} function setLink(p, a, b) {} function setOptional(a, b, c) {} function setShareCrashes(a, b) {}
    function start(a, b) {} function push(p) {} function retry() {} function cancel() {} function leave(p) {} function stop(p) {} function removeMember(p, id) {} function update(p) {} function lab(c) {}
}
