source: 8e32085d
title: {{#os.every}}Mac、Linux、そのほかのOS{{/os.every}}{{^os.every}}Windows以外で使う{{/os.every}}
seo: Portal LauncherとMac、Linux、統合版、ゲーム機
section: はじめに
description: Portalが動くパソコン、統合版・ゲーム機・スマホとの関係、ほかのランチャーを使うフレンドと遊ぶ方法。
keywords: Mac, macOS, Apple, Linux, Steam Deck, Chromebook, Android, iOS, スマホ, 統合版, Bedrock, ゲーム機, Switch, Xbox, PlayStation, Windows 10 Edition, マイクラ Java版 Mac, ほかのOS
---
{{#os.every}}Portal Launcherは、Windows 10と11、macOS 13以降（Appleシリコン搭載のMacとIntel Mac）、そしてLinuxでは64ビットx86のPCとSteam Deck向けのAppImageとして動きます。3つとも同じランチャーです。[ダウンロード](/download)するか、OSごとの手順は[Portalをインストールする](/help/install)をご覧ください。

## ChromebookとARM

ChromeOS向けのPortalはありません。ARMプロセッサーのWindowsやLinux向けもありません。Macでは、1つのアプリがAppleシリコンとIntelの両方で動きます。

{{/os.every}}{{^os.every}}バージョン2.0から、Portal LauncherはWindows 10とWindows 11向けだけに公開されています。macOS版とLinux版は戻ってくる予定ですが、まだ出ていません。MacとLinux向けの古い1.0のビルドはアップデートされず、[ダウンロードページ](/download)にもありません。

## それまでのMacとLinux

Portalは[Prism Launcher](https://prismlauncher.org)をベースにしていて、Prism LauncherにはMac版とLinux版があります。別のプロジェクトで独自のヘルプがあり、Portalからエクスポートした起動構成を開けます。

{{/os.every}}## 統合版、ゲーム機、スマホ

Portalが起動するのはMinecraft: Java Editionです。ゲーム機、スマホ、タブレットのMinecraftであり、Windows版のMinecraftとも呼ばれる統合版（Bedrock Edition）は起動しません。ModrinthとCurseForgeのModとModパックは、Java Edition用に作られています。

MicrosoftアカウントでJava Editionを持っている必要があります。[Minecraftのアカウント](/help/minecraft-accounts)をご覧ください。

## ほかのランチャーを使うフレンドと遊ぶ

{{#os.every}}どのOSのフレンドもPortalを使えます。ほかのランチャーを使うフレンドも、Java Editionで遊んでいれば、自分のパックを使えます。{{/os.every}}{{^os.every}}MacやLinuxのフレンドも、Java Editionで遊んでいれば、自分のパックを使えます。{{/os.every}}

- **共有する**。Portalから共有したパックはModrinthの共有起動構成（Shared Instances）サービスを使うので、同じ招待リンクがModrinth Appでも開けます。[パックを共有する](/help/share-a-pack)をご覧ください。
- **ファイルを送る**。起動構成を、Modrinthやほかのランチャーで開ける`.mrpack`ファイルの**Modrinthのパック**としてエクスポートするか、Prism LauncherとMultiMCでインポートできる**Portal zip**としてエクスポートします。[パックのエクスポートとインポート](/help/export-and-import)をご覧ください。

Minecraft自体は、どのランチャーで起動されたかを気にしません。同じMinecraftのバージョンと同じModを使っていれば、どのランチャーのフレンドとも同じサーバーに入れます。

Steam Deckなら、[Mod入りのMinecraftを設定する手順](/minecraft-steam-deck-controller)があります。コントローラーで、Steamから遊べます。
