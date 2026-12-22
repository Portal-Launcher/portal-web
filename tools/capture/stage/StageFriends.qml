pragma Singleton
import QtQuick
import Portal
// Stands in for the launcher's Friends backend while the site's pictures are taken.
QtObject {
    id: s
    property string faces: ""
    function face(n) { return "file:///" + faces + "/" + n + ".png" }
    property bool signedIn: true
    property bool signingIn: false
    property var me: ({ userId: "me", name: "Marlow", username: "Marlow", avatar: face("makena") })
    function person(id, name, f, presence, playing, instanceId, server, since, lastSeen) {
        return { userId: id, name: name, avatar: face(f), presence: presence, playing: playing, instanceId: instanceId, inviteId: "", packId: "",
            server: server, since: since, lastSeen: lastSeen ? Date.now() - lastSeen * 3600000 : 0, minecraftName: name, minecraftUuid: "", friendSince: Date.now() - 86400000 * 200, gone: false }
    }
    // -1: the usual mix of packs. 0 to 4: one evening in one pack, with that many friends in it, in the order they arrive.
    property int cast: -1
    // false: each of them has only just arrived
    property bool settled: true
    // the name of the instance whose game is up
    property string running: ""
    property var evening: [["u1", "Novaa", "ari", 84], ["u2", "KelpForest", "kai", 51], ["u3", "brickmason_", "efe", 23], ["u8", "Juniper", "alex", 6]].map((p, i) =>
        i < cast ? person(p[0], p[1], p[2], "playing", "Cherry Valley SMP", "cherry-valley", "Cherry Valley", settled ? p[3] : 0, 0) : person(p[0], p[1], p[2], "offline", "", "", "", 0, 3 + i))
    property var all: faces.length === 0 ? [] : cast >= 0 ? evening : [
        person("u1", "Novaa", "ari", "playing", "Cherry Valley SMP", "cherry-valley", "Cherry Valley", 84, 0),
        person("u2", "KelpForest", "kai", "playing", "Cherry Valley SMP", "cherry-valley", "Cherry Valley", 51, 0),
        person("u3", "brickmason_", "efe", "playing", "Cogs & Copper", "cogs-and-copper", "", 23, 0),
        person("u8", "Juniper", "alex", "online", "", "", "", 0, 0),
        person("u4", "Wren", "zuri", "online", "", "", "", 0, 0),
        person("u6", "Dusk", "noor", "offline", "", "", "", 0, 3),
        person("u10", "Mossback", "sunny", "offline", "", "", "", 0, 26),
        person("u11", "Halcyon", "steve", "offline", "", "", "", 0, 70)]
    property var online: all.filter(f => f.presence !== "offline")
    property int onlineCount: online.length
    property int playingCount: all.filter(f => f.presence === "playing").length
    property int count: all.length
    property var requests: faces.length === 0 ? [] : [{ userId: "u7", name: "Pim", avatar: face("sunny"), sentAt: Date.now() - 5 * 3600000 }]
    property var outgoing: []
    property var invites: []
    property var recentPlayers: []
    property bool adding: false
    property bool presenceKnown: true
    property bool loading: false
    property bool pageShown: false
    property var capabilities: ({ recentPlayers: false, modrinth: false, lastSeen: true, since: true, playTime: true, minecraft: true })
    signal changed(); signal sessionChanged(); signal linkReceived(string kind, string id); signal addFinished(bool ok, string message)
    function byId(id) { return all.find(f => f.userId === id) || null }
    function inviteById(id) { return null }
    function canJoin(p) { return !!p && p.presence === "playing" && (p.instanceId || "").length > 0 }
    function validName(n) { return true }
    function skinFor(n) { return "" }
    function inviteIdFrom(t) { return "" }
    function openInviteText(t) { return false }
    function takeLinks() { return [] }
    function removing(id) { return false }
    // nobody is signed out in a picture
    property var playBlock: ({})
    function membersOf(what) { return all.filter(f => f.presence === "playing" && f.playing === what) }
    function refresh() {} function join(id) {} function add(n) {} function accept(id) {} function decline(id) {} function cancelRequest(id) {} function remove(id) {}
    function signIn() {} function cancelSignIn() {} function signOut() {} function lab(c) {} function acceptInvite(i) {} function declineInvite(i) {} function dismissInvite(i) {} function openInvite(i) {}
    function linkMinecraft(a, b, c) {} function unlinkMinecraft(a) {}
}
