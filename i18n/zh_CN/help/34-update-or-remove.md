source: ed330f43
title: 更新或卸载 Portal
seo: 更新或卸载 Portal Launcher
section: 帮助与安全
description: 点一下就能更新 Portal Launcher，自己决定什么时候更新；在 Windows、Mac 或 Linux 上卸载它，也不会丢掉你的 Minecraft 世界。
keywords: 更新, 升级, 新版本, 检查更新, 自动更新, 卸载, 移除, 删除 portal, 重新安装, 重装, 保留世界, 残留文件, mac, appimage, linux, 废纸篓
---
## 更新

Portal 每天检查一次有没有新版本，有的话会告诉你。没有经过你同意，什么都不会安装。更新会替换启动器本身，不动你的实例、设置和账户。

要手动检查，按 **Ctrl K**，输入 **update**，然后选 **检查 Portal 新版本**。它会打开“设置”，你在那里点 **立即检查**。

Portal 多久检查一次，以及获取正式版还是抢先版，都在 **设置** 的 **常规** 下。见[抢先体验新版本](/help/beta-channel)。

{{#release.dmg}}**在 Mac 上，** 有新版本时 Portal 会告诉你，**设置** 的 **常规** 下的 **检查更新** 会下载它的磁盘映像。打开它，再次把 Portal Launcher 拖进 **应用程序**，然后选 **替换**。你的实例都留在原处。

{{/release.dmg}}{{#release.appimage}}**在 Linux 上，** AppImage 会自我更新：Portal 只获取新版本中有变化的部分，写入同一个文件。

{{/release.appimage}}> **如果你用的是 2.0.1 或更早的版本，** 内置的更新程序无法安装 2.0.2 或更新的版本。[下载安装程序]({{release.setup.url}})并运行一次。见[安装 Portal](/help/install)。

## 卸载

打开 Windows 的 **设置**，然后是 **应用**，再然后是 **已安装的应用**。找到 Portal Launcher，选 **卸载**。这会移除程序、它的快捷方式，以及它在已安装应用列表里的条目。

卸载不会动你的数据。你的实例、世界、设置和账户会一直留在 `%APPDATA%\PortalLauncher` 里，直到你自己删除那个文件夹。
{{#release.dmg}}
**在 Mac 上，** 把 Portal Launcher 从 **应用程序** 拖到废纸篓。你的数据会一直留在 `~/Library/Application Support/PortalLauncher` 里，直到你删除那个文件夹。
{{/release.dmg}}{{#release.appimage}}
**在 Linux 上，** 删除 AppImage 以及它的菜单条目 `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`。你的数据会一直留在 `~/.local/share/PortalLauncher` 里，直到你删除那个文件夹。
{{/release.appimage}}
## 保留你的世界

你的实例（连同其中的世界）在 `%APPDATA%\PortalLauncher` 里。删除那个文件夹之前，先把想保留的东西复制出来。一个实例的世界在它的 `saves` 文件夹里。如果你还把实例放在其他文件夹里，**设置** 的 **公共文件夹** 下会列出它们：见[移动你的实例和数据](/help/folders)。

如果你用的是 zip 版而不是安装程序，就没有什么要卸载的：删除你解压出来的文件夹就行。这种情况下，你的数据同样在 `%APPDATA%\PortalLauncher` 里。
