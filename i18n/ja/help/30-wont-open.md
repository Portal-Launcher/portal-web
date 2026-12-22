source: df35a9cf
title: Portalがインストールできない、開かない
seo: Portal Launcherがインストールできない、開かないとき
section: ヘルプと安全
description: Windowsやウイルス対策ソフトがインストーラーをブロックするとき、Portalを起動しても何も起きないとき、ウィンドウが正しく表示されないときにすること。
keywords: ウイルス, ウイルス対策, defender, マルウェア, トロイの木馬, 誤検知, smartscreen, ブロック, 不明な発行元, 開かない, 起動しない, 立ち上がらない, 何も起きない, 真っ白, 画面が黒い, vcruntime140.dll, msvcp140.dll, dll が見つからない, クラシックウィンドウ, ランチャーのログ, すぐ閉じる, 起動時に落ちる, won't open, false positive
---
このページは、ランチャー自体についてのものです。Portalは開くのにゲームが起動しない場合は、[クラッシュを直す](/help/fix-a-crash)を見てください。

## Windowsがインストーラーをブロックする

**WindowsによってPCが保護されました**という青い画面が出ます。**詳細情報**を押してから、**実行**を押します。

Windowsは、コード署名のないファイルすべてにこれを表示します。Portalのインストーラーにはまだ署名がありません。この警告は証明書がないことについてのもので、ファイルの中身についてのものではありません。

## ウイルス対策ソフトが警告する

同じ理由で、ウイルス対策ソフトがインストーラーやPortalのファイルについて警告することがあります。警告がまちがっているというこのページの言葉をうのみにせず、ファイルを確かめてください。

1. このサイトか、Portalの[GitHubのリリース](https://github.com/{{config.repo}}/releases)からダウンロードしたことを確かめます。
2. [ダウンロードを確認](/help/check-your-download)の手順に従います。ファイルがPortalのソースコードから公開の場でビルドされたもので、そのあと誰も変えていないことを確かめられます。

確認が通れば、そのファイルはプロジェクトが公開したものなので、ウイルス対策ソフトで許可してかまいません。確認が通らなければ、ファイルを削除して、ここからもう一度ダウンロードしてください。

## インストーラーが管理者の許可を求める

Portal自身のインストーラーは求めません。その中の**Visual Studio Runtime**が、MicrosoftのVisual C++ランタイムをMicrosoftからダウンロードしてMicrosoftのインストーラーを実行し、そちらが求めることがあります。ダウンロードに失敗しても、Portalのインストーラーはそれなしで続けます。

## Windowsがファイルが見つからないと表示する

Portalを起動したときに`VCRUNTIME140.dll`や`MSVCP140.dll`についてのメッセージが出る場合は、PCにVisual C++ランタイムがありません。次のどちらかをしてください。

- Portalのインストーラーをもう一度実行し、**Visual Studio Runtime**を選んだままにする。
- [Microsoftのインストーラー](https://aka.ms/vs/17/release/vc_redist.x64.exe)で、自分でMicrosoftからインストールする。Portalのインストーラーが取得するのと同じファイルです。

{{#release.dmg}}## Mac：開けないと表示される

初回は、PortalがまだAppleの公証を受けていないため、macOSがPortal Launcherにマルウェアが含まれていないことを確認できないと表示します。**完了**を押し、**システム設定**を開いて**プライバシーとセキュリティ**に進み、Portal Launcherの横の**このまま開く**を押します。macOS 13と14では、**アプリケーション**でアプリをControlキーを押しながらクリックし、**開く**を選びます。これをするのは一度だけです。[Portalをインストール](/help/install#on-a-mac)を見てください。

{{/release.dmg}}{{#release.appimage}}## Linux：AppImageが何もしない

プログラムとして実行できるようにしてから（`chmod +x`）、ターミナルから起動して何が表示されるかを見てください。古いディストリビューションの中には、AppImageにFUSEが必要なものがあります。`fuse`や`libfuse2`というパッケージをインストールするか、`--appimage-extract-and-run`を付けて起動します。[Portalをインストール](/help/install#on-linux)を見てください。

{{/release.appimage}}## ウィンドウが真っ白、または表示がおかしい

Portalには2つのウィンドウがあります。2.0からの新しいウィンドウと、それ以前のクラシックウィンドウです。PCで新しいウィンドウを描画できない場合、Portalは自動でクラシックウィンドウを開きます。

自分でクラシックウィンドウを開くには、**Windows + R**を押し、次を貼り付けてEnterを押します。

```
"%LOCALAPPDATA%\Programs\PortalLauncher\portallauncher.exe" --classic
```

{{#release.dmg}}Macでは、ターミナルで`"/Applications/Portal Launcher.app/Contents/MacOS/portallauncher" --classic`を実行します。{{/release.dmg}}{{#release.appimage}}Linuxでは、`./PortalLauncher-Linux-x86_64.AppImage --classic`を実行します。{{/release.appimage}}クラシックウィンドウは動くのに新しいウィンドウが動かない場合は、[報告してください](/help/get-help)。知っておくべきバグです。

## データフォルダーを作成できなかったと表示される

Portalは起動構成と設定を`%APPDATA%\PortalLauncher`に保存し、このフォルダーを作れないと先に進めません。メッセージには、作ろうとしたフォルダーが表示されます。自分のユーザーアカウントにそこへの書き込みが許可されているか確かめてください。{{#release.dmg}}Macでは、このフォルダーは`~/Library/Application Support/PortalLauncher`です。{{/release.dmg}}{{#release.appimage}}Linuxでは`~/.local/share/PortalLauncher`です。{{/release.appimage}}

## 2.0.1以前を使っていて、アップデートに失敗する

これらのバージョンに入っているアップデーターでは、2.0.2以降をインストールできません。インストーラーをダウンロードして、一度実行してください。[Portalをインストール](/help/install)を見てください。

## ランチャー自体のログを見つける

Portalは起動するたびに、自分のログを書き出します。ゲームのログとは別のものです。

```
%APPDATA%\PortalLauncher\logs\PortalLauncher-0.log
```

{{#release.dmg}}Macでは`~/Library/Application Support/PortalLauncher/logs`にあります。{{/release.dmg}}{{#release.appimage}}Linuxでは`~/.local/share/PortalLauncher/logs`にあります。{{/release.appimage}}`-0`で終わるファイルがいちばん新しい起動のもので、`-1`から`-4`がその前の起動のものです。ファイルのパスにユーザー名が含まれていることがあるので、誰かに送る前に中身を読んでください。それから[助けを求め](/help/get-help)、ログを添付します。

## もう一度インストールする

[インストーラー]({{release.setup.url}})をもう一度実行すると、ランチャーのファイルが置き換わります。起動構成と設定は別のフォルダーにあるので、手を付けられません。
