source: 6d304df0
title: 起動構成とデータを移動する
seo: Portal Launcherのデータを別のドライブに移す
section: カスタマイズ
description: 起動構成を別のドライブに置く方法、Portalがすべてを保存している場所、データを横に置いてPortalを動かす方法。
keywords: 起動構成 移動, 別のドライブ, Dドライブ, 2台目のドライブ, 外付けドライブ, USB, 起動構成フォルダー, データフォルダー, appdata, ファイルの場所, ポータブル, portable.txt, 保存場所 変更, Cドライブ 容量不足, OneDrive, マイクラ 保存場所
---
Portalが持っているものは2種類あります。ランチャー本体とデータです。データとは、起動構成（そのワールドやModを含む）と、設定とアカウントのことです。

| 何か | 最初の場所 |
|---|---|
| ランチャー | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| データ | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Mac：ランチャー | `/Applications/Portal Launcher.app` |
| Mac：データ | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Linux：ランチャー | AppImage（置いた場所） |
| Linux：データ | `~/.local/share/PortalLauncher` |
{{/release.appimage}}| 起動構成 | データの中の`instances`フォルダー |

Windowsでは、パスをエクスプローラーのアドレスバーに貼り付けると開けます。{{#release.dmg}}Macでは、Finderで**Shift Command G**を押して貼り付けます。{{/release.dmg}}起動構成のメニューにある**フォルダーを開く**で、その起動構成のフォルダーに直接移動できます。

## 起動構成を別のドライブに置く

大きいのは起動構成で、Portalは起動構成を複数の場所から読み込めます。

1. **設定**を開き、**フォルダー**を開きます。
2. **起動構成フォルダー**の横で**フォルダーを追加**を押し、別のドライブにあるフォルダーを選びます。
3. 追加したフォルダーで**デフォルトにする**を選びます。これ以降、新しい起動構成はそこに作られます。

追加したフォルダーにすでにある起動構成は、ライブラリに表示されます。

## 今ある起動構成を移動する

Portalには、このためのボタンはありません。起動構成はMinecraftのコピーが入った1つのフォルダーなので、フォルダーを移動します。

1. Portalを閉じます。
2. エクスプローラーで、起動構成のフォルダーを古い起動構成フォルダーから新しいほうへ移動します。
3. Portalを起動します。起動構成は前と同じようにライブラリにあります。

どちらのフォルダーも**起動構成フォルダー**の一覧に入っている必要があります。フォルダーを手で移動したくない場合は、起動構成を**Portal zip**として[エクスポート](/help/export-and-import)し、新しいフォルダーをデフォルトにしてからもう一度インポートします。

> ほかとは別のドライブにある起動構成は、Modを共有せずに完全なコピーを持つので、容量を多く使います。OneDrive内のフォルダーも同じです。[ディスク容量](/help/disk-space)をご覧ください。

## つながっていないドライブ

Portalが起動構成フォルダーにアクセスできないときは、**設定**の**フォルダー**にそう表示されます。ドライブをつなげば、その起動構成は戻ってきます。その間に何かが忘れられることはありません。

## フォルダーを一覧から外す

一覧のフォルダーは、それぞれPortalから外せます。その起動構成はライブラリから消えますが、ファイルはディスクに残ります。

## そのほかのフォルダー

同じページで、ほかのいくつかのものの置き場所も決められます。

| フォルダー | 中身 |
|---|---|
| **Modフォルダー** | Modファイルを共有する場所。Modを[手動でダウンロードする必要がある](/help/download-by-hand)とき、Portalはここを探します。 |
| **アイコンフォルダー** | 自分で追加した起動構成のアイコン。 |
| **Javaフォルダー** | Portalがダウンロードする各バージョンのJava。 |
| **スキンフォルダー** | クローゼットのスキン。 |

ドライブ文字（MacやLinuxでは`/`）で始まらないパスは、Portalのデータフォルダーの中を指します。

## すべてを移動する、またはドライブに入れて持ち歩く

Portalは起動するたびに、データの場所を決めます。次のうち、最初に当てはまるものを使います。

1. コマンドラインで指定したフォルダー：`portallauncher.exe --dir D:\PortalData`
2. 環境変数`PORTALLAUNCHER_DATA_DIR`で指定したフォルダー。
3. `portallauncher.exe`の横にある`UserData`という名前のフォルダー。
4. `portallauncher.exe`の横に`portable.txt`というファイルがある場合は、ランチャー自身のフォルダー。
5. `%APPDATA%\PortalLauncher`{{#release.dmg}}（Macでは`~/Library/Application Support/PortalLauncher`）{{/release.dmg}}{{#release.appimage}}（Linuxでは`~/.local/share/PortalLauncher`）{{/release.appimage}}。

{{#release.dmg}}Macで使えるのは最初の2つだけです。{{/release.dmg}}{{#release.appimage}}Linuxでは、AppImageも同じように`--dir`と環境変数を受け付けます：`PortalLauncher-Linux-x86_64.AppImage --dir ~/PortalData`。{{/release.appimage}}

Portalをドライブに入れて持ち歩くには、[zipをダウンロード](/download)してドライブに展開し、初めて起動する前に`portallauncher.exe`の横に`portable.txt`という空のファイルを作ります。それ以降、Portalが書き込むものはすべてそのフォルダーに入ります。

今あるデータを移動するには、Portalを閉じて`%APPDATA%\PortalLauncher`の中身を新しい場所にコピーし、上のどれかの方法でPortalを起動します。新しい場所で起動構成が見えるのを確かめるまで、古いフォルダーは残しておいてください。

## 何かを削除する前に

ワールドは起動構成の中にあります。場所は[ワールドとバックアップ](/help/worlds-and-backups)に、アンインストールで何が残るかは[Portalのアップデートと削除](/help/update-or-remove)に書かれています。
