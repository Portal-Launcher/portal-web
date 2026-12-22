source: 6d304df0
title: 移动你的实例和数据
seo: 把 Portal Launcher 的数据移到另一个硬盘
section: 个性化
description: 把实例放到另一个硬盘上，找到 Portal 存放所有东西的地方，以及让 Portal 带着它的数据一起运行。
keywords: 移动实例, 换盘, 另一个硬盘, d 盘, 第二块硬盘, 移动硬盘, u 盘, usb, 实例文件夹, 数据文件夹, appdata, 我的文件在哪, 便携版, 绿色版, portable, portable.txt, 更改位置, c 盘满了, onedrive
---
Portal 保存两类东西：启动器本身，以及你的数据。你的数据包括你的实例（连同里面的世界和 Mod），还有你的设置和账户。

| 什么 | 一开始在哪里 |
|---|---|
| 启动器 | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| 你的数据 | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Mac 上：启动器 | `/Applications/Portal Launcher.app` |
| Mac 上：你的数据 | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Linux 上：启动器 | AppImage，你放在哪里就在哪里 |
| Linux 上：你的数据 | `~/.local/share/PortalLauncher` |
{{/release.appimage}}| 你的实例 | 数据里的 `instances` 文件夹 |

在 Windows 上，把路径粘贴到文件资源管理器的地址栏里就能打开它。{{#release.dmg}}在 Mac 上，在访达里按 **Shift Command G**，然后粘贴。{{/release.dmg}}实例菜单里的 **打开文件夹** 会直接打开那个实例。

## 把实例放到另一个硬盘上

实例是占空间最大的部分，而 Portal 可以从不止一个地方读取它们。

1. 打开 **设置**，然后打开 **公共文件夹**。
2. 在 **实例文件夹** 旁边，点 **添加文件夹**，选一个在另一个硬盘上的文件夹。
3. 在新文件夹上选 **设为默认**。从现在起，新实例都会放到那里。

你添加的文件夹里已经有的实例，会出现在你的游戏库里。

## 移动已有的实例

Portal 没有专门的按钮来做这件事。一个实例就是一个文件夹，里面有一份 Minecraft，所以移动文件夹就行：

1. 关掉 Portal。
2. 在文件资源管理器里，把这个实例的文件夹从旧的实例文件夹移到新的实例文件夹里。
3. 启动 Portal。这个实例照常出现在你的游戏库里。

两个文件夹都必须在 **实例文件夹** 列表里。如果你不想手动移动文件夹，就把实例[导出](/help/export-and-import)为 **Portal zip**，把新文件夹设为默认后再导入。

> 和其他实例不在同一个硬盘上的实例，会保留各自完整的 Mod 副本而不是共用，所以会占更多空间。放在 OneDrive 里的文件夹也是一样。见[磁盘空间](/help/disk-space)。

## 没插上的硬盘

如果 Portal 访问不到某个实例文件夹，它会在 **设置** 的 **公共文件夹** 下告诉你。插上硬盘，它的实例就回来了。这期间什么都不会丢。

## 从列表中移除文件夹

列表里的每个文件夹都可以从 Portal 中移除。它的实例会从你的游戏库里消失，文件仍留在磁盘上。

## 其他文件夹

同一个页面还设置了另外几样东西放在哪里：

| 文件夹 | 里面有什么 |
|---|---|
| **Mod 文件夹** | 存放 Mod 文件的公共位置。当某个 Mod [需要手动下载](/help/download-by-hand)时，Portal 会在这里找。 |
| **图标文件夹** | 你自己添加的实例图标。 |
| **Java 文件夹** | Portal 下载的各个 Java 版本。 |
| **皮肤文件夹** | 你衣橱里的皮肤。 |

不以盘符开头（在 Mac 或 Linux 上是不以 `/` 开头）的路径，位于 Portal 的数据文件夹里。

## 移动全部数据，或把 Portal 装在移动硬盘上

Portal 每次启动时都会决定数据放在哪里。它采用下面第一条适用的：

1. 在命令行中指定的文件夹：`portallauncher.exe --dir D:\PortalData`
2. 环境变量 `PORTALLAUNCHER_DATA_DIR` 中指定的文件夹。
3. `portallauncher.exe` 旁边一个名为 `UserData` 的文件夹。
4. 启动器自己的文件夹，如果 `portallauncher.exe` 旁边有一个名为 `portable.txt` 的文件。
5. `%APPDATA%\PortalLauncher`{{#release.dmg}}，在 Mac 上是 `~/Library/Application Support/PortalLauncher`{{/release.dmg}}{{#release.appimage}}，在 Linux 上是 `~/.local/share/PortalLauncher`{{/release.appimage}}。

{{#release.dmg}}在 Mac 上只有前两条适用。{{/release.dmg}}{{#release.appimage}}在 Linux 上，AppImage 以同样的方式接受 `--dir` 和环境变量：`PortalLauncher-Linux-x86_64.AppImage --dir ~/PortalData`。{{/release.appimage}}

要把 Portal 装在移动硬盘上随身带着，[下载 zip 版](/download)，解压到移动硬盘上，并在第一次启动之前，在 `portallauncher.exe` 旁边新建一个名为 `portable.txt` 的空文件。之后 Portal 写入的所有内容都会留在那个文件夹里。

要移动已有的数据，先关掉 Portal，把 `%APPDATA%\PortalLauncher` 里的内容复制到新位置，然后用上面的某种方式启动 Portal。在新位置看到你的实例之前，先保留旧文件夹。

## 删除任何东西之前

你的世界在你的实例里。[世界和备份](/help/worlds-and-backups)说明了它们在哪里，[更新或卸载 Portal](/help/update-or-remove)说明了卸载后会留下什么。
