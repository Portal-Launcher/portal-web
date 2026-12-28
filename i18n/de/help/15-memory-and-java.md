source: 4d96bd1a
title: Arbeitsspeicher und Java
seo: Arbeitsspeicher und Java in Portal Launcher einstellen
section: Dein Spiel
description: Gib Minecraft mehr oder weniger Arbeitsspeicher, für alle Instanzen oder für eine, und lass Portal das richtige Java wählen oder wähle dein eigenes.
keywords: RAM, Arbeitsspeicher, mehr RAM zuweisen, RAM erhöhen, zu wenig Arbeitsspeicher, out of memory, Xmx, Xms, Java, JDK, JRE, Java-Version, falsches Java, Temurin, Zulu, JVM-Argumente, Java-Argumente, Garbage Collector, Lag, ruckelt
---
Minecraft läuft auf Java, und Java wird gesagt, wie viel Arbeitsspeicher das Spiel nutzen darf. Portal stellt beides für dich ein. Ändere es, wenn ein Pack mehr Arbeitsspeicher verlangt oder das Spiel meldet, dass er ausgegangen ist.

## Wie viel Arbeitsspeicher du geben solltest

Beim ersten Start stellt Portal den Arbeitsspeicher danach ein, was dein PC hat. Er bleibt unter drei Vierteln des Arbeitsspeichers des PCs und geht nie unter 1 GB.

Mehr ist nicht immer besser. Die Einstellung selbst rät: Große Modpacks brauchen mehr, aber wenn du dem Spiel weit mehr gibst, als es braucht, wird es dadurch nicht schneller.

## Für alle Instanzen ändern

Öffne **Einstellungen**, dann **Minecraft**. Die Gruppe **Arbeitsspeicher** enthält:

| Einstellung | Was sie ist |
|---|---|
| **Arbeitsspeicher für das Spiel** | So viel Arbeitsspeicher darf Minecraft höchstens nutzen. Das ist die Einstellung, die du ändern solltest. |
| **Arbeitsspeicher beim Start** | Was Java belegt, sobald das Spiel startet, bevor es bis zur Menge darüber anwächst. |
| **Warnen, wenn der PC wenig Arbeitsspeicher hat** | Vor einem Start prüft Portal, ob der PC so viel Arbeitsspeicher frei hat, wie das Spiel bekommt, und sagt dir Bescheid, wenn nicht. |

## Für eine Instanz ändern

Ein anspruchsvolles Modpack kann mehr bekommen als der Rest.

1. Öffne die Instanz und geh zu ihrem Tab **Einstellungen**.
2. Ändere unter **Java und Arbeitsspeicher** den Wert **Arbeitsspeicher**. Portal zeigt daneben eine empfohlene Menge.

Eine Zeile, die du änderst, gilt nur für diese Instanz. Der Pfeil daneben setzt die Zeile auf das zurück, was in **Einstellungen** steht.

Wenn du eine Instanz anlegst, findest du unter **Erweitert** im Fenster **Neue Instanz** dasselbe als **Eigenes Limit für diese Instanz**.

## Wenn es nicht reicht

- Ist das Spiel abgestürzt, weil der Arbeitsspeicher ausgegangen ist, steht das in der Übersicht der Instanz, und Portal bietet an, ihr mehr zu geben. Siehe [Einen Absturz beheben](/help/fix-a-crash).
- Hat der PC nicht so viel Arbeitsspeicher frei, wenn du auf **Spielen** drückst, fragt Portal zuerst nach und bietet an, mit weniger zu starten.

## Java

Lass **Java von Portal verwalten lassen** eingeschaltet. Portal lädt dann für jede Minecraft-Version das richtige Java herunter und hält es aktuell. Verschiedene Minecraft-Versionen brauchen verschiedene Java-Versionen, und genau hier geht am häufigsten etwas schief, wenn man es von Hand einstellt.

Die anderen Möglichkeiten stehen in **Einstellungen** unter **Minecraft** in der Gruppe **Java**:

| Einstellung | Was sie tut |
|---|---|
| **Java herunterladen, wenn keines passt** | Lässt Portal ein Java holen, wenn keines von denen auf dem PC zur Minecraft-Version passt. |
| **Stattdessen dieses Java verwenden** | Wählt ein Java für alle Instanzen. Portal kann nach denen suchen, die schon auf diesem PC sind, oder du wählst über **Durchsuchen** eines aus. |
| **Weiteres Java holen** | Lädt ein bestimmtes Java in den eigenen Ordner von Portal herunter, für ein Pack, das eine Version oder einen Hersteller verlangt, den Portal nicht wählen würde. Angeboten werden Eclipse Temurin und Azul Zulu. |
| **Java-Argumente** | Zusätzliche Optionen für den Befehl, der das Spiel startet. Lass `-Xmx` und `-Xms` weg: Die Arbeitsspeicher-Einstellungen oben schreiben sie. |
| **Prüfung der Java-Version überspringen** | Lässt ein Spiel mit einem Java starten, das seine Minecraft-Version nicht unterstützt. Meist stürzt es dann ab. Manche alten Modpacks brauchen es. |

Manche dieser Zeilen erscheinen nur, wenn **Erweiterte Einstellungen** eingeschaltet ist, ganz unten in der Liste der Einstellungen.

## Ein anderes Java für eine Instanz

Drücke auf dem Tab **Einstellungen** der Instanz unter **Java und Arbeitsspeicher** neben **Java** auf **Anderes verwenden**, oder wähle über **Durchsuchen** eines aus. Die Instanz startet dann immer mit dem Java, das du gewählt hast, und Portal aktualisiert oder ersetzt es nicht.

## Wo Java liegt

Die Java-Versionen, die Portal herunterlädt, werden im **Java-Ordner** entpackt. Er wird in **Einstellungen** unter **Ordner** festgelegt und ist anfangs der Ordner `java` im Datenordner von Portal.

## Feineinstellung

**Gleichmäßigere Bildrate** und **Garbage Collector** ändern, wie Java Arbeitsspeicher aufräumt, während das Spiel läuft. [Laufzeit-Boost](/help/runtime-boost) erklärt sie, zusammen mit dem Schalter, der sie für dich einstellt.

## Wie viel du geben solltest

Minecraft ohne Mods kommt mit 2 bis 4 GB gut aus, und große Packs brauchen 6 bis 8 GB. [Wie viel RAM Minecraft braucht](/allocate-more-ram-to-minecraft)
