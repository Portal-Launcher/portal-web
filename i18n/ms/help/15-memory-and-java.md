source: 4d96bd1a
title: Memori dan Java
seo: Tetapan Memori (RAM) dan Java dalam Portal Launcher
section: Permainan anda
description: Beri Minecraft lebih atau kurang memori, untuk setiap instance atau satu sahaja, dan biar Portal memilih Java yang betul atau pilih sendiri.
keywords: ram, memori, tambah ram minecraft, allocate more ram, kehabisan memori, out of memory, xmx, xms, java, jdk, jre, versi java, java salah, temurin, zulu, argumen jvm, argumen java, garbage collector, lag
---
Minecraft berjalan dengan Java, dan Java diberitahu berapa banyak memori yang boleh digunakan oleh permainan. Portal menetapkan kedua-duanya untuk anda. Ubah kalau sesuatu pack memerlukan lebih memori, atau apabila permainan memberitahu bahawa memorinya habis.

## Berapa memori yang patut diberi

Kali pertama dibuka, Portal menetapkan memori berdasarkan PC anda. Jumlahnya kurang daripada tiga suku memori PC dan tidak pernah di bawah 1 GB.

Lebih banyak tidak semestinya lebih baik. Seperti yang tertulis pada tetapan itu, modpack besar memerlukan lebih memori, tetapi memberi jauh lebih banyak daripada yang diperlukan tidak menjadikan permainan lebih pantas.

## Ubah untuk setiap instance

Buka **Tetapan**, kemudian **Minecraft**. Kumpulan **Memori** ada:

| Tetapan | Apa itu |
|---|---|
| **Memori untuk permainan** | Memori paling banyak yang boleh digunakan oleh Minecraft. Inilah yang perlu diubah. |
| **Memori permulaan** | Memori yang diambil oleh Java sebaik sahaja permainan bermula, sebelum meningkat ke jumlah di atas. |
| **Beri amaran apabila memori PC tidak cukup** | Sebelum melancarkan permainan, Portal menyemak sama ada memori kosong PC mencukupi untuk jumlah yang diberi, dan memberitahu anda kalau tidak. |

## Ubah untuk satu instance

Modpack yang berat boleh diberi lebih daripada yang lain.

1. Buka instance dan pergi ke tab **Tetapan**.
2. Di bawah **Java dan memori**, ubah **Memori**. Portal menunjukkan jumlah yang disyorkan di sebelahnya.

Baris yang anda ubah hanya berkuat kuasa untuk instance ini. Anak panah di sebelahnya mengembalikan baris itu kepada nilai dalam **Tetapan**.

Semasa membuat instance, **Lanjutan** dalam tetingkap **Instance baharu** ada **Tetapkan had khas untuk instance ini** untuk tujuan yang sama.

## Apabila memori tidak cukup

- Kalau permainan ranap kerana kehabisan memori, Ringkasan instance memberitahu anda dan menawarkan untuk menambahnya. Lihat [Baiki permainan yang ranap](/help/fix-a-crash).
- Kalau PC tidak ada memori kosong sebanyak itu apabila anda menekan **Main**, Portal bertanya dahulu, dan menawarkan untuk bermula dengan memori yang lebih sedikit.

## Java

Pastikan **Biar Portal uruskan Java** kekal dihidupkan. Portal akan memuat turun Java yang betul untuk setiap versi Minecraft dan sentiasa mengemas kininya. Versi Minecraft yang berbeza memerlukan versi Java yang berbeza, dan inilah yang paling selalu silap apabila ditetapkan sendiri.

Pilihan lain ada dalam **Tetapan**, di bawah **Minecraft**, dalam kumpulan **Java**:

| Tetapan | Fungsinya |
|---|---|
| **Muat turun Java jika tiada yang sesuai** | Membenarkan Portal mengambil Java apabila tiada Java pada PC yang sesuai dengan versi Minecraft itu. |
| **Guna Java ini** | Memilih satu Java untuk setiap instance. Portal boleh mencari yang sudah ada pada PC ini, atau anda pilih sendiri dengan **Semak imbas**. |
| **Dapatkan Java lain** | Memuat turun Java tertentu ke dalam folder Portal sendiri, untuk pack yang meminta versi atau pengeluar yang tidak akan dipilih oleh Portal. Eclipse Temurin dan Azul Zulu ditawarkan. |
| **Argumen Java** | Pilihan tambahan untuk arahan yang memulakan permainan. Jangan masukkan `-Xmx` dan `-Xms`: tetapan memori di atas yang menulisnya. |
| **Langkau semakan versi Java** | Membenarkan permainan bermula dengan Java yang tidak disokong oleh versi Minecraftnya. Biasanya permainan akan ranap. Sesetengah pack lama memerlukannya. |

Sesetengah baris ini hanya kelihatan apabila **Tetapan lanjutan**, di bahagian bawah senarai Tetapan, dihidupkan.

## Java lain untuk satu instance

Dalam tab **Tetapan** instance, di bawah **Java dan memori**, tekan **Guna yang lain** di sebelah **Java**, atau cari sendiri dengan **Semak imbas**. Instance itu akan sentiasa bermula dengan Java pilihan anda, dan Portal tidak mengemas kini atau menggantinya.

## Di mana Java disimpan

Java yang dimuat turun oleh Portal diekstrak ke dalam **Folder Java**. Lokasinya ditetapkan dalam **Tetapan**, di bawah **Folder**, dan pada asalnya ialah folder `java` di dalam folder data Portal.

## Penalaan

**Bingkai lebih stabil** dan **Garbage collector** mengubah cara Java membersihkan memori semasa permainan berjalan. Kedua-duanya diterangkan dalam [Pecutan prestasi](/help/runtime-boost), bersama suis yang menetapkannya untuk anda.

## Jumlah yang sesuai

Minecraft biasa cukup dengan 2 hingga 4 GB, manakala pack besar memerlukan 6 hingga 8 GB. [Berapa RAM yang diperlukan oleh Minecraft](/allocate-more-ram-to-minecraft)
