source: df35a9cf
title: Ayaw ma-install o bumukas ang Portal
seo: Ayaw Ma-install o Bumukas ang Portal Launcher: Mga Solusyon
section: Tulong at kaligtasan
description: Ano ang gagawin kapag hinaharang ng Windows o ng antivirus mo ang installer, kapag walang nangyayari pagbukas mo ng Portal, o kapag hindi maayos ang window nito.
keywords: virus, antivirus, defender, malware, trojan, false positive, smartscreen, hinarang, blocked, unknown publisher, ayaw bumukas, hindi nagbubukas, won’t open, doesn’t start, not launching, walang nangyayari, blangkong window, blank window, black screen, vcruntime140.dll, msvcp140.dll, kulang na dll, missing dll, classic na window, launcher log, white screen, wont start, nagka-crash pagbukas, nagsasara agad, closes right away
---
Tungkol sa launcher mismo ang page na ito. Kung bumubukas ang Portal pero hindi ang laro, tingnan ang [Ayusin ang crash](/help/fix-a-crash).

## Hinaharang ng Windows ang installer

May lalabas na asul na box na nagsasabing **Windows protected your PC**. Pindutin ang **More info**, tapos **Run anyway**.

Ipinapakita ito ng Windows sa bawat file na hindi code signed, at hindi pa signed ang installer ng Portal. Tungkol sa kulang na certificate ang babala, hindi sa laman ng file.

## Nagbababala ang antivirus mo

Sa parehong dahilan, puwedeng magbabala ang antivirus tungkol sa installer o sa mga file ng Portal. Huwag mong basta paniwalaan ang page na ito kapag sinabi nitong mali ang babala. I-check mo mismo ang file:

1. Siguraduhing dito sa site na ito o sa [GitHub releases](https://github.com/{{config.repo}}/releases) ng Portal mo ito na-download.
2. Sundan ang [I-check ang download mo](/help/check-your-download). Pinapatunayan nito na ang file mo ang mismong na-build nang public mula sa source code ng Portal, at na walang gumalaw nito pagkatapos.

Kung pumasa sa check, iyon ang file na inilabas ng project, at puwede mo itong payagan sa antivirus mo. Kung hindi pumasa, i-delete ang file at i-download ito ulit mula rito.

## Humihingi ng administrator ang installer

Hindi ito hinihingi ng mismong installer ng Portal. May isang bahagi ito, ang **Visual Studio Runtime**, na nagda-download ng Visual C++ runtime mula sa Microsoft at nagpapatakbo ng installer ng Microsoft, at iyon ang puwedeng humingi. Kung hindi matuloy ang download, magpapatuloy ang installer ng Portal nang wala ito.

## Sinasabi ng Windows na may kulang na file

Kung may lumabas na mensahe tungkol sa `VCRUNTIME140.dll` o `MSVCP140.dll` pagbukas mo ng Portal, wala sa PC ang Visual C++ runtime. Alinman dito ang puwede mong gawin:

- patakbuhin ulit ang installer ng Portal at hayaang naka-check ang **Visual Studio Runtime**, o
- ikaw mismo ang mag-install nito mula sa Microsoft, gamit ang [installer ng Microsoft](https://aka.ms/vs/17/release/vc_redist.x64.exe). Ito rin ang file na kinukuha ng installer ng Portal.

{{#release.dmg}}## Sa Mac: sinasabing hindi ito mabuksan

Sa unang beses, sasabihin ng macOS na hindi nito ma-check kung may malware ang Portal Launcher, dahil hindi pa notarized ng Apple ang Portal. Pindutin ang **Done**, buksan ang **System Settings**, tapos **Privacy & Security**, at pindutin ang **Open Anyway** sa tabi ng Portal Launcher. Sa macOS 13 at 14, i-Control-click ang app sa **Applications** at piliin ang **Open**. Isang beses mo lang itong gagawin. Tingnan ang [I-install ang Portal](/help/install#on-a-mac).

{{/release.dmg}}{{#release.appimage}}## Sa Linux: walang ginagawa ang AppImage

Siguraduhing puwede itong patakbuhin bilang program (`chmod +x`), tapos buksan ito mula sa terminal para makita kung ano ang sinasabi nito. Sa ilang mas lumang distro, kailangan ng AppImage ang FUSE: i-install ang package na `fuse` o `libfuse2`, o buksan ito nang may `--appimage-extract-and-run`. Tingnan ang [I-install ang Portal](/help/install#on-linux).

{{/release.appimage}}## Blangko ang window, o mali ang hitsura

May dalawang window ang Portal: ang gamit nito mula noong 2.0, at ang classic na window bago iyon. Kung hindi kayang ipakita ng PC mo ang bagong window, kusang bubuksan ng Portal ang classic.

Para ikaw mismo ang magbukas ng classic na window, pindutin ang **Windows R**, i-paste ito, at pindutin ang Enter:

```
"%LOCALAPPDATA%\Programs\PortalLauncher\portallauncher.exe" --classic
```

{{#release.dmg}}Sa Mac, sa Terminal: `"/Applications/Portal Launcher.app/Contents/MacOS/portallauncher" --classic`. {{/release.dmg}}{{#release.appimage}}Sa Linux: `./PortalLauncher-Linux-x86_64.AppImage --classic`. {{/release.appimage}}Kung gumagana ang classic na window pero hindi ang bago, [i-report ito](/help/get-help). Gusto naming malaman ang ganoong bug.

## Sinasabing hindi magawa ang data folder

Nasa `%APPDATA%\PortalLauncher` ang mga instance at setting mo, at hindi makakapagpatuloy ang Portal kung hindi nito magawa ang folder na iyon. Nakasulat sa mensahe kung aling folder ang sinubukan nito. Siguraduhing puwedeng magsulat doon ang user account mo.{{#release.dmg}} Sa Mac, `~/Library/Application Support/PortalLauncher` ang folder na iyon.{{/release.dmg}}{{#release.appimage}} Sa Linux, `~/.local/share/PortalLauncher` ito.{{/release.appimage}}

## Nasa 2.0.1 o mas luma ka at hindi gumagana ang update

Hindi kayang i-install ng updater sa mga bersyong iyon ang 2.0.2 o mas bago. I-download ang installer at patakbuhin ito nang isang beses. Tingnan ang [I-install ang Portal](/help/install).

## Hanapin ang log ng launcher mismo

May sariling log na isinusulat ang Portal tuwing bubukas ito. Hiwalay ito sa log ng laro.

```
%APPDATA%\PortalLauncher\logs\PortalLauncher-0.log
```

{{#release.dmg}}Sa Mac, nasa `~/Library/Application Support/PortalLauncher/logs` ito. {{/release.dmg}}{{#release.appimage}}Sa Linux, nasa `~/.local/share/PortalLauncher/logs` ito. {{/release.appimage}}Ang file na nagtatapos sa `-0` ang pinakabago, at ang `-1` hanggang `-4` ang mga nauna rito. Basahin muna ito bago ipadala kahit kanino, dahil puwedeng nasa mga file path ang user name mo. Pagkatapos, [humingi ng tulong](/help/get-help) at i-attach ito.

## I-install ulit

Kapag pinatakbo mo ulit ang [installer]({{release.setup.url}}), papalitan nito ang mga file ng launcher. Nasa ibang folder ang mga instance at setting mo, kaya hindi nito gagalawin ang mga iyon.
