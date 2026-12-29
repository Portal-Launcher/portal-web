source: 32f98984
title: Apa yang Portal hantar, dan kepada siapa
seo: Apa yang Portal Launcher Hantar, dan kepada Siapa
section: Bantuan dan keselamatan
description: Semua tempat yang dihubungi oleh launcher, apa yang diberitahu kepada setiap satu, apa yang rakan anda nampak, dan cara mematikan bahagian yang tidak wajib.
keywords: privasi, privacy, telemetri, telemetry, penjejakan, tracking, analitik, pengumpulan data, rangkaian, hos, firewall, server yang dihubungi, spyware, status dalam talian, apa yang rakan nampak, token, kata laluan, password, cloudflare, sumber terbuka, open source, portal launcher selamat ke
---
Portal tiada iklan dan tiada analitik pihak ketiga.{{^accounts}} Tiada apa-apa yang mengira klik anda atau melaporkannya kepada pembangun Portal.{{/accounts}}{{#accounts}} Tanpa [akaun Portal](/help/portal-account), tiada apa-apa yang mengira apa yang anda buat atau melaporkannya kepada pembangun Portal. Dengan akaun, statistik permainan anda disimpan bersamanya sehingga anda mematikannya: [Perkhidmatan akaun Portal](#the-portal-account-service) menerangkan maksudnya.{{/accounts}}

Portal memang berhubung dengan komputer lain untuk menjalankan tugasnya, dan ada satu perkara yang dikongsi dengan orang lain tanpa soalan berasingan: sebaik sahaja anda log masuk ke Modrinth, rakan Modrinth anda nampak bahawa Portal sedang dibuka dan nama instance yang anda main. [Apa yang rakan anda nampak](#what-your-friends-can-see) menerangkan cara mematikannya.

Jadual di bawah ialah semua yang dihubungi oleh launcher.

## Setiap kali Portal dibuka

| Siapa | Alamat | Untuk apa |
|---|---|---|
| Server Prism Launcher | `meta.prismlauncher.org` | Senarai versi Minecraft, mod loader dan Java. |
| GitHub | `api.github.com`, `github.com` | Menyemak versi baharu Portal, dan memuat turunnya. |
| Modrinth | `api.modrinth.com`, `cdn.modrinth.com` | Mencari dan memuat turun mod dan pack, dan bertanya mod anda yang mana ada kemas kini. |
| CurseForge | `api.curseforge.com`, `edge.forgecdn.net`, `mediafilez.forgecdn.net` | Sama seperti di atas, untuk CurseForge. |
{{#accounts}}| Portal | `api.portallauncher.com` | Halaman depan Terokai untuk hari itu, apabila anda membuka Terokai. Senarainya satu sahaja, sama untuk semua orang. Launcher tidak memberitahu siapa yang meminta. |
{{/accounts}}| Sesiapa yang menempatkan gambar sesuatu projek | Mana-mana alamat | Halaman projek di Terokai memaparkan penerangan yang ditulis oleh pembuatnya. Gambar di dalamnya dimuatkan dari tempat pembuatnya meletakkannya, dan video dari YouTube atau Vimeo. |

Untuk bertanya tentang kemas kini, Portal perlu memberitahu Modrinth dan CurseForge fail mod apa yang anda ada. Anda boleh mematikan semakan semasa Portal dibuka dalam **Tetapan**, di bawah **Mod dan pack**, dan semakan kemas kini Portal sendiri di bawah **Umum**.

## Apabila anda log masuk dan bermain

| Siapa | Alamat | Untuk apa |
|---|---|---|
| Microsoft | `login.microsoftonline.com`, `user.auth.xboxlive.com`, `xsts.auth.xboxlive.com` | Log masuk anda. Anda menaip kodnya di `microsoft.com/link` dalam pelayar. |
| Mojang | `api.minecraftservices.com`, `sessionserver.mojang.com`, `textures.minecraft.net` | Menyemak bahawa akaun itu memiliki permainan, nama pemain anda, skin dan cape anda, dan tarikh profil Minecraft anda dibuat. Apabila anda mencari pemain dengan nama atau membuka profilnya: ID Minecraft, nama, skin dan capenya. |
| Mojang | `piston-meta.mojang.com`, `resources.download.minecraft.net`, `libraries.minecraft.net`, `s3.amazonaws.com` | Memuat turun permainan dan Java yang diperlukannya. Alamat terakhir menyimpan fail bunyi dan bahasa untuk versi yang sangat lama. |
| Server muat turun yang disebut dalam senarai versi | Pelbagai | Mod loader diambil dari server pembuatnya sendiri. Begitu juga Java yang anda pilih sendiri daripada Eclipse Temurin atau Azul Zulu. |
| Server Prism Launcher | `files.prismlauncher.org` | Pustaka Forge lama, hanya untuk Minecraft 1.5.2 dan lebih lama. |
| Server dalam senarai server anda | Alamat masing-masing | Untuk menunjukkan sama ada server itu hidup, seperti yang dibuat oleh permainan itu sendiri. |

Selepas Minecraft berjalan, permainan dan modnya membuat sambungan sendiri, contohnya ke server yang anda sertai. Sambungan itu bukan daripada Portal.

## Hanya apabila anda menggunakan ciri ini

| Siapa | Alamat | Bila |
|---|---|---|
| Modrinth | `api.modrinth.com`, `shared-instances.modrinth.com` | Kalau anda log masuk ke Modrinth: senarai rakan anda, sambungan langsung yang menunjukkan siapa yang dalam talian, dan pack dikongsi. |
| Alamat yang disenaraikan dalam fail pack | Biasanya `cdn.modrinth.com` | Fail `.mrpack` menyatakan dari mana setiap failnya dimuat turun. Fail pack yang bukan dari Modrinth boleh menggunakan alamat lain. |
| Laman perkongsian log | `api.mclo.gs`, melainkan anda memilih yang lain | Hanya apabila anda menekan **Muat naik** pada log, dan selepas Portal bertanya. **Tetapan**, di bawah **Rangkaian**, boleh menukarnya kepada 0x0.st, hst.sh atau paste.gg. |
| Alamat yang anda berikan | Alamat itu | Apabila anda menambah skin daripada pautan, atau membuat instance daripada pautan. |
| Modrinth | `api.modrinth.com` | Kalau [Pecutan prestasi](/help/runtime-boost) dihidupkan untuk sesuatu instance: bertanya mod prestasi mana yang sesuai, dan memuat turunnya. |
| Discord, pada PC anda sendiri | Tiada alamat | Hanya kalau anda menghidupkan **Tunjukkan di Discord bahawa saya sedang bermain**. Portal berhubung dengan apl Discord pada PC anda, bukan dengan server Discord. |
{{#config.googleDrive}}| Google | `accounts.google.com`, `oauth2.googleapis.com`, `www.googleapis.com` | Kalau anda menyambungkan Google Drive: untuk log masuk, dan untuk menyimpan dunia yang anda kongsi di situ. Juga apabila anda mengambil dunia yang dikongsi dari Drive rakan. |
{{/config.googleDrive}}| Mojang | `launchercontent.mojang.com` | Semasa persediaan kali pertama: gambar untuk versi Minecraft terbaharu, daripada nota kemas kini Mojang. |
| Microsoft | `aka.ms` | Semasa persediaan, kalau **Visual Studio Runtime** dipilih: pemasang memuat turun Visual C++ runtime daripada Microsoft. |

[Tetingkap klasik](/help/find-your-way#the-classic-window) ada beberapa ciri yang tiada dalam tetingkap utama. Kalau anda menggunakannya di situ, Portal juga menghubungi Imgur (`api.imgur.com`) untuk memuat naik tangkapan skrin, serta Feed The Beast, ATLauncher dan Technic (`api.feed-the-beast.com`, `dist.creeper.host`, `api.atlauncher.com`, `download.nodecdn.net`, `api.technicpack.net`) untuk menyemak imbas dan memasang pack mereka.

## Apa yang rakan anda nampak

Bahagian ini terpakai selepas anda log masuk ke Modrinth. Tanpa log masuk Modrinth, tiada sesiapa nampak apa-apa.

- **Portal sedang dibuka.** Sentiasa, selagi anda log masuk.
- **Nama instance yang anda main.** Dihidupkan dari awal. Matikan **Apa yang saya main** dalam **Tetapan**, di bawah **Perkongsian dan privasi**. Selepas itu, rakan hanya nampak bahawa anda dalam talian.

Kalau anda tidak mahu dilihat langsung, log keluar daripada Modrinth, di halaman Rakan atau dalam **Tetapan**, di bawah **Akaun**.

## Apa yang Portal tambah pada permainan

Semasa anda bermain, Portal memasang satu program pembantu kecilnya sendiri pada Minecraft. Pembantu ini membaca senarai pemain dalam permainan multipemain, supaya halaman Rakan boleh menunjukkan orang yang pernah anda temui. Senarai itu dibaca pada PC anda sahaja, dan pembantu ini tidak membuka sebarang sambungan sendiri.{{#accounts}}

Selagi statistik permainan anda hidup, pembantu kedua meminta statistik anda daripada server tempat anda bermain, dengan cara yang sama seperti skrin Statistik dalam permainan: kira-kira seminit selepas anda masuk, dan setiap 2 jam selepas itu. Ia hanya berhubung dengan server itu. Lihat [Statistik permainan](/help/play-statistics#on-servers).{{/accounts}}

## Akaun Microsoft anda

Portal tidak pernah melihat kata laluan anda. Anda log masuk di halaman Microsoft sendiri dalam pelayar, dan Microsoft memberikan satu token kepada Portal. Token itu disimpan pada PC anda, dalam folder data launcher.

## Akaun Modrinth anda

Log masuknya juga dibuat dalam pelayar anda. Tokennya disimpan dalam `portallauncher.cfg` di folder data, dan hanya dihantar kepada server Modrinth sendiri.

## Menukar ke mana Portal berhubung

**Tetapan**, di bawah **Rangkaian**, ada tetapan proksi. Di situ juga anda boleh menukar server senarai versi, server aset permainan dan tempat log dimuat naik. Biarkan alamat server seperti asal kecuali anda tahu sebab anda mengubahnya.
{{#accounts}}

## Perkhidmatan akaun Portal

[Akaun Portal](/help/portal-account) anda berada pada perkhidmatan Portal sendiri di `api.portallauncher.com`, yang berjalan di Cloudflare. Inilah yang diberitahu kepadanya dan apa yang disimpannya.

| Apa | Butirannya |
|---|---|
| Siapa anda | ID dan nama Minecraft anda. Tiada kata laluan dan tiada alamat e-mel. Dari launcher, log masuk Microsoft dan Minecraft anda tidak pernah sampai kepada Portal. Kalau anda log masuk ke laman web dengan Microsoft, Microsoft memberikan Portal satu log masuk yang hanya berfungsi dengan Xbox Live. Portal menggunakannya sekali, untuk mengetahui ID Minecraft anda, dan tidak menyimpannya. |
| Laporan harian | Sekali sehari, launcher memberitahu sistem pengendalian dan versi Portalnya. Daripada itu, Portal menyimpan jumlah harian tanpa sebarang nama: akaun aktif dan akaun baharu, sistem pengendalian dan versi launcher. Kalau anda {{^release.asksHelp}}menyimpan statistik permainan{{/release.asksHelp}}{{#release.asksHelp}}membantu menambah baik Portal{{/release.asksHelp}}, versi Portal anda dan negara tempat anda bersambung turut disimpan bersamanya. |
| Peranti yang log masuk | Nama yang diberikan oleh launcher kepada setiap satu dan bila ia kali terakhir digunakan. Token log masuk disimpan sebagai hash sahaja. Alamat IP tidak disimpan. |
| Rakan | Rakan, permintaan dan sekatan anda. Jemputan disimpan selama 30 minit, dan jemputan ke pack selama 7 hari. |
| Apa yang rakan nampak | Sama ada anda dalam talian dan apa yang anda main, kecuali jika anda mematikan **Tunjukkan aktiviti saya kepada rakan**. |
| Dunia yang dibuka | Bahawa sesuatu dunia dibuka dan siapa yang menyertainya, hanya selagi dunia itu terbuka. Portal tidak menyimpan alamatnya, dan permainan itu sendiri tidak melalui Portal. |
{{#config.sharedWorlds}}| Dunia yang dikongsi | Nama dan versi Minecraftnya, siapa yang boleh menyertai atau jadi hos, siapa yang sedang membukanya, serta siapa yang membuat 200 simpanan terakhir dan bila. PC mana yang ada salinan, sebagai perkataan rawak. Dunia itu sendiri tidak pernah disimpan. Lihat [Kongsi dunia](/help/shared-worlds). |
{{/config.sharedWorlds}}| Apa yang anda segerakkan | Tetapan dan senarai yang anda pilih untuk disamakan antara PC. |
| Modrinth | Kalau anda menyambungkannya: ID dan nama Modrinth anda. Log masuk itu digunakan sekali untuk bertanya kepada Modrinth siapa pemiliknya, dan tidak disimpan. Kalau anda meminta lencana Pencipta, Portal melihat apa yang anda terbitkan di sana yang boleh dilihat oleh semua orang, dan berapa kali ia dimuat turun. |
| Ulasan | Jawapan anda, apa yang anda tulis, siapa yang boleh membacanya, berapa lama anda sudah bermain dan pada versi mana. Jawapan yang tidak boleh dibaca oleh sesiapa pun turut disimpan, kerana ia dikira dalam penilaian. Siapa yang anda tandakan sebagai membantu atau laporkan juga disimpan, dan tidak ditunjukkan kepada orang lain. |
| Pencipta yang anda ikuti | Senarainya, supaya sama pada semua PC anda. |
| Profil anda | Apa yang anda tulis (penerangan, nama panggilan, kata ganti nama, lokasi), siapa yang boleh melihat setiap bahagian, [lencana](/help/badges) anda dan yang mana anda paparkan, nama, cape dan skin yang pernah dilihat oleh Portal, tarikh profil Minecraft anda dibuat, yang ditanya oleh launcher kepada Minecraft, dan satu ringkasan untuk rakan anda: jam bermain sepanjang masa mengikut tahun, apa yang paling kerap anda buat, dan pack yang paling banyak anda main. Hari anda mula-mula melakukan sesuatu, seperti menemui berlian, disimpan bersamanya, tetapi tidak dipaparkan pada profil anda. Ringkasan itu dihantar paling kerap setiap tiga hari, hanya selagi orang selain anda boleh melihat halaman anda, dan tidak pernah menyebut berapa lama anda tidak aktif. Lihat [Profil anda](/help/your-profile). |
| Akaun yang anda sambungkan | Untuk profil anda, hanya kalau anda menyambungkannya: laman itu, nama anda di sana dan nombor yang digunakan oleh laman itu untuk mengenali anda. Kalau anda menyambungkan Discord, juga akaun disahkan yang anda pautkan di sana. Log masuk itu digunakan sekali, untuk bertanya akaun itu milik siapa, dan tidak disimpan. Untuk Twitch dan Bluesky, Portal juga bertanya kepada laman itu sama ada akaun tersebut disahkan: semasa anda menyambungkannya, dan kira-kira sekali seminggu selepas itu. |
| Rekod sepanjang masa anda | Selagi statistik permainan hidup, walaupun anda tidak menyegerakkan apa-apa: jam bermain anda untuk setiap bulan dan setiap instance, jam bermain dan kiraan setiap dunia, detik pertama anda, dan dua jumlah untuk setiap PC: berapa lama anda di depan papan kekunci dan berapa lama anda tiada. Rekod ini memastikan jam bermain anda tepat antara PC. Pemain lain tidak melihatnya, dan ia hilang apabila anda memadam statistik anda. |
| Skin pada profil anda | Skin apa yang anda pakai dan sejak bila, serta skin lama yang anda tambah. Semua orang boleh melihatnya, kecuali yang anda sembunyikan. Portal menyimpan nama yang diberikan oleh Mojang kepada gambar itu, bukan gambarnya. |
| Komen | Komen yang anda tulis dan komen pada profil anda, bersama tarikhnya dan siapa yang menulisnya. |
{{#config.messages}}| Mesej kepada rakan | Hanya selagi mesej itu menunggu rakan yang tiada, paling lama 30 hari, atau PC anda sendiri jika anda menulisnya di laman web. Perbualan itu ada pada PC anda dan PC rakan anda. Jika anda melaporkan mesej: mesej yang anda pilih. |
{{/config.messages}}| Pemain | Siapa yang anda ikuti dan siapa yang mengikuti anda. |
| Pemain yang anda cari | Apabila anda membuka profil mana-mana pemain Minecraft semasa log masuk, Portal mendapatkan nama, skin dan cape pemain itu seperti yang ditandatangani oleh Mojang, untuk menyimpan sejarah perubahannya. Siapa yang melihat tidak disimpan. Sejarah anda sendiri ialah sebahagian daripada profil anda. Semua orang boleh melihatnya, kecuali nama dan skin yang anda sembunyikan. |
| Laporan | Kalau anda melaporkan sesuatu yang ditulis orang atau sesuatu skin: apa yang dilaporkan, sebabnya, dan bahawa anda yang melaporkannya. Orang itu tidak diberitahu. |
{{^release.asksHelp}}| Statistik permainan | Hidup untuk akaun baharu sehingga anda mematikannya: setiap sesi, bila dan berapa lama, pack dan modnya, bagaimana ia tamat, server awam yang anda sertai dan rakan yang bermain dengan anda, kiraan Minecraft sendiri daripada dunia dan server anda, ciri Portal yang anda guna dan jenis PC anda. Juga berapa lama permainan mengambil masa untuk bermula, berapa banyak memori dan Java mana yang diberikan kepadanya, berapa banyak tangkapan skrin yang anda ambil dan berapa ramai orang lain ada dalam sesi itu. Untuk setiap instance: versi Minecraft, loader, mod, bilangan resource pack dan shader pack, dan shader yang dihidupkan. Untuk setiap kali permainan ranap: kod keluarnya, mod yang dinamakan sebagai punca dalam laporan ranap dan sama ada “Baiki” berjaya. Nama dunia, seed, koordinat dan chat tidak pernah disimpan. Lihat [Statistik permainan](/help/play-statistics). |
{{/release.asksHelp}}{{#release.asksHelp}}| Statistik permainan | Hidup untuk akaun baharu sehingga anda mematikannya: setiap sesi, bila dan berapa lama, pack dan modnya, server awam yang anda sertai dan rakan yang bermain dengan anda, dan kiraan Minecraft sendiri daripada dunia dan server anda. Juga berapa lama permainan mengambil masa untuk bermula dan berapa banyak tangkapan skrin yang anda ambil. Untuk setiap instance: versi Minecraft, loader, mod, bilangan resource pack dan shader pack, dan shader yang dihidupkan. Nama dunia, seed, koordinat dan chat tidak pernah disimpan. Lihat [Statistik permainan](/help/play-statistics). |
| Apa yang membantu menambah baik Portal | {{^release.helpsFromStart}}Hanya selepas anda bersetuju, semasa persediaan atau dalam Tetapan: {{/release.helpsFromStart}}{{#release.helpsFromStart}}Hidup melainkan anda mematikannya, semasa persediaan atau dalam Tetapan: {{/release.helpsFromStart}}berapa kali sehari anda menggunakan ciri Portal, jenis PC anda (nama pemproses dan kad grafiknya dan kad mana yang digunakan oleh permainan, sistem, memori, teras pemproses, skrin, serta memori dan Java yang diberikan kepada permainan), bila anda mula-mula ada instance, menekan “Main” dan melihat permainan muncul, atau apa yang menghalangnya, bagaimana setiap permulaan permainan berjalan dan berapa lama masa yang diambil, sama ada PC terpadam atau Portal tertutup semasa anda bermain, sama ada angka daripada server dikira, bagaimana setiap sesi tamat, dan kalau permainan ranap: bila ia berlaku, versi Minecraft, loader, kod keluarnya, mod yang dinamakan sebagai punca dalam laporan ranap dan sama ada “Baiki” berjaya. {{#release.helpsFromStart}}Turut dihantar: FPS, bilangan mod dalam permainan, jenis ranap itu, di bahagian mana dalam Terokai anda memasang sesuatu, berapa kerap carian tidak menemui apa-apa (apa yang anda cari tidak pernah dihantar), dan pemasangan, kemas kini, import, log masuk serta percubaan menyertai rakan yang mana gagal, dan sebabnya. Selagi anda menyimpan statistik permainan, setiap permulaan juga menyebut pack yang dimainkan. Launcher turut mengambil satu senarai tentang berapa lama pack mengambil masa untuk bermula, sama untuk semua orang, untuk ditunjukkan di sebelah masa anda. {{/release.helpsFromStart}}Butiran PC anda dihantar apabila anda log masuk dan apabila butiran itu berubah. Nama perkakasan boleh dimatikan secara berasingan. Akaun yang dibuat sebelum Portal mula bertanya hanya ada satu suis untuk ini dan statistik: kalau suis itu hidup, ia dikira sebagai persetujuan anda. Fail, log dan chat tidak pernah dihantar, begitu juga nombor siri atau nama PC anda. |
{{/release.asksHelp}}

Rakan yang menyertai dunia satu sama lain bersambung terus, jadi mereka boleh melihat alamat IP masing-masing. Kalau sambungan terus tidak dapat dibuat, launcher mungkin menggunakan server perantara yang dikendalikan oleh Cloudflare.

Portal ada seorang pentadbir, iaitu orang yang membangunkannya. Pentadbir boleh melihat nama, siapa yang dalam talian, apa yang sedang dimainkan, dunia mana yang dibuka, statistik setiap pemain dan apa yang mereka hantar untuk membantu menambah baik Portal. Setiap kali pentadbir mencari seseorang, membuka akaunnya atau melihat statistiknya, perbuatan itu direkodkan dalam log.

Anda boleh melihat semuanya, memuat turunnya dan memadamnya. Lihat [Muat turun atau padam data akaun anda](/help/account-data).
{{/accounts}}

## Laman web ini

Laman web ini mengira lawatan tanpa kuki, melalui hosnya, Vercel. Fon, gambar dan bunyinya datang dari laman ini sendiri. Warna dan tema yang anda pilih diingati dalam pelayar anda sendiri, dan tidak di tempat lain.{{#accounts}} Kalau anda log masuk ke laman web, ia menyimpan satu kuki untuk log masuk itu, yang tidak boleh dibaca oleh skrip halaman itu sendiri, dan satu lagi untuk bahasa yang anda pilih, kalau anda memilihnya.{{/accounts}}{{^accounts}} Satu-satunya kuki di sini menyimpan bahasa yang anda pilih, dan hanya kalau anda memilihnya.{{/accounts}} Selebihnya ada di [halaman privasi](/privacy).

## Membaca kodnya

Portal ialah sumber terbuka di bawah GPL-3.0. Semua yang tertulis di atas boleh disemak dalam [kod sumbernya](https://github.com/{{config.repo}}).
