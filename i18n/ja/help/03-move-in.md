source: 505311d0
title: ほかのランチャーから引っ越す
seo: ほかのランチャーからPortal Launcherへ起動構成を移す
section: はじめに
description: Prism、CurseForge、Modrinth App、GDLauncherなど10種類のランチャーから、起動構成をMod、ワールド、設定ごとPortalへコピーする方法。
keywords: インポート, 移行, 引っ越し, 乗り換え, 移す, prism launcher, multimc, polymc, modrinth app, curseforge アプリ, minecraft launcher, 公式ランチャー, gdlauncher, atlauncher, xmcl, technic, import
---
Portalを初めて起動すると、PCに入っているほかのランチャーを探し、見つかった起動構成を一覧に表示します。移したいものを選べば、Portalにコピーされます。元のランチャーの起動構成はそのまま残るので、いつでも戻れます。

## 移せるもの

| ランチャー | Portalが読み込むもの |
|---|---|
| Prism Launcher、MultiMC、PolyMC | 起動構成を丸ごと、設定も含めて。 |
| Modrinth App | プロファイル。 |
| CurseForge | アプリのInstancesフォルダーにあるすべての起動構成と、そのModローダー。 |
| Minecraft Launcher | プロファイルがそれぞれ起動構成になります。ワールド、Mod、リソースパック、設定がコピーされます。 |
| GDLauncher、ATLauncher、XMCL | それぞれのアプリのデータフォルダーにある起動構成と、そのMinecraftのバージョンとModローダー。 |
| Technic | インストール済みのパック。パックに入っているバージョンファイルをもとに、Modローダーを設定します。 |

どの起動構成も、Mod、ワールド、リソースパック、シェーダーパック、スクリーンショット、ゲームの設定ごとコピーされます。

## あとからインポートする

インポートはあとからいつでもできます。**Ctrl K**を押して**インポート**と入力し、**ほかのランチャーからインポート**を選びます。ライブラリの**新しい起動構成**からも同じ操作ができます。

## ランチャーが見つからない場合

別のドライブにあるポータブル版のMultiMCなどは、自動では見つからないことがあります。インポート画面で**別のフォルダーを探す**を押し、フォルダーを指定してください。ランチャーのデータフォルダー、起動構成をまとめたフォルダー、1つの起動構成のフォルダーのどれを選んでも、Portalが判別します。

## Prism Launcherのアカウント

Prism Launcherが見つかった場合は、起動構成と一緒にアカウントもコピーできるので、サインインし直す必要がありません。Prism側のアカウントもそのまま残ります。

Prism LauncherやMultiMCから移る場合は、[同じところと新しいところ](/move-from-prism-launcher)もご覧ください。
