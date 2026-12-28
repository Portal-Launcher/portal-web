source: df35a9cf
title: Portalがインストールできない、開かない
seo: Portal Launcherがインストールできない、開かないとき
section: ヘルプと安全
description: Windowsやウイルス対策ソフトがインストーラーをブロックするとき、Portalを起動しても何も起きないとき、ウィンドウが正しく表示されないときにすること。
keywords: ウイルス, ウイルス対策, defender, マルウェア, トロイの木馬, 誤検知, smartscreen, ブロック, 不明な発行元, 開かない, 起動しない, 立ち上がらない, 何も起きない, 真っ白, 画面が黒い, vcruntime140.dll, msvcp140.dll, dll が見つからない, クラシックウィンドウ, ランチャーのログ, すぐ閉じる, 起動時に落ちる, won't open, false positive
---
このページでは、ランチャー自体の問題を扱います。Portalは開くのにゲームが起動しない場合は、[クラッシュを直す](/help/fix-a-crash)をご覧ください。

## Windowsがインストーラーをブロックする

**WindowsによってPCが保護されました**という青い画面が表示されます。**詳細情報**を押してから、**実行**を押します。

この画面は、コード署名のないすべてのファイルに表示されます。Portalのインストーラーにはまだ署名がありません。警告は証明書がないために出るもので、ファイルの中身を調べた結果ではありません。

## ウイルス対策ソフトが警告する

同じ理由で、ウイルス対策ソフトがインストーラーやPortalのファイルについて警告することがあります。ただ、このページの説明だけを信じて「警告は間違い」と決めつけず、次の手順でファイルを確かめてください。

1. このサイトか、Portalの[GitHubのリリース](https://github.com/{{config.repo}}/releases)からダウンロードしたことを確かめます。
2. [ダウンロードを確認する](/help/check-your-download)の手順に従います。ファイルがPortalのソースコードから公開の場でビルドされたもので、そのあと改変されていないことを確かめられます。

問題なく確認できれば、Portalが公開したファイルなので、ウイルス対策ソフトで許可してかまいません。確認に失敗した場合は、ファイルを削除して、このサイトからもう一度ダウンロードしてください。

## インストーラーが管理者の許可を求める

Portalのインストーラー自体に、管理者の許可は必要ありません。ただし、**Visual Studio Runtime**を選んでいると、MicrosoftからVisual C++ランタイムをダウンロードしてMicrosoftのインストーラーを実行するため、そこで許可を求められることがあります。ダウンロードに失敗しても、Portalのインストールはそのまま続きます。

## ファイルが見つからないと表示される

Portalを起動したときに`VCRUNTIME140.dll`や`MSVCP140.dll`についてのメッセージが出る場合は、PCにVisual C++ランタイムが入っていません。次のどちらかを試してください。

- Portalのインストーラーをもう一度実行し、**Visual Studio Runtime**を選んだままにする。
- [Microsoftのインストーラー](https://aka.ms/vs/17/release/vc_redist.x64.exe)で、自分でインストールする。Portalのインストーラーがダウンロードするものと同じファイルです。

{{#release.dmg}}## Mac：開けないと表示される

初回は、Portal Launcherにマルウェアが含まれていないことを確認できないという警告が表示されます。PortalがまだAppleの公証を受けていないためです。**完了**を押し、**システム設定**を開いて**プライバシーとセキュリティ**に進み、Portal Launcherの横の**このまま開く**を押します。macOS 13と14では、**アプリケーション**でアプリをControlキーを押しながらクリックし、**開く**を選びます。この操作が必要なのは一度だけです。[Portalをインストール](/help/install#on-a-mac)をご覧ください。

{{/release.dmg}}{{#release.appimage}}## Linux：AppImageを開いても何も起きない

プログラムとして実行できるようにしてから（`chmod +x`）、ターミナルから起動して、表示されるメッセージを確認します。古いディストリビューションの中には、AppImageにFUSEが必要なものがあります。`fuse`や`libfuse2`というパッケージをインストールするか、`--appimage-extract-and-run`を付けて起動します。[Portalをインストール](/help/install#on-linux)をご覧ください。

{{/release.appimage}}## ウィンドウが真っ白、または表示がおかしい

Portalには2つのウィンドウがあります。2.0からの新しいウィンドウと、それ以前のクラシックウィンドウです。PCで新しいウィンドウを表示できない場合は、自動でクラシックウィンドウが開きます。

自分でクラシックウィンドウを開くには、**Windows + R**を押し、次を貼り付けてEnterを押します。

```
"%LOCALAPPDATA%\Programs\PortalLauncher\portallauncher.exe" --classic
```

{{#release.dmg}}Macでは、ターミナルで`"/Applications/Portal Launcher.app/Contents/MacOS/portallauncher" --classic`を実行します。{{/release.dmg}}{{#release.appimage}}Linuxでは、`./PortalLauncher-Linux-x86_64.AppImage --classic`を実行します。{{/release.appimage}}クラシックウィンドウは動くのに新しいウィンドウが動かない場合は、Portalの不具合なので、[報告してください](/help/get-help)。

## データフォルダーを作成できなかったと表示される

Portalは起動構成と設定を`%APPDATA%\PortalLauncher`に保存し、このフォルダーを作れないと起動できません。メッセージには、作ろうとしたフォルダーが表示されます。自分のユーザーアカウントに、その場所へ書き込む権限があるか確かめてください。{{#release.dmg}}Macでは、このフォルダーは`~/Library/Application Support/PortalLauncher`です。{{/release.dmg}}{{#release.appimage}}Linuxでは`~/.local/share/PortalLauncher`です。{{/release.appimage}}

## 2.0.1以前を使っていて、アップデートに失敗する

これらのバージョンに入っているアップデーターでは、2.0.2以降をインストールできません。インストーラーをダウンロードして、一度実行してください。[Portalをインストール](/help/install)をご覧ください。

## ランチャー自体のログの場所

Portalを起動するたびに、ランチャー自体のログが書き出されます。ゲームのログとは別のものです。

```
%APPDATA%\PortalLauncher\logs\PortalLauncher-0.log
```

{{#release.dmg}}Macでは`~/Library/Application Support/PortalLauncher/logs`にあります。{{/release.dmg}}{{#release.appimage}}Linuxでは`~/.local/share/PortalLauncher/logs`にあります。{{/release.appimage}}`-0`で終わるファイルがいちばん新しい起動のもので、`-1`から`-4`がその前の起動のものです。ファイルのパスにユーザー名が含まれていることがあるので、ほかの人に送る前に中身を確認してください。そのうえで、ログを添付して[問い合わせます](/help/get-help)。

## もう一度インストールする

[インストーラー]({{release.setup.url}})をもう一度実行すると、ランチャーのファイルが置き換わります。起動構成と設定は別のフォルダーにあるので、影響はありません。
