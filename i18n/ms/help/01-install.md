source: 89aee778
title: Pasang Portal
seo: Cara Pasang Portal Launcher di Windows, Mac dan Linux
section: Mula di sini
description: Pasang Portal Launcher di Windows, macOS atau Linux: muat turun, lepasi amaran kali pertama, log masuk ke Minecraft dan mulakan pack pertama anda.
keywords: muat turun, download, pasang, install, cara pasang minecraft launcher, setup, installer, smartscreen, windows protected your pc, run anyway, pentadbir, administrator, zip, kali pertama buka, lokasi fail, appdata, statistik permainan, pilihan, 2.0.1, mac, macos, dmg, open anyway, buka juga, gatekeeper, tidak boleh dibuka, apple could not verify, linux, appimage, chmod, steam deck, fuse
---
Portal berjalan pada Windows 10 dan Windows 11{{#release.dmg}}, pada macOS 13 atau lebih baharu{{/release.dmg}}{{#release.appimage}}, pada Linux{{/release.appimage}}, dan percuma. Di Windows, pemasangnya tidak memerlukan kebenaran pentadbir. Ia berjalan dengan akaun anda sendiri dan meletakkan Portal dalam folder pengguna anda.{{#release.dmg}} Untuk Mac, lihat [Di Mac](#on-a-mac).{{/release.dmg}}{{#release.appimage}} Untuk Linux, lihat [Di Linux](#on-linux).{{/release.appimage}}

## Muat turun dan pasang

1. [Muat turun pemasang]({{release.web}}). Failnya kecil, dan ia mengambil Portal yang terbaharu semasa memasang. Kalau anda mahu semuanya dalam satu fail, ambil [pemasang penuh]({{release.setup.url}}) ({{release.setupSize}}).
2. Buka fail itu.{{^config.signed}} Windows mungkin menunjukkan kotak biru yang tertulis **Windows protected your PC**. Tekan **More info**, kemudian **Run anyway**.{{/config.signed}}
3. Tekan **Pasang Portal**, atau **Pilihan** dahulu. Di situ anda boleh memilih folder atau versi lain{{^release.asksStatistics}} dan menambah pintasan desktop{{/release.asksStatistics}}{{#release.asksStatistics}}, menambah pintasan desktop, dan mematikan **Statistik permainan**, yang disimpan oleh akaun Portal untuk profil anda{{/release.asksStatistics}}. Apa pun pilihan anda, selepas ini pautan `modrinth://` dan `curseforge://` akan dibuka dengan Portal.
4. Apabila siap, Portal ada dalam menu Mula anda.

{{^config.signed}}> **Kenapa ada amaran?** Pemasang Portal belum ada tandatangan kod, dan Windows memberi amaran untuk setiap fail yang tidak ditandatangani. Kalau anda lebih suka menyemak daripada percaya sahaja, lihat [Semak muat turun anda](/help/check-your-download).{{#config.signPath}} Cara Portal akan ditandatangani diterangkan dalam [Dasar penandatanganan kod](/code-signing).{{/config.signPath}}

{{/config.signed}}> **Pemasang penuh bertanya perkara yang sama, di halaman Komponen.** **Visual Studio Runtime** dan **Start Menu Shortcut** sudah siap dipilih{{#release.asksStatistics}}, begitu juga **Play statistics**{{/release.asksStatistics}}. **Shell Association**, yang tidak dipilih, menambah Portal ke **Open with** untuk fail pack. Bahagian **Visual Studio Runtime** memuat turun Visual C++ runtime daripada Microsoft dan menjalankan pemasang Microsoft sendiri, yang mungkin meminta kebenaran pentadbir. Bahagian lain dalam pemasang penuh tidak memintanya.

{{#release.dmg}}## Di Mac

Portal berjalan pada macOS 13 Ventura atau lebih baharu, di Mac dengan Apple silicon dan juga Mac Intel. Aplnya sama untuk kedua-duanya.

1. [Muat turun imej cakera]({{release.dmg.url}}) ({{release.dmgSize}}) dan buka.
2. Seret **Portal Launcher** ke dalam **Applications** (Aplikasi).
3. Buka Portal dari **Applications**. Kali pertama, macOS akan memberitahu bahawa ia tidak dapat memastikan Portal bebas daripada perisian hasad, kerana Portal belum melalui pengesahan Apple (notarization). Tekan **Done** (Selesai).
4. Buka **System Settings** (Tetapan Sistem), kemudian **Privacy & Security** (Privasi & Keselamatan). Di bahagian bawah, di sebelah baris tentang Portal Launcher, tekan **Open Anyway** (Buka Juga), dan sahkan dengan kata laluan atau Touch ID anda. Selepas itu, Portal dibuka seperti apl lain.

Pada macOS 13 dan 14 ada cara yang lebih cepat: Control-klik Portal Launcher dalam **Applications**, pilih **Open** (Buka), kemudian **Open** sekali lagi.

> **Kenapa ada amaran?** Apple hanya membenarkan apl dibuka tanpa amaran ini jika apl itu ditandatangani dengan akaun pembangun Apple yang berbayar dan dihantar kepada Apple untuk disemak. Apl Mac Portal belum lagi. Kalau anda lebih suka menyemak daripada percaya sahaja, lihat [Semak muat turun anda](/help/check-your-download).

{{/release.dmg}}{{#release.appimage}}## Di Linux

Portal untuk Linux ialah satu AppImage untuk PC x86 64-bit, termasuk Steam Deck. Semua yang diperlukannya sudah ada di dalam, jadi ia berjalan pada kebanyakan distro tanpa perlu memasang apa-apa.

1. [Muat turun AppImage]({{release.appimage.url}}) ({{release.appimageSize}}).
2. Benarkan fail itu berjalan sebagai program: dalam pengurus fail anda, buka **Properties** fail itu dan hidupkan **Allow executing file as program** (perkataannya berbeza antara desktop), atau jalankan `chmod +x {{release.appimage.name}}` dalam terminal.
3. Buka fail itu. Kali pertama, Portal menambah dirinya ke menu aplikasi anda, lengkap dengan ikon, dan membuka pautan `modrinth://` dan `curseforge://` melainkan apl lain sudah melakukannya. Simpan fail itu di mana-mana yang anda suka: entri dalam menu tetap menemuinya walaupun anda mengalihkannya, dan Portal mengemas kini fail yang sama apabila ada versi baharu.

Kalau anda menggunakan AppImageLauncher atau Gear Lever, entri menu dibuat oleh apl itu, dan Portal tidak mengusiknya. Untuk membuang Portal daripada menu, padam fail `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`. Portal tidak akan meletakkannya semula.

Kalau Portal tidak terbuka, jalankan dari terminal untuk melihat sebabnya. Pada sesetengah distro lama, AppImage memerlukan FUSE: pasang pakej yang dinamakan `fuse` atau `libfuse2` dalam distro anda, atau jalankan AppImage dengan `--appimage-extract-and-run`.

{{/release.appimage}}## Kali pertama dibuka

![Skrin pertama persediaan, dengan pilihan bahasa di satu sudut, Langkau persediaan di sudut yang lain dan butang Masuk ke portal di tengah.](setup)

Kali pertama dibuka, Portal bertanya beberapa perkara:

- **Akaun Minecraft anda.** Anda log masuk di halaman Microsoft sendiri dalam pelayar, dengan kod pendek yang ditunjukkan oleh Portal. Portal tidak pernah melihat kata laluan anda. Langkah ini boleh ditangguhkan, tetapi permainan tidak akan bermula selagi anda belum log masuk dengan akaun yang memiliki Minecraft: Java Edition. Lihat [Akaun Minecraft](/help/minecraft-accounts).
- **Instance yang sudah anda ada.** Kalau ada launcher lain pada PC anda, Portal menawarkan untuk menyalin instance daripadanya. Lihat [Pindah dari launcher lain](/help/move-in).
- **Rupa Portal.** Gelap, cerah atau ikut Windows, bersama warna aksen. Kedua-duanya boleh ditukar kemudian dalam Tetapan.
- **Prestasi.** Portal menetapkan memori dan Java berdasarkan PC anda. Ubah apa-apa yang nampak tidak kena.
- **Instance pertama anda.** Pilih Minecraft tanpa mod atau modpack popular, atau langkau sahaja.

## Di mana semuanya disimpan

| Apa | Di mana |
|---|---|
| Launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Instance, dunia, tetapan dan akaun anda | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Di Mac: instance, dunia, tetapan dan akaun anda | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Di Linux: instance, dunia, tetapan dan akaun anda | `~/.local/share/PortalLauncher` |
{{/release.appimage}}
Di Windows, tampal salah satu alamat di atas ke dalam bar alamat File Explorer untuk membukanya. Kalau anda mahu menyimpan instance pada cakera lain, lihat [Alihkan instance dan data anda](/help/folders).

## Tanpa pemasang

[Muat turun fail zip]({{release.zip.url}}), ekstrak di mana-mana, dan jalankan `portallauncher.exe`. Tiada apa-apa ditambah ke menu Mula. Instance dan tetapan anda tetap disimpan dalam `%APPDATA%\PortalLauncher`, sama seperti dengan pemasang.

## Kalau anda masih guna 2.0.1 atau lebih awal

Fungsi kemas kini dalam versi itu tidak dapat memasang 2.0.2 atau lebih baharu, kerana nama fail launcher sudah berubah. Muat turun pemasang di atas dan jalankan sekali. Pemasangan lama akan diganti, dan apabila Portal dibuka buat kali pertama, ia menawarkan untuk membawa instance dan akaun anda dari folder lama. Folder lama dibiarkan seperti asal.
