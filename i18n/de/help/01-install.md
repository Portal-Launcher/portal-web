source: 89aee778
title: Portal installieren
seo: Portal Launcher auf Windows, Mac und Linux installieren
section: Leg los
description: Portal Launcher auf Windows, macOS oder Linux installieren: herunterladen, an der ersten Warnung vorbei, bei Minecraft anmelden und das erste Pack starten.
keywords: herunterladen, Download, Setup, Installer, installieren, SmartScreen, Der Computer wurde durch Windows geschützt, Trotzdem ausführen, Administrator, Administratorrechte, Zip, erster Start, wo die Dateien liegen, AppData, Spielstatistiken, Optionen, 2.0.1, Mac, macOS, DMG, Dennoch öffnen, Gatekeeper, kann nicht geöffnet werden, Apple konnte nicht überprüfen, Linux, AppImage, chmod, Steam Deck, FUSE
---
Portal läuft unter Windows 10 und Windows 11{{#release.dmg}}, unter macOS 13 oder neuer{{/release.dmg}}{{#release.appimage}}, unter Linux{{/release.appimage}}, und es ist kostenlos. Unter Windows braucht der Installer keine Administratorrechte: Er läuft unter deinem Benutzerkonto und legt Portal in deinen eigenen Benutzerordner.{{#release.dmg}} Für den Mac siehe [Auf einem Mac](#on-a-mac).{{/release.dmg}}{{#release.appimage}} Für Linux siehe [Unter Linux](#on-linux).{{/release.appimage}}

## Herunterladen und ausführen

1. [Lade den Installer herunter]({{release.web}}). Er ist klein und holt beim Installieren die neueste Version von Portal. Willst du stattdessen alles in einer Datei, nimm den [vollständigen Installer]({{release.setup.url}}) ({{release.setupSize}}).
2. Öffne die Datei.{{^config.signed}} Windows zeigt vielleicht ein blaues Fenster mit **Der Computer wurde durch Windows geschützt**. Drücke auf **Weitere Informationen** und dann **Trotzdem ausführen**.{{/config.signed}}
3. Drücke auf **Portal installieren** oder zuerst **Optionen**. In den Optionen kannst du einen anderen Ordner oder eine andere Version wählen{{^release.asksStatistics}} und eine Desktopverknüpfung hinzufügen{{/release.asksStatistics}}{{#release.asksStatistics}}, eine Desktopverknüpfung hinzufügen und **Spielstatistiken** ausschalten, die ein Portal-Konto für dein Profil speichert{{/release.asksStatistics}}. So oder so macht der Installer Portal zu der App, die `modrinth://`- und `curseforge://`-Links öffnet.
4. Wenn er fertig ist, findest du Portal in deinem Startmenü.

{{^config.signed}}> **Warum die Warnung?** Der Installer von Portal ist noch nicht codesigniert, und Windows warnt vor jeder unsignierten Datei. Wenn du lieber prüfst als vertraust, siehe [Deinen Download prüfen](/help/check-your-download).{{#config.signPath}} Wie das Signieren ablaufen wird, steht in der [Richtlinie zur Codesignierung](/code-signing).{{/config.signPath}}

{{/config.signed}}> **Der vollständige Installer fragt dasselbe, auf seiner Seite „Komponenten“.** **Visual Studio Runtime** und **Start Menu Shortcut** sind schon ausgewählt{{#release.asksStatistics}}, und **Play statistics** auch{{/release.asksStatistics}}. **Shell Association**, standardmäßig aus, fügt Portal bei Packdateien zu **Öffnen mit** hinzu. Der Teil **Visual Studio Runtime** lädt die Visual-C++-Laufzeit von Microsoft herunter und führt dafür Microsofts eigenen Installer aus, der vielleicht nach Administratorrechten fragt. Sonst fragt nichts im vollständigen Installer danach.

{{#release.dmg}}## Auf einem Mac

Portal läuft unter macOS 13 Ventura oder neuer, auf Macs mit Apple Silicon und auf Intel-Macs. Es ist eine App für beide.

1. [Lade das Disk-Image herunter]({{release.dmg.url}}) ({{release.dmgSize}}) und öffne es.
2. Zieh **Portal Launcher** in **Programme**.
3. Öffne Portal aus **Programme**. Beim ersten Mal sagt macOS, dass es nicht überprüfen kann, ob Portal frei von Schadsoftware ist, weil Portal noch nicht von Apple notarisiert ist. Drücke auf **Fertig**.
4. Öffne die **Systemeinstellungen**, dann **Datenschutz & Sicherheit**. Drücke weiter unten, neben der Zeile zu Portal Launcher, auf **Dennoch öffnen** und bestätige mit deinem Passwort oder Touch ID. Ab dann öffnet sich Portal wie jede andere App.

Unter macOS 13 und 14 geht es kürzer: Klicke in **Programme** bei gedrückter Ctrl-Taste auf Portal Launcher, wähle **Öffnen** und dann noch einmal **Öffnen**.

> **Warum die Warnung?** Ohne sie öffnet sich eine App nur, wenn sie mit einem kostenpflichtigen Apple-Entwicklerkonto signiert und zur Prüfung an Apple geschickt wurde. Bei der Mac-App von Portal ist das noch nicht so. Wenn du lieber prüfst als vertraust, siehe [Deinen Download prüfen](/help/check-your-download).

{{/release.dmg}}{{#release.appimage}}## Unter Linux

Portal für Linux ist ein AppImage für 64-Bit-x86-PCs, das Steam Deck eingeschlossen. Es bringt mit, was es braucht, und läuft deshalb auf den meisten Distributionen, ohne dass du etwas installieren musst.

1. [Lade das AppImage herunter]({{release.appimage.url}}) ({{release.appimageSize}}).
2. Erlaube, dass es als Programm läuft: Öffne in deinem Dateimanager die **Eigenschaften** der Datei und schalte **Datei als Programm ausführen** ein (der genaue Wortlaut hängt vom Desktop ab), oder führe `chmod +x {{release.appimage.name}}` in einem Terminal aus.
3. Öffne es. Beim ersten Mal trägt sich Portal mit seinem Symbol in dein Anwendungsmenü ein und wird zu der App, die `modrinth://`- und `curseforge://`-Links öffnet, sofern das nicht schon eine andere App tut. Leg die Datei ab, wo du willst: Der Menüeintrag folgt ihr, wenn du sie verschiebst, und Portal aktualisiert genau diese Datei, wenn eine neue Version da ist.

Wenn du AppImageLauncher oder Gear Lever benutzt, legen die den Menüeintrag an, und Portal rührt ihn nicht an. Um Portal aus dem Menü zu nehmen, lösche `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`: Die Datei wird nicht wieder angelegt.

Startet es nicht, öffne es über ein Terminal, um zu sehen, woran es liegt. Auf manchen älteren Distributionen braucht ein AppImage FUSE: Installiere das Paket, das bei deiner Distribution `fuse` oder `libfuse2` heißt, oder führe das AppImage mit `--appimage-extract-and-run` aus.

{{/release.appimage}}## Der erste Start

![Der erste Bildschirm der Einrichtung, mit einer Sprachauswahl in einer Ecke, „Einrichtung überspringen“ in der anderen und einer Schaltfläche „Geh hindurch“ in der Mitte.](setup)

Beim ersten Öffnen fragt Portal ein paar Dinge:

- **Dein Minecraft-Konto.** Du meldest dich in deinem Browser auf Microsofts eigener Seite an, mit einem kurzen Code, den Portal dir zeigt. Portal sieht dein Passwort nie. Du kannst das auf später verschieben, aber das Spiel startet erst, wenn ein Konto angemeldet ist, das Minecraft: Java Edition besitzt. Siehe [Minecraft-Konten](/help/minecraft-accounts).
- **Instanzen, die du schon hast.** Ist ein anderer Launcher installiert, bietet Portal an, seine Instanzen herüberzukopieren. Siehe [Aus einem anderen Launcher umziehen](/help/move-in).
- **Wie es aussehen soll.** Dunkel, hell oder wie Windows, dazu eine Akzentfarbe. Beides kannst du später in den Einstellungen ändern.
- **Leistung.** Portal stellt Arbeitsspeicher und Java nach dem ein, was dein PC hat. Ändere, was dir falsch vorkommt.
- **Deine erste Instanz.** Wähle Minecraft ohne Mods oder ein beliebtes Modpack, oder überspringe das.

## Wo alles liegt

| Was | Wo |
|---|---|
| Der Launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Deine Instanzen, Welten, Einstellungen und Konten | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Auf einem Mac: deine Instanzen, Welten, Einstellungen und Konten | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Unter Linux: deine Instanzen, Welten, Einstellungen und Konten | `~/.local/share/PortalLauncher` |
{{/release.appimage}}
Unter Windows fügst du einen der beiden Pfade in die Adressleiste des Datei-Explorers ein, um ihn zu öffnen. Um Instanzen auf einem anderen Laufwerk aufzubewahren, siehe [Deine Instanzen und Daten verschieben](/help/folders).

## Ohne den Installer

[Lade stattdessen die ZIP-Datei herunter]({{release.zip.url}}), entpacke sie irgendwo und führe `portallauncher.exe` aus. Im Startmenü wird nichts eingetragen. Deine Instanzen und Einstellungen landen trotzdem in `%APPDATA%\PortalLauncher`, genau wie mit dem Installer.

## Umstieg von 2.0.1 oder älter

Die Updatefunktion in diesen Versionen kann 2.0.2 oder neuer nicht installieren, weil sich die Namen der Launcher-Dateien geändert haben. Lade den Installer oben herunter und führe ihn einmal aus. Er ersetzt die alte Installation, und der erste Start bietet an, deine Instanzen und Konten aus dem alten Ordner zu übernehmen. Der alte Ordner bleibt, wie er war.
