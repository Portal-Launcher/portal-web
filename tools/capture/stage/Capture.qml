import QtQuick
import Portal
// Walks a list of steps read from a file and saves pictures of the window.
Item {
    id: c
    property var win
    property var main
    property var steps: []
    property int at: 0
    property string out: ""
    property real scale2: 2
    function read(url, then) {
        const x = new XMLHttpRequest()
        x.onreadystatechange = () => { if (x.readyState === XMLHttpRequest.DONE) then(JSON.parse(x.responseText)) }
        x.open("GET", url); x.send()
    }
    Component.onCompleted: read(Qt.resolvedUrl("capture.json"), j => { out = j.out; StageFriends.faces = j.faces; steps = j.steps; go.start() })
    Timer { id: go; interval: 2500; onTriggered: c.next() }
    function find(item, name) {
        if (!item) return null
        if (item.objectName === name && item.visible) return item
        for (const k of item.children) { const hit = find(k, name); if (hit) return hit }
        return null
    }
    function next() {
        if (at >= steps.length) { Qt.callLater(Qt.exit, 0); return }
        const s = steps[at++]
        console.log("capture step", at, JSON.stringify(s))
        try {
            if (s.lab) main.lab(s.lab)
            if (s.cast !== undefined) StageFriends.cast = s.cast
            if (s.settled !== undefined) StageFriends.settled = s.settled
            if (s.running !== undefined) StageFriends.running = s.running
            if (s.pushed) { const m = StageSharing.mine; m.changes = { added: [], updated: [], removed: [] }; m.changeCount = 0; m.version = 15; m.lastPush = Date.now() }
            if (s.size) { win.width = s.size[0]; win.height = s.size[1] }
            if (s.set) { const o = find(win.contentItem, s.set.object); if (o) o[s.set.name] = s.set.value; else console.log("no", s.set.object) }
            if (s.shot) {
                const item = s.item ? find(win.contentItem, s.item) : win.contentItem
                item.grabToImage(r => { console.log("saved", s.shot, r.saveToFile(out + "/" + s.shot + ".png")); go.interval = s.wait || 200; go.start() }, Qt.size(item.width * scale2, item.height * scale2))
                return
            }
        } catch (e) { console.log("capture error", e) }
        go.interval = s.wait || 800
        go.start()
    }
}
