source: 8b48eaee
title: 起動構成とデータを移動する
seo: Portal Launcherのデータを別のドライブに移す
section: カスタマイズ
description: 起動構成を別のドライブに置く方法、Portalのファイルの保存場所、データをランチャーと同じ場所に置いて使う方法。
keywords: 起動構成 移動, 別のドライブ, Dドライブ, 2台目のドライブ, 外付けドライブ, USB, 起動構成フォルダー, データフォルダー, appdata, ファイルの場所, ポータブル, portable.txt, 保存場所 変更, Cドライブ 容量不足, OneDrive, マイクラ 保存場所
---
Portalのファイルは、ランチャー本体とデータの2種類に分かれます。データとは、起動構成（ワールドやModを含む）、設定、アカウントのことです。

| 内容 | 最初の場所 |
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

容量の大部分を占めるのは起動構成です。Portalは複数の場所から起動構成を読み込めます。

1. **設定**を開き、**フォルダー**を開きます。
2. **起動構成フォルダー**の横で**フォルダーを追加**を押し、別のドライブにあるフォルダーを選びます。
3. 追加したフォルダーで**デフォルトにする**を選びます。これ以降、新しい起動構成はそこに作られます。

追加したフォルダーにすでにある起動構成は、ライブラリに表示されます。

## 今ある起動構成を移動する

起動構成を移動するボタンはありません。起動構成はMinecraftのコピーが入った1つのフォルダーなので、フォルダーを移動します。

1. Portalを閉じます。
2. エクスプローラーで、起動構成のフォルダーを古い起動構成フォルダーから新しいほうへ移動します。
3. Portalを起動します。起動構成は前と同じようにライブラリにあります。

どちらのフォルダーも**起動構成フォルダー**の一覧に入っている必要があります。自分でフォルダーを移動したくない場合は、起動構成を**Portal zip**として[エクスポート](/help/export-and-import)し、新しいフォルダーをデフォルトにしてからもう一度インポートします。

> ほかとは別のドライブにある起動構成では、Modのファイルを共有できず、丸ごと保存するので、容量を多く使います。OneDrive内のフォルダーも同じです。[ディスク容量](/help/disk-space)をご覧ください。

## ドライブがつながっていないとき

Portalが起動構成フォルダーにアクセスできないときは、**設定**の**フォルダー**にそう表示されます。ドライブをつなげば、起動構成はまた表示されます。

## フォルダーを一覧から外す

一覧のフォルダーは、それぞれPortalから外せます。中の起動構成はライブラリから消えますが、ファイルはディスクに残ります。

## そのほかのフォルダー

同じページで、次のフォルダーの場所も変えられます。

| フォルダー | 中身 |
|---|---|
| **Modフォルダー** | Modファイルを共有する場所。Modを[手動でダウンロードする必要がある](/help/download-by-hand)とき、Portalはここも確認します。 |
| **アイコンフォルダー** | 自分で追加した起動構成のアイコン。 |
| **Javaフォルダー** | Portalがダウンロードする各バージョンのJava。 |
| **スキンフォルダー** | クローゼットのスキン。 |

ドライブ文字（MacやLinuxでは`/`）で始まらないパスは、Portalのデータフォルダーの中を指します。

## すべてを移動する、Portalを持ち運べるようにする

データの場所は、起動するたびに決まります。次のうち、最初に当てはまるものが使われます。

1. コマンドラインで指定したフォルダー：`portallauncher.exe --dir D:\PortalData`
2. 環境変数`PORTALLAUNCHER_DATA_DIR`で指定したフォルダー。
3. `portallauncher.exe`と同じ場所にある`UserData`という名前のフォルダー。
4. `portallauncher.exe`と同じ場所に`portable.txt`というファイルがある場合は、ランチャーのフォルダー。
5. `%APPDATA%\PortalLauncher`{{#release.dmg}}（Macでは`~/Library/Application Support/PortalLauncher`）{{/release.dmg}}{{#release.appimage}}（Linuxでは`~/.local/share/PortalLauncher`）{{/release.appimage}}。

{{#release.dmg}}Macで使えるのは最初の2つだけです。{{/release.dmg}}{{#release.appimage}}Linuxでは、AppImageでも同じように`--dir`と環境変数を使えます（例：`PortalLauncher-Linux-x86_64.AppImage --dir ~/PortalData`）。{{/release.appimage}}

PortalをUSBメモリなどのドライブから使うには、[zipをダウンロード](/download)してドライブに展開し、初めて起動する前に`portallauncher.exe`と同じ場所に`portable.txt`という空のファイルを作ります。そうすると、Portalのデータはすべてそのフォルダーに保存されます。

今あるデータを移動するには、Portalを閉じて`%APPDATA%\PortalLauncher`の中身を新しい場所にコピーし、上のどれかの方法でPortalを起動します。新しい場所で起動構成が表示されるのを確かめるまで、古いフォルダーは残しておいてください。

## 何かを削除する前に

ワールドは起動構成の中にあります。場所は[ワールドとバックアップ](/help/worlds-and-backups)に、アンインストールで何が残るかは[Portalのアップデートと削除](/help/update-or-remove)に書かれています。
