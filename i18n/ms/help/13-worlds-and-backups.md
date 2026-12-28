source: 1f3f801f
title: Dunia dan sandaran
seo: Sandarkan dan Pulihkan Dunia Minecraft - Portal Launcher
section: Permainan anda
description: Di mana dunia anda disimpan, cara menyandarkannya dan kembali ke salinan terdahulu, serta cara memindahkan dunia antara instance.
keywords: sandaran, backup, backup dunia minecraft, saves, simpanan, save file, pulihkan, restore, dunia hilang, dunia rosak, dunia terpadam, import dunia, salin dunia, folder dunia, map, quick play
---
Setiap instance ada dunianya sendiri. Semuanya ada dalam tab **Dunia** instance itu, bersama mod permainan, saiz dan kali terakhir anda memainkannya.

![Tab Dunia sebuah instance, dengan satu kad untuk setiap dunia. Setiap kad ada butang Main dan Sandarkan, dan di atasnya ada butang Import dunia.](worlds)

## Sandarkan dunia

Tekan **Sandarkan** pada kad dunia. Portal membuat salinan dunia itu dalam keadaannya sekarang dan menyimpannya bersama instance.

Sandaran ialah fail zip biasa, jadi ia boleh diimport di mana-mana yang menerima zip dunia. Kalau dunia itu tidak berubah sejak sandaran terakhir, tiada salinan baharu dibuat.

## Sandarkan sebelum setiap pelancaran

Portal boleh membuatnya untuk anda. Fungsi ini dimatikan sehingga anda menghidupkannya, bagi setiap instance yang memerlukannya.

1. Buka instance dan pergi ke tab **Tetapan**.
2. Di bawah **Sandaran dunia**, hidupkan **Sandarkan dunia sebelum setiap pelancaran**.
3. Tetapkan **Bilangan sandaran untuk disimpan** kepada 3, 5, 10 atau 20.

Hanya dunia yang berubah sejak sandaran terakhir disalin. Bilangan itu dikira bagi setiap dunia. Sandaran lama dipadam untuk memberi ruang, kecuali yang anda buat sendiri dengan **Sandarkan**.

## Kembali ke sandaran

1. Buka menu dunia pada kadnya dan pilih **Pulihkan sandaran**.
2. Pilih sandaran dari masa yang anda mahu.
3. Tekan **Pulihkan**.

Dunia anda yang sekarang disimpan dahulu sebagai sandaran baharu, jadi pemulihan ini pun boleh dibuat asal.

## Terus bermain satu dunia

**Main** pada kad dunia memulakan permainan dan terus membuka dunia itu, tanpa melalui skrin utama. Versi Minecraft anda perlu cukup baharu untuk menyokongnya. Pada versi yang lebih lama, buka dunia itu dari menu permainan sendiri.

Supaya instance sentiasa membuka dunia yang sama, pergi ke tab **Tetapan** instance itu dan tetapkan **Apabila permainan bermula** kepada **Dunia**. Pilihan ini hanya ada apabila versi Minecraft instance itu menyokongnya.

## Bawa masuk dunia

Tekan **Import dunia** dan pilih fail `.zip`, atau lepaskan folder dunia atau fail `.zip` di mana-mana dalam tab Dunia.

## Salin dunia ke instance lain

Buka menu dunia dan pilih **Salin ke instance lain**. Dunia asal kekal di tempatnya.

> Dunia yang sudah dibuka dalam Minecraft yang lebih baharu tidak boleh kembali ke versi lama. Buat salinan, dan simpan yang asal, sebelum mencubanya dalam versi yang lebih baharu.

## Padam dunia

Pilih **Padam** dalam menu dunia. Dunia itu tidak terus hilang: ia dialihkan ke sandaran instance, dan Portal menawarkan **Buat asal**. Selepas itu pun, butang dalam tab Dunia yang menunjukkan bilangannya, contohnya **3 dipadam**, menyenaraikan dunia yang sudah anda padam, dengan **Pulihkan** untuk setiap satu.

Dunia tidak boleh dipadam semasa ia dibuka dalam permainan.

## Di mana failnya

| Apa | Di mana |
|---|---|
| Dunia | Folder `saves` di dalam folder `minecraft` instance, yang bernama `.minecraft` dalam sesetengah instance |
| Sandaran | Folder `backups\worlds` di dalam folder instance, satu folder untuk setiap dunia |

**Buka folder** dalam menu dunia terus membuka folder itu. Oleh sebab sandaran berada di dalam instance, memadam instance memadam sandarannya juga. Kalau anda mahu salinan yang selamat daripada itu, [eksport instance](/help/export-and-import) bersama dunianya, atau salin fail zip sandaran ke tempat lain.

**Tetapan**, kemudian **Storan**, menunjukkan berapa banyak ruang yang digunakan oleh semua sandaran anda.
{{#config.accounts}}{{#config.sharedWorlds}}

## Kongsi dunia dengan rakan

Anda dan rakan boleh bergilir-gilir menjadi hos bagi satu dunia, tanpa server. Lihat [Kongsi dunia](/help/shared-worlds).
{{/config.sharedWorlds}}{{/config.accounts}}
