source: ed330f43
title: I-update o alisin ang Portal
seo: Paano I-update o I-uninstall ang Portal Launcher
section: Tulong at kaligtasan
description: I-update ang Portal Launcher sa isang pindot, piliin kung kailan ito mangyayari, at i-uninstall ito sa Windows, Mac o Linux nang hindi nawawala ang mga Minecraft world mo.
keywords: update, i-update, mag-update, bagong bersyon, new version, check for updates, auto update, i-uninstall, paano mag-uninstall, uninstall, alisin, burahin ang portal, delete portal, reinstall, i-install ulit, huwag mawala ang world, natirang file, mac, appimage, linux, trash
---
## Pag-update

Isang beses sa isang araw, tumitingin ang Portal kung may bagong bersyon, at sasabihan ka nito kapag mayroon. Walang ini-install nang hindi ka tinatanong. Ang launcher lang ang pinapalitan ng update, at hindi gagalawin ang mga instance, setting at account mo.

Para ikaw mismo ang mag-check, pindutin ang **Ctrl K**, i-type ang **update**, at piliin ang **Tingnan kung may mas bagong Portal**. Bubuksan nito ang Mga Setting, kung saan mo pipindutin ang **Tingnan ngayon**.

Nasa **Mga Setting**, sa ilalim ng **General**, kung gaano kadalas tumingin ang Portal, at kung mga tapos na bersyon o mga maagang bersyon ang makukuha nito. Tingnan ang [Mauna sa mga bagong bersyon](/help/beta-channel).

{{#release.dmg}}**Sa Mac,** sasabihan ka ng Portal kapag may bagong bersyon, at ida-download ng **Mag-check ng update** sa **Mga Setting**, sa ilalim ng **General**, ang disk image nito. Buksan ito at i-drag ulit ang Portal Launcher sa **Applications**, tapos piliin ang **Replace**. Mananatili sa lugar nila ang mga instance mo.

{{/release.dmg}}{{#release.appimage}}**Sa Linux,** kusang nag-a-update ang AppImage: ang mga nagbagong bahagi lang ng bagong bersyon ang kinukuha ng Portal, sa parehong file.

{{/release.appimage}}> **Mula sa 2.0.1 o mas luma,** hindi kayang i-install ng built-in na updater ang 2.0.2 o mas bago. [I-download ang installer]({{release.setup.url}}) at patakbuhin ito nang isang beses. Tingnan ang [I-install ang Portal](/help/install).

## Pag-alis

Buksan ang **Settings** ng Windows, tapos **Apps**, tapos **Installed apps**. Hanapin ang Portal Launcher at piliin ang **Uninstall**. Aalisin nito ang program, ang mga shortcut nito at ang entry nito sa listahan ng mga naka-install na app.

Hindi ginagalaw ng pag-uninstall ang data mo. Mananatili sa `%APPDATA%\PortalLauncher` ang mga instance, world, setting at account mo hanggang ikaw mismo ang mag-delete ng folder na iyon.
{{#release.dmg}}
**Sa Mac,** i-drag ang Portal Launcher mula sa **Applications** papunta sa Trash. Mananatili ang data mo sa `~/Library/Application Support/PortalLauncher` hanggang i-delete mo ang folder na iyon.
{{/release.dmg}}{{#release.appimage}}
**Sa Linux,** i-delete ang AppImage, pati ang menu entry nito, ang `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`. Mananatili ang data mo sa `~/.local/share/PortalLauncher` hanggang i-delete mo ang folder na iyon.
{{/release.appimage}}
## Para hindi mawala ang mga world mo

Nasa `%APPDATA%\PortalLauncher` ang mga instance mo, kasama ang mga world. Bago mo i-delete ang folder na iyon, kopyahin muna ang lahat ng gusto mong itabi. Nasa folder na `saves` ng instance ang mga world nito. Kung may mga instance ka rin sa ibang folder, nakalista ang mga iyon sa **Mga Setting**, sa ilalim ng **Mga folder**: tingnan ang [Ilipat ang mga instance at data mo](/help/folders).

Kung zip ang ginamit mo at hindi ang installer, walang kailangang i-uninstall: i-delete lang ang folder kung saan mo ito in-extract. Nasa `%APPDATA%\PortalLauncher` pa rin ang data mo sa ganoong kaso.
