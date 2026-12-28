source: 89aee778
title: Portalをインストール
seo: Portal LauncherをWindows、Mac、Linuxに入れる方法
section: はじめに
description: Portal LauncherをWindows、macOS、Linuxにインストールする手順。初回の警告を抜け、Minecraftにサインインして、最初のパックを始めるまで。
keywords: ダウンロード, セットアップ, インストーラー, インストール方法, smartscreen, WindowsによってPCが保護されました, 実行, 管理者, 管理者権限, zip, 初回起動, ファイルの場所, appdata, プレイ統計, オプション, 2.0.1, mac, macos, dmg, このまま開く, gatekeeper, 開けません, 確認できません, linux, appimage, chmod, steam deck, fuse, installer
---
PortalはWindows 10とWindows 11{{#release.dmg}}、macOS 13以降{{/release.dmg}}{{#release.appimage}}、Linux{{/release.appimage}}で動き、無料です。Windowsでは管理者権限なしでインストールでき、Portalは自分のユーザーフォルダーに入ります。{{#release.dmg}}Macについては[Macの場合](#on-a-mac)をご覧ください。{{/release.dmg}}{{#release.appimage}}Linuxについては[Linuxの場合](#on-linux)をご覧ください。{{/release.appimage}}

## ダウンロードして実行

1. [インストーラーをダウンロード]({{release.web}})します。ファイルは小さく、最新のPortalはインストール中にダウンロードされます。すべてが1つにまとまったファイルがよければ、[フルインストーラー]({{release.setup.url}})（{{release.setupSize}}）を使います。
2. ファイルを開きます。{{^config.signed}}**WindowsによってPCが保護されました**という青い画面が表示されることがあります。**詳細情報**を押してから、**実行**を押します。{{/config.signed}}
3. **Portalをインストール**を押すか、先に**オプション**を開きます。オプションでは、別のフォルダーやバージョンを選んだり{{^release.asksStatistics}}、デスクトップにショートカットを追加したりできます{{/release.asksStatistics}}{{#release.asksStatistics}}、デスクトップにショートカットを追加したり、**プレイ統計**をオフにしたりできます。プレイ統計は、プロフィールに使うためにPortalアカウントに保存される記録です{{/release.asksStatistics}}。どちらの場合も、`modrinth://`と`curseforge://`のリンクはPortalで開くように設定されます。
4. インストールが終わると、スタートメニューにPortalが追加されています。

{{^config.signed}}> **警告が出る理由**：Portalのインストーラーにはまだコード署名がなく、Windowsは署名のないすべてのファイルに警告を出します。自分で確かめたい場合は、[ダウンロードを確認する](/help/check-your-download)をご覧ください。{{#config.signPath}}署名の方法は[コード署名ポリシー](/code-signing)にあります。{{/config.signPath}}

{{/config.signed}}> **フルインストーラーでは、「Components」ページで同じ項目を選べます。** **Visual Studio Runtime**と**Start Menu Shortcut**は最初から選ばれています{{#release.asksStatistics}}（**Play statistics**も同じです）{{/release.asksStatistics}}。**Shell Association**は最初はオフで、オンにすると、パックのファイルの**プログラムから開く**にPortalが追加されます。**Visual Studio Runtime**は、MicrosoftのVisual C++ランタイムをMicrosoftからダウンロードし、Microsoftのインストーラーを実行します。このときに管理者の許可を求められることがありますが、フルインストーラーのほかの部分では求められません。

{{#release.dmg}}## Macの場合

PortalはmacOS 13 Ventura以降で動きます。AppleシリコンのMacでもIntel Macでも、アプリは共通です。

1. [ディスクイメージをダウンロード]({{release.dmg.url}})（{{release.dmgSize}}）して開きます。
2. **Portal Launcher**を**アプリケーション**にドラッグします。
3. **アプリケーション**からPortalを開きます。初回は、マルウェアが含まれていないことを確認できないという警告が表示されます。PortalがまだAppleの公証を受けていないためです。**完了**を押します。
4. **システム設定**を開き、**プライバシーとセキュリティ**に進みます。下のほうにあるPortal Launcherについての行の横で**このまま開く**を押し、パスワードかTouch IDで確定します。次からは、ほかのアプリと同じように開けます。

macOS 13と14では、もっと簡単に開けます。**アプリケーション**でPortal LauncherをControlキーを押しながらクリックし、**開く**を選んで、もう一度**開く**を押します。

> **警告が出る理由**：Macで警告なしに開けるのは、有料のApple開発者アカウントで署名し、Appleの確認を受けたアプリだけです。Mac版のPortalは、まだこの確認を受けていません。自分で確かめたい場合は、[ダウンロードを確認する](/help/check-your-download)をご覧ください。

{{/release.dmg}}{{#release.appimage}}## Linuxの場合

Linux版のPortalは、64ビットx86のPC（Steam Deckを含む）向けのAppImageです。必要なものはすべて入っているので、ほとんどのディストリビューションで、何もインストールせずに動きます。

1. [AppImageをダウンロード]({{release.appimage.url}})（{{release.appimageSize}}）します。
2. プログラムとして実行できるようにします。ファイルマネージャーでファイルの**プロパティ**を開いて**プログラムとして実行可能**をオンにするか（表記はデスクトップ環境によって違います）、ターミナルで`chmod +x {{release.appimage.name}}`を実行します。
3. ファイルを開きます。初回の起動時に、Portalがアイコン付きでアプリケーションメニューに追加されます。`modrinth://`と`curseforge://`のリンクも、ほかのアプリで開く設定になっていなければ、Portalで開くようになります。ファイルは好きな場所に置けます。移動してもメニューからそのまま開けて、アップデートも同じファイルに適用されます。

AppImageLauncherやGear Leverを使っている場合は、メニューの項目はそちらで作られ、Portalは変更しません。メニューからPortalを外すには、`~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`を削除します。削除した項目が自動で作り直されることはありません。

起動しない場合は、ターミナルから起動すると理由がわかります。古いディストリビューションの中には、AppImageにFUSEが必要なものがあります。ディストリビューションで`fuse`や`libfuse2`と呼ばれているパッケージをインストールするか、`--appimage-extract-and-run`を付けて実行します。

{{/release.appimage}}## 初めての起動

![セットアップの最初の画面。片方の隅に言語の選択、もう片方の隅に「セットアップをスキップ」、中央に「ポータルの向こうへ」ボタンがあります。](setup)

Portalを初めて開くと、次のことを順番に設定します。

- **Minecraftアカウント。** Portalに表示される短いコードを使って、ブラウザーで開くMicrosoftのページからサインインします。パスワードがPortalに伝わることはありません。サインインはあとでもかまいませんが、Minecraft: Java Editionを持っているアカウントでサインインするまで、ゲームは起動しません。[Minecraftのアカウント](/help/minecraft-accounts)をご覧ください。
- **すでにある起動構成。** ほかのランチャーがインストールされていれば、その起動構成をコピーできます。[ほかのランチャーから引っ越す](/help/move-in)をご覧ください。
- **見た目。** ダーク、ライト、Windowsと同じ、のどれかと、アクセントカラーを選びます。どちらもあとから「設定」で変えられます。
- **パフォーマンス。** PCの性能に合わせて、メモリとJavaが自動で設定されます。合わないところがあれば変更できます。
- **最初の起動構成。** 普通のMinecraftか人気のModパックを選ぶか、スキップします。

## ファイルの場所

| 内容 | 場所 |
|---|---|
| ランチャー | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| 起動構成、ワールド、設定、アカウント | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Mac：起動構成、ワールド、設定、アカウント | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Linux：起動構成、ワールド、設定、アカウント | `~/.local/share/PortalLauncher` |
{{/release.appimage}}
Windowsでは、どちらかをエクスプローラーのアドレスバーに貼り付けると開けます。起動構成を別のドライブに置くには、[起動構成とデータを移動する](/help/folders)をご覧ください。

## インストーラーを使わない場合

代わりに[zipをダウンロード]({{release.zip.url}})し、好きな場所に展開して、`portallauncher.exe`を実行します。スタートメニューには何も追加されません。起動構成と設定は、インストーラーを使った場合と同じく`%APPDATA%\PortalLauncher`に保存されます。

## 2.0.1以前から移る場合

これらのバージョンに入っているアップデーターでは、2.0.2以降をインストールできません。ランチャーのファイルの名前が変わったためです。上のインストーラーをダウンロードして、一度実行してください。古いPortalが新しいものに置き換わり、初回の起動時に、古いフォルダーの起動構成とアカウントを引き継げます。古いフォルダーはそのまま残ります。
