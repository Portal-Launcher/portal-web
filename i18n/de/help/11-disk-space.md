source: 32184875
title: Speicherplatz
seo: So spart Portal Launcher Speicherplatz
section: Mods und Pakete
description: Portal behält nur eine Kopie einer Datei, die mehrere Instanzen nutzen. So funktioniert das, so viel hat es gespart, und so holst du dir mehr Platz zurück.
keywords: Speicherplatz, Speicher, Festplatte, SSD, Festplatte voll, doppelte Dateien, geteilte Dateien, Links, Cache, Cache leeren, archivieren, OneDrive, anderes Laufwerk, Minecraft Speicherplatz
---
Wenn zwei Instanzen genau dieselbe Datei enthalten, legen die meisten Launcher sie zweimal auf die Festplatte. Portal behält sie einmal und verlinkt sie in jede Instanz, die sie nutzt.

Das gilt nur für Dateien, die Byte für Byte identisch sind. Zwei Instanzen mit derselben Version eines Mods teilen sich eine Kopie. Zwei Instanzen mit verschiedenen Versionen dieses Mods behalten jeweils ihre eigene, denn das sind verschiedene Dateien.

Du musst nichts tun. Portal schaut sich deine Bibliothek kurz nach dem Start an und erneut, sobald Dateien in einer Instanz ankommen. Das betrifft Mods, Ressourcenpakete und Shaderpakete.

## Sonst ändert sich nichts

Jede Instanz hat weiterhin ihre eigene Datei, unter ihrem Namen, in ihrem eigenen Ordner `mods`. Wenn du einen Mod in einer Instanz ein- oder ausschaltest, aktualisierst oder löschst, berührt das die anderen nicht. Aktualisierst du einen Mod in einer, bekommt diese Instanz die neue Datei und die übrigen behalten die alte.

Eine Datei wird erst durch eine geteilte ersetzt, nachdem ihre Bytes verglichen wurden, und solange das Spiel dieser Instanz läuft, wird nichts angerührt.

## Was es gespart hat

**Einstellungen**, dann **Speicherplatz**, zeigt, wie viel Platz Portal belegt, wie viel die geteilten Kopien sparen und wie viel jede Instanz braucht. **Erneut suchen** geht jetzt gleich alle Instanzen durch, statt zu warten.

Dateien, die keine Instanz mehr nutzt, werden von selbst freigegeben. Eine Datei bleibt noch eine Weile, wenn ein Rückgängigmachen oder der Papierkorb sie noch zurückholen könnte.

## Instanzen, die ihre eigenen Kopien behalten

Solche Links funktionieren nur innerhalb eines Laufwerks und nicht überall. Eine Instanz behält vollständige Kopien ihrer Dateien, wie in jedem anderen Launcher, wenn ihr Ordner:

- auf einem anderen Laufwerk liegt als der Rest,
- in OneDrive liegt,
- auf einem Laufwerk liegt, das einer Datei keine zwei Namen geben kann, etwa FAT, exFAT und Netzlaufwerke.

Die Seite „Speicherplatz“ nennt jeden Ordner, für den das gilt, und sagt, warum.

## Mehr Platz zurückholen

Dieselbe Seite kann noch mehr:

- **Archivieren** packt eine Instanz, die du gerade nicht spielst, in eine Datei und nimmt sie aus deiner Bibliothek. **Wiederherstellen** holt sie so zurück, wie sie war.
- **Platz zurückholen** räumt Dinge weg, die Portal erneut herunterladen kann: heruntergeladene Pakete und Bilder, Versionslisten und Logs, die älter als 30 Tage sind.
- **Gespeicherte Dateien prüfen** liest jede geteilte Datei und vergleicht sie mit dem, was heruntergeladen wurde. Eine beschädigte Datei wird neu geholt.
