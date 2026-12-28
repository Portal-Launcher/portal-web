source: 003ba861
title: Semak muat turun anda
seo: Semak Sama Ada Muat Turun Portal Launcher Anda Tulen
section: Bantuan dan keselamatan
description: Pastikan fail yang anda muat turun dibina daripada kod sumber Portal yang terbuka, dan tidak diubah sejak itu.
keywords: selamat ke, adakah portal launcher selamat, is portal safe, virus, malware, antivirus, smartscreen, checksum, sha256, hash, sahkan fail, verify, attestation, provenance, tandatangan digital, unsigned, code signing, fail palsu, muat turun palsu, boleh percaya
---
Anda tidak perlu percaya bulat-bulat kata sesiapa tentang apa yang ada dalam pemasang Portal. Setiap keluaran dibina secara terbuka oleh GitHub Actions daripada commit yang boleh anda baca, dan setiap failnya disertakan rekod bertandatangan tentang hal itu, yang dipanggil build provenance attestation.

Pemasang kecil di sebalik butang Muat turun, `{{config.installer.name}}`, belum ada rekod seperti itu. Checksumnya ada di [halaman muat turun](/download), dan ia menyemak semua yang diambilnya sebelum memasangnya. Kalau anda mahukan rekod itu untuk fail yang anda jalankan, ambil pemasang penuh.

## Dengan GitHub CLI

Pasang [GitHub CLI](https://cli.github.com), kemudian jalankan arahan ini dalam folder tempat fail itu dimuat turun:

```
gh attestation verify {{release.setup.name}} --repo {{config.repo}}
```

Jawapannya ialah commit dan workflow yang membina fail itu, atau ralat kalau fail anda bukan fail yang dibina itu.

## Dengan checksum

GitHub menyenaraikan SHA-256 untuk setiap fail di [halaman keluaran]({{release.url}}), dan checksum kedua-dua pemasang ada di [halaman muat turun](/download). Dalam PowerShell, dengan nama fail yang anda ada:

```
Get-FileHash {{config.installer.name}}
```

{{#release.dmg}}Di Mac, dalam Terminal: `shasum -a 256 {{release.dmg.name}}`. {{/release.dmg}}{{#release.appimage}}Di Linux: `sha256sum {{release.appimage.name}}`. {{/release.appimage}}Huruf dan nombor dalam jawapannya mesti sama. Huruf besar atau kecil tidak penting. Checksum menunjukkan bahawa fail itu sampai dengan lengkap. Attestation di atas ialah semakan yang lebih kuat untuk fail yang memilikinya, kerana ia juga menunjukkan dari mana fail itu datang.

## Amaran Windows

{{^config.signed}}SmartScreen memberi amaran tentang pemasang Portal kerana pemasang itu belum ada tandatangan kod. Amaran itu tentang sijil yang tiada, bukan tentang isinya. Untuk mengetahui isinya, gunakan semakan di halaman ini.{{/config.signed}}{{#config.signed}}Fail Windows Portal sudah ditandatangani. Dalam File Explorer, klik kanan fail itu, pilih **Properties**, kemudian **Digital Signatures**, untuk melihat tandatangannya.{{/config.signed}}{{#config.signPath}}

Penandatanganan kod percuma disediakan oleh [SignPath.io](https://about.signpath.io), dengan sijil daripada [SignPath Foundation](https://signpath.org). Fail mana yang ditandatangani, dan cara setiap keluaran diluluskan, ada dalam [Dasar penandatanganan kod](/code-signing).{{/config.signPath}}

## Dari sini sahaja

Muat turun Portal dari laman ini atau dari [keluaran GitHubnya](https://github.com/{{config.repo}}/releases). Salinan dari tempat lain tidak boleh disemak dengan cara ini.
