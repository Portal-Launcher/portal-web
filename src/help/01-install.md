title: Install Portal
section: Start here
description: Download it, get past the Windows warning, and start it for the first time.
keywords: download, setup, installer, smartscreen, windows protected your pc, run anyway, administrator, admin rights, zip, first start, where files are, appdata, play statistics, options, 2.0.1
---
Portal runs on Windows 10 and Windows 11, and it is free. Its installer runs as you, without administrator rights, and puts Portal in your own user folder.

## Download and run

1. [Download the installer]({{release.web}}). It is small, and fetches the newest Portal as it installs. To have everything in one file instead, get the [full installer]({{release.setup.url}}) ({{release.setupSize}}).
2. Open the file.{{^config.signed}} Windows may show a blue box that says **Windows protected your PC**. Press **More info**, then **Run anyway**.{{/config.signed}}
3. Press **Install Portal**, or **Options** first. Options let you choose another folder or version{{^release.asksStatistics}} and add a desktop shortcut{{/release.asksStatistics}}{{#release.asksStatistics}}, add a desktop shortcut, and turn off **Play statistics**, which a Portal account keeps to show you your year{{/release.asksStatistics}}. Either way, the installer makes Portal the app that opens `modrinth://` and `curseforge://` links.
4. When it finishes, Portal is in your Start menu.

{{^config.signed}}> **Why the warning?** Portal's installer is not code signed yet, and Windows warns about every unsigned file. If you would rather check than trust, see [Check your download](/help/check-your-download). How signing will work is in the [Code signing policy](/code-signing).

{{/config.signed}}> **The full installer asks the same, on its Components page.** **Visual Studio Runtime** and **Start Menu Shortcut** are selected already{{#release.asksStatistics}}, and so is **Play statistics**{{/release.asksStatistics}}. **Shell Association**, which is off, adds Portal to **Open with** for pack files. The **Visual Studio Runtime** part downloads Microsoft's Visual C++ runtime from Microsoft and runs Microsoft's own installer for it, which may ask for administrator permission. Nothing else in the full installer does.

## The first start

![The first screen of setup, with a language picker in one corner, Skip setup in the other and a Step through button in the middle.](setup)

Portal asks a few things the first time it opens:

- **Your Minecraft account.** You sign in on Microsoft's own page in your browser, with a short code that Portal shows you. Portal never sees your password. You can leave this for later, but the game does not start until an account that owns Minecraft: Java Edition is signed in. See [Minecraft accounts](/help/minecraft-accounts).
- **Instances you already have.** If another launcher is installed, Portal offers to copy its instances over. See [Move in from another launcher](/help/move-in).
- **How it should look.** Dark, light or whatever Windows uses, and an accent color. You can change both later in Settings.
- **Performance.** Portal sets memory and Java from what your PC has. Change anything that looks wrong.
- **Your first instance.** Pick plain Minecraft or a popular modpack, or skip it.

## Where things go

| What | Where |
|---|---|
| The launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Your instances, worlds, settings and accounts | `%APPDATA%\PortalLauncher` |

Paste either into the address bar of File Explorer to open it. To keep instances on another drive, see [Move your instances and data](/help/folders).

## No installer, please

[Download the zip]({{release.zip.url}}) instead, unzip it anywhere, and run `portallauncher.exe`. Nothing is added to the Start menu. Your instances and settings still go to `%APPDATA%\PortalLauncher`, the same as with the installer.

## Coming from 2.0.1 or earlier

The updater inside those versions cannot install 2.0.2 or newer, because the launcher's files changed names. Download the installer above and run it once. It replaces the old install, and the first start offers to bring your instances and accounts over from the old folder. The old folder is left as it was.
