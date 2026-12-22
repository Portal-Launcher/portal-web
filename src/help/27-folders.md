title: Move your instances and data
seo: Move Portal Launcher Data to Another Drive
section: Make it yours
description: Keep instances on another drive, find where Portal stores everything, and run Portal with its data beside it.
keywords: move instances, another drive, d drive, second drive, external drive, usb, instance folder, data folder, appdata, where are my files, portable, portable.txt, change location, c drive full, onedrive
---
Portal keeps two kinds of things: the launcher itself, and your data. Your data is your instances, with their worlds and mods, and your settings and accounts.

| What | Where it starts out |
|---|---|
| The launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Your data | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| On a Mac: the launcher | `/Applications/Portal Launcher.app` |
| On a Mac: your data | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| On Linux: the launcher | the AppImage, wherever you keep it |
| On Linux: your data | `~/.local/share/PortalLauncher` |
{{/release.appimage}}| Your instances | The `instances` folder inside your data |

On Windows, paste a path into the address bar of File Explorer to open it.{{#release.dmg}} On a Mac, press **Shift Command G** in Finder and paste it.{{/release.dmg}} **Open folder** in an instance's menu goes straight to that instance.

## Keep instances on another drive

Instances are the big part, and Portal can read them from more than one place.

1. Open **Settings**, then **Folders**.
2. Beside **Instance folders**, press **Add folder** and pick a folder on the other drive.
3. On the new folder, choose **Make default**. New instances go there from now on.

Instances that are already in a folder you add show up in your library.

## Move an instance you already have

Portal has no button for this. An instance is one folder with a copy of Minecraft in it, so you move the folder:

1. Close Portal.
2. In File Explorer, move the instance's folder from the old instance folder into the new one.
3. Start Portal. The instance is in your library as before.

Both folders have to be on the **Instance folders** list. If you would rather not move folders by hand, [export the instance](/help/export-and-import) as a **Portal zip** and import it again after you made the new folder the default.

> Instances on a different drive from the rest keep full copies of their mods instead of sharing them, so they take more room. The same goes for a folder inside OneDrive. See [Disk space](/help/disk-space).

## A drive that is not plugged in

If Portal cannot reach an instance folder, it says so in **Settings**, under **Folders**. Plug the drive in and its instances come back. Nothing is forgotten in between.

## Take a folder off the list

Each folder on the list can be removed from Portal. Its instances leave your library, and the files stay on disk.

## The other folders

The same page sets where a few more things go:

| Folder | What is in it |
|---|---|
| **Mods folder** | A shared place for mod files. Portal looks here when a mod [has to be fetched by hand](/help/download-by-hand). |
| **Icons folder** | Instance icons you add yourself. |
| **Java folder** | The Java versions Portal downloads. |
| **Skins folder** | The skins in your wardrobe. |

A path that does not start with a drive letter (or with `/` on a Mac or Linux) is inside Portal's data folder.

## Move everything, or carry Portal on a drive

Portal decides where its data is each time it starts. It uses the first of these that applies:

1. A folder given on the command line: `portallauncher.exe --dir D:\PortalData`
2. A folder named in the environment variable `PORTALLAUNCHER_DATA_DIR`.
3. A folder called `UserData` beside `portallauncher.exe`.
4. The launcher's own folder, if a file called `portable.txt` is beside `portallauncher.exe`.
5. `%APPDATA%\PortalLauncher`{{#release.dmg}}, `~/Library/Application Support/PortalLauncher` on a Mac{{/release.dmg}}{{#release.appimage}}, `~/.local/share/PortalLauncher` on Linux{{/release.appimage}}.

{{#release.dmg}}On a Mac only the first two apply. {{/release.dmg}}{{#release.appimage}}On Linux, the AppImage takes `--dir` and the environment variable the same way: `PortalLauncher-Linux-x86_64.AppImage --dir ~/PortalData`.{{/release.appimage}}

To carry Portal around on a drive, [download the zip](/download), unzip it onto the drive, and make an empty file called `portable.txt` beside `portallauncher.exe` before the first start. Everything Portal writes then stays in that folder.

To move data you already have, close Portal, copy the contents of `%APPDATA%\PortalLauncher` to the new place, and start Portal one of the ways above. Keep the old folder until you have seen your instances in the new one.

## Before you delete anything

Your worlds are inside your instances. [Worlds and backups](/help/worlds-and-backups) says where, and [Update or remove Portal](/help/update-or-remove) says what uninstalling leaves behind.
