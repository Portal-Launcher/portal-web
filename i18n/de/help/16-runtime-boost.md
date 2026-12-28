source: c53a2217
title: Laufzeit-Boost
seo: Laufzeit-Boost: schnellere Starts in Portal Launcher
section: Dein Spiel
description: Ein Schalter an jeder Instanz stimmt Java, die Wahl der Grafikkarte und den Prozess des Spiels ab und misst, wie lange Minecraft zum Starten braucht.
keywords: FPS, Lag, ruckelt, langsam, Ruckler, Leistung, Performance, optimieren, schneller, Sodium, Lithium, Performance-Mods, Leistungs-Mods, Grafikkarte, GPU, Laptop, Startzeit, Garbage Collector, gleichmäßigere Bildrate, Portal Runtime, wenig FPS, mehr FPS
---
Der **Laufzeit-Boost** ist ein Schalter, der aus ist, bis du ihn einschaltest. Ist er an, richtet Portal bei jedem Start des Spiels ein paar Dinge ein und misst, wie lange der Start dauert. Im Log heißt er Portal Runtime.

Portal verspricht keine bestimmte Zahl. Wie viel der Boost bringt, hängt von deinem PC und vom Pack ab, also probiere ihn an einer Instanz aus und mach dir selbst ein Bild.

## Einschalten

Öffne die Instanz. Der **Laufzeit-Boost** steht im Bereich rechts in der **Übersicht**, mit einem Schalter.

![Die Übersicht einer Instanz. Der Bereich rechts listet Inhalte, Teilen, Arbeitsspeicher und den Laufzeit-Boost, der aus ist.](crash)

In den **Einstellungen** von Portal gibt es unter **Leistung** den Schalter für alle Instanzen auf einmal. Eine Instanz kann auf ihrem Tab **Einstellungen** unter **Leistung** ihre eigene Einstellung haben.

## Was er tut

Ist der Schalter an, bekommt jeder Start dieser Instanz Folgendes.

| Was | Im Einzelnen |
|---|---|
| Java-Einstellungen | Portal wählt den Arbeitsspeicher und den Garbage Collector danach, wie viele Mods die Instanz hat und wie viel Arbeitsspeicher der PC hat. Es lässt einen guten Teil des Arbeitsspeichers für Windows übrig. Alles, was du selbst für die Instanz eingestellt hast, etwa ihren Arbeitsspeicher oder deine eigenen Java-Argumente für den Collector, bleibt, wie es ist. |
| Die bessere Grafikkarte | Auf einem PC mit zwei Grafikkarten, wie bei vielen Laptops, setzt Portal die Windows-Einstellung, die Java auf die Hochleistungskarte schickt. Das ist dieselbe Einstellung pro App, die Windows unter „Grafik“ hat, nur für deinen Benutzer gesetzt. |
| Der Prozess des Spiels | Minecraft läuft mit leicht höherer Priorität, wird vom Energiesparen von Windows für Hintergrund-Apps ausgenommen und bevorzugt bei Prozessoren mit zwei Arten von Kernen die schnelleren. |
| Performance-Mods | Portal fragt Modrinth, welche Mods aus einer kurzen Liste zur Minecraft-Version und zum Loader der Instanz passen, und lädt sie herunter. Auf der Liste stehen bekannte Mods wie Sodium, Lithium, FerriteCore, Entity Culling, ImmediatelyFast und ModernFix und ihre Gegenstücke für Forge und NeoForge. |
| Startzeit | Portal misst, wie lange der Start dauert. Nach einem gemessenen Start zeigt die Übersicht eine Zeile **Startvorgang**, etwa „12 s bis zum Titelbildschirm“, und wie das im Vergleich zu sonst ist. |

## Zu den Mods, die er hinzufügt

- Sie liegen in Portals eigenem Ordner, nicht im Ordner `mods` der Instanz, also werden die eigenen Dateien der Instanz nicht verändert.
- Eine Mod, die die Instanz schon hat, wird nicht doppelt hinzugefügt, und eine Mod, die sich mit einer deiner Mods beißt, wird übersprungen.
- Eine einfache Instanz ohne Mod-Loader bekommt keine.
- Für einen Loader oder eine Version, bei denen Portal keinen geprüften Weg hat, Mods von außerhalb des Ordners `mods` zu übergeben, werden keine hinzugefügt, und das steht dann im Log.

Der Tab **Logs** listet alles, was der Boost bei einem Start getan hat, in Zeilen, die mit „Portal Runtime“ beginnen: die Java-Argumente, die er gewählt hat, die Einstellung der Grafikkarte und jede Mod, die er übergeben hat.

## Nichts davon kann das Spiel aufhalten

Schlägt ein Schritt fehl, etwa weil Modrinth nicht antwortet, überspringt Portal diesen Schritt und startet das Spiel trotzdem.

## Wenn etwas schiefgeht

Schalte den Boost aus und starte das Spiel noch einmal. Ist das Problem weg, lag es zumindest zum Teil am Boost, und das Log des Starts mit eingeschaltetem Boost sagt, was er hinzugefügt hat. Das ist auch das Erste, was du versuchen solltest, wenn eine Mod in einer Instanz mit eingeschaltetem Boost Ärger macht.

## Gleichmäßigere Bildrate

Unter derselben Überschrift **Leistung** stellt **Gleichmäßigere Bildrate** den Garbage Collector von Java auf kurze Pausen ein, damit das Spiel weniger ruckelt, während er den Arbeitsspeicher aufräumt. Unter **Garbage Collector** wählst du dann zwischen zweien:

- **G1**, mit Einstellungen, die auf Minecraft abgestimmt sind. Er funktioniert mit jeder Java-Version.
- **Shenandoah**, der die Pausen am kürzesten hält. Er braucht Java 11 oder neuer.

Solange der Laufzeit-Boost an ist, wählt er den Collector selbst, und diese beiden Einstellungen werden nicht verwendet. Du kannst sie auch für alle Instanzen auf einmal einstellen, in den **Einstellungen** unter **Minecraft**.

## Mehr Arbeitsspeicher

Der Arbeitsspeicher ist eine eigene Einstellung und bei einem großen Pack oft die wichtigste. Siehe [Arbeitsspeicher und Java](/help/memory-and-java).
