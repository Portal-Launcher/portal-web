source: 89aee778
title: I-install ang Portal
seo: Paano i-install ang Portal Launcher sa Windows, Mac at Linux
section: Magsimula dito
description: I-install ang Portal Launcher sa Windows, macOS o Linux: i-download, lampasan ang unang babala, mag-sign in sa Minecraft at simulan ang una mong pack.
keywords: paano mag-install ng minecraft launcher, i-download, download, setup, installer, smartscreen, windows protected your pc, run anyway, administrator, admin rights, zip, unang bukas, nasaan ang mga file, appdata, play statistics, options, 2.0.1, mac, macos, dmg, open anyway, gatekeeper, not opened, ayaw bumukas, apple could not verify, linux, appimage, chmod, steam deck, fuse
---
Libre ang Portal at gumagana ito sa Windows 10 at Windows 11{{#release.dmg}}, sa macOS 13 o mas bago{{/release.dmg}}{{#release.appimage}}, pati sa Linux{{/release.appimage}}. Sa Windows, tumatakbo ang installer gamit ang sarili mong user, walang kailangang administrator rights, at sa sarili mong user folder inilalagay ang Portal.{{#release.dmg}} Kung naka-Mac ka, tingnan ang [Sa Mac](#on-a-mac).{{/release.dmg}}{{#release.appimage}} Kung naka-Linux ka, tingnan ang [Sa Linux](#on-linux).{{/release.appimage}}

## I-download at buksan

1. [I-download ang installer]({{release.web}}). Maliit lang ito, at kinukuha nito ang pinakabagong Portal habang nag-i-install. Kung gusto mong nasa isang file na ang lahat, kunin ang [buong installer]({{release.setup.url}}) ({{release.setupSize}}).
2. Buksan ang file.{{^config.signed}} Baka maglabas ang Windows ng asul na window na may nakasulat na **Windows protected your PC**. Pindutin ang **More info**, tapos **Run anyway**.{{/config.signed}}
3. Pindutin ang **I-install ang Portal**, o buksan muna ang **Mga opsyon**. Doon ka makakapili ng ibang folder o bersyon{{^release.asksStatistics}} at makakapagdagdag ng shortcut sa desktop{{/release.asksStatistics}}{{#release.asksStatistics}}, makakapagdagdag ng shortcut sa desktop at makakapag-off ng **Mga play statistic**, na sine-save ng Portal account para sa profile mo{{/release.asksStatistics}}. Alinman ang piliin mo, Portal na ang magiging app na nagbubukas ng mga link na `modrinth://` at `curseforge://`.
4. Pagkatapos, nasa Start menu mo na ang Portal.

{{^config.signed}}> **Bakit may babala?** Hindi pa code signed ang installer ng Portal, at nagbababala ang Windows sa bawat file na walang signature. Kung gusto mo munang makasiguro, tingnan ang [I-check ang download mo](/help/check-your-download).{{#config.signPath}} Nasa [Policy sa code signing](/code-signing) kung paano ito pipirmahan.{{/config.signPath}}

{{/config.signed}}> **Ganito rin ang itinatanong ng buong installer, sa page nitong Components.** Naka-check na roon ang **Visual Studio Runtime** at **Start Menu Shortcut**{{#release.asksStatistics}}, pati ang **Play statistics**{{/release.asksStatistics}}. Naka-off naman ang **Shell Association**, na nagdadagdag sa Portal sa **Open with** ng mga pack file. Dina-download ng **Visual Studio Runtime** ang Visual C++ runtime mula sa Microsoft at pinapatakbo ang sariling installer ng Microsoft para dito, na puwedeng humingi ng administrator permission. Iyon lang ang bahagi ng buong installer na humihingi nito.

{{#release.dmg}}## Sa Mac

Gumagana ang Portal sa macOS 13 Ventura o mas bago, sa mga Mac na may Apple silicon at sa mga Intel Mac. Iisang app lang ito para sa dalawa.

1. [I-download ang disk image]({{release.dmg.url}}) ({{release.dmgSize}}) at buksan ito.
2. I-drag ang **Portal Launcher** sa **Applications**.
3. Buksan ang Portal mula sa **Applications**. Sa unang beses, sasabihin ng macOS na hindi nito masuri kung walang malware ang Portal, dahil hindi pa ito notarized ng Apple. Pindutin ang **Done**.
4. Buksan ang **System Settings**, tapos **Privacy & Security**. Sa bandang ibaba, sa tabi ng linya tungkol sa Portal Launcher, pindutin ang **Open Anyway**, at kumpirmahin gamit ang password mo o Touch ID. Mula noon, bubukas na ang Portal gaya ng ibang app.

May mas mabilis na paraan sa macOS 13 at 14: mag-Control-click sa Portal Launcher sa **Applications**, piliin ang **Open**, tapos **Open** ulit.

> **Bakit may babala?** Pinapayagan lang ng Apple na magbukas ang isang app nang walang ganitong babala kapag napirmahan na ito gamit ang bayad na Apple developer account at naipadala sa Apple para suriin. Hindi pa ganoon ang Mac app ng Portal. Kung gusto mo munang makasiguro, tingnan ang [I-check ang download mo](/help/check-your-download).

{{/release.dmg}}{{#release.appimage}}## Sa Linux

Isang AppImage ang Portal para sa Linux, para sa mga 64-bit x86 na PC, kasama ang Steam Deck. Kasama na rito ang lahat ng kailangan nito, kaya gumagana ito sa karamihan ng distro nang wala kang ini-install na iba.

1. [I-download ang AppImage]({{release.appimage.url}}) ({{release.appimageSize}}).
2. Payagan itong tumakbo bilang program: sa file manager mo, buksan ang **Properties** ng file at i-on ang **Allow executing file as program** (iba-iba ang tawag dito depende sa desktop), o patakbuhin ang `chmod +x {{release.appimage.name}}` sa terminal.
3. Buksan ito. Sa unang beses, idadagdag ng Portal ang sarili nito sa applications menu mo, kasama ang icon, at ito na ang magbubukas ng mga link na `modrinth://` at `curseforge://` maliban kung may ibang app nang gumagawa niyon. Ilagay ang file kung saan mo gusto: sumusunod ang entry sa menu kapag inilipat mo ito, at ang mismong file na ito ang ina-update ng Portal kapag may bagong bersyon.

Kung gumagamit ka ng AppImageLauncher o Gear Lever, sila ang gagawa ng entry sa menu, at hindi ito gagalawin ng Portal. Para alisin ang Portal sa menu, i-delete ang `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`. Hindi na ito ibabalik.

Kung ayaw magsimula, buksan ito mula sa terminal para makita kung bakit. Sa ilang lumang distro, kailangan ng AppImage ang FUSE: i-install ang package na tinatawag na `fuse` o `libfuse2` sa distro mo, o patakbuhin ito nang may `--appimage-extract-and-run`.

{{/release.appimage}}## Sa unang bukas

![Ang unang screen ng setup, may pagpili ng wika sa isang sulok, Laktawan ang setup sa kabila, at button na Pumasok sa portal sa gitna.](setup)

May ilang itatanong ang Portal sa unang beses na buksan mo ito:

- **Ang Minecraft account mo.** Sa sariling page ng Microsoft ka magsa-sign in, sa browser mo, gamit ang maikling code na ipapakita ng Portal. Hindi kailanman nakikita ng Portal ang password mo. Puwedeng mamaya na ito, pero hindi magsisimula ang laro hangga’t walang naka-sign in na account na may Minecraft: Java Edition. Tingnan ang [Mga Minecraft account](/help/minecraft-accounts).
- **Mga instance na mayroon ka na.** Kung may ibang launcher sa PC mo, mag-aalok ang Portal na kopyahin ang mga instance nito. Tingnan ang [Lumipat mula sa ibang launcher](/help/move-in).
- **Ang hitsura.** Dark, light o kung ano ang gamit ng Windows, at isang accent color. Mababago mo pa pareho mamaya sa Mga Setting.
- **Performance.** Itinatakda ng Portal ang memory at Java ayon sa kaya ng PC mo. Baguhin ang kahit anong mukhang hindi tama.
- **Ang una mong instance.** Pumili ng plain na Minecraft o ng sikat na modpack, o laktawan muna.

## Kung saan napupunta ang mga file

| Ano | Saan |
|---|---|
| Ang launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Mga instance, world, setting at account mo | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Sa Mac: mga instance, world, setting at account mo | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Sa Linux: mga instance, world, setting at account mo | `~/.local/share/PortalLauncher` |
{{/release.appimage}}
Sa Windows, i-paste ang alinman dito sa address bar ng File Explorer para buksan. Kung gusto mong nasa ibang drive ang mga instance, tingnan ang [Ilipat ang mga instance at data mo](/help/folders).

## Nang walang installer

[I-download ang zip]({{release.zip.url}}), i-unzip ito kahit saan, at patakbuhin ang `portallauncher.exe`. Walang idadagdag sa Start menu. Sa `%APPDATA%\PortalLauncher` pa rin mapupunta ang mga instance at setting mo, gaya ng kapag gumamit ka ng installer.

## Kung galing ka sa 2.0.1 o mas luma

Hindi kayang i-install ng updater ng mga bersyong iyon ang 2.0.2 o mas bago, dahil nagbago ang pangalan ng mga file ng launcher. I-download ang installer sa itaas at patakbuhin ito nang isang beses. Papalitan nito ang lumang install, at sa unang bukas ay mag-aalok itong dalhin ang mga instance at account mo mula sa lumang folder. Hindi gagalawin ang lumang folder.
