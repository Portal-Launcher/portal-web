source: f8f5b750
title: Shader und Ressourcenpakete
seo: Shader und Ressourcenpakete in Portal Launcher hinzufügen
section: Mods und Pakete
description: Füg einer Instanz Shaderpakete und Ressourcenpakete hinzu, und was ein Shaderpaket braucht, bevor es im Spiel auftaucht.
keywords: Shader, Shaderpakete, Shaderpacks, Iris, OptiFine, Texturenpakete, Texturepacks, Texturen, Ressourcenpakete, Resourcepacks, resourcepacks, shaderpacks, Datenpakete, zip
---
Ressourcenpakete und Shaderpakete fügst du genauso hinzu wie Mods, auf dem Reiter **Inhalte** der Instanz. Der Reiter hat vier Listen: **Mods**, **Ressourcenpakete**, **Shader** und **Datenpakete**.

![Der Reiter „Inhalte“ einer Instanz, mit „Mods“, „Ressourcenpakete“, „Shader“ und „Datenpakete“ oben und einer Schaltfläche „Inhalte hinzufügen“ rechts.](content)

## Eins hinzufügen

1. Öffne die Instanz und geh zu **Inhalte**.
2. Wähl **Ressourcenpakete** oder **Shader**.
3. Drück auf **Inhalte hinzufügen**, um Modrinth und CurseForge für diese Instanz zu durchsuchen, oder zieh eine `.zip`, die du schon hast, auf die Liste.

**Entdecken** hat ebenfalls die Reiter **Ressourcenpakete** und **Shader**, falls du lieber zuerst stöberst und die Instanz danach wählst.

## Shader brauchen einen Shader-Mod

Minecraft kann Shaderpakete nicht selbst darstellen. Ein Shaderpaket braucht Iris oder OptiFine, als Mod in derselben Instanz installiert.

- **Iris** gibt es auf Modrinth und CurseForge. Füg es wie jeden anderen Mod über die Liste **Mods** hinzu.
- **OptiFine** wird nicht auf Modrinth oder CurseForge veröffentlicht, deshalb kann Portal es nicht für dich holen. Wenn du es nutzt, füg seine `.jar` von Hand hinzu: siehe [Mods hinzufügen](/help/add-mods#a-file-you-already-have).

Eine Instanz ohne Mod-Loader braucht zuerst einen. Ihr Reiter „Inhalte“ bietet dafür **Mod-Loader installieren** an.

Danach startest du das Spiel und wählst das Shaderpaket in den eigenen Einstellungen des Shader-Mods.

## Ressourcenpakete

Ein Ressourcenpaket muss im Spiel ausgewählt sein, bevor es etwas ändert. Das kannst du in Portal erledigen: Öffne das Menü des Pakets in seiner Zeile und wähl **Im Spiel auswählen**. **Aus der Auswahl im Spiel nehmen** macht es rückgängig. Die Auswahl wird in die eigenen Optionen des Spiels geschrieben, sie erscheint also, sobald die Instanz mindestens einmal gespielt wurde.

Jede Zeile hat außerdem einen Schalter, genau wie bei Mods. Ein ausgeschaltetes Paket bleibt in der Instanz, aber das Spiel sieht es nicht.

## Wo die Dateien liegen

Ressourcenpakete liegen im Ordner `resourcepacks` der Instanz und Shaderpakete in ihrem Ordner `shaderpacks`. **Datei im Ordner anzeigen** im Menü einer Zeile öffnet den richtigen.

Portal behält eine Kopie eines Pakets auf der Festplatte, egal wie viele Instanzen es nutzen. Siehe [Speicherplatz](/help/disk-space).

## Überall dieselben Pakete

[Synchronisieren](/help/sync-options) kann die Reihenfolge der Ressourcenpakete und deine Shader-Einstellungen zwischen Instanzen kopieren. Ein [geteiltes Paket](/help/share-a-pack) bringt seine Ressourcenpakete zu allen, die darin sind.
