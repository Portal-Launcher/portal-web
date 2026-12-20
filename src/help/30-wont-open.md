title: Portal will not install or open
section: Help and safety
description: What to do when Windows or your antivirus blocks the installer, when nothing happens after you start Portal, or when its window does not show properly.
keywords: virus, antivirus, defender, malware, trojan, false positive, smartscreen, blocked, unknown publisher, won't open, doesn't start, not launching, nothing happens, blank window, black screen, vcruntime140.dll, msvcp140.dll, missing dll, classic window, launcher log, white screen, wont start, doesnt open, will not start, crashing on start, closes right away
---
This page is about the launcher itself. If Portal opens but the game does not, see [Fix a crash](/help/fix-a-crash).

## Windows blocks the installer

A blue box says **Windows protected your PC**. Press **More info**, then **Run anyway**.

Windows shows this for every file that is not code signed, and Portal's installer is not signed yet. The warning is about the missing certificate, not about what is in the file.

## Your antivirus warns about it

For the same reason, an antivirus program may warn about the installer or about Portal's files. Do not take this page's word that the warning is wrong. Check the file instead:

1. Make sure you downloaded it from this site or from Portal's [GitHub releases](https://github.com/{{config.repo}}/releases).
2. Follow [Check your download](/help/check-your-download). It proves the file is the one built in public from Portal's source code, and that nobody changed it afterwards.

If the check passes, the file is what the project published, and you can allow it in your antivirus. If the check fails, delete the file and download it again from here.

## The installer asks for an administrator

Portal's own installer does not. One of its parts, **Visual Studio Runtime**, downloads Microsoft's Visual C++ runtime from Microsoft and runs Microsoft's installer for it, and that one may ask. If the download fails, Portal's installer carries on without it.

## Windows says a file is missing

If starting Portal brings up a message about `VCRUNTIME140.dll` or `MSVCP140.dll`, the Visual C++ runtime is not on the PC. Either:

- run Portal's installer again and leave **Visual Studio Runtime** selected, or
- install it from Microsoft yourself, with [Microsoft's installer](https://aka.ms/vs/17/release/vc_redist.x64.exe). This is the same file Portal's installer fetches.

## The window is blank, or looks wrong

Portal has two windows: the one it has had since 2.0, and the classic one from before. If the new window cannot draw on your PC, Portal opens the classic window by itself.

To ask for the classic window yourself, press **Windows R**, paste this, and press Enter:

```
"%LOCALAPPDATA%\Programs\PortalLauncher\portallauncher.exe" --classic
```

If the classic window works and the new one does not, please [report it](/help/get-help). That is a bug worth knowing about.

## It says the data folder could not be created

Portal keeps your instances and settings in `%APPDATA%\PortalLauncher`, and cannot continue if it cannot make that folder. The message names the folder it tried. Make sure your Windows user is allowed to write there.

## You are on 2.0.1 or earlier and the update fails

The updater inside those versions cannot install 2.0.2 or newer. Download the installer and run it once. See [Install Portal](/help/install).

## Find the launcher's own log

Portal writes a log of its own each time it starts. It is separate from the game's log.

```
%APPDATA%\PortalLauncher\logs\PortalLauncher-0.log
```

The file ending in `-0` is the newest run, and `-1` to `-4` are the runs before it. Read it before you send it to anybody, because it can contain your Windows user name in file paths. Then [ask for help](/help/get-help) and attach it.

## Install it again

Running the [installer]({{release.setup.url}}) again replaces the launcher's files. Your instances and settings are in a different folder and are not touched.
