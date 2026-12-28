source: 8b48eaee
title: Ilipat ang mga instance at data mo
seo: Paano Ilipat ang Data ng Portal Launcher sa Ibang Drive
section: Ayon sa gusto mo
description: Ilagay ang mga instance sa ibang drive, alamin kung saan inilalagay ng Portal ang lahat, at gamitin ang Portal nang katabi ang data nito.
keywords: ilipat ang mga instance, ibang drive, drive d, d drive, second drive, external drive, usb, instance folder, data folder, appdata, nasaan ang mga file ko, portable, portable.txt, palitan ang location, puno na ang drive c, c drive full, onedrive
---
Dalawang bagay ang inilalagay ng Portal sa PC mo: ang launcher mismo, at ang data mo. Ang data mo ay ang mga instance, kasama ang mga world at mod nila, at ang mga setting at account mo.

| Ano | Nasaan ito sa simula |
|---|---|
| Ang launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Ang data mo | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Sa Mac: ang launcher | `/Applications/Portal Launcher.app` |
| Sa Mac: ang data mo | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Sa Linux: ang launcher | ang AppImage, kung saan mo man ito inilagay |
| Sa Linux: ang data mo | `~/.local/share/PortalLauncher` |
{{/release.appimage}}| Ang mga instance mo | Ang folder na `instances` sa loob ng data mo |

Sa Windows, i-paste ang path sa address bar ng File Explorer para buksan ito.{{#release.dmg}} Sa Mac, pindutin ang **Shift Command G** sa Finder at i-paste ito.{{/release.dmg}} Diretso naman sa folder ng isang instance ang **Buksan ang folder** sa menu nito.

## Ilagay ang mga instance sa ibang drive

Mga instance ang pinakamalaki, at kaya itong basahin ng Portal mula sa higit sa isang lugar.

1. Buksan ang **Mga Setting**, tapos **Mga folder**.
2. Sa tabi ng **Mga folder ng instance**, pindutin ang **Magdagdag ng folder** at pumili ng folder sa kabilang drive.
3. Sa bagong folder, piliin ang **Gawing default**. Doon na mapupunta ang mga bagong instance.

Kung may mga instance na sa folder na idinagdag mo, lalabas ang mga ito sa Library mo.

## Ilipat ang instance na mayroon ka na

Walang button ang Portal para dito. Isang folder na may kopya ng Minecraft ang bawat instance, kaya ang folder ang ililipat mo:

1. Isara ang Portal.
2. Sa File Explorer, ilipat ang folder ng instance mula sa lumang folder ng instance papunta sa bago.
3. Buksan ang Portal. Nasa Library mo ang instance gaya ng dati.

Dapat nasa listahan ng **Mga folder ng instance** ang dalawang folder. Kung ayaw mong ikaw mismo ang maglipat ng mga folder, [i-export ang instance](/help/export-and-import) bilang **Buong instance** at i-import ito ulit pagkatapos mong gawing default ang bagong folder.

> Kapag nasa ibang drive ang isang instance, buong kopya ng mga mod ang nakalagay doon at hindi ito nakikihati sa iba, kaya mas malaking space ang kinukuha nito. Ganoon din kapag nasa loob ng OneDrive ang folder. Tingnan ang [Space sa disk](/help/disk-space).

## Kapag hindi nakasaksak ang drive

Kung hindi ma-access ng Portal ang isang folder ng instance, sasabihin ito sa **Mga Setting**, sa ilalim ng **Mga folder**. Isaksak ang drive at babalik ang mga instance nito.

## Mag-alis ng folder sa listahan

Puwedeng alisin sa Portal ang bawat folder sa listahan. Mawawala sa Library mo ang mga instance nito, pero mananatili sa disk ang mga file.

## Ang iba pang folder

Sa page ring iyon mo mapipili kung saan mapupunta ang ilan pang bagay:

| Folder | Ano ang laman |
|---|---|
| **Folder ng mga mod** | Pinagsasaluhang lugar para sa mga mod file. Dito tumitingin ang Portal kapag may mod na [kailangang ikaw mismo ang mag-download](/help/download-by-hand). |
| **Folder ng mga icon** | Mga icon ng instance na ikaw ang nagdagdag. |
| **Folder ng Java** | Ang mga bersyon ng Java na dina-download ng Portal. |
| **Folder ng mga skin** | Ang mga skin sa Wardrobe mo. |

Ang path na hindi nagsisimula sa drive letter (o sa `/` sa Mac o Linux) ay nasa loob ng data folder ng Portal.

## Ilipat ang lahat, o ilagay ang Portal sa isang drive

Tuwing bubukas ang Portal, inaalam nito kung nasaan ang data nito. Ginagamit nito ang una sa mga ito na tugma:

1. Folder na ibinigay sa command line: `portallauncher.exe --dir D:\PortalData`
2. Folder na nakalagay sa environment variable na `PORTALLAUNCHER_DATA_DIR`.
3. Folder na `UserData` ang pangalan, katabi ng `portallauncher.exe`.
4. Ang sariling folder ng launcher, kung may file na `portable.txt` sa tabi ng `portallauncher.exe`.
5. `%APPDATA%\PortalLauncher`{{#release.dmg}}, `~/Library/Application Support/PortalLauncher` sa Mac{{/release.dmg}}{{#release.appimage}}, `~/.local/share/PortalLauncher` sa Linux{{/release.appimage}}.

{{#release.dmg}}Sa Mac, ang unang dalawa lang ang gumagana. {{/release.dmg}}{{#release.appimage}}Sa Linux, ganoon din ang paggamit ng AppImage sa `--dir` at sa environment variable: `PortalLauncher-Linux-x86_64.AppImage --dir ~/PortalData`.{{/release.appimage}}

Para magamit ang Portal mula sa isang drive, [i-download ang zip](/download), i-extract ito sa drive, at gumawa ng blangkong file na `portable.txt` ang pangalan sa tabi ng `portallauncher.exe` bago ito unang buksan. Mananatili sa folder na iyon ang lahat ng isusulat ng Portal.

Para ilipat ang data na mayroon ka na, isara ang Portal, kopyahin ang laman ng `%APPDATA%\PortalLauncher` sa bagong lugar, at buksan ang Portal sa isa sa mga paraang nasa itaas. Huwag munang burahin ang lumang folder hangga’t hindi mo nakikita ang mga instance mo sa bago.

## Bago ka mag-delete ng kahit ano

Nasa loob ng mga instance mo ang mga world mo. Nasa [Mga world at backup](/help/worlds-and-backups) kung saan mismo, at nasa [I-update o alisin ang Portal](/help/update-or-remove) kung ano ang naiiwan kapag in-uninstall ito.
