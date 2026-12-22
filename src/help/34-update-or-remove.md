title: Update or remove Portal
seo: Update or Uninstall Portal Launcher
section: Help and safety
description: Update Portal Launcher in one press, choose when it happens, and uninstall it on Windows, Mac or Linux without losing your Minecraft worlds.
keywords: update, upgrade, new version, check for updates, auto update, uninstall, remove, delete portal, reinstall, keep worlds, leftover files, mac, appimage, linux, trash
---
## Updating

Portal checks for a new version once a day, and tells you when there is one. Nothing is installed without asking you. Updating replaces the launcher and leaves your instances, settings and accounts alone.

To check by hand, press **Ctrl K**, type **update**, and choose **Check for a newer Portal**. It opens Settings, where you press **Check now**.

How often Portal looks, and whether it gets finished releases or early ones, is in **Settings**, under **General**. See [Get new versions early](/help/beta-channel).

{{#release.dmg}}**On a Mac,** Portal tells you when a new version is out, and **Check for updates** in **Settings**, under **General**, downloads its disk image. Open it and drag Portal Launcher into **Applications** again, and choose **Replace**. Your instances stay where they are.

{{/release.dmg}}{{#release.appimage}}**On Linux,** the AppImage updates itself: Portal fetches only the parts of the new version that changed, into the same file.

{{/release.appimage}}> **From 2.0.1 or earlier,** the built-in updater cannot install 2.0.2 or newer. [Download the installer]({{release.setup.url}}) and run it once. See [Install Portal](/help/install).

## Removing

Open Windows **Settings**, then **Apps**, then **Installed apps**. Find Portal Launcher and choose **Uninstall**. That removes the program, its shortcuts and its entry in the list of installed apps.

Uninstalling leaves your data where it is. Your instances, worlds, settings and accounts stay in `%APPDATA%\PortalLauncher` until you delete that folder yourself.
{{#release.dmg}}
**On a Mac,** drag Portal Launcher from **Applications** to the Trash. Your data stays in `~/Library/Application Support/PortalLauncher` until you delete that folder.
{{/release.dmg}}{{#release.appimage}}
**On Linux,** delete the AppImage, and its menu entry, `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`. Your data stays in `~/.local/share/PortalLauncher` until you delete that folder.
{{/release.appimage}}
## Keeping your worlds

Your instances, with their worlds, are in `%APPDATA%\PortalLauncher`. Before you delete that folder, copy anything you want to keep. An instance's worlds are in its `saves` folder. If you keep instances in other folders as well, **Settings**, under **Folders**, lists them: see [Move your instances and data](/help/folders).

If you used the zip instead of the installer, there is nothing to uninstall: delete the folder you unzipped. Your data is in `%APPDATA%\PortalLauncher` in that case too.
