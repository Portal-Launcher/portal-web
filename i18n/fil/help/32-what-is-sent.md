source: 32f98984
title: Ano ang ipinapadala ng Portal, at kanino
seo: Ano ang Ipinapadala ng Portal Launcher, at Kanino
section: Tulong at kaligtasan
description: Bawat lugar na kinakausap ng launcher, ano ang sinasabi nito sa bawat isa, ano ang nakikita ng mga kaibigan mo, at paano i-off ang mga opsyonal na bahagi.
keywords: privacy, telemetry, tracking, analytics, data collection, pangongolekta ng data, anong data ang kinukuha, network, hosts, firewall, servers contacted, spyware, presence, nakikita ng mga kaibigan, token, password, cloudflare, open source, data privacy
---
Walang ads ang Portal at walang third-party analytics.{{^accounts}} Walang nagbibilang ng mga pinipindot mo o nagre-report nito sa mga gumagawa ng Portal.{{/accounts}}{{#accounts}} Kung wala kang [Portal account](/help/portal-account), walang nagbibilang ng mga ginagawa mo o nagre-report nito sa mga gumagawa ng Portal. Kung mayroon, kasama nitong naka-save ang mga play statistic mo hanggang i-off mo ang mga ito: nasa [Ang Portal account service](#the-portal-account-service) kung ano ang ibig sabihin niyon.{{/accounts}}

Kailangan ng Portal na makipag-usap sa ibang computer para gumana, at may isang bagay na nakikita ng ibang tao nang hindi ka hiwalay na tinatanong: kapag naka-sign in ka sa Modrinth, makikita ng mga kaibigan mo sa Modrinth na bukas ang Portal at kung ano ang pangalan ng instance na nilalaro mo. Nasa [Ano ang nakikita ng mga kaibigan mo](#what-your-friends-can-see) kung paano ito i-off.

Nasa mga table sa ibaba ang lahat ng kinokontak ng launcher.

## Kapag bukas ang Portal

| Sino | Address | Para saan |
|---|---|---|
| Mga server ng Prism Launcher | `meta.prismlauncher.org` | Ang mga listahan ng bersyon ng Minecraft, mod loader at Java. |
| GitHub | `api.github.com`, `github.com` | Pagtingin kung may bagong bersyon ng Portal, at pag-download nito. |
| Modrinth | `api.modrinth.com`, `cdn.modrinth.com` | Paghahanap at pag-download ng mga mod at pack, at pagtatanong kung alin sa mga mod mo ang may update. |
| CurseForge | `api.curseforge.com`, `edge.forgecdn.net`, `mediafilez.forgecdn.net` | Ganoon din, para sa CurseForge. |
{{#accounts}}| Portal | `api.portallauncher.com` | Ang front page ng Tuklasin para sa araw na iyon, kapag binuksan mo ang Tuklasin. Isang listahan lang ito na pareho para sa lahat. Hindi sinasabi ng launcher kung sino ang humihingi. |
{{/accounts}}| Kung sinong nagho-host ng mga larawan ng isang project | Kahit anong address | Ipinapakita sa page ng project sa Tuklasin ang description na isinulat ng gumawa nito. Nilo-load ang mga larawan doon mula sa kung saan inilagay ng gumawa, at ang mga video mula sa YouTube o Vimeo. |

Para matanong kung may update, kailangang sabihin sa Modrinth at CurseForge kung aling mga mod file ang mayroon ka. Puwede mong i-off ang pag-check na ito sa pagbukas sa **Mga Setting**, sa ilalim ng **Mga mod at pack**, at ang pag-check ng update ng Portal mismo sa ilalim ng **General**.

## Kapag nag-sign in ka at naglaro

| Sino | Address | Para saan |
|---|---|---|
| Microsoft | `login.microsoftonline.com`, `user.auth.xboxlive.com`, `xsts.auth.xboxlive.com` | Pag-sign in mo. Ita-type mo ang code sa `microsoft.com/link` sa browser mo. |
| Mojang | `api.minecraftservices.com`, `sessionserver.mojang.com`, `textures.minecraft.net` | Pagtingin kung may laro ang account, ang pangalan ng player mo, ang mga skin at cape mo, at ang araw kung kailan ginawa ang Minecraft profile mo. Kapag naghanap ka ng player ayon sa pangalan o binuksan mo ang profile niya: ang Minecraft ID, pangalan, skin at cape niya. |
| Mojang | `piston-meta.mojang.com`, `resources.download.minecraft.net`, `libraries.minecraft.net`, `s3.amazonaws.com` | Pag-download ng laro at ng Java na kailangan nito. Nasa huling address ang mga sound at language file ng mga napakalumang bersyon. |
| Mga download server na nakalagay sa mga listahan ng bersyon | Iba-iba | Kinukuha ang mga mod loader mula sa sariling mga server ng mga gumawa nito. Ganoon din ang Java na ikaw mismo ang pumili mula sa Eclipse Temurin o Azul Zulu. |
| Mga server ng Prism Launcher | `files.prismlauncher.org` | Mga lumang library ng Forge, para lang sa Minecraft 1.5.2 at mas luma. |
| Ang mga server sa listahan mo ng server | Sariling address ng bawat isa | Para ipakita kung bukas ang mga ito, gaya ng ginagawa ng laro mismo. |

Kapag tumatakbo na ang Minecraft, may sariling mga koneksyon ang laro at ang mga mod nito, halimbawa sa server na sinalihan mo. Hindi sa Portal ang mga iyon.

## Para lang sa mga feature na ginagamit mo

| Sino | Address | Kailan |
|---|---|---|
| Modrinth | `api.modrinth.com`, `shared-instances.modrinth.com` | Kung nag-sign in ka sa Modrinth: ang listahan mo ng mga kaibigan, isang live na koneksyon na nagsasabi kung sino ang online, at mga shared na pack. |
| Ang mga address na nakalista sa pack file | Karaniwan ay `cdn.modrinth.com` | Nakasulat sa isang `.mrpack` na file kung saan ida-download ang bawat file nito. Puwedeng ibang address ang nakasulat sa pack file na hindi galing sa Modrinth. |
| Site para sa pag-share ng log | `api.mclo.gs`, maliban kung iba ang pinili mo | Kapag ikaw mismo ang pumindot ng **I-upload** sa isang log, at pagkatapos magtanong ng Portal. Sa **Mga Setting**, sa ilalim ng **Network**, puwede itong palitan ng 0x0.st, hst.sh o paste.gg. |
| Address na ibinigay mo | Ang address na iyon | Kapag nagdagdag ka ng skin mula sa link, o gumawa ng instance mula sa link. |
| Modrinth | `api.modrinth.com` | Kung naka-on ang [Runtime boost](/help/runtime-boost) sa isang instance: pagtatanong kung aling mga performance mod ang tugma, at pag-download ng mga iyon. |
| Discord, sa sarili mong PC | Walang address | Kapag naka-on lang ang **Ipakita sa Discord na naglalaro ako**. Ang Discord app sa PC mo ang kinakausap ng Portal, hindi ang mga server ng Discord. |
{{#config.googleDrive}}| Google | `accounts.google.com`, `oauth2.googleapis.com`, `www.googleapis.com` | Kung na-connect mo ang Google Drive: pag-sign in, at paglalagay roon ng mga shared na world mo. Pati kapag kumuha ka ng shared na world mula sa Drive ng kaibigan. |
{{/config.googleDrive}}| Mojang | `launchercontent.mojang.com` | Sa unang setup: ang larawan para sa pinakabagong bersyon ng Minecraft, mula sa patch notes ng Mojang. |
| Microsoft | `aka.ms` | Sa setup, kung napili ang **Visual Studio Runtime**: dina-download ng installer ang Visual C++ runtime ng Microsoft. |

May ilang feature ang [classic na window](/help/find-your-way#the-classic-window) na wala sa pangunahing window. Kung ginagamit mo ang mga iyon doon, kinokontak din ng Portal ang Imgur (`api.imgur.com`) para mag-upload ng screenshot, at ang Feed The Beast, ATLauncher at Technic (`api.feed-the-beast.com`, `dist.creeper.host`, `api.atlauncher.com`, `download.nodecdn.net`, `api.technicpack.net`) para mag-browse at mag-install ng mga pack nila.

## Ano ang nakikita ng mga kaibigan mo

Para ito sa naka-sign in sa Modrinth. Kung hindi ka naka-sign in doon, walang nakikita ang kahit sino.

- **Na bukas ang Portal.** Palagi, habang naka-sign in ka.
- **Ang pangalan ng instance na nilalaro mo.** Naka-on ito sa simula. I-off ang **Kung ano ang nilalaro ko** sa **Mga Setting**, sa ilalim ng **Pag-share at privacy**. Pagkatapos noon, makikita na lang ng mga kaibigan mo na online ka.

Para hindi ka makita, mag-sign out sa Modrinth, sa page na Mga Kaibigan o sa **Mga Setting**, sa ilalim ng **Account**.

## Ano ang idinadagdag ng Portal sa laro

Kapag naglalaro ka, may ikinakabit ang Portal na maliit nitong helper sa Minecraft. Binabasa nito ang listahan ng mga player sa multiplayer, para maipakita sa page na Mga Kaibigan ang mga nakasama mo. Sa PC mo lang ito binabasa, at walang sariling koneksyong binubuksan ang helper.{{#accounts}}

Habang naka-on ang mga play statistic mo, may ikalawang helper na humihingi ng mga statistic mo sa server na nilalaro mo, gaya ng ginagawa ng Statistics screen ng laro. Nangyayari ito mga isang minuto pagkasali mo at bawat 2 oras pagkatapos. Ang server lang na iyon ang kinakausap nito. Tingnan ang [Mga play statistic](/help/play-statistics#on-servers).{{/accounts}}

## Ang Microsoft account mo

Hindi kailanman nakikita ng Portal ang password mo. Sa sariling page ng Microsoft sa browser mo ka nagsa-sign in, at binibigyan ng Microsoft ang Portal ng token. Nasa PC mo ang token, sa data folder ng launcher mo.

## Ang Modrinth account mo

Sa browser mo ka rin nagsa-sign in dito. Naka-save ang token sa `portallauncher.cfg` sa data folder, at sa sariling mga server lang ng Modrinth ito ipinapadala.

## Pagbabago kung saan kumokonekta ang Portal

Sa **Mga Setting**, sa ilalim ng **Network**, may setting para sa proxy, at puwede mong palitan doon ang server ng listahan ng bersyon, ang server ng mga game asset at kung saan ina-upload ang mga log. Huwag galawin ang mga address ng server kung hindi mo alam kung bakit mo papalitan ang mga ito.
{{#accounts}}

## Ang Portal account service

Nasa sariling service ng Portal, sa `api.portallauncher.com`, ang [Portal account](/help/portal-account) mo. Sa Cloudflare ito tumatakbo. Ito ang sinasabi rito at ang itinatabi nito.

| Ano | Detalye |
|---|---|
| Kung sino ka | Ang Minecraft ID at pangalan mo. Walang password at walang email address. Kung sa launcher ka nag-sign in, hindi kailanman napupunta sa Portal ang sign-in mo sa Microsoft at Minecraft. Kung sa website ka nag-sign in gamit ang Microsoft, binibigyan ng Microsoft ang Portal ng sign-in na sa Xbox Live lang gumagana. Isang beses lang ito ginagamit ng Portal, para malaman ang Minecraft ID mo, at hindi itinatabi. |
| Araw-araw na check-in | Isang beses sa isang araw, sinasabi ng launcher kung anong operating system at anong bersyon ng Portal ito. Mula rito, nagtatabi ang Portal ng mga bilang bawat araw na walang kasamang pangalan: mga aktibo at bagong account, mga operating system at mga bersyon ng launcher. Kung {{^release.asksHelp}}naka-on ang mga play statistic mo{{/release.asksHelp}}{{#release.asksHelp}}tumutulong kang pagandahin ang Portal{{/release.asksHelp}}, kasama ring itinatabi roon ang bersyon ng Portal mo at ang bansang pinagkokonektahan mo. |
| Mga naka-sign in na device | Ang pangalang ibinigay ng launcher sa bawat isa at kung kailan ito huling ginamit. Naka-store lang bilang hash ang mga sign-in token. Walang IP address na naka-store. |
| Mga kaibigan | Ang mga kaibigan mo, mga request at mga na-block. Nakatabi ang mga imbitasyon nang 30 minuto, at ang mga imbitasyon sa pack nang 7 araw. |
| Ano ang nakikita ng mga kaibigan | Kung online ka at kung ano ang nilalaro mo, maliban kung i-off mo ang **Ipakita sa mga kaibigan ang ginagawa ko**. |
| Bukas na world | Na may bukas na world at kung sino ang sumasali, habang bukas lang ito. Walang hawak na address ang Portal para dito, at hindi dumadaan sa Portal ang laro mismo. |
{{#config.sharedWorlds}}| Mga shared na world | Ang pangalan at bersyon ng Minecraft nito, sino ang puwedeng sumali o mag-host, kanino ito nakabukas, at kung sino ang gumawa ng huling 200 save at kailan. Kung aling mga PC ang may kopya, bilang mga random na salita. Hindi kailanman ang world mismo. Tingnan ang [Mag-share ng world](/help/shared-worlds). |
{{/config.sharedWorlds}}| Ang mga sini-sync mo | Ang mga setting at listahang pinili mong panatilihing pareho sa mga PC mo. |
| Modrinth | Kung na-connect mo ito: ang Modrinth ID at pangalan mo. Isang beses lang ginagamit ang sign-in para itanong sa Modrinth kung kanino ito, at hindi ito itinatabi. Kung hihingin mo ang Creator badge, titingnan ng Portal ang mga na-publish mo roon na nakikita ng lahat, at kung ilang beses na-download ang mga iyon. |
| Mga review | Ang sagot mo, ang isinulat mo, kung sino ang makakabasa nito, gaano ka na katagal naglaro at sa anong bersyon. Itinatabi rin ang sagot na walang puwedeng makabasa, dahil kasama ito sa rating. Itinatabi rin kung sino ang minarkahan mong nakatulong o ni-report mo, at hindi ito ipinapakita sa iba. |
| Mga creator na fina-follow mo | Ang listahan, para pareho ito sa lahat ng PC mo. |
| Ang profile mo | Ang mga isinulat mo (description, nickname, pronouns, lugar), sino ang makakakita sa bawat bahagi, ang mga [badge](/help/badges) mo at kung alin sa mga iyon ang ipinapakita mo, ang mga pangalan, cape at skin na nakita ng Portal, ang araw kung kailan ginawa ang Minecraft profile mo, na itinatanong ng launcher sa Minecraft, at isang buod para sa mga kaibigan mo: ang kabuuang oras mo sa bawat taon, ang mga madalas mong gawin, at ang mga pack na pinakamadalas mong laruin. Naka-save din dito ang araw na una mong nagawa ang isang bagay, gaya ng makahanap ng diamond, pero hindi ito ipinapakita sa profile mo. Hanggang isang beses sa tatlong araw lang ipinapadala ang buod, habang may ibang puwedeng makakita ng page mo, at hindi kailanman sinasabi rito kung gaano ka katagal na AFK. Tingnan ang [Ang profile mo](/help/your-profile). |
| Mga account na na-connect mo | Para sa profile mo, kung na-connect mo lang: ang site, ang pangalan mo roon at ang number na gamit ng site para makilala ka. Kung na-connect mo ang Discord, pati ang mga na-verify na account na naka-link sa iyo roon. Isang beses lang ginagamit ang sign-in, para itanong kung kanino ang account, at hindi ito itinatabi. Para sa Twitch at Bluesky, itinatanong din ng Portal sa site kung verified ang account: sa pag-connect mo, at mga isang beses sa isang linggo pagkatapos. |
| Ang kabuuang record mo | Habang naka-on ang mga play statistic, kahit wala kang sini-sync: ang mga oras mo sa bawat buwan at bawat instance, ang mga oras at bilang ng bawat world, ang mga unang beses mo, at dalawang kabuuan para sa bawat PC: gaano ka katagal na nasa keyboard at gaano katagal na AFK. Dahil dito, tama ang kabuuang oras mo kahit ilang PC ang gamit mo. Walang ibang player na nakakakita nito, at nawawala ito kapag dinelete mo ang mga statistic mo. |
| Mga skin sa profile mo | Kung aling skin ang suot mo mula sa anong araw, at mga mas lumang idinagdag mo. Nakikita ng lahat ang mga ito, maliban sa mga itinago mo. Ang pangalang ibinigay ng Mojang sa larawan ang itinatabi ng Portal, hindi kailanman ang larawan mismo. |
| Mga comment | Ang mga comment na isinulat mo at ang mga nasa profile mo, kasama ang araw at kung sino ang sumulat. |
{{#config.messages}}| Mga message sa mga kaibigan | Habang naghihintay lang ang isang message sa kaibigang wala, 30 araw ang pinakamatagal, o sa sarili mong PC kung isinulat mo ito sa website. Nasa PC mo at sa PC ng kaibigan mo ang usapan. Kung nag-report ka ng mga message: ang mga pinili mo. |
{{/config.messages}}| Mga tao | Kung sino ang fina-follow mo at kung sino ang nagfa-follow sa iyo. |
| Mga player na hinanap mo | Kapag binuksan mo ang profile ng sinumang Minecraft player habang naka-sign in ka, kinukuha ng Portal ang pangalan, skin at cape ng player na iyon ayon sa pagkaka-sign ng Mojang, para magtabi ng history ng mga nagbago. Hindi itinatabi kung sino ang tumingin. Bahagi ng profile mo ang sarili mong history. Nakikita ito ng lahat, maliban sa mga pangalan at skin na itinago mo. |
| Mga report | Kung nag-report ka ng isinulat ng iba o ng skin: kung ano iyon, bakit, at na ikaw ang nag-report. Hindi ito ipinapaalam sa taong iyon. |
{{^release.asksHelp}}| Mga play statistic | Naka-on sa bagong account hanggang i-off mo: bawat session, kailan at gaano katagal, ang pack at mga mod nito, paano ito natapos, ang mga public server na sinalihan mo at ang mga kaibigang nakalaro mo, ang sariling bilang ng Minecraft mula sa mga world at server mo, aling mga feature ng Portal ang ginagamit mo at anong klaseng PC ang mayroon ka. Pati kung gaano katagal bago bumukas ang laro, gaano karaming memory at aling Java ang ibinigay rito, ilang screenshot ang kinuha mo at ilan pang tao ang nasa session. Para sa bawat instance: ang bersyon ng Minecraft, loader, mga mod, ilan ang resource pack at shader pack nito, at ang shader na naka-on. Para sa crash: ang exit code, ang mod na sinisi ng crash report at kung gumana ang “Ayusin”. Hindi kailanman ang mga pangalan ng world, seed, coordinates o chat. Tingnan ang [Mga play statistic](/help/play-statistics). |
{{/release.asksHelp}}{{#release.asksHelp}}| Mga play statistic | Naka-on sa bagong account hanggang i-off mo: bawat session, kailan at gaano katagal, ang pack at mga mod nito, ang mga public server na sinalihan mo at ang mga kaibigang nakalaro mo, at ang sariling bilang ng Minecraft mula sa mga world at server mo. Pati kung gaano katagal bago bumukas ang laro at ilang screenshot ang kinuha mo. Para sa bawat instance: ang bersyon ng Minecraft, loader, mga mod, ilan ang resource pack at shader pack nito, at ang shader na naka-on. Hindi kailanman ang mga pangalan ng world, seed, coordinates o chat. Tingnan ang [Mga play statistic](/help/play-statistics). |
| Mga tumutulong na pagandahin ang Portal | {{^release.helpsFromStart}}Kapag pumayag ka lang, sa setup o sa Mga Setting: {{/release.helpsFromStart}}{{#release.helpsFromStart}}Naka-on maliban kung i-off mo, sa setup o sa Mga Setting: {{/release.helpsFromStart}}ilang beses sa isang araw mo ginagamit ang mga feature ng Portal, anong klaseng PC ang mayroon ka (ang mga pangalan ng processor at mga graphics card nito at kung alin ang ginamit ng laro, system, memory, processor core, mga screen, at ang memory at Java na ibinigay sa laro), kailan ka unang nagkaroon ng instance, pumindot ng Maglaro at nakitang bumukas ang laro, o kung ano ang pumigil dito, kumusta ang bawat pagbukas ng laro at gaano ito katagal, kung namatay ang PC o nagsara ang Portal habang naglalaro ka, kung nabilang ang mga numero ng isang server, paano natapos ang bawat session, at para sa crash: kailan ito nangyari, ang bersyon ng Minecraft, ang loader, ang exit code, ang mod na sinisi ng crash report at kung gumana ang “Ayusin”. {{#release.helpsFromStart}}Ipinapadala rin nito ang frame rate, ilan ang mod ng laro, anong klase ng crash iyon, saan sa Tuklasin ka nag-install ng isang bagay, gaano kadalas walang nahanap ang isang search (hindi kailanman kung ano ang hinanap mo), at kung aling mga pag-install, pag-update, pag-import, pag-sign in at pagsubok sumali sa kaibigan ang pumalya, at bakit. Habang naka-on ang mga play statistic mo, sinasabi rin nito kung para sa aling pack ang bawat pagbukas. Kumukuha rin ang launcher ng listahan kung gaano katagal bumukas ang mga pack, na pareho para sa lahat, para ipakita ito katabi ng sa iyo. {{/release.helpsFromStart}}Ipinapadala ang detalye ng PC mo kapag nag-sign in ka at kapag nagbago ang mga ito. Puwedeng i-off nang hiwalay ang mga pangalan. Sa account na mas nauna pa sa pagtatanong ng Portal, iisa lang ang switch para dito at sa mga statistic: kung naka-on iyon, itinuturing iyong pagpayag mo. Hindi kailanman ang mga file, log o chat, at hindi kailanman ang serial number o ang pangalan ng PC mo. |
{{/release.asksHelp}}

Direktang kumokonekta ang magkakaibigang sumasali sa world ng isa’t isa, kaya nakikita nila ang IP address ng isa’t isa. Kung hindi puwede ang direktang koneksyon, puwedeng gumamit ang launcher ng relay na pinapatakbo ng Cloudflare.

Iisa ang admin ng Portal, ang mismong gumagawa nito. Nakikita ng admin ang mga pangalan, kung sino ang online, ano ang nilalaro, aling mga world ang bukas, ang mga statistic ng bawat player at ang mga ipinapadala nila para pagandahin ang Portal. Itinatala sa log ang bawat paghahanap ng tao, pagbukas ng account niya at pagtingin sa mga statistic niya.

Puwede mong tingnan, i-download at i-delete ang lahat ng ito. Tingnan ang [I-download o i-delete ang data ng account mo](/help/account-data).
{{/accounts}}

## Ang website na ito

Binibilang ng website ang mga bisita nang walang cookies, sa pamamagitan ng host nito, ang Vercel. Galing sa site mismo ang mga font, larawan at tunog nito. Sa sarili mong browser lang natatandaan ang kulay at temang pinili mo.{{#accounts}} Kung mag-sign in ka sa website, isang cookie ang itinatabi nito para sa sign-in na iyon, na hindi mababasa ng mga script ng page, at isa pa para sa wikang pinili mo, kung pumili ka.{{/accounts}}{{^accounts}} Ang tanging cookie nito ay para sa wikang pinili mo, at kung pumili ka lang.{{/accounts}} May iba pang detalye sa [privacy page](/privacy).

## Pagbasa ng code

Open source ang Portal sa ilalim ng GPL-3.0. Mache-check sa [source code](https://github.com/{{config.repo}}) ang lahat ng nasa itaas.
