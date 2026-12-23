source: df35a9cf
title: Portal 装不上或打不开
seo: Portal Launcher 无法安装或打开：解决办法
section: 帮助与安全
description: 当 Windows 或杀毒软件拦住安装程序、启动 Portal 后没有任何反应，或者它的窗口显示不正常时，该怎么办。
keywords: 病毒, 报毒, 杀毒软件, defender, 恶意软件, 木马, 误报, smartscreen, 被拦截, 未知发布者, 打不开, 无法启动, 启动不了, 没反应, 空白窗口, 黑屏, 白屏, vcruntime140.dll, msvcp140.dll, 缺少 dll, 经典窗口, 启动器日志, 闪退, 一打开就关闭, won't open, doesn't start
---
这一页讲的是启动器本身。如果 Portal 能打开，但游戏打不开，参见[修复崩溃](/help/fix-a-crash)。

## Windows 拦住了安装程序

一个蓝色窗口写着 **Windows 已保护你的电脑**。点 **更多信息**，再点 **仍要运行**。

对每个没有代码签名的文件，Windows 都会显示这个，而 Portal 的安装程序还没有签名。这个警告说的是缺少证书，而不是文件里有什么。

## 杀毒软件发出了警告

出于同样的原因，杀毒软件可能会对安装程序或 Portal 的文件发出警告。不要光凭这一页就认定警告是错的。去检查文件：

1. 确认你是从这个网站或 Portal 的 [GitHub 发布页](https://github.com/{{config.repo}}/releases)下载的。
2. 按照[检查你的下载](/help/check-your-download)操作。它能证明这个文件就是从 Portal 的源代码公开构建出来的那一个，而且之后没有人改动过。

如果检查通过，这个文件就是项目发布的那个，你可以在杀毒软件里允许它。如果检查没通过，删掉这个文件，再从这里重新下载。

## 安装程序要求管理员权限

Portal 自己的安装程序不会。它的其中一部分 **Visual Studio Runtime** 会从 Microsoft 下载 Microsoft 的 Visual C++ 运行库，并运行 Microsoft 为它提供的安装程序，那个安装程序可能会要求管理员权限。如果下载失败，Portal 的安装程序会跳过它继续安装。

## Windows 说缺少某个文件

如果启动 Portal 时弹出关于 `VCRUNTIME140.dll` 或 `MSVCP140.dll` 的消息，说明这台电脑上没有 Visual C++ 运行库。可以：

- 再运行一次 Portal 的安装程序，并保持 **Visual Studio Runtime** 选中，或者
- 自己从 Microsoft 安装它，用 [Microsoft 的安装程序](https://aka.ms/vs/17/release/vc_redist.x64.exe)。这和 Portal 的安装程序获取的是同一个文件。

{{#release.dmg}}## 在 Mac 上：提示无法打开

第一次打开时，macOS 会说它无法检查 Portal Launcher 是否含有恶意软件，因为 Portal 还没有经过 Apple 公证。点 **完成**，打开 **系统设置**，再打开 **隐私与安全性**，然后在 Portal Launcher 旁边点 **仍要打开**。在 macOS 13 和 14 上，在 **应用程序** 中按住 Control 键点按这个应用，选择 **打开**。这只需要做一次。参见[安装 Portal](/help/install#on-a-mac)。

{{/release.dmg}}{{#release.appimage}}## 在 Linux 上：AppImage 没有任何反应

确认它被允许作为程序运行（`chmod +x`），然后从终端启动它，看看它说了什么。在一些较旧的发行版上，AppImage 需要 FUSE：安装叫 `fuse` 或 `libfuse2` 的软件包，或者用 `--appimage-extract-and-run` 启动它。参见[安装 Portal](/help/install#on-linux)。

{{/release.appimage}}## 窗口是空白的，或者看起来不对

Portal 有两种窗口：从 2.0 开始的那种，以及之前的经典窗口。如果新窗口在你的电脑上画不出来，Portal 会自动打开经典窗口。

想自己要求打开经典窗口，按 **Windows R**，粘贴下面这行，然后按回车：

```
"%LOCALAPPDATA%\Programs\PortalLauncher\portallauncher.exe" --classic
```

{{#release.dmg}}在 Mac 上，在“终端”里运行：`"/Applications/Portal Launcher.app/Contents/MacOS/portallauncher" --classic`。{{/release.dmg}}{{#release.appimage}}在 Linux 上：`./PortalLauncher-Linux-x86_64.AppImage --classic`。{{/release.appimage}}如果经典窗口能用而新窗口不能，麻烦[告诉我们](/help/get-help)。这是一个值得知道的 bug。

## 提示无法创建数据文件夹

Portal 把你的实例和设置放在 `%APPDATA%\PortalLauncher`，如果建不了这个文件夹，它就无法继续。消息里会写出它尝试的文件夹。确认你的用户账户有权限在那里写入。{{#release.dmg}}在 Mac 上，这个文件夹是 `~/Library/Application Support/PortalLauncher`。{{/release.dmg}}{{#release.appimage}}在 Linux 上，它是 `~/.local/share/PortalLauncher`。{{/release.appimage}}

## 你在用 2.0.1 或更早的版本，更新失败

这些版本内置的更新程序无法安装 2.0.2 或更新的版本。下载安装程序，运行一次。参见[安装 Portal](/help/install)。

## 找到启动器自己的日志

Portal 每次启动都会写一份它自己的日志。它和游戏的日志是分开的。

```
%APPDATA%\PortalLauncher\logs\PortalLauncher-0.log
```

{{#release.dmg}}在 Mac 上，它在 `~/Library/Application Support/PortalLauncher/logs`。{{/release.dmg}}{{#release.appimage}}在 Linux 上，它在 `~/.local/share/PortalLauncher/logs`。{{/release.appimage}}以 `-0` 结尾的文件是最近一次运行，`-1` 到 `-4` 是之前的几次。发给任何人之前先读一遍，因为文件路径里可能有你的用户名。然后[寻求帮助](/help/get-help)，把它附上。

## 重新安装

再运行一次[安装程序]({{release.setup.url}})，会替换启动器的文件。你的实例和设置在另一个文件夹里，不会被动到。
