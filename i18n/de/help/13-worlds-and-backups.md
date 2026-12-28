source: 1f3f801f
title: Welten und Sicherungen
seo: Minecraft-Welten sichern, wiederherstellen: Portal Launcher
section: Dein Spiel
description: Wo deine Welten liegen, wie du eine sicherst und zu einer früheren Kopie zurückkehrst und wie du eine Welt zwischen Instanzen verschiebst.
keywords: Sicherung, Backup, Spielstände, Speicherstände, wiederherstellen, Welt verloren, Welt beschädigt, Welt gelöscht, Welt importieren, Welt kopieren, Weltordner, saves, Map, Schnellstart, Minecraft Welt sichern
---
Jede Instanz hat ihre eigenen Welten. Sie stehen im Tab **Welten** der Instanz, mit ihrem Spielmodus, ihrer Größe und wann du sie zuletzt gespielt hast.

![Der Tab „Welten“ einer Instanz, mit einer Karte für jede Welt. Jede Karte hat die Schaltflächen „Spielen“ und „Sichern“, und darüber steht eine Schaltfläche „Welt importieren“.](worlds)

## Eine Welt sichern

Drücke auf **Sichern** auf der Karte der Welt. Portal macht eine Kopie der Welt, so wie sie gerade ist, und bewahrt sie bei der Instanz auf.

Eine Sicherung ist eine ganz normale ZIP-Datei der Welt, sie lässt sich also überall importieren, wo das mit der ZIP-Datei einer Welt geht. Hat sich die Welt seit ihrer letzten Sicherung nicht verändert, wird keine neue Kopie angelegt.

## Vor jedem Start sichern

Portal kann das für dich übernehmen. Das ist aus, bis du es einschaltest, und zwar bei jeder Instanz, für die es gelten soll.

1. Öffne die Instanz und geh zu ihrem Tab **Einstellungen**.
2. Schalte unter **Weltsicherungen** die Option **Welten vor jedem Start sichern** ein.
3. Stelle **Aufzubewahrende Sicherungen** auf 3, 5, 10 oder 20.

Kopiert werden nur Welten, die sich seit ihrer letzten Sicherung verändert haben. Die Zahl gilt pro Welt. Ältere Sicherungen werden gelöscht, um Platz zu schaffen, außer denen, die du selbst mit **Sichern** gemacht hast.

## Zu einer Sicherung zurückkehren

1. Öffne auf der Karte das Menü der Welt und wähle **Sicherung wiederherstellen**.
2. Wähle den Zeitpunkt, zu dem du zurückwillst.
3. Drücke auf **Wiederherstellen**.

Die Welt in ihrem jetzigen Zustand wird vorher als neue Sicherung gespeichert, das Wiederherstellen lässt sich also selbst rückgängig machen.

## Eine Welt sofort spielen

**Spielen** auf der Karte einer Welt startet das Spiel und öffnet diese Welt, ohne Titelbildschirm. Direkt in eine Welt zu springen geht nur, wenn die Minecraft-Version neu genug dafür ist. Bei einer älteren Version öffnest du die Welt über das Menü des Spiels.

Damit eine Instanz immer dieselbe Welt öffnet, geh zu ihrem Tab **Einstellungen** und stelle **Beim Spielstart** auf **Eine Welt**. Diese Auswahl gibt es nur, wenn das Minecraft der Instanz es unterstützt.

## Eine Welt importieren

Drücke auf **Welt importieren** und wähle eine `.zip`, oder zieh einen Weltordner oder eine `.zip` irgendwo auf den Tab „Welten“.

## Eine Welt in eine andere Instanz kopieren

Öffne das Menü der Welt und wähle **Zu einer anderen Instanz kopieren**. Das Original bleibt, wo es ist.

> Eine Welt, die in einem neueren Minecraft geöffnet wurde, kann nicht zu einem älteren zurück. Kopiere sie und behalte das Original, bevor du sie in einer neueren Version ausprobierst.

## Eine Welt löschen

Wähle **Löschen** im Menü der Welt. Die Welt wird nicht weggeworfen: Sie wandert in die Sicherungen der Instanz, und Portal bietet **Rückgängig** an. Später listet die Schaltfläche **Gelöscht** im Tab „Welten“ die Welten auf, die du gelöscht hast, mit einem **Wiederherstellen** für jede.

Eine Welt kann nicht gelöscht werden, solange das Spiel sie geöffnet hat.

## Wo die Dateien liegen

| Was | Wo |
|---|---|
| Welten | Der Ordner `saves` im Ordner `minecraft` der Instanz, der bei manchen Instanzen `.minecraft` heißt |
| Sicherungen | Der Ordner `backups\worlds` im Ordner der Instanz, ein Ordner für jede Welt |

**Ordner öffnen** im Menü einer Welt bringt dich direkt dorthin. Weil die Sicherungen in der Instanz liegen, werden sie beim Löschen der Instanz mit gelöscht. Für eine Kopie, die davor sicher ist, [exportiere die Instanz](/help/export-and-import) samt ihren Welten oder kopiere die ZIP-Dateien der Sicherungen an einen anderen Ort.

**Einstellungen**, dann **Speicherplatz**, zeigt, wie viel Platz all deine Sicherungen belegen.
{{#config.accounts}}{{#config.sharedWorlds}}

## Eine Welt mit Freunden teilen

Du und deine Freunde könnt eine Welt abwechselnd hosten, ohne Server. Siehe [Eine Welt teilen](/help/shared-worlds).
{{/config.sharedWorlds}}{{/config.accounts}}
