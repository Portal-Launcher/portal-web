source: 003ba861
title: I-check ang download mo
seo: Paano I-check Kung Totoo ang Na-download Mong Portal Launcher
section: Tulong at kaligtasan
description: Patunayan na ang file na na-download mo ay galing sa public na source code ng Portal, at walang gumalaw nito mula noon.
keywords: ligtas ba, safe ba ang portal, is it safe, virus, malware, antivirus, smartscreen, checksum, sha256, hash, verify, i-verify, attestation, provenance, signature, unsigned, code signing, pekeng download, fake download, mapagkakatiwalaan ba
---
Hindi mo kailangang maniwala lang sa sinasabi ng iba tungkol sa laman ng installer ng Portal. Bini-build nang public ng GitHub Actions ang bawat release mula sa commit na puwede mong basahin, at bawat file nito ay may kasamang signed na record na nagpapatunay niyon. Build provenance attestation ang tawag dito.

Wala pang ganoong record ang maliit na installer sa likod ng Download button, ang `{{config.installer.name}}`. Nasa [download page](/download) ang checksum nito, at chine-check nito ang lahat ng kinukuha nito bago i-install. Kung gusto mong may record ang file na papatakbuhin mo, kunin ang buong installer.

## Gamit ang GitHub CLI

I-install ang [GitHub CLI](https://cli.github.com), tapos patakbuhin ito sa folder kung nasaan ang download:

```
gh attestation verify {{release.setup.name}} --repo {{config.repo}}
```

Isasagot nito ang commit at ang workflow na nag-build ng file, o error kung hindi ito ang file na na-build.

## Gamit ang checksum

Nakalista sa [release page]({{release.url}}) sa GitHub ang SHA-256 ng bawat file, at nasa [download page](/download) ang sa dalawang installer. Sa PowerShell, gamit ang pangalan ng file na nasa iyo:

```
Get-FileHash {{config.installer.name}}
```

{{#release.dmg}}Sa Mac, sa Terminal: `shasum -a 256 {{release.dmg.name}}`. {{/release.dmg}}{{#release.appimage}}Sa Linux: `sha256sum {{release.appimage.name}}`. {{/release.appimage}}Dapat pareho ang lalabas na mga letra at numero. Hindi mahalaga kung malaki o maliit ang mga letra. Pinapatunayan ng checksum na buo ang dumating na file. Mas matibay na check ang attestation sa itaas para sa file na mayroon nito, dahil ipinapakita rin nito kung saan galing ang file.

## Ang babala ng Windows

{{^config.signed}}Nagbababala ang SmartScreen tungkol sa installer ng Portal dahil hindi pa ito code signed. Tungkol sa kulang na certificate ang babalang iyon, hindi sa laman. Ang mga check sa page na ito ang magsasabi sa iyo kung ano ang laman.{{/config.signed}}{{#config.signed}}Signed ang mga Windows file ng Portal. Sa File Explorer, i-right-click ang file, piliin ang **Properties**, tapos **Digital Signatures**, para makita ang signature.{{/config.signed}}{{#config.signPath}}

Libreng code signing mula sa [SignPath.io](https://about.signpath.io), certificate mula sa [SignPath Foundation](https://signpath.org). Nasa [Policy sa code signing](/code-signing) kung aling mga file ang signed, at kung paano inaaprubahan ang bawat release.{{/config.signPath}}

## Dito lang mag-download

I-download ang Portal mula sa site na ito o sa [GitHub releases](https://github.com/{{config.repo}}/releases) nito. Hindi mache-check sa ganitong paraan ang kopyang galing sa ibang lugar.
