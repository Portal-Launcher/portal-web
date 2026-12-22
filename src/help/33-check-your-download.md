title: Check your download
seo: Check That Your Portal Launcher Download Is Genuine
section: Help and safety
description: Prove that the file you downloaded was built from Portal's public source code, and has not been changed since.
keywords: is it safe, virus, malware, antivirus, smartscreen, checksum, sha256, hash, verify, attestation, provenance, signature, unsigned, code signing, fake download, safe, trust, is portal safe
---
You do not have to take anybody's word for what is in Portal's installer. Every release is built in public by GitHub Actions from a commit you can read, and each file on it carries a signed record of that, called a build provenance attestation.

The small installer behind the Download button, `{{config.installer.name}}`, has no such record yet. Its checksum is on the [download page](/download), and it checks everything it fetches before it installs it. If you want the record for the file you run, take the full installer.

## With the GitHub CLI

Install the [GitHub CLI](https://cli.github.com), then run this in the folder the download is in:

```
gh attestation verify {{release.setup.name}} --repo {{config.repo}}
```

It answers with the commit and the workflow that built the file, or with an error if the file is not the one that was built.

## With a checksum

GitHub lists a SHA-256 for every file on the [release page]({{release.url}}), and those of both installers are on the [download page](/download). In PowerShell, with the name of the file you have:

```
Get-FileHash {{config.installer.name}}
```

{{#release.dmg}}On a Mac, in Terminal: `shasum -a 256 {{release.dmg.name}}`. {{/release.dmg}}{{#release.appimage}}On Linux: `sha256sum {{release.appimage.name}}`. {{/release.appimage}}The answer should be the same letters and numbers. Capitals do not matter. A checksum shows the file arrived whole. The attestation above is the stronger check for a file that has one, because it also shows where the file came from.

## The Windows warning

{{^config.signed}}SmartScreen warns about Portal's installer because it is not code signed yet. That warning is about the missing certificate, not about the contents. The checks on this page are how to know the contents.{{/config.signed}}{{#config.signed}}Portal's Windows files are signed. In File Explorer, right-click the file, choose **Properties**, then **Digital Signatures**, to see the signature.{{/config.signed}}{{#config.signPath}}

Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org). Which files are signed, and how each release is approved, is in the [Code signing policy](/code-signing).{{/config.signPath}}

## Only from here

Download Portal from this site or from its [GitHub releases](https://github.com/{{config.repo}}/releases). A copy from anywhere else cannot be checked this way.
