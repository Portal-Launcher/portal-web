source: 8b48eaee
title: Alihkan instance dan data anda
seo: Alihkan Data Portal Launcher ke Cakera Lain
section: Ikut cita rasa anda
description: Simpan instance pada cakera lain, cari tempat Portal menyimpan semuanya, dan jalankan Portal dengan data dalam folder yang sama.
keywords: alihkan instance, pindah instance, cakera lain, drive lain, drive d, pemacu luaran, external drive, usb, pendrive, folder instance, folder data, appdata, di mana fail saya, portable, portable.txt, tukar lokasi, drive c penuh, c drive full, onedrive
---
Ada dua perkara yang perlu dibezakan: launcher itu sendiri, dan data anda. Data anda ialah instance bersama dunia dan modnya, serta tetapan dan akaun anda.

| Apa | Tempat asalnya |
|---|---|
| Launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Data anda | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Di Mac: launcher | `/Applications/Portal Launcher.app` |
| Di Mac: data anda | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Di Linux: launcher | AppImage itu, di mana-mana anda menyimpannya |
| Di Linux: data anda | `~/.local/share/PortalLauncher` |
{{/release.appimage}}| Instance anda | Folder `instances` di dalam data anda |

Di Windows, tampal laluan itu di bar alamat File Explorer untuk membukanya.{{#release.dmg}} Di Mac, tekan **Shift Command G** dalam Finder dan tampal laluan itu.{{/release.dmg}} **Buka folder** dalam menu instance terus membawa anda ke folder instance itu.

## Simpan instance pada cakera lain

Instance yang paling banyak memakan ruang, dan Portal boleh membacanya dari lebih daripada satu tempat.

1. Buka **Tetapan**, kemudian **Folder**.
2. Di sebelah **Folder instance**, tekan **Tambah folder** dan pilih folder pada cakera yang satu lagi.
3. Pada folder baharu itu, pilih **Jadikan lalai**. Mulai sekarang, instance baharu disimpan di situ.

Instance yang sudah ada dalam folder yang anda tambah akan muncul dalam pustaka anda.

## Alihkan instance yang sudah ada

Portal tiada butang untuk ini. Satu instance ialah satu folder yang mengandungi satu salinan Minecraft, jadi anda alihkan sahaja foldernya:

1. Tutup Portal.
2. Dalam File Explorer, alihkan folder instance itu dari folder instance lama ke folder instance baharu.
3. Buka Portal. Instance itu ada dalam pustaka anda seperti biasa.

Kedua-dua folder mesti ada dalam senarai **Folder instance**. Kalau anda tidak mahu mengalihkan folder sendiri, [eksport instance itu](/help/export-and-import) sebagai **Seluruh instance** dan import semula selepas folder baharu dijadikan lalai.

> Instance pada cakera yang berlainan menyimpan salinan penuh modnya dan tidak berkongsi dengan instance lain, jadi ia mengambil lebih banyak ruang. Begitu juga dengan folder di dalam OneDrive. Lihat [Ruang cakera](/help/disk-space).

## Cakera yang tidak disambungkan

Kalau Portal tidak dapat mencapai sesuatu folder instance, hal itu ditunjukkan dalam **Tetapan**, di bawah **Folder**. Sambungkan cakera itu, dan instancenya akan muncul semula.

## Buang folder daripada senarai

Setiap folder dalam senarai boleh dibuang daripada Portal. Instancenya hilang daripada pustaka anda, tetapi failnya kekal pada cakera.

## Folder lain

Halaman yang sama juga menetapkan tempat untuk beberapa perkara lain:

| Folder | Isinya |
|---|---|
| **Folder mod** | Tempat simpanan bersama untuk fail mod. Portal mencari di sini apabila sesuatu mod [perlu dimuat turun sendiri](/help/download-by-hand). |
| **Folder ikon** | Ikon instance yang anda tambah sendiri. |
| **Folder Java** | Versi Java yang dimuat turun oleh Portal. |
| **Folder skin** | Skin dalam almari anda. |

Laluan yang tidak bermula dengan huruf cakera (atau dengan `/` di Mac atau Linux) berada di dalam folder data Portal.

## Alihkan semuanya, atau letakkan Portal pada cakera luaran

Setiap kali dibuka, Portal menentukan tempat datanya. Portal menyemak senarai ini dari atas dan menggunakan tempat pertama yang berkenaan:

1. Folder yang diberikan pada baris arahan: `portallauncher.exe --dir D:\PortalData`
2. Folder yang ditetapkan dalam pemboleh ubah persekitaran `PORTALLAUNCHER_DATA_DIR`.
3. Folder bernama `UserData` di sebelah `portallauncher.exe`.
4. Folder launcher itu sendiri, kalau ada fail bernama `portable.txt` di sebelah `portallauncher.exe`.
5. `%APPDATA%\PortalLauncher`{{#release.dmg}}, `~/Library/Application Support/PortalLauncher` di Mac{{/release.dmg}}{{#release.appimage}}, `~/.local/share/PortalLauncher` di Linux{{/release.appimage}}.

{{#release.dmg}}Di Mac, hanya dua yang pertama boleh digunakan. {{/release.dmg}}{{#release.appimage}}Di Linux, AppImage menerima `--dir` dan pemboleh ubah persekitaran itu dengan cara yang sama: `PortalLauncher-Linux-x86_64.AppImage --dir ~/PortalData`.{{/release.appimage}}

Untuk menggunakan Portal dari cakera luaran atau pendrive, [muat turun fail zip](/download), ekstrak di situ, dan buat fail kosong bernama `portable.txt` di sebelah `portallauncher.exe` sebelum membukanya buat kali pertama. Semua yang ditulis oleh Portal akan kekal dalam folder itu.

Untuk mengalihkan data yang sudah ada, tutup Portal, salin kandungan `%APPDATA%\PortalLauncher` ke tempat baharu, dan buka Portal dengan salah satu cara di atas. Simpan folder lama sehingga anda nampak instance anda di tempat baharu.

## Sebelum anda memadam apa-apa

Dunia anda ada di dalam instance anda. [Dunia dan sandaran](/help/worlds-and-backups) memberitahu di mana, dan [Kemas kini atau buang Portal](/help/update-or-remove) memberitahu apa yang tertinggal selepas Portal dinyahpasang.
