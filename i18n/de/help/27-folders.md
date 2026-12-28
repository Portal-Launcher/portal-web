source: 8b48eaee
title: Deine Instanzen und Daten verschieben
seo: Portal-Launcher-Daten auf ein anderes Laufwerk verschieben
section: Mach es zu deinem
description: Instanzen auf einem anderen Laufwerk speichern, herausfinden, wo Portal alles ablegt, und Portal mit seinen Daten direkt daneben starten.
keywords: Instanzen verschieben, anderes Laufwerk, Laufwerk D, zweite Festplatte, externe Festplatte, USB-Stick, Instanzordner, Datenordner, AppData, wo sind meine Dateien, Speicherort ändern, portabel, portable, portable.txt, Laufwerk C voll, OneDrive
---
Portal besteht aus zwei Teilen: dem Launcher selbst und deinen Daten. Zu deinen Daten gehören deine Instanzen mit ihren Welten und Mods sowie deine Einstellungen und Konten.

| Was | Wo es anfangs liegt |
|---|---|
| Der Launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Deine Daten | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Auf einem Mac: der Launcher | `/Applications/Portal Launcher.app` |
| Auf einem Mac: deine Daten | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Unter Linux: der Launcher | das AppImage, wo auch immer du es aufbewahrst |
| Unter Linux: deine Daten | `~/.local/share/PortalLauncher` |
{{/release.appimage}}| Deine Instanzen | Der Ordner `instances` in deinen Daten |

Unter Windows fügst du einen Pfad in die Adressleiste des Datei-Explorers ein, um ihn zu öffnen.{{#release.dmg}} Auf einem Mac drückst du im Finder **Umschalt Befehl G** und fügst ihn ein.{{/release.dmg}} **Ordner öffnen** im Menü einer Instanz führt direkt zu dieser Instanz.

## Instanzen auf einem anderen Laufwerk speichern

Den meisten Platz brauchen die Instanzen, und Portal kann sie von mehr als einem Ort lesen.

1. Öffne **Einstellungen**, dann **Ordner**.
2. Drücke neben **Instanzordner** auf **Ordner hinzufügen** und wähle einen Ordner auf dem anderen Laufwerk.
3. Wähle beim neuen Ordner **Als Standard festlegen**. Neue Instanzen landen ab jetzt dort.

Instanzen, die schon in einem Ordner liegen, den du hinzufügst, erscheinen in deiner Bibliothek.

## Eine vorhandene Instanz verschieben

Dafür hat Portal keine Schaltfläche. Eine Instanz ist ein Ordner mit einer Kopie von Minecraft darin, also verschiebst du den Ordner:

1. Schließe Portal.
2. Verschiebe im Datei-Explorer den Ordner der Instanz aus dem alten Instanzordner in den neuen.
3. Starte Portal. Die Instanz ist wie vorher in deiner Bibliothek.

Beide Ordner müssen in der Liste **Instanzordner** stehen. Wenn du Ordner lieber nicht von Hand verschieben willst, [exportiere die Instanz](/help/export-and-import) als **Portal-ZIP** und importiere sie wieder, nachdem du den neuen Ordner zum Standard gemacht hast.

> Instanzen auf einem anderen Laufwerk als der Rest behalten vollständige Kopien ihrer Mods, statt sie zu teilen, und brauchen deshalb mehr Platz. Dasselbe gilt für einen Ordner in OneDrive. Siehe [Speicherplatz](/help/disk-space).

## Ein Laufwerk, das nicht angeschlossen ist

Wenn Portal einen Instanzordner nicht erreichen kann, sagt es das in **Einstellungen** unter **Ordner**. Schließe das Laufwerk an, dann kommen seine Instanzen zurück.

## Einen Ordner aus der Liste nehmen

Jeder Ordner in der Liste kann aus Portal entfernt werden. Seine Instanzen verschwinden aus deiner Bibliothek, und die Dateien bleiben auf der Festplatte.

## Die anderen Ordner

Auf derselben Seite legst du fest, wo ein paar weitere Dinge hinkommen:

| Ordner | Was darin liegt |
|---|---|
| **Mod-Ordner** | Ein gemeinsamer Ort für Mod-Dateien. Portal schaut hier nach, wenn eine Mod [von Hand geholt werden muss](/help/download-by-hand). |
| **Symbolordner** | Instanzsymbole, die du selbst hinzufügst. |
| **Java-Ordner** | Die Java-Versionen, die Portal herunterlädt. |
| **Skins-Ordner** | Die Skins in deiner Garderobe. |

Ein Pfad, der nicht mit einem Laufwerksbuchstaben (oder auf einem Mac oder unter Linux mit `/`) beginnt, liegt im Datenordner von Portal.

## Alles verschieben oder Portal auf ein Laufwerk legen

Portal entscheidet bei jedem Start, wo seine Daten liegen. Es nimmt das Erste davon, das zutrifft:

1. Einen Ordner, der in der Befehlszeile angegeben ist: `portallauncher.exe --dir D:\PortalData`
2. Einen Ordner, der in der Umgebungsvariable `PORTALLAUNCHER_DATA_DIR` steht.
3. Einen Ordner namens `UserData` neben `portallauncher.exe`.
4. Den eigenen Ordner des Launchers, wenn neben `portallauncher.exe` eine Datei namens `portable.txt` liegt.
5. `%APPDATA%\PortalLauncher`{{#release.dmg}}, auf einem Mac `~/Library/Application Support/PortalLauncher`{{/release.dmg}}{{#release.appimage}}, unter Linux `~/.local/share/PortalLauncher`{{/release.appimage}}.

{{#release.dmg}}Auf einem Mac gelten nur die ersten beiden. {{/release.dmg}}{{#release.appimage}}Unter Linux nimmt das AppImage `--dir` und die Umgebungsvariable genauso an: `PortalLauncher-Linux-x86_64.AppImage --dir ~/PortalData`.{{/release.appimage}}

Um Portal von einem Laufwerk aus zu benutzen, [lade die ZIP-Datei herunter](/download), entpacke sie auf das Laufwerk und leg vor dem ersten Start eine leere Datei namens `portable.txt` neben `portallauncher.exe`. Alles, was Portal schreibt, bleibt dann in diesem Ordner.

Um vorhandene Daten zu verschieben, schließe Portal, kopiere den Inhalt von `%APPDATA%\PortalLauncher` an den neuen Ort und starte Portal auf einem der Wege oben. Behalte den alten Ordner, bis du deine Instanzen im neuen gesehen hast.

## Bevor du etwas löschst

Deine Welten liegen in deinen Instanzen. [Welten und Sicherungen](/help/worlds-and-backups) sagt, wo, und [Portal aktualisieren oder entfernen](/help/update-or-remove) sagt, was beim Deinstallieren übrig bleibt.
