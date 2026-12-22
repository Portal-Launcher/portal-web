source: cce76ddb
title: Portalをインストール
seo: Portal LauncherをWindows、Mac、Linuxに入れる方法
section: はじめに
description: Portal LauncherをWindows、macOS、Linuxにインストールする手順。初回の警告を抜け、Minecraftにサインインして、最初のパックを始めるまで。
keywords: ダウンロード, セットアップ, インストーラー, インストール方法, smartscreen, WindowsによってPCが保護されました, 実行, 管理者, 管理者権限, zip, 初回起動, ファイルの場所, appdata, プレイ統計, オプション, 2.0.1, mac, macos, dmg, このまま開く, gatekeeper, 開けません, 確認できません, linux, appimage, chmod, steam deck, fuse, installer
---
PortalはWindows 10とWindows 11{{#release.dmg}}、macOS 13以降{{/release.dmg}}{{#release.appimage}}、Linux{{/release.appimage}}で動き、無料です。Windowsでは、インストーラーは管理者権限なしで今のユーザーとして動き、Portalを自分のユーザーフォルダーに入れます。{{#release.dmg}}Macについては[Macの場合](#on-a-mac)を見てください。{{/release.dmg}}{{#release.appimage}}Linuxについては[Linuxの場合](#on-linux)を見てください。{{/release.appimage}}

## ダウンロードして実行

1. [インストーラーをダウンロード]({{release.web}})します。小さなファイルで、インストールしながら最新のPortalを取得します。すべてを1つのファイルにまとめたものがよければ、[フルインストーラー]({{release.setup.url}})（{{release.setupSize}}）を使います。
2. ファイルを開きます。{{^config.signed}}Windowsが**WindowsによってPCが保護されました**という青い画面を出すことがあります。**詳細情報**を押してから、**実行**を押します。{{/config.signed}}
3. **Portalをインストール**を押すか、先に**オプション**を開きます。オプションでは、別のフォルダーやバージョンを選んだり{{^release.asksStatistics}}、デスクトップにショートカットを追加したりできます{{/release.asksStatistics}}{{#release.asksStatistics}}、デスクトップにショートカットを追加したり、**プレイ統計**をオフにしたりできます。プレイ統計は、1年の振り返りを見せるためにPortalアカウントが保存するものです{{/release.asksStatistics}}。どちらの場合も、インストーラーはPortalを`modrinth://`と`curseforge://`のリンクを開くアプリにします。
4. 終わると、Portalがスタートメニューに入っています。

{{^config.signed}}> **なぜ警告が出るのか。** Portalのインストーラーにはまだコード署名がなく、Windowsは署名のないファイルすべてに警告を出します。信用するより確かめたい場合は、[ダウンロードを確認](/help/check-your-download)を見てください。{{#config.signPath}}署名をどう行うかは[コード署名ポリシー](/code-signing)に書いてあります。{{/config.signPath}}

{{/config.signed}}> **フルインストーラーも、「Components」ページで同じことを聞きます。** **Visual Studio Runtime**と**Start Menu Shortcut**は最初から選ばれていて{{#release.asksStatistics}}、**Play statistics**も同じです{{/release.asksStatistics}}。オフになっている**Shell Association**は、パックのファイルの**プログラムから開く**にPortalを追加します。**Visual Studio Runtime**は、MicrosoftのVisual C++ランタイムをMicrosoftからダウンロードし、Microsoft自身のインストーラーを実行します。このインストーラーが管理者の許可を求めることがあります。フルインストーラーのほかの部分が許可を求めることはありません。

{{#release.dmg}}## Macの場合

PortalはmacOS 13 Ventura以降で、AppleシリコンのMacでもIntelのMacでも動きます。どちらも同じ1つのアプリです。

1. [ディスクイメージをダウンロード]({{release.dmg.url}})（{{release.dmgSize}}）して開きます。
2. **Portal Launcher**を**アプリケーション**にドラッグします。
3. **アプリケーション**からPortalを開きます。初回は、PortalがまだAppleの公証を受けていないため、macOSがマルウェアが含まれていないことを確認できないと表示します。**完了**を押します。
4. **システム設定**を開き、**プライバシーとセキュリティ**に進みます。下のほうにあるPortal Launcherについての行の横で**このまま開く**を押し、パスワードかTouch IDで確定します。それからは、Portalはほかのアプリと同じように開きます。

macOS 13と14には、もっと短い方法があります。**アプリケーション**でPortal LauncherをControlキーを押しながらクリックし、**開く**を選んで、もう一度**開く**を押します。

> **なぜ警告が出るのか。** Appleは、有料のApple開発者アカウントで署名され、Appleに送って確認を受けたアプリだけを、警告なしで開かせます。PortalのMac版はまだそうなっていません。信用するより確かめたい場合は、[ダウンロードを確認](/help/check-your-download)を見てください。

{{/release.dmg}}{{#release.appimage}}## Linuxの場合

Linux版のPortalは、Steam Deckを含む64ビットx86のPC向けの1つのAppImageです。必要なものを中に持っているので、ほとんどのディストリビューションで、何もインストールせずに動きます。

1. [AppImageをダウンロード]({{release.appimage.url}})（{{release.appimageSize}}）します。
2. プログラムとして実行できるようにします。ファイルマネージャーでファイルの**プロパティ**を開いて**プログラムとして実行可能**をオンにするか（表記はデスクトップ環境によって違います）、ターミナルで`chmod +x {{release.appimage.name}}`を実行します。
3. 開きます。初回、Portalはアイコン付きでアプリケーションメニューに自分を追加し、ほかのアプリがすでに担当していなければ、`modrinth://`と`curseforge://`のリンクを開くアプリになります。ファイルは好きな場所に置いてかまいません。移動してもメニューの項目がついてきて、新しいバージョンが出ると、Portalはこの同じファイルをアップデートします。

AppImageLauncherやGear Leverを使っている場合は、それらがメニューの項目を作り、Portalはそれに手を付けません。メニューからPortalを外すには、`~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`を削除します。元に戻されることはありません。

起動しない場合は、ターミナルから起動すると理由がわかります。古いディストリビューションの中には、AppImageにFUSEが必要なものがあります。ディストリビューションで`fuse`や`libfuse2`と呼ばれているパッケージをインストールするか、`--appimage-extract-and-run`を付けて実行します。

{{/release.appimage}}## 初めての起動

![セットアップの最初の画面。片方の隅に言語の選択、もう片方の隅に「セットアップをスキップ」、中央に「一歩、向こうへ」ボタンがあります。](setup)

Portalは、初めて開いたときにいくつか聞いてきます。

- **Minecraftアカウント。** Portalが表示する短いコードを使って、ブラウザーでMicrosoft自身のページからサインインします。Portalがパスワードを見ることはありません。あとにしてもかまいませんが、Minecraft: Java Editionを持っているアカウントでサインインするまで、ゲームは起動しません。[Minecraftのアカウント](/help/minecraft-accounts)を見てください。
- **すでにある起動構成。** ほかのランチャーがインストールされていれば、Portalはその起動構成をコピーするか聞いてきます。[ほかのランチャーから引っ越す](/help/move-in)を見てください。
- **見た目。** ダーク、ライト、またはWindowsと同じにするかと、アクセントカラー。どちらもあとで「設定」で変えられます。
- **パフォーマンス。** PortalはPCの性能に合わせてメモリとJavaを設定します。おかしいと思うところがあれば変えてください。
- **最初の起動構成。** 普通のMinecraftか人気のModパックを選ぶか、スキップします。

## ファイルの場所

| 何が | どこに |
|---|---|
| ランチャー | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| 起動構成、ワールド、設定、アカウント | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Mac：起動構成、ワールド、設定、アカウント | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Linux：起動構成、ワールド、設定、アカウント | `~/.local/share/PortalLauncher` |
{{/release.appimage}}
Windowsでは、どちらかをエクスプローラーのアドレスバーに貼り付けると開けます。起動構成を別のドライブに置くには、[起動構成とデータを移動する](/help/folders)を見てください。

## インストーラーを使わない場合

代わりに[zipをダウンロード]({{release.zip.url}})し、好きな場所に展開して、`portallauncher.exe`を実行します。スタートメニューには何も追加されません。起動構成と設定は、インストーラーを使った場合と同じく`%APPDATA%\PortalLauncher`に保存されます。

## 2.0.1以前から移る場合

これらのバージョンに入っているアップデーターでは、2.0.2以降をインストールできません。ランチャーのファイルの名前が変わったためです。上のインストーラーをダウンロードして、一度実行してください。古いインストールが置き換わり、初めての起動のときに、古いフォルダーから起動構成とアカウントを持ってくるか聞いてきます。古いフォルダーはそのまま残ります。
