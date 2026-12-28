source: c53a2217
title: Pecutan prestasi
seo: Pecutan Prestasi: Minecraft Dibuka Lebih Cepat - Portal Launcher
section: Permainan anda
description: Satu suis pada setiap instance yang menala Java, pilihan kad grafik dan proses permainan, serta mengukur masa yang diambil oleh Minecraft untuk bermula.
keywords: runtime boost, fps, lag, perlahan, tersekat-sekat, stutter, prestasi, optimize, lajukan minecraft, sodium, lithium, mod prestasi, kad grafik, gpu, laptop, masa mula, garbage collector, bingkai lebih stabil, portal runtime, fps rendah, naikkan fps
---
**Pecutan prestasi** ialah suis yang dimatikan sehingga anda menghidupkannya. Apabila hidup, Portal menyediakan beberapa perkara setiap kali permainan bermula, dan mengukur masa yang diambil untuk bermula. Dalam log, namanya Portal Runtime.

Portal tidak menjanjikan apa-apa angka. Kesannya bergantung pada PC dan pack anda, jadi cuba pada satu instance dan nilai sendiri.

## Hidupkan

Buka instance. **Pecutan prestasi** ada dalam panel di sebelah kanan **Ringkasan**, bersama suisnya.

![Ringkasan sebuah instance. Panel di sebelah kanan menyenaraikan Kandungan, Perkongsian, Memori dan Pecutan prestasi, yang dimatikan.](crash)

**Tetapan** Portal, di bawah **Prestasi**, ada suis untuk semua instance sekali gus. Setiap instance boleh ada tetapannya sendiri dalam tab **Tetapan**, di bawah **Prestasi**.

## Fungsinya

Apabila suis hidup, setiap pelancaran instance itu mendapat yang berikut.

| Apa | Butirannya |
|---|---|
| Tetapan Java | Portal memilih memori dan garbage collector berdasarkan bilangan mod dalam instance dan jumlah memori PC. Memori yang secukupnya dibiarkan untuk Windows. Apa-apa yang anda tetapkan sendiri untuk instance itu, seperti memorinya atau argumen Java anda untuk collector, tidak diusik. |
| Kad grafik yang lebih berkuasa | Pada PC dengan dua kad grafik, seperti kebanyakan laptop, Portal menetapkan pilihan Windows supaya Java menggunakan kad berprestasi tinggi. Ini tetapan yang sama untuk setiap apl di bahagian Graphics dalam Windows, dan hanya ditulis untuk pengguna anda. |
| Proses permainan | Minecraft berjalan dengan keutamaan yang sedikit lebih tinggi, tidak terkena penjimatan kuasa Windows untuk apl di latar belakang, dan mengutamakan teras yang lebih laju pada pemproses yang ada dua jenis teras. |
| Mod prestasi | Portal bertanya kepada Modrinth mod mana daripada satu senarai pendek yang sesuai dengan versi Minecraft dan loader instance, dan memuat turunnya. Senarai itu mengandungi mod terkenal seperti Sodium, Lithium, FerriteCore, Entity Culling, ImmediatelyFast dan ModernFix, serta padanannya untuk Forge dan NeoForge. |
| Masa pelancaran | Portal mengukur masa permulaan. Selepas pelancaran yang diukur, Ringkasan menunjukkan baris **Masa pelancaran**, contohnya “12 s ke skrin utama”, dan sama ada itu lebih cepat atau lebih lambat daripada biasa. |

## Tentang mod yang ditambahnya

- Mod ini disimpan dalam folder Portal sendiri, bukan dalam folder `mods` instance, jadi fail instance tidak berubah.
- Mod yang sudah ada dalam instance tidak ditambah dua kali, dan mod yang bercanggah dengan mod anda dilangkau.
- Instance biasa tanpa mod loader tidak mendapat apa-apa mod.
- Bagi loader atau versi yang belum ada cara teruji untuk menerima mod dari luar folder `mods`, tiada mod ditambah, dan log menyatakannya.

Tab **Log** menyenaraikan semua yang dilakukan oleh Pecutan prestasi bagi satu pelancaran, dalam baris yang bermula dengan “Portal Runtime”: argumen Java yang dipilih, tetapan kad grafik, dan setiap mod yang dibekalkan.

## Tiada apa-apa di sini yang boleh menghalang permainan

Kalau satu langkah gagal, contohnya Modrinth tidak menjawab, Portal melangkaunya dan tetap memulakan permainan.

## Kalau ada masalah

Matikan suis dan mulakan permainan semula. Kalau masalah itu hilang, Pecutan prestasi ada kaitan dengannya, dan log daripada pelancaran semasa ia hidup menunjukkan apa yang ditambah. Ini juga perkara pertama yang patut dicuba apabila sesuatu mod buat hal dalam instance yang menggunakannya.

## Bingkai lebih stabil

Di bawah tajuk **Prestasi** yang sama, **Bingkai lebih stabil** menetapkan garbage collector Java supaya jedanya singkat, jadi permainan kurang tersentak semasa memorinya dikemaskan. **Garbage collector** kemudian memberi dua pilihan:

- **G1**, dengan tetapan yang ditala untuk Minecraft. Ia berfungsi pada setiap versi Java.
- **Shenandoah**, dengan jeda yang paling singkat. Ia memerlukan Java 11 atau lebih baharu.

Apabila Pecutan prestasi hidup, ia memilih collector sendiri, dan dua tetapan ini tidak digunakan. Kedua-duanya juga boleh ditetapkan untuk semua instance sekali gus, dalam **Tetapan**, di bawah **Minecraft**.

## Tambah memori

Memori ada tetapannya sendiri, dan selalunya itulah yang paling penting untuk pack besar. Lihat [Memori dan Java](/help/memory-and-java).
