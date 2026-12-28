source: 5dc5b1f9
title: Shader und Ressourcenpakete
seo: Shader und Ressourcenpakete in Portal Launcher hinzufügen
section: Mods und Packs
description: So fügst du einer Instanz Shaderpacks und Ressourcenpakete hinzu, und das braucht ein Shaderpack, bevor es im Spiel auftaucht.
keywords: Shader, Shaderpakete, Shaderpacks, Iris, OptiFine, Texturenpakete, Texturepacks, Texturen, Ressourcenpakete, Resourcepacks, resourcepacks, shaderpacks, Datenpakete, zip
---
Ressourcenpakete und Shaderpacks fügst du genauso hinzu wie Mods, auf dem Tab **Inhalte** der Instanz. Der Tab hat vier Listen: **Mods**, **Ressourcenpakete**, **Shader** und **Datenpakete**.

![Der Tab „Inhalte“ einer Instanz, mit „Mods“, „Ressourcenpakete“, „Shader“ und „Datenpakete“ oben und einer Schaltfläche „Inhalte hinzufügen“ rechts.](content)

## Eins hinzufügen

1. Öffne die Instanz und geh zu **Inhalte**.
2. Wähle **Ressourcenpakete** oder **Shader**.
3. Drücke auf **Inhalte hinzufügen**, um Modrinth und CurseForge für diese Instanz zu durchsuchen, oder zieh eine `.zip`, die du schon hast, auf die Liste.

**Entdecken** hat ebenfalls die Tabs **Ressourcenpakete** und **Shader**, falls du lieber zuerst stöberst und die Instanz danach wählst.

## Shader brauchen eine Shader-Mod

Minecraft kann Shaderpacks nicht selbst darstellen. Ein Shaderpack braucht Iris oder OptiFine, als Mod in derselben Instanz installiert.

- **Iris** gibt es auf Modrinth und CurseForge. Füge es wie jede andere Mod über die Liste **Mods** hinzu.
- **OptiFine** wird nicht auf Modrinth oder CurseForge veröffentlicht, deshalb kann Portal es nicht für dich holen. Wenn du es nutzt, füge seine `.jar` von Hand hinzu: siehe [Mods hinzufügen](/help/add-mods#a-file-you-already-have).

Eine Instanz ohne Mod-Loader braucht zuerst einen. Ihr Tab „Inhalte“ bietet dafür **Mod-Loader installieren** an.

Danach startest du das Spiel und wählst das Shaderpack in den Einstellungen der Shader-Mod.

## Ressourcenpakete

Ein Ressourcenpaket muss im Spiel ausgewählt sein, bevor es etwas ändert. Das kannst du in Portal erledigen: Öffne das Menü des Packs in seiner Zeile und wähle **Im Spiel auswählen**. **Im Spiel abwählen** macht es rückgängig. Die Auswahl wird in die Optionen des Spiels geschrieben, es gibt sie also erst, wenn die Instanz mindestens einmal gespielt wurde.

Jede Zeile hat außerdem einen Schalter, genau wie bei Mods. Ein ausgeschaltetes Pack bleibt in der Instanz, aber das Spiel sieht es nicht.

## Wo die Dateien liegen

Ressourcenpakete liegen im Ordner `resourcepacks` der Instanz und Shaderpacks in ihrem Ordner `shaderpacks`. **Datei im Ordner anzeigen** im Menü einer Zeile öffnet den richtigen.

Portal speichert ein Pack nur einmal auf der Festplatte, egal wie viele Instanzen es nutzen. Siehe [Speicherplatz](/help/disk-space).

## Überall dieselben Packs

Die [Synchronisierung](/help/sync-options) kann die Reihenfolge der Ressourcenpakete und deine Shader-Einstellungen zwischen Instanzen kopieren. Ein [geteiltes Pack](/help/share-a-pack) bringt allen Mitgliedern seine Ressourcenpakete mit.
