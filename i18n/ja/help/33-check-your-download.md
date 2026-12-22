source: 003ba861
title: ダウンロードを確認する
seo: ダウンロードしたPortal Launcherが本物か確認する
section: ヘルプと安全
description: ダウンロードしたファイルがPortalの公開ソースコードからビルドされ、その後変更されていないことを確かめる方法。
keywords: 安全, 安全か, ウイルス, マルウェア, ウイルス対策, SmartScreen, チェックサム, SHA256, ハッシュ, 検証, attestation, provenance, 署名, 署名なし, コード署名, 偽物 ダウンロード, 信頼, Portal 安全, is portal safe
---
Portalのインストーラーの中身について、誰かの言葉を信じる必要はありません。どのリリースも、誰でも読めるコミットからGitHub Actionsで公開の場でビルドされていて、リリースにある各ファイルには、それを示す署名付きの記録（ビルドの来歴証明、build provenance attestation）が付いています。

「ダウンロード」ボタンで手に入る小さなインストーラー`{{config.installer.name}}`には、まだこの記録がありません。チェックサムは[ダウンロードページ](/download)にあり、このインストーラーは取得したものをすべて、インストールする前に確認します。実行するファイルの記録がほしい場合は、フルインストーラーを使ってください。

## GitHub CLIで確認する

[GitHub CLI](https://cli.github.com)をインストールしてから、ダウンロードしたファイルがあるフォルダーでこれを実行します。

```
gh attestation verify {{release.setup.name}} --repo {{config.repo}}
```

ファイルをビルドしたコミットとワークフローが表示されます。ビルドされたファイルと違う場合はエラーになります。

## チェックサムで確認する

GitHubの[リリースページ]({{release.url}})には各ファイルのSHA-256が載っていて、2つのインストーラーのものは[ダウンロードページ](/download)にもあります。PowerShellでは、手元にあるファイルの名前を入れて、次のように実行します。

```
Get-FileHash {{config.installer.name}}
```

{{#release.dmg}}Macでは、ターミナルで`shasum -a 256 {{release.dmg.name}}`。{{/release.dmg}}{{#release.appimage}}Linuxでは`sha256sum {{release.appimage.name}}`。{{/release.appimage}}結果は同じ英数字になるはずです。大文字と小文字の違いは関係ありません。チェックサムでわかるのは、ファイルが欠けずに届いたことです。来歴証明が付いているファイルなら、上の方法のほうが、ファイルがどこから来たかもわかるので、より確実な確認になります。

## Windowsの警告

{{^config.signed}}Portalのインストーラーにはまだコード署名がないため、SmartScreenが警告を出します。この警告は証明書がないことについてのもので、中身についてのものではありません。中身を確かめるには、このページの方法を使います。{{/config.signed}}{{#config.signed}}PortalのWindows用ファイルには署名があります。エクスプローラーでファイルを右クリックし、**プロパティ**、**デジタル署名**の順に選ぶと、署名を確認できます。{{/config.signed}}{{#config.signPath}}

無料のコード署名は[SignPath.io](https://about.signpath.io)が提供し、証明書は[SignPath Foundation](https://signpath.org)が発行しています。どのファイルに署名しているか、各リリースをどう承認しているかは、[コード署名ポリシー](/code-signing)にあります。{{/config.signPath}}

## ダウンロードはここからだけ

Portalは、このサイトか[GitHubのリリース](https://github.com/{{config.repo}}/releases)からダウンロードしてください。それ以外の場所から入手したコピーは、この方法では確認できません。
