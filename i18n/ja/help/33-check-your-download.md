source: 003ba861
title: ダウンロードを確認する
seo: ダウンロードしたPortal Launcherが本物か確認する
section: ヘルプと安全
description: ダウンロードしたファイルがPortalの公開ソースコードからビルドされ、その後変更されていないことを確かめる方法。
keywords: 安全, 安全か, ウイルス, マルウェア, ウイルス対策, SmartScreen, チェックサム, SHA256, ハッシュ, 検証, attestation, provenance, 署名, 署名なし, コード署名, 偽物 ダウンロード, 信頼, Portal 安全, is portal safe
---
Portalのインストーラーの中身は、人の言葉を信じるのではなく、自分で確かめられます。どのリリースも、誰でも読めるコミットをもとにGitHub Actionsで公開ビルドされていて、各ファイルには、そのことを示す署名付きの記録（ビルドの来歴証明、build provenance attestation）が付いています。

「ダウンロード」ボタンで手に入る小さなインストーラー`{{config.installer.name}}`には、まだこの記録がありません。チェックサムは[ダウンロードページ](/download)にあります。また、このインストーラーは、ダウンロードしたものをすべて確認してからインストールします。実行するファイルの記録がほしい場合は、フルインストーラーを使ってください。

## GitHub CLIで確認する

[GitHub CLI](https://cli.github.com)をインストールしてから、ダウンロードしたファイルがあるフォルダーで次のコマンドを実行します。

```
gh attestation verify {{release.setup.name}} --repo {{config.repo}}
```

ファイルをビルドしたコミットとワークフローが表示されます。ビルドされたファイルと違う場合はエラーになります。

## チェックサムで確認する

GitHubの[リリースページ]({{release.url}})に各ファイルのSHA-256が載っています。2つのインストーラーの値は[ダウンロードページ](/download)にもあります。PowerShellでは、手元にあるファイルの名前を入れて、次のように実行します。

```
Get-FileHash {{config.installer.name}}
```

{{#release.dmg}}Macでは、ターミナルで`shasum -a 256 {{release.dmg.name}}`を実行します。{{/release.dmg}}{{#release.appimage}}Linuxでは、`sha256sum {{release.appimage.name}}`を実行します。{{/release.appimage}}表示された英数字が、ページの値と同じなら問題ありません。大文字と小文字の違いは関係ありません。チェックサムでわかるのは、ファイルが壊れずにダウンロードできたことです。来歴証明が付いているファイルなら、作られた場所までわかる上の方法のほうが確実です。

## Windowsの警告

{{^config.signed}}Portalのインストーラーにはまだコード署名がないため、SmartScreenが警告を出します。警告は証明書がないために出るもので、中身を調べた結果ではありません。中身は、このページの方法で確かめられます。{{/config.signed}}{{#config.signed}}PortalのWindows用ファイルには署名があります。エクスプローラーでファイルを右クリックし、**プロパティ**、**デジタル署名**の順に選ぶと、署名を確認できます。{{/config.signed}}{{#config.signPath}}

無料のコード署名は[SignPath.io](https://about.signpath.io)が提供し、証明書は[SignPath Foundation](https://signpath.org)が発行しています。どのファイルに署名しているか、各リリースをどう承認しているかは、[コード署名ポリシー](/code-signing)にあります。{{/config.signPath}}

## 公式の場所からダウンロードする

Portalは、このサイトか[GitHubのリリース](https://github.com/{{config.repo}}/releases)からダウンロードしてください。それ以外の場所から入手したコピーは、この方法では確認できません。
