source: ed330f43
title: Portal aktualisieren oder entfernen
seo: Portal Launcher aktualisieren oder deinstallieren
section: Hilfe und Sicherheit
description: Portal Launcher mit einem Klick aktualisieren, den Zeitpunkt wählen und unter Windows, Mac oder Linux deinstallieren, ohne Minecraft-Welten zu verlieren.
keywords: Update, aktualisieren, upgraden, neue Version, nach Updates suchen, automatisches Update, deinstallieren, entfernen, Portal löschen, neu installieren, Welten behalten, übrige Dateien, Reste, Mac, AppImage, Linux, Papierkorb, uninstall
---
## Aktualisieren

Portal sucht einmal am Tag nach einer neuen Version und sagt dir, wenn es eine gibt. Nichts wird installiert, ohne dich zu fragen. Ein Update ersetzt den Launcher und lässt deine Instanzen, Einstellungen und Konten in Ruhe.

Um selbst nachzusehen, drücke **Strg K**, tippe **neuer** und wähle **Nach neuerem Portal suchen**. Das öffnet die Einstellungen, wo du auf **Jetzt prüfen** drückst.

Wie oft Portal nachsieht und ob es fertige oder frühe Versionen bekommt, legst du in **Einstellungen** unter **Allgemein** fest. Siehe [Neue Versionen früher bekommen](/help/beta-channel).

{{#release.dmg}}**Auf einem Mac** sagt dir Portal, wenn eine neue Version da ist, und **Nach Updates suchen** in **Einstellungen** unter **Allgemein** lädt das Disk-Image herunter. Öffne es, zieh Portal Launcher noch einmal in **Programme** und wähle **Ersetzen**. Deine Instanzen bleiben, wo sie sind.

{{/release.dmg}}{{#release.appimage}}**Unter Linux** aktualisiert sich das AppImage selbst: Portal holt nur die Teile der neuen Version, die sich geändert haben, in dieselbe Datei.

{{/release.appimage}}> **Mit 2.0.1 oder älter** kann der eingebaute Updater 2.0.2 oder neuer nicht installieren. [Lade den Installer herunter]({{release.setup.url}}) und führe ihn einmal aus. Siehe [Portal installieren](/help/install).

## Entfernen

Öffne in Windows die **Einstellungen**, dann **Apps**, dann **Installierte Apps**. Suche Portal Launcher und wähle **Deinstallieren**. Das entfernt das Programm, seine Verknüpfungen und seinen Eintrag in der Liste der installierten Apps.

Beim Deinstallieren bleiben deine Daten, wo sie sind. Deine Instanzen, Welten, Einstellungen und Konten bleiben in `%APPDATA%\PortalLauncher`, bis du diesen Ordner selbst löschst.
{{#release.dmg}}
**Auf einem Mac** ziehst du Portal Launcher aus **Programme** in den Papierkorb. Deine Daten bleiben in `~/Library/Application Support/PortalLauncher`, bis du diesen Ordner löschst.
{{/release.dmg}}{{#release.appimage}}
**Unter Linux** löschst du das AppImage und seinen Menüeintrag, `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`. Deine Daten bleiben in `~/.local/share/PortalLauncher`, bis du diesen Ordner löschst.
{{/release.appimage}}
## Deine Welten behalten

Deine Instanzen mit ihren Welten liegen in `%APPDATA%\PortalLauncher`. Bevor du diesen Ordner löschst, kopiere alles, was du behalten willst. Die Welten einer Instanz liegen in ihrem Ordner `saves`. Wenn du Instanzen auch in anderen Ordnern aufbewahrst, listet **Einstellungen** sie unter **Ordner** auf: siehe [Deine Instanzen und Daten verschieben](/help/folders).

Wenn du die ZIP-Datei statt des Installers benutzt hast, gibt es nichts zu deinstallieren: Lösche den Ordner, den du entpackt hast. Deine Daten liegen auch in diesem Fall in `%APPDATA%\PortalLauncher`.
