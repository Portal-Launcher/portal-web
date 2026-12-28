source: df35a9cf
title: Portal tidak dapat dipasang atau dibuka
seo: Portal Launcher Tidak Boleh Dipasang atau Dibuka: Cara Membaikinya
section: Bantuan dan keselamatan
description: Apa yang perlu dibuat apabila Windows atau antivirus menyekat pemasang, tiada apa-apa berlaku selepas Portal dibuka, atau tetingkapnya tidak dipaparkan dengan betul.
keywords: virus, antivirus, defender, malware, trojan, false positive, smartscreen, disekat, blocked, unknown publisher, tidak boleh buka, tak boleh buka, tidak boleh install, tiada apa-apa berlaku, tetingkap kosong, skrin hitam, black screen, skrin putih, white screen, vcruntime140.dll, msvcp140.dll, fail dll hilang, missing dll, tetingkap klasik, log launcher, portal tertutup sendiri
---
Halaman ini tentang launcher itu sendiri. Kalau Portal boleh dibuka tetapi permainan tidak, lihat [Baiki permainan yang ranap](/help/fix-a-crash).

## Windows menyekat pemasang

Satu kotak biru muncul dengan tulisan **Windows protected your PC**. Tekan **More info**, kemudian **Run anyway**.

Windows memaparkan amaran ini untuk setiap fail yang tiada tandatangan kod, dan pemasang Portal belum ditandatangani lagi. Amaran itu tentang sijil yang tiada, bukan tentang isi fail tersebut.

## Antivirus anda memberi amaran

Atas sebab yang sama, program antivirus mungkin memberi amaran tentang pemasang atau fail Portal. Jangan terima bulat-bulat kata halaman ini bahawa amaran itu salah. Semak sendiri fail itu:

1. Pastikan anda memuat turunnya dari laman ini atau dari [keluaran Portal di GitHub](https://github.com/{{config.repo}}/releases).
2. Ikut langkah dalam [Semak muat turun anda](/help/check-your-download). Semakan itu membuktikan bahawa fail anda dibina secara terbuka daripada kod sumber Portal, dan tiada sesiapa mengubahnya selepas itu.

Kalau semakan lulus, fail itu memang fail yang diterbitkan oleh projek ini, dan anda boleh membenarkannya dalam antivirus anda. Kalau gagal, padam fail itu dan muat turun semula dari sini.

## Pemasang meminta kebenaran pentadbir

Pemasang Portal sendiri tidak memintanya. Satu daripada komponennya, **Visual Studio Runtime**, memuat turun Visual C++ runtime daripada Microsoft dan menjalankan pemasang Microsoft, dan pemasang itulah yang mungkin memintanya. Kalau muat turun itu gagal, pemasang Portal tetap meneruskan tanpanya.

## Windows memberitahu ada fail yang tiada

Kalau mesej tentang `VCRUNTIME140.dll` atau `MSVCP140.dll` muncul semasa anda membuka Portal, Visual C++ runtime belum ada pada PC itu. Buat salah satu daripada ini:

- jalankan semula pemasang Portal dan biarkan **Visual Studio Runtime** dipilih, atau
- pasang sendiri daripada Microsoft, dengan [pemasang Microsoft](https://aka.ms/vs/17/release/vc_redist.x64.exe). Fail ini sama dengan yang dimuat turun oleh pemasang Portal.

{{#release.dmg}}## Di Mac: macOS enggan membukanya

Kali pertama, macOS memberitahu bahawa ia tidak dapat memastikan Portal Launcher bebas daripada perisian hasad, kerana Portal belum melalui pengesahan Apple (notarization). Tekan **Done** (Selesai), buka **System Settings** (Tetapan Sistem), kemudian **Privacy & Security** (Privasi & Keselamatan), dan tekan **Open Anyway** (Buka Juga) di sebelah Portal Launcher. Pada macOS 13 dan 14, Control-klik apl itu dalam **Applications** dan pilih **Open** (Buka). Ini perlu dibuat sekali sahaja. Lihat [Pasang Portal](/help/install#on-a-mac).

{{/release.dmg}}{{#release.appimage}}## Di Linux: AppImage tidak berbuat apa-apa

Pastikan ia dibenarkan berjalan sebagai program (`chmod +x`), kemudian jalankannya dari terminal untuk melihat mesejnya. Pada sesetengah distro lama, AppImage memerlukan FUSE: pasang pakej bernama `fuse` atau `libfuse2`, atau jalankannya dengan `--appimage-extract-and-run`. Lihat [Pasang Portal](/help/install#on-linux).

{{/release.appimage}}## Tetingkap kosong, atau rupanya tidak kena

Portal ada dua tetingkap: yang digunakan sejak 2.0, dan tetingkap klasik dari sebelum itu. Kalau tetingkap baharu tidak dapat dipaparkan pada PC anda, Portal membuka tetingkap klasik dengan sendirinya.

Untuk membuka tetingkap klasik sendiri, tekan **Windows R**, tampal baris ini, dan tekan Enter:

```
"%LOCALAPPDATA%\Programs\PortalLauncher\portallauncher.exe" --classic
```

{{#release.dmg}}Di Mac, dalam Terminal: `"/Applications/Portal Launcher.app/Contents/MacOS/portallauncher" --classic`. {{/release.dmg}}{{#release.appimage}}Di Linux: `./PortalLauncher-Linux-x86_64.AppImage --classic`. {{/release.appimage}}Kalau tetingkap klasik berfungsi tetapi yang baharu tidak, [laporkan kepada kami](/help/get-help). Pepijat seperti itu memang kami mahu tahu.

## Folder data tidak dapat dibuat

Portal menyimpan instance dan tetapan anda dalam `%APPDATA%\PortalLauncher`, dan tidak dapat berjalan kalau folder itu tidak dapat dibuat. Mesej itu menamakan folder yang dicuba. Pastikan akaun pengguna anda dibenarkan menulis di situ.{{#release.dmg}} Di Mac, foldernya ialah `~/Library/Application Support/PortalLauncher`.{{/release.dmg}}{{#release.appimage}} Di Linux, `~/.local/share/PortalLauncher`.{{/release.appimage}}

## Anda menggunakan 2.0.1 atau lebih awal dan kemas kini gagal

Program kemas kini dalam versi itu tidak dapat memasang 2.0.2 atau lebih baharu. Muat turun pemasang dan jalankannya sekali. Lihat [Pasang Portal](/help/install).

## Cari log launcher

Portal menulis lognya sendiri setiap kali dibuka. Log ini berasingan daripada log permainan.

```
%APPDATA%\PortalLauncher\logs\PortalLauncher-0.log
```

{{#release.dmg}}Di Mac, log itu ada dalam `~/Library/Application Support/PortalLauncher/logs`. {{/release.dmg}}{{#release.appimage}}Di Linux, dalam `~/.local/share/PortalLauncher/logs`. {{/release.appimage}}Fail yang berakhir dengan `-0` ialah yang terbaharu, dan `-1` hingga `-4` ialah yang sebelumnya. Baca log itu sebelum menghantarnya kepada sesiapa, kerana nama pengguna anda mungkin ada dalam laluan failnya. Kemudian [minta bantuan](/help/get-help) dan lampirkannya.

## Pasang semula

Menjalankan [pemasang]({{release.setup.url}}) sekali lagi menggantikan fail launcher. Instance dan tetapan anda berada dalam folder lain dan tidak disentuh.
