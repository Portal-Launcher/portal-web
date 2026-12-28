source: 5dc5b1f9
title: Shader dan resource pack
seo: Cara Pasang Shader dan Resource Pack - Portal Launcher
section: Mod dan pack
description: Tambah shader pack dan resource pack ke instance, dan apa yang diperlukan oleh shader pack sebelum ia muncul dalam permainan.
keywords: shader, shaders, cara pasang shader minecraft, shader pack, iris, optifine, texture pack, tekstur, resource pack, resourcepacks, shaderpacks, data pack, zip
---
Resource pack dan shader pack ditambah dengan cara yang sama seperti mod, dalam tab **Kandungan** instance. Tab ini ada empat senarai: **Mod**, **Resource pack**, **Shader** dan **Data pack**.

![Tab Kandungan sebuah instance, dengan Mod, Resource pack, Shader dan Data pack di bahagian atas dan butang Tambah kandungan di kanan.](content)

## Tambah pack

1. Buka instance dan pergi ke **Kandungan**.
2. Pilih **Resource pack** atau **Shader**.
3. Tekan **Tambah kandungan** untuk melihat apa yang ada di Modrinth dan CurseForge bagi instance ini, atau seret fail `.zip` yang anda sudah ada ke senarai itu.

**Terokai** juga ada tab **Resource pack** dan **Shader**, kalau anda lebih suka melihat-lihat dahulu dan memilih instance kemudian.

## Shader memerlukan mod shader

Minecraft tidak dapat memaparkan shader pack dengan sendirinya. Shader pack memerlukan Iris atau OptiFine, dipasang sebagai mod dalam instance yang sama.

- **Iris** ada di Modrinth dan CurseForge. Tambah dari senarai **Mod** seperti mod lain.
- **OptiFine** tidak diterbitkan di Modrinth atau CurseForge, jadi Portal tidak dapat mengambilnya untuk anda. Kalau anda menggunakannya, tambah fail `.jar` itu sendiri: lihat [Tambah mod](/help/add-mods#a-file-you-already-have).

Instance tanpa mod loader perlu mendapatkannya dahulu. Tab Kandungannya menawarkan **Pasang mod loader**.

Selepas itu, mulakan permainan dan pilih shader pack dalam tetapan mod shader itu sendiri.

## Resource pack

Resource pack perlu dipilih dalam permainan sebelum apa-apa berubah. Anda boleh melakukannya dari Portal: buka menu pack pada barisnya dan pilih **Pilih dalam permainan**. **Nyahpilih dalam permainan** membatalkannya. Pilihan ini ditulis ke dalam tetapan permainan sendiri, jadi ia hanya muncul selepas instance dimainkan sekurang-kurangnya sekali.

Setiap baris juga ada suis, sama seperti mod. Pack yang dimatikan kekal dalam instance tetapi tidak dilihat oleh permainan.

## Di mana failnya

Resource pack ada dalam folder `resourcepacks` instance dan shader pack dalam folder `shaderpacks`. **Tunjukkan fail dalam folder** dalam menu pada baris membuka folder yang betul.

Portal menyimpan satu salinan sahaja bagi setiap pack, walau berapa banyak instance yang menggunakannya. Lihat [Ruang cakera](/help/disk-space).

## Pack yang sama di semua tempat

[Penyegerakan](/help/sync-options) boleh menyalin susunan resource pack dan tetapan shader anda antara instance. [Pack dikongsi](/help/share-a-pack) membawa resource packnya kepada semua ahli.
