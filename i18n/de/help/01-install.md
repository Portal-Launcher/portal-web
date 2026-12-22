source: cce76ddb
title: Portal installieren
seo: Portal Launcher auf Windows, Mac und Linux installieren
section: Leg los
description: Portal Launcher auf Windows, macOS oder Linux installieren: herunterladen, an der ersten Warnung vorbei, bei Minecraft anmelden und das erste Paket starten.
keywords: herunterladen, Download, Setup, Installer, installieren, SmartScreen, Der Computer wurde durch Windows geschützt, Trotzdem ausführen, Administrator, Administratorrechte, Zip, erster Start, wo die Dateien liegen, AppData, Spielstatistiken, Optionen, 2.0.1, Mac, macOS, DMG, Dennoch öffnen, Gatekeeper, kann nicht geöffnet werden, Apple konnte nicht überprüfen, Linux, AppImage, chmod, Steam Deck, FUSE
---
Portal läuft unter Windows 10 und Windows 11{{#release.dmg}}, unter macOS 13 oder neuer{{/release.dmg}}{{#release.appimage}}, unter Linux{{/release.appimage}}, und es ist kostenlos. Unter Windows läuft sein Installer als du, ohne Administratorrechte, und legt Portal in deinen eigenen Benutzerordner.{{#release.dmg}} Auf einem Mac siehe [Auf einem Mac](#on-a-mac).{{/release.dmg}}{{#release.appimage}} Unter Linux siehe [Unter Linux](#on-linux).{{/release.appimage}}

## Herunterladen und ausführen

1. [Lad den Installer herunter]({{release.web}}). Er ist klein und holt beim Installieren das neueste Portal. Willst du stattdessen alles in einer Datei, nimm den [vollständigen Installer]({{release.setup.url}}) ({{release.setupSize}}).
2. Öffne die Datei.{{^config.signed}} Windows zeigt vielleicht ein blaues Fenster mit **Der Computer wurde durch Windows geschützt**. Drück **Weitere Informationen** und dann **Trotzdem ausführen**.{{/config.signed}}
3. Drück **Portal installieren** oder zuerst **Optionen**. In den Optionen kannst du einen anderen Ordner oder eine andere Version wählen{{^release.asksStatistics}} und eine Desktopverknüpfung hinzufügen{{/release.asksStatistics}}{{#release.asksStatistics}}, eine Desktopverknüpfung hinzufügen und **Spielstatistiken** ausschalten, die ein Portal-Konto speichert, um dir dein Jahr zu zeigen{{/release.asksStatistics}}. So oder so macht der Installer Portal zu der App, die `modrinth://`- und `curseforge://`-Links öffnet.
4. Wenn er fertig ist, findest du Portal in deinem Startmenü.

{{^config.signed}}> **Warum die Warnung?** Der Installer von Portal ist noch nicht codesigniert, und Windows warnt vor jeder unsignierten Datei. Wenn du lieber prüfst als vertraust, siehe [Deinen Download prüfen](/help/check-your-download).{{#config.signPath}} Wie das Signieren ablaufen wird, steht in der [Richtlinie zur Codesignierung](/code-signing).{{/config.signPath}}

{{/config.signed}}> **Der vollständige Installer fragt dasselbe, auf seiner Seite „Komponenten“.** **Visual Studio Runtime** und **Start Menu Shortcut** sind schon ausgewählt{{#release.asksStatistics}}, und **Play statistics** auch{{/release.asksStatistics}}. **Shell Association**, standardmäßig aus, fügt Portal bei Paketdateien zu **Öffnen mit** hinzu. Der Teil **Visual Studio Runtime** lädt die Visual-C++-Laufzeit von Microsoft herunter und führt den eigenen Installer von Microsoft dafür aus, der vielleicht nach Administratorrechten fragt. Sonst tut das nichts im vollständigen Installer.

{{#release.dmg}}## Auf einem Mac

Portal läuft unter macOS 13 Ventura oder neuer, auf Macs mit Apple Silicon und auf Intel-Macs. Es ist eine App für beide.

1. [Lad das Disk-Image herunter]({{release.dmg.url}}) ({{release.dmgSize}}) und öffne es.
2. Zieh **Portal Launcher** in **Programme**.
3. Öffne Portal aus **Programme**. Beim ersten Mal sagt macOS, dass es nicht überprüfen kann, ob Portal frei von Schadsoftware ist, weil Portal noch nicht von Apple notarisiert ist. Drück **Fertig**.
4. Öffne die **Systemeinstellungen**, dann **Datenschutz & Sicherheit**. Drück weiter unten, neben der Zeile zu Portal Launcher, auf **Dennoch öffnen** und bestätige mit deinem Passwort oder Touch ID. Ab dann öffnet sich Portal wie jede andere App.

Unter macOS 13 und 14 geht es kürzer: Klick in **Programme** bei gedrückter Ctrl-Taste auf Portal Launcher, wähl **Öffnen** und dann noch einmal **Öffnen**.

> **Warum die Warnung?** Apple lässt eine App erst ohne sie öffnen, wenn ein kostenpflichtiges Apple-Entwicklerkonto sie signiert und zur Prüfung an Apple geschickt hat. Die Mac-App von Portal ist das noch nicht. Wenn du lieber prüfst als vertraust, siehe [Deinen Download prüfen](/help/check-your-download).

{{/release.dmg}}{{#release.appimage}}## Unter Linux

Portal für Linux ist ein AppImage für 64-Bit-x86-PCs, das Steam Deck eingeschlossen. Es bringt mit, was es braucht, und läuft deshalb auf den meisten Distributionen, ohne dass du etwas installieren musst.

1. [Lad das AppImage herunter]({{release.appimage.url}}) ({{release.appimageSize}}).
2. Erlaube, dass es als Programm läuft: Öffne in deinem Dateimanager die **Eigenschaften** der Datei und schalte **Datei als Programm ausführen** ein (die Worte unterscheiden sich von Desktop zu Desktop), oder führ `chmod +x {{release.appimage.name}}` in einem Terminal aus.
3. Öffne es. Beim ersten Mal trägt sich Portal mit seinem Symbol in dein Anwendungsmenü ein und wird zu der App, die `modrinth://`- und `curseforge://`-Links öffnet, sofern das nicht schon eine andere App tut. Bewahr die Datei auf, wo du willst: Der Menüeintrag folgt ihr, wenn du sie verschiebst, und Portal aktualisiert genau diese Datei, wenn eine neue Version da ist.

Wenn du AppImageLauncher oder Gear Lever benutzt, legen diese den Menüeintrag an, und Portal lässt ihren in Ruhe. Um Portal aus dem Menü zu nehmen, lösch `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`: Die Datei wird nicht wieder angelegt.

Startet es nicht, starte es aus einem Terminal, um zu sehen, warum. Auf manchen älteren Distributionen braucht ein AppImage FUSE: Installier das Paket, das deine Distribution `fuse` oder `libfuse2` nennt, oder führ es mit `--appimage-extract-and-run` aus.

{{/release.appimage}}## Der erste Start

![Der erste Bildschirm der Einrichtung, mit einer Sprachauswahl in einer Ecke, „Einrichtung überspringen“ in der anderen und einer Schaltfläche „Tritt hindurch“ in der Mitte.](setup)

Beim ersten Öffnen fragt Portal ein paar Dinge:

- **Dein Minecraft-Konto.** Du meldest dich in deinem Browser auf der Seite von Microsoft selbst an, mit einem kurzen Code, den Portal dir zeigt. Portal sieht dein Passwort nie. Du kannst das auf später verschieben, aber das Spiel startet erst, wenn ein Konto angemeldet ist, das Minecraft: Java Edition besitzt. Siehe [Minecraft-Konten](/help/minecraft-accounts).
- **Instanzen, die du schon hast.** Ist ein anderer Launcher installiert, bietet Portal an, seine Instanzen herüberzukopieren. Siehe [Aus einem anderen Launcher umziehen](/help/move-in).
- **Wie es aussehen soll.** Dunkel, hell oder wie Windows, dazu eine Akzentfarbe. Beides kannst du später in den Einstellungen ändern.
- **Leistung.** Portal stellt Arbeitsspeicher und Java nach dem ein, was dein PC hat. Ändere, was dir falsch vorkommt.
- **Deine erste Instanz.** Wähl Minecraft ohne Mods oder ein beliebtes Modpaket, oder überspring es.

## Wo die Dinge landen

| Was | Wo |
|---|---|
| Der Launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Deine Instanzen, Welten, Einstellungen und Konten | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Auf einem Mac: deine Instanzen, Welten, Einstellungen und Konten | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Unter Linux: deine Instanzen, Welten, Einstellungen und Konten | `~/.local/share/PortalLauncher` |
{{/release.appimage}}
Unter Windows fügst du einen der beiden Pfade in die Adressleiste des Datei-Explorers ein, um ihn zu öffnen. Um Instanzen auf einem anderen Laufwerk aufzubewahren, siehe [Deine Instanzen und Daten verschieben](/help/folders).

## Lieber ohne Installer

[Lad stattdessen das Zip herunter]({{release.zip.url}}), entpack es irgendwo und führ `portallauncher.exe` aus. Im Startmenü wird nichts hinzugefügt. Deine Instanzen und Einstellungen landen trotzdem in `%APPDATA%\PortalLauncher`, genau wie mit dem Installer.

## Du kommst von 2.0.1 oder älter

Die Updatefunktion in diesen Versionen kann 2.0.2 oder neuer nicht installieren, weil sich die Namen der Launcher-Dateien geändert haben. Lad den Installer oben herunter und führ ihn einmal aus. Er ersetzt die alte Installation, und der erste Start bietet an, deine Instanzen und Konten aus dem alten Ordner zu übernehmen. Der alte Ordner bleibt, wie er war.
