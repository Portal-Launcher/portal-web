source: d2bde68d
title: Deinen Download prüfen
section: Hilfe und Sicherheit
description: Beweise, dass die Datei, die du heruntergeladen hast, aus dem öffentlichen Quellcode von Portal gebaut und seitdem nicht verändert wurde.
keywords: ist es sicher, ist Portal sicher, Virus, Malware, Antivirus, SmartScreen, Prüfsumme, SHA256, Hash, prüfen, verifizieren, Attestation, Provenance, Signatur, nicht signiert, Codesignierung, gefälschter Download, sicher, vertrauenswürdig, checksum
---
Du musst niemandem einfach glauben, was in Portals Installer steckt. Jede Version wird öffentlich von GitHub Actions aus einem Commit gebaut, den du lesen kannst, und jede Datei trägt einen signierten Nachweis darüber, eine sogenannte Build Provenance Attestation.

## Mit der GitHub CLI

Installiere die [GitHub CLI](https://cli.github.com) und führ dann in dem Ordner, in dem der Download liegt, Folgendes aus:

```
gh attestation verify {{release.setup.name}} --repo {{config.repo}}
```

Sie antwortet mit dem Commit und dem Workflow, die die Datei gebaut haben, oder mit einem Fehler, wenn die Datei nicht die ist, die gebaut wurde.

## Mit einer Prüfsumme

GitHub nennt für jede Datei auf der [Release-Seite]({{release.url}}) eine SHA-256-Prüfsumme, und die des vollständigen Installers steht auf der [Download-Seite](/download). In PowerShell:

```
Get-FileHash {{release.setup.name}}
```

{{#release.dmg}}Auf einem Mac, im Terminal: `shasum -a 256 {{release.dmg.name}}`. {{/release.dmg}}{{#release.appimage}}Unter Linux: `sha256sum {{release.appimage.name}}`. {{/release.appimage}}Die Antwort sollte aus denselben Buchstaben und Ziffern bestehen. Groß- und Kleinschreibung spielt keine Rolle. Eine Prüfsumme zeigt, dass die Datei vollständig angekommen ist. Die Attestation oben ist die stärkere Prüfung, weil sie auch zeigt, woher die Datei kommt.

## Die Warnung von Windows

{{^config.signed}}SmartScreen warnt vor Portals Installer, weil er noch nicht codesigniert ist. Diese Warnung betrifft das fehlende Zertifikat, nicht den Inhalt. Mit den Prüfungen auf dieser Seite weißt du, was drin ist.{{/config.signed}}{{#config.signed}}Portals Windows-Dateien sind signiert. Klick im Datei-Explorer mit der rechten Maustaste auf die Datei, wähle **Eigenschaften** und dann **Digitale Signaturen**, um die Signatur zu sehen.{{/config.signed}}{{#config.signPath}}

Kostenlose Codesignierung bereitgestellt von [SignPath.io](https://about.signpath.io), Zertifikat von der [SignPath Foundation](https://signpath.org). Welche Dateien signiert werden und wie jede Version freigegeben wird, steht in der [Richtlinie zur Codesignierung](/code-signing).{{/config.signPath}}

## Nur von hier

Lade Portal von dieser Website oder von seinen [GitHub-Releases](https://github.com/{{config.repo}}/releases) herunter. Eine Kopie von irgendwo anders lässt sich so nicht prüfen.
