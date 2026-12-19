title: Check your download
section: Help and safety
description: Prove that the file you downloaded was built from Portal's public source code, and has not been changed since.
keywords: is it safe, virus, malware, antivirus, smartscreen, checksum, sha256, hash, verify, attestation, provenance, signature, unsigned, code signing, fake download, safe, trust, is portal safe
---
You do not have to take anybody's word for what is in Portal's installer. Every release is built in public by GitHub Actions from a commit you can read, and each file carries a signed record of that, called a build provenance attestation.

## With the GitHub CLI

Install the [GitHub CLI](https://cli.github.com), then run this in the folder the download is in:

```
gh attestation verify {{release.setup.name}} --repo {{config.repo}}
```

It answers with the commit and the workflow that built the file, or with an error if the file is not the one that was built.

## With a checksum

GitHub lists a SHA-256 for every file on the [release page]({{release.url}}), and the full installer's is on the [download page](/download). In PowerShell:

```
Get-FileHash {{release.setup.name}}
```

The answer should be the same letters and numbers. Capitals do not matter. A checksum shows the file arrived whole. The attestation above is the stronger check, because it also shows where the file came from.

## The Windows warning

SmartScreen warns about Portal's installer because it is not code signed yet. That warning is about the missing certificate, not about the contents. The checks on this page are how to know the contents.

## Only from here

Download Portal from this site or from its [GitHub releases](https://github.com/{{config.repo}}/releases). A copy from anywhere else cannot be checked this way.
