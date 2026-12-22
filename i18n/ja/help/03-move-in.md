source: a853f468
title: ほかのランチャーから引っ越す
seo: ほかのランチャーからPortal Launcherへ起動構成を移す
section: はじめに
description: Prism、CurseForge、Modrinth App、GDLauncherなど10種類のランチャーから、起動構成をMod、ワールド、設定ごとPortalへコピーする方法。
keywords: インポート, 移行, 引っ越し, 乗り換え, 移す, prism launcher, multimc, polymc, modrinth app, curseforge アプリ, minecraft launcher, 公式ランチャー, gdlauncher, atlauncher, xmcl, technic, import
---
Portalは初めて起動したとき、すでにあるランチャーを探し、見つかった起動構成を一覧にします。移したいものを選ぶと、Portalがコピーします。元のランチャーには手を付けずに元のものが残るので、いつでも戻れます。

## 移せるもの

| ランチャー | Portalが読み込むもの |
|---|---|
| Prism Launcher、MultiMC、PolyMC | 起動構成を丸ごと、設定も含めて。 |
| Modrinth App | プロファイル。 |
| CurseForge | アプリのInstancesフォルダーにあるすべての起動構成と、そのModローダー。 |
| Minecraft Launcher | プロファイルがそれぞれ起動構成になります。ワールド、Mod、リソースパック、設定がコピーされます。 |
| GDLauncher、ATLauncher、XMCL | それぞれのアプリのデータフォルダーにある起動構成と、そのMinecraftのバージョンとModローダー。 |
| Technic | インストール済みのパック。パック自体のバージョンファイルをもとにModローダーを用意します。 |

どの起動構成にも、Mod、ワールド、リソースパック、シェーダーパック、スクリーンショット、ゲームの設定が含まれます。

## あとから

インポートはいつでもやり直せます。**Ctrl K**を押して**import**と入力し、**他のランチャーからインポート**を選びます。同じものが、ライブラリの**新しい起動構成**にもあります。

## ランチャーが変わった場所にある場合

たとえば、別のドライブにあるポータブル版のMultiMCなどです。インポート画面で**別のフォルダーを探す**を押し、その場所を指定します。選んだのがランチャーのデータフォルダーか、起動構成のフォルダーか、1つの起動構成かは、Portalが判断します。

## Prism Launcherのアカウント

PortalはPrism Launcherを見つけると、起動構成だけでなくアカウントもコピーするか聞いてくるので、サインインし直す必要がありません。Prismにも元のものが残ります。

Prism LauncherやMultiMCから移ってきましたか？[同じところと新しいところ](/move-from-prism-launcher)
