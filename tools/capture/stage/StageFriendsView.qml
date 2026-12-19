import QtQuick
import Portal
// The friends list in rows, the way FriendsView.cpp makes them.
QtObject {
    id: v
    property string search: ""
    property var folded: ({})
    property bool settled: true
    property int matchCount: StageFriends.count
    property int count: rows.count
    property ListModel rows: ListModel { dynamicRoles: true }
    function blank(o) {
        return Object.assign({ key: "", kind: "", section: "", count: 0, folded: false, userId: "", name: "", avatar: "", minecraftName: "", minecraftUuid: "", presence: "", playing: "", instanceId: "", inviteId: "", server: "", since: 0, lastSeen: 0, flashAt: 0, members: [] }, o)
    }
    function setFolded(s, x) {}
    function indexOfUser(id) { for (let i = 0; i < rows.count; i++) if (rows.get(i).userId === id) return i; return -1 }
    function rebuild() {
        rows.clear()
        const all = StageFriends.all
        for (const section of ["playing", "online", "offline"]) {
            const some = all.filter(f => f.presence === section)
            if (!some.length) continue
            rows.append(blank({ key: "section:" + section, kind: "header", section: section, name: section === "playing" ? "In game" : section === "online" ? "Online" : "Offline", count: some.length }))
            if (section === "playing") {
                for (const what of [...new Set(some.map(f => f.playing))]) {
                    const m = some.filter(f => f.playing === what)
                    rows.append(blank(Object.assign({}, m[0], { key: "session:" + what, kind: "session", section: section, count: m.length, name: what, members: m })))
                }
            } else for (const f of some) rows.append(blank(Object.assign({}, f, { key: f.userId, kind: "friend", section: section })))
        }
    }
    Component.onCompleted: rebuild()
    property Connections watch: Connections { target: StageFriends; function onAllChanged() { v.rebuild() } }
}
