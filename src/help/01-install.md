title: Install Portal
seo: How to Install Portal Launcher on Windows, Mac and Linux
section: Start here
description: Install Portal Launcher on Windows, macOS or Linux: download it, get past the first-run warning, sign in to Minecraft and start your first pack.
keywords: download, setup, installer, smartscreen, windows protected your pc, run anyway, administrator, admin rights, zip, first start, where files are, appdata, play statistics, options, 2.0.1, mac, macos, dmg, open anyway, gatekeeper, not opened, apple could not verify, linux, appimage, chmod, steam deck, fuse
---
Portal runs on Windows 10 and Windows 11{{#release.dmg}}, on macOS 13 or newer{{/release.dmg}}{{#release.appimage}}, on Linux{{/release.appimage}}, and it is free. On Windows its installer runs as you, without administrator rights, and puts Portal in your own user folder.{{#release.dmg}} On a Mac, see [On a Mac](#on-a-mac).{{/release.dmg}}{{#release.appimage}} On Linux, see [On Linux](#on-linux).{{/release.appimage}}

## Download and run

1. [Download the installer]({{release.web}}). It is small, and fetches the newest Portal as it installs. To have everything in one file instead, get the [full installer]({{release.setup.url}}) ({{release.setupSize}}).
2. Open the file.{{^config.signed}} Windows may show a blue box that says **Windows protected your PC**. Press **More info**, then **Run anyway**.{{/config.signed}}
3. Press **Install Portal**, or **Options** first. Options let you choose another folder or version{{^release.asksStatistics}} and add a desktop shortcut{{/release.asksStatistics}}{{#release.asksStatistics}}, add a desktop shortcut, and turn off **Play statistics**, which a Portal account keeps to show you your year{{/release.asksStatistics}}. Either way, the installer makes Portal the app that opens `modrinth://` and `curseforge://` links.
4. When it finishes, Portal is in your Start menu.

{{^config.signed}}> **Why the warning?** Portal's installer is not code signed yet, and Windows warns about every unsigned file. If you would rather check than trust, see [Check your download](/help/check-your-download).{{#config.signPath}} How signing will work is in the [Code signing policy](/code-signing).{{/config.signPath}}

{{/config.signed}}> **The full installer asks the same, on its Components page.** **Visual Studio Runtime** and **Start Menu Shortcut** are selected already{{#release.asksStatistics}}, and so is **Play statistics**{{/release.asksStatistics}}. **Shell Association**, which is off, adds Portal to **Open with** for pack files. The **Visual Studio Runtime** part downloads Microsoft's Visual C++ runtime from Microsoft and runs Microsoft's own installer for it, which may ask for administrator permission. Nothing else in the full installer does.

{{#release.dmg}}## On a Mac

Portal runs on macOS 13 Ventura or newer, on Macs with Apple silicon and on Intel Macs. It is one app for both.

1. [Download the disk image]({{release.dmg.url}}) ({{release.dmgSize}}) and open it.
2. Drag **Portal Launcher** into **Applications**.
3. Open Portal from **Applications**. The first time, macOS says it cannot check that Portal is free of malware, because Portal is not notarized by Apple yet. Press **Done**.
4. Open **System Settings**, then **Privacy & Security**. Near the bottom, beside the line about Portal Launcher, press **Open Anyway**, and confirm with your password or Touch ID. From then on Portal opens like any other app.

On macOS 13 and 14 there is a shorter way: Control-click Portal Launcher in **Applications**, choose **Open**, then **Open** again.

> **Why the warning?** Apple only lets an app open without it once a paid Apple developer account has signed it and sent it to Apple to be checked. Portal's Mac app is not yet. If you would rather check than trust, see [Check your download](/help/check-your-download).

{{/release.dmg}}{{#release.appimage}}## On Linux

Portal for Linux is one AppImage for 64-bit x86 PCs, the Steam Deck included. It carries what it needs with it, so it runs on most distributions without installing anything.

1. [Download the AppImage]({{release.appimage.url}}) ({{release.appimageSize}}).
2. Let it run as a program: in your file manager, open the file's **Properties** and turn on **Allow executing file as program** (the words differ from one desktop to another), or run `chmod +x {{release.appimage.name}}` in a terminal.
3. Open it. The first time, Portal adds itself to your applications menu, with its icon, and becomes the app that opens `modrinth://` and `curseforge://` links unless another app already does. Keep the file wherever you like: the menu entry follows it if you move it, and Portal updates this same file when a new version is out.

If you use AppImageLauncher or Gear Lever, they make the menu entry instead, and Portal leaves theirs alone. To take Portal out of the menu, delete `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`: it is not put back.

If it does not start, start it from a terminal to see why. On some older distributions an AppImage needs FUSE: install the package your distribution calls `fuse` or `libfuse2`, or run it with `--appimage-extract-and-run`.

{{/release.appimage}}## The first start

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
{{#release.dmg}}| On a Mac: your instances, worlds, settings and accounts | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| On Linux: your instances, worlds, settings and accounts | `~/.local/share/PortalLauncher` |
{{/release.appimage}}
On Windows, paste either into the address bar of File Explorer to open it. To keep instances on another drive, see [Move your instances and data](/help/folders).

## No installer, please

[Download the zip]({{release.zip.url}}) instead, unzip it anywhere, and run `portallauncher.exe`. Nothing is added to the Start menu. Your instances and settings still go to `%APPDATA%\PortalLauncher`, the same as with the installer.

## Coming from 2.0.1 or earlier

The updater inside those versions cannot install 2.0.2 or newer, because the launcher's files changed names. Download the installer above and run it once. It replaces the old install, and the first start offers to bring your instances and accounts over from the old folder. The old folder is left as it was.
