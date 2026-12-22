source: ed330f43
title: Portalのアップデートと削除
seo: Portal Launcherのアップデートとアンインストール
section: ヘルプと安全
description: Portal Launcherをワンクリックでアップデートし、その時期を選ぶ方法と、Minecraftのワールドを失わずにWindows、Mac、Linuxからアンインストールする方法。
keywords: Portal アップデート, 更新, 新しいバージョン, アップデートを確認, 自動アップデート, アンインストール, 削除, Portal 消し方, 再インストール, ワールド 残す, 残ったファイル, Mac, AppImage, Linux, ゴミ箱, uninstall
---
## アップデート

Portalは1日に1回新しいバージョンを確認し、あれば知らせます。確認なしに何かがインストールされることはありません。アップデートで置き換わるのはランチャーだけで、起動構成、設定、アカウントはそのままです。

手動で確認するには、**Ctrl K**を押して**アップデート**と入力し、**Portalのアップデートを確認**を選びます。設定が開くので、**今すぐ確認**を押します。

確認する頻度と、完成したリリースと早めのリリースのどちらを受け取るかは、**設定**の**全般**にあります。[新しいバージョンを早めに試す](/help/beta-channel)をご覧ください。

{{#release.dmg}}**Macでは**、新しいバージョンが出るとPortalが知らせてくれます。**設定**の**全般**にある**アップデートを確認**を押すと、ディスクイメージがダウンロードされます。それを開いてPortal Launcherをもう一度**アプリケーション**にドラッグし、**置き換える**を選びます。起動構成はそのままの場所に残ります。

{{/release.dmg}}{{#release.appimage}}**Linuxでは**、AppImageが自分でアップデートします。Portalは新しいバージョンのうち変わった部分だけを取得し、同じファイルに書き込みます。

{{/release.appimage}}> **2.0.1以前からは**、組み込みのアップデーターで2.0.2以降をインストールできません。[インストーラーをダウンロード]({{release.setup.url}})して、一度実行してください。[Portalをインストールする](/help/install)をご覧ください。

## 削除

Windowsの**設定**を開き、**アプリ**、**インストールされているアプリ**の順に進みます。Portal Launcherを見つけて**アンインストール**を選びます。これでプログラム、ショートカット、インストール済みアプリの一覧の項目が削除されます。

アンインストールしても、データはそのまま残ります。起動構成、ワールド、設定、アカウントは、自分でフォルダーを削除するまで`%APPDATA%\PortalLauncher`に残ります。
{{#release.dmg}}
**Macでは**、Portal Launcherを**アプリケーション**からゴミ箱にドラッグします。データは、そのフォルダーを削除するまで`~/Library/Application Support/PortalLauncher`に残ります。
{{/release.dmg}}{{#release.appimage}}
**Linuxでは**、AppImageと、そのメニュー項目`~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`を削除します。データは、そのフォルダーを削除するまで`~/.local/share/PortalLauncher`に残ります。
{{/release.appimage}}
## ワールドを残す

起動構成とそのワールドは`%APPDATA%\PortalLauncher`にあります。このフォルダーを削除する前に、残したいものをコピーしておいてください。起動構成のワールドは、その`saves`フォルダーにあります。ほかのフォルダーにも起動構成を置いている場合は、**設定**の**フォルダー**に一覧があります。[起動構成とデータを移動する](/help/folders)をご覧ください。

インストーラーではなくzipを使った場合は、アンインストールするものはありません。展開したフォルダーを削除してください。この場合も、データは`%APPDATA%\PortalLauncher`にあります。
