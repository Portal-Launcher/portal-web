source: cb7b5ed2
title: Speicherplatz
seo: So spart Portal Launcher Speicherplatz
section: Mods und Packs
description: Portal behält nur eine Kopie einer Datei, die mehrere Instanzen nutzen. So funktioniert das, so viel hat es gespart, und so holst du dir mehr Platz zurück.
keywords: Speicherplatz, Speicher, Festplatte, SSD, Festplatte voll, doppelte Dateien, geteilte Dateien, Links, Cache, Cache leeren, archivieren, OneDrive, anderes Laufwerk, Minecraft Speicherplatz
---
Wenn zwei Instanzen genau dieselbe Datei enthalten, legen die meisten Launcher sie zweimal auf die Festplatte. Portal speichert sie nur einmal und verlinkt sie in jeder Instanz, die sie nutzt.

Das gilt nur für Dateien, die Byte für Byte identisch sind. Zwei Instanzen mit derselben Version einer Mod teilen sich eine Kopie. Zwei Instanzen mit verschiedenen Versionen dieser Mod behalten jeweils ihre eigene, denn das sind verschiedene Dateien.

Du musst nichts tun. Portal schaut sich deine Bibliothek kurz nach dem Start an und erneut, sobald in einer Instanz Dateien dazukommen. Das betrifft Mods, Ressourcenpakete und Shaderpacks.

## Sonst ändert sich nichts

Jede Instanz hat weiterhin ihre eigene Datei, unter ihrem Namen, in ihrem eigenen Ordner `mods`. Wenn du eine Mod in einer Instanz ein- oder ausschaltest, aktualisierst oder löschst, bleiben die anderen davon unberührt. Aktualisierst du eine Mod in einer, bekommt diese Instanz die neue Datei und die übrigen behalten die alte.

Eine Datei wird erst durch eine geteilte ersetzt, nachdem ihre Bytes verglichen wurden, und solange das Spiel dieser Instanz läuft, wird nichts angerührt.

## Was es gespart hat

**Einstellungen**, dann **Speicherplatz**, zeigt, wie viel Platz Portal belegt, wie viel die geteilten Kopien sparen und wie viel jede Instanz braucht. **Erneut prüfen** geht alle Instanzen sofort durch, statt zu warten.

Dateien, die keine Instanz mehr nutzt, werden automatisch gelöscht. Portal behält sie noch eine Weile, wenn „Rückgängig“ oder der Papierkorb sie vielleicht noch braucht.

## Instanzen, die ihre eigenen Kopien behalten

Solche Links funktionieren nur innerhalb eines Laufwerks und nicht überall. Eine Instanz behält vollständige Kopien ihrer Dateien, wie in jedem anderen Launcher, wenn ihr Ordner:

- auf einem anderen Laufwerk liegt als der Rest,
- in OneDrive liegt,
- auf einem Laufwerk liegt, das einer Datei keine zwei Namen geben kann, etwa FAT, exFAT und Netzlaufwerke.

Die Seite „Speicherplatz“ nennt jeden Ordner, für den das gilt, und sagt, warum.

## Mehr Platz zurückholen

Dieselbe Seite kann noch mehr:

- **Archivieren** packt eine Instanz, die du gerade nicht spielst, in eine Datei und nimmt sie aus deiner Bibliothek. **Wiederherstellen** holt sie so zurück, wie sie war.
- **Speicherplatz freigeben** löscht Dinge, die Portal erneut herunterladen kann: heruntergeladene Packs und Bilder, Versionslisten und Logs, die älter als 30 Tage sind.
- **Gespeicherte Dateien prüfen** liest jede geteilte Datei und vergleicht sie mit dem, was heruntergeladen wurde. Eine beschädigte Datei wird neu geholt.
