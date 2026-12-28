source: 2a2112f6
title: Statistik permainan
seo: Statistik Minecraft Anda dalam Portal Launcher
section: Permainan anda
description: Apa yang Portal simpan tentang permainan anda, di dunia sendiri dan di server, serta cara mematikan atau memadamnya.
keywords: statistik, stats, masa bermain, play time, jam bermain, streak, blok dilombong, server, penjejakan, tracking, matikan statistik, padam statistik
needs: accounts
---
Portal menyimpan rekod permainan anda bersama [akaun Portal](/help/portal-account) anda. Jam bermain dan angka pada [profil anda](/help/your-profile) datang daripadanya. Untuk akaun baharu, rekod ini dihidupkan sejak awal. Anda boleh mematikannya, atau memadam apa yang sudah disimpan, pada bila-bila masa.

## Apa yang direkodkan

- Bila anda bermain dan berapa lama, dalam pack apa, dengan versi Minecraft dan mod loader apa, serta mod dalam pack itu.
- Beza jam PC anda daripada UTC, supaya bermain lewat malam dikira malam di tempat anda. Lokasi anda tidak direkodkan.
{{^release.asksHelp}}- Bagaimana sesi berakhir, termasuk kalau ranap.
{{/release.asksHelp}}- Server awam yang anda sertai, dan rakan yang bermain bersama anda.
- Kiraan yang disimpan oleh Minecraft untuk anda, seperti blok yang dilombong, jarak berjalan dan kemajuan yang dicapai, di dunia anda sendiri dan [di server](#on-servers).
{{^release.asksHelp}}- Ciri Portal yang anda gunakan, dan jenis PC yang anda guna untuk bermain.{{/release.asksHelp}}

Nama dunia, seed, koordinat dan chat tidak pernah direkodkan.

**Muat turun data saya** di [halaman akaun anda](/account) memberikan semuanya dalam satu fail. Pentadbir Portal juga boleh melihatnya, untuk mencari punca apabila sesuatu rosak: [halaman privasi](/privacy) menerangkan apa yang dilihat oleh pentadbir dan bagaimana setiap akses dicatat.

{{#release.asksHelp}}Ciri Portal yang anda gunakan, jenis PC anda, cara permainan bermula dan apa yang ranap tidak termasuk di sini. Itu [Bantu menambah baik Portal](#help-make-portal-better), satu pilihan yang berasingan.

{{/release.asksHelp}}Sesi yang dimainkan tanpa sambungan internet menunggu pada PC anda dan dihantar bersama sesi yang seterusnya.

## Di server

Dalam dunia pada PC anda, Minecraft menulis kiraannya ke dalam satu fail, dan Portal membaca fail itu selepas permainan ditutup. Di server, kiraan disimpan oleh server, jadi Portal menambah satu pembantu kecil buatannya sendiri semasa memulakan permainan. Pembantu ini hanya dimasukkan ke dalam versi Minecraft dan loader yang sudah diuji dengannya. Pada yang lain, tiada apa-apa ditambah, dan statistik instance itu menyatakan bahawa server tidak dikira di situ. Ia bukan mod dan tidak pernah masuk ke folder mod anda.

Pembantu ini meminta statistik anda daripada server dengan cara yang sama seperti skrin Statistik dalam permainan: kira-kira seminit selepas anda masuk, kemudian setiap 2 jam selagi anda di situ, dan setiap kali anda sendiri membuka skrin itu. Ia tidak menghantar apa-apa yang lain, dan hanya berhubung dengan server yang sedang anda sertai. Jawapan server disimpan dalam folder instance dan dihantar bersama statistik anda selepas permainan ditutup.

Realms belum dikira.

Untuk mengecualikan satu instance daripada pembantu ini, hidupkan **Mulakan tanpa ejen Portal** dalam tetapan instance itu. Apabila statistik dimatikan, pembantu ini tidak dimasukkan ke mana-mana instance.

## Matikan atau hidupkan

- **Dalam launcher:** **Tetapan**, kemudian {{^release.asksHelp}}**Akaun Portal**{{/release.asksHelp}}{{#release.asksHelp}}**Akaun**{{/release.asksHelp}}, kemudian **Simpan statistik permainan saya**.
- **Di laman web ini:** **Statistik permainan** di [halaman akaun anda](/account), di bawah **Privasi**.
{{#release.asksStatistics}}- **Semasa memasang:** matikan **Statistik permainan** dalam **Pilihan** pemasang, atau buang tanda pada **Play statistics** di halaman **Komponen** pemasang penuh. Portal akan mematikannya pada akaun anda apabila log masuk buat kali pertama, sebelum apa-apa dihantar.{{/release.asksStatistics}}

Apabila dimatikan, Portal berhenti merekod, dan perkhidmatan akaun menolak apa-apa tentang permainan anda selagi ia mati. Apa yang sudah dikumpulkan kekal disimpan sehingga anda memadamnya.

Akaun yang dibuat sebelum Portal 2.1.0 kekal dengan pilihan asalnya, jadi statistiknya terus mati sehingga anda menghidupkannya.

{{#release.asksHelp}}## Bantu menambah baik Portal

{{^release.helpsFromStart}}Portal menanyakannya sekali sahaja, semasa persediaan, tanpa memilih apa-apa bagi pihak anda. Kalau anda menyediakan Portal sebelum soalan ini wujud, satu nota memberitahu anda sekali di mana suisnya. Jika anda bersetuju, Portal menghantar{{/release.helpsFromStart}}{{#release.helpsFromStart}}Pilihan ini hidup melainkan anda mematikannya. Semasa persediaan, Portal memberitahu apa yang dihantar, dan anda boleh membuang tandanya di situ. Kalau anda menyediakan Portal sebelum itu, satu nota memberitahu anda sekali bahawa ia hidup dan di mana untuk mematikannya. Tiada apa-apa dihantar sebelum anda melihat salah satunya. Portal menghantar{{/release.helpsFromStart}} berapa kerap anda menggunakan ciri Portal, jenis PC anda bersama nama pemproses dan kad grafiknya, sejauh mana anda sampai dalam Portal, bagaimana setiap permulaan permainan berjalan dan berapa lama masanya, sama ada PC atau Portal tertutup semasa anda bermain, sama ada angka sesebuah server dikira, bagaimana setiap sesi berakhir, dan apabila permainan ranap, persekitaran tempat ia berjalan serta mod yang didapati menjadi puncanya. Butiran PC anda dihantar semasa anda log masuk, sebelum anda bermain apa-apa, dan apabila butiran itu berubah. {{^release.helpsFromStart}}Selagi anda belum bersetuju, tiada satu pun dihantar. {{/release.helpsFromStart}}{{#release.helpsFromStart}}Portal juga menghantar kadar bingkai, bilangan mod dalam permainan, jenis ranap yang berlaku, di bahagian mana dalam Terokai anda memasang sesuatu, berapa kerap carian tidak menjumpai apa-apa (apa yang anda cari tidak pernah dihantar), dan pemasangan, kemas kini, import, log masuk serta cubaan menyertai rakan yang gagal, bersama sebabnya. Selagi anda menyimpan statistik permainan, ia juga menyatakan pack yang dimulakan setiap kali. {{/release.helpsFromStart}}Fail, log dan chat tidak pernah dihantar, begitu juga nombor siri atau nama PC anda.

{{#release.helpsFromStart}}Sebagai balasan, statistik instance menunjukkan berapa lama pack yang sama besar mengambil masa untuk bermula pada PC dengan memori yang sama banyak, sebaik sahaja ada data daripada cukup ramai orang.

{{/release.helpsFromStart}}Nama pemproses dan kad grafik anda boleh dimatikan secara berasingan, dengan **Kongsi nama pemproses dan kad grafik saya** betul-betul di bawahnya. Kalau anda bersetuju sebelum Portal meminta nama itu, nama itu tidak dihantar sehingga anda menghidupkan pilihan tersebut.

Ini tiada kaitan dengan statistik permainan anda: salah satu boleh hidup tanpa yang lain. Matikan semula pada bila-bila masa: tiada apa-apa lagi dihantar, dan apa yang sudah dihantar terus dipadam.

- **Dalam launcher:** **Tetapan**, kemudian **Akaun**, kemudian **Bantu menambah baik Portal**.
- **Di laman web ini:** **Bantu menambah baik Portal** di [halaman akaun anda](/account), di bawah **Privasi**.

Akaun yang dibuat sebelum Portal mula bertanya hanya ada satu suis untuk kedua-duanya, dan pilihan pada suis itu diteruskan. Kalau suis itu hidup, itu dikira sebagai persetujuan anda, walaupun anda tidak pernah menyentuhnya.

{{/release.asksHelp}}## Padam apa yang sudah dikumpulkan

Tekan **Padam statistik saya** di bawah **Data anda** di [halaman akaun anda](/account), atau **Buang statistik saya** dalam tetapan {{^release.asksHelp}}**Akaun Portal**{{/release.asksHelp}}{{#release.asksHelp}}**Akaun**{{/release.asksHelp}} di launcher. Statistik untuk semua tahun yang sudah dikumpulkan akan dibuang, dan tindakan ini tidak boleh dibuat asal.{{#release.asksHelp}} Apa yang dihantar oleh Bantu menambah baik Portal turut dibuang. Selagi pilihan itu hidup, launcher anda akan menghantar semula jenis PC anda tidak lama selepas itu.{{/release.asksHelp}} Suis tadi menentukan sama ada statistik baharu disimpan, jadi matikan juga kalau anda mahu berhenti terus.

Memadam seluruh akaun anda turut membuang statistik anda. Lihat [Muat turun atau padam data akaun anda](/help/account-data).
