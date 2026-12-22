title: Shaders and resource packs
seo: Add Shaders and Resource Packs in Portal Launcher
section: Mods and packs
description: Add shader packs and resource packs to an instance, and what a shader pack needs before it shows up in the game.
keywords: shaders, shader packs, iris, optifine, texture packs, textures, resourcepacks, shaderpacks, data packs, zip
---
Resource packs and shader packs are added the same way as mods, on the instance's **Content** tab. The tab has four lists: **Mods**, **Resource packs**, **Shaders** and **Data packs**.

![The Content tab of an instance, with Mods, Resource packs, Shaders and Data packs along the top and an Add content button on the right.](content)

## Add one

1. Open the instance and go to **Content**.
2. Choose **Resource packs** or **Shaders**.
3. Press **Add content** to browse Modrinth and CurseForge for this instance, or drag a `.zip` you already have onto the list.

**Discover** has **Resource packs** and **Shaders** tabs as well, if you would rather browse first and choose the instance afterwards.

## Shaders need a shader mod

Minecraft cannot draw shader packs by itself. A shader pack needs Iris or OptiFine installed as a mod in the same instance.

- **Iris** is on Modrinth and CurseForge. Add it from the **Mods** list like any other mod.
- **OptiFine** is not published on Modrinth or CurseForge, so Portal cannot fetch it for you. If you use it, add its `.jar` by hand: see [Add mods](/help/add-mods#a-file-you-already-have).

An instance with no mod loader has to get one first. Its Content tab offers **Install a mod loader**.

After that, start the game and choose the shader pack in the shader mod's own settings.

## Resource packs

A resource pack has to be selected in the game before it changes anything. You can do that from Portal: open the pack's menu on its row and choose **Select in the game**. **Take out of the game's selection** undoes it. The choice is written to the game's own options, so it appears once the instance has been played at least once.

Each row also has a switch, the same as mods. A pack that is switched off stays in the instance but the game does not see it.

## Where the files are

Resource packs are in the instance's `resourcepacks` folder and shader packs are in its `shaderpacks` folder. **Show file in folder** in a row's menu opens the right one.

Portal keeps one copy of a pack on disk however many instances use it. See [Disk space](/help/disk-space).

## The same packs everywhere

[Sync](/help/sync-options) can copy the resource pack order and your shader settings between instances. A [shared pack](/help/share-a-pack) carries its resource packs to everybody in it.
