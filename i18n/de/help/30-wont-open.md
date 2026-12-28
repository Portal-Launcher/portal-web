source: df35a9cf
title: Portal lässt sich nicht installieren oder öffnen
seo: Portal Launcher lässt sich nicht installieren oder öffnen
section: Hilfe und Sicherheit
description: Was du tust, wenn Windows oder dein Virenschutz den Installer blockiert, wenn nach dem Start von Portal nichts passiert oder wenn sein Fenster nicht richtig angezeigt wird.
keywords: Virus, Virenschutz, Antivirus, Defender, Malware, Trojaner, Fehlalarm, False Positive, SmartScreen, blockiert, unbekannter Herausgeber, öffnet nicht, startet nicht, nichts passiert, leeres Fenster, schwarzer Bildschirm, weißer Bildschirm, vcruntime140.dll, msvcp140.dll, DLL fehlt, klassisches Fenster, Launcher-Log, stürzt beim Start ab, schließt sich sofort, Portal Launcher startet nicht
---
Auf dieser Seite geht es um den Launcher selbst. Wenn Portal aufgeht, aber das Spiel nicht, siehe [Einen Absturz beheben](/help/fix-a-crash).

## Windows blockiert den Installer

Ein blaues Fenster sagt **Der Computer wurde durch Windows geschützt**. Drücke auf **Weitere Informationen** und dann **Trotzdem ausführen**.

Windows zeigt das bei jeder Datei, die nicht codesigniert ist, und der Installer von Portal ist noch nicht signiert. Die Warnung betrifft das fehlende Zertifikat, nicht den Inhalt der Datei.

## Dein Virenschutz warnt davor

Aus demselben Grund warnt ein Virenschutzprogramm vielleicht vor dem Installer oder vor den Dateien von Portal. Glaub dieser Seite nicht einfach, dass die Warnung falsch ist. Prüfe stattdessen die Datei:

1. Stelle sicher, dass du sie von dieser Website oder von den [GitHub-Releases](https://github.com/{{config.repo}}/releases) von Portal heruntergeladen hast.
2. Folge [Deinen Download prüfen](/help/check-your-download). Damit weist du nach, dass die Datei diejenige ist, die öffentlich aus dem Quellcode von Portal gebaut wurde, und dass niemand sie danach verändert hat.

Ist die Prüfung bestanden, ist die Datei das, was das Projekt veröffentlicht hat, und du kannst sie in deinem Virenschutz zulassen. Schlägt die Prüfung fehl, lösche die Datei und lade sie hier noch einmal herunter.

## Der Installer fragt nach Administratorrechten

Der Installer von Portal selbst tut das nicht. Einer seiner Teile, **Visual Studio Runtime**, lädt die Visual-C++-Laufzeit von Microsoft herunter und führt den Installer von Microsoft dafür aus, und der fragt vielleicht nach. Schlägt der Download fehl, macht der Installer von Portal ohne sie weiter.

## Windows sagt, dass eine Datei fehlt

Kommt beim Start von Portal eine Meldung zu `VCRUNTIME140.dll` oder `MSVCP140.dll`, fehlt dem PC die Visual-C++-Laufzeit. Entweder:

- führe den Installer von Portal noch einmal aus und lass **Visual Studio Runtime** ausgewählt, oder
- installiere sie selbst, mit [dem Installer von Microsoft](https://aka.ms/vs/17/release/vc_redist.x64.exe). Das ist dieselbe Datei, die der Installer von Portal holt.

{{#release.dmg}}## Auf einem Mac: Es heißt, die App kann nicht geöffnet werden

Beim ersten Mal sagt macOS, dass es Portal Launcher nicht auf Schadsoftware überprüfen kann, weil Portal noch nicht von Apple notarisiert ist. Drücke auf **Fertig**, öffne die **Systemeinstellungen**, dann **Datenschutz & Sicherheit**, und drücke neben Portal Launcher auf **Dennoch öffnen**. Unter macOS 13 und 14 klickst du in **Programme** bei gedrückter Ctrl-Taste auf die App und wählst **Öffnen**. Das machst du nur einmal. Siehe [Portal installieren](/help/install#on-a-mac).

{{/release.dmg}}{{#release.appimage}}## Unter Linux: Das AppImage tut nichts

Stelle sicher, dass es als Programm ausgeführt werden darf (`chmod +x`), und starte es dann aus einem Terminal, um zu sehen, was es sagt. Auf manchen älteren Distributionen braucht ein AppImage FUSE: Installiere das Paket `fuse` oder `libfuse2`, oder starte das AppImage mit `--appimage-extract-and-run`. Siehe [Portal installieren](/help/install#on-linux).

{{/release.appimage}}## Das Fenster ist leer oder sieht falsch aus

Portal hat zwei Fenster: das, das es seit 2.0 hat, und das klassische von davor. Kann das neue Fenster auf deinem PC nicht angezeigt werden, öffnet Portal von selbst das klassische Fenster.

Um das klassische Fenster selbst zu öffnen, drücke **Windows-Taste R**, füge das hier ein und drücke die Eingabetaste:

```
"%LOCALAPPDATA%\Programs\PortalLauncher\portallauncher.exe" --classic
```

{{#release.dmg}}Auf einem Mac, im Terminal: `"/Applications/Portal Launcher.app/Contents/MacOS/portallauncher" --classic`. {{/release.dmg}}{{#release.appimage}}Unter Linux: `./PortalLauncher-Linux-x86_64.AppImage --classic`. {{/release.appimage}}Wenn das klassische Fenster funktioniert und das neue nicht, [melde es](/help/get-help). Das ist ein Fehler, von dem wir wissen sollten.

## Es heißt, der Datenordner konnte nicht angelegt werden

Portal bewahrt deine Instanzen und Einstellungen in `%APPDATA%\PortalLauncher` auf und kann nicht weitermachen, wenn es diesen Ordner nicht anlegen kann. Die Meldung nennt den Ordner, den es versucht hat. Stelle sicher, dass dein Benutzerkonto dort schreiben darf.{{#release.dmg}} Auf einem Mac ist dieser Ordner `~/Library/Application Support/PortalLauncher`.{{/release.dmg}}{{#release.appimage}} Unter Linux ist es `~/.local/share/PortalLauncher`.{{/release.appimage}}

## Du hast 2.0.1 oder älter, und das Update schlägt fehl

Die Updatefunktion in diesen Versionen kann 2.0.2 oder neuer nicht installieren. Lade den Installer herunter und führe ihn einmal aus. Siehe [Portal installieren](/help/install).

## Das eigene Log des Launchers finden

Portal schreibt bei jedem Start ein eigenes Log. Es ist vom Log des Spiels getrennt.

```
%APPDATA%\PortalLauncher\logs\PortalLauncher-0.log
```

{{#release.dmg}}Auf einem Mac liegt es in `~/Library/Application Support/PortalLauncher/logs`. {{/release.dmg}}{{#release.appimage}}Unter Linux liegt es in `~/.local/share/PortalLauncher/logs`. {{/release.appimage}}Die Datei, die auf `-0` endet, ist der neueste Start, und `-1` bis `-4` sind die Starts davor. Lies sie, bevor du sie jemandem schickst, denn sie kann deinen Benutzernamen in Dateipfaden enthalten. Dann [frag nach Hilfe](/help/get-help) und häng sie an.

## Noch einmal installieren

Wenn du den [Installer]({{release.setup.url}}) noch einmal ausführst, werden die Dateien des Launchers ersetzt. Deine Instanzen und Einstellungen liegen in einem anderen Ordner und bleiben unberührt.
