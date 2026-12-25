title: Worlds and backups
seo: Back Up and Restore Minecraft Worlds in Portal Launcher
section: Your game
description: Where your worlds are, how to back one up and go back to an earlier copy, and how to move a world between instances.
keywords: backup, saves, save files, restore, world lost, corrupted world, deleted world, import a world, copy a world, world folder, map, quick play
---
Each instance has its own worlds. They are on the instance's **Worlds** tab, with their game mode, their size and when you last played them.

![The Worlds tab of an instance, with one card for each world. Each card has Play and Back up buttons, and there is an Import a world button above them.](worlds)

## Back up a world

Press **Back up** on the world's card. Portal makes a copy of the world as it is now and keeps it with the instance.

A backup is an ordinary zip of the world, so it can be imported anywhere a world zip can. If the world has not changed since its last backup, no new copy is made.

## Back up before every launch

Portal can do this for you. It is off until you turn it on, for each instance that should have it.

1. Open the instance and go to its **Settings** tab.
2. Under **World backups**, turn on **Back up worlds before each launch**.
3. Set **Backups to keep** to 3, 5, 10 or 20.

Only worlds that changed since their last backup are copied. The number is for each world. Older backups are deleted to make room, except the ones you made yourself with **Back up**.

## Go back to a backup

1. Open the world's menu on its card and choose **Restore a backup**.
2. Pick the moment to go back to.
3. Press **Restore**.

The world as it is now is saved as a new backup first, so restoring can itself be undone.

## Play a world right away

**Play** on a world's card starts the game and opens that world, without the title screen. Going straight into a world needs a Minecraft version new enough to take the request. On an older version, open the world from the game's own menu.

To make an instance always open the same world, go to its **Settings** tab and set **When the game starts** to **A world**. That choice is only offered when the instance's Minecraft supports it.

## Bring a world in

Press **Import a world** and pick a `.zip`, or drop a world folder or a `.zip` anywhere on the Worlds tab.

## Copy a world to another instance

Open the world's menu and choose **Copy to another instance**. The original stays where it is.

> A world opened in a newer Minecraft cannot go back to an older one. Copy it, and keep the original, before you try it in a newer version.

## Delete a world

Choose **Delete** in the world's menu. The world is not thrown away: it is moved to the instance's backups, and Portal offers **Undo**. Later on, the **Deleted** button on the Worlds tab lists the worlds you deleted, with a **Restore** for each.

A world cannot be deleted while the game has it open.

## Where the files are

| What | Where |
|---|---|
| Worlds | The `saves` folder inside the instance's `minecraft` folder, which is named `.minecraft` in some instances |
| Backups | The `backups\worlds` folder inside the instance's folder, one folder for each world |

**Open folder** in a world's menu goes straight to it. Because backups are inside the instance, deleting the instance deletes them as well. For a copy that is safe from that, [export the instance](/help/export-and-import) with its worlds, or copy the backup zips somewhere else.

**Settings**, then **Storage**, shows how much room all your backups take.
{{#config.accounts}}{{#config.sharedWorlds}}

## Share a world with friends

You and your friends can take turns hosting one world, without a server. See [Share a world](/help/shared-worlds).
{{/config.sharedWorlds}}{{/config.accounts}}
