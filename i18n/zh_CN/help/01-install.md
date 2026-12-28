source: 89aee778
title: 安装 Portal
seo: 如何在 Windows、Mac 和 Linux 上安装 Portal
section: 从这里开始
description: 在 Windows、macOS 或 Linux 上安装 Portal Launcher：怎么下载、怎么处理首次运行时的警告、怎么登录 Minecraft，以及怎么开始玩第一个整合包。
keywords: 下载, 安装, 安装程序, 安装包, smartscreen, windows 已保护你的电脑, 仍要运行, 管理员, 管理员权限, zip, 绿色版, 第一次启动, 文件在哪里, appdata, 游戏统计, 选项, 2.0.1, mac, macos, dmg, 仍要打开, gatekeeper, 无法打开, 无法验证开发者, linux, appimage, chmod, steam deck, fuse
---
Portal 可以在 Windows 10 和 Windows 11{{#release.dmg}}、macOS 13 或更新版本{{/release.dmg}}{{#release.appimage}}以及 Linux{{/release.appimage}} 上运行，而且是免费的。Windows 安装程序以你当前的用户身份运行，不需要管理员权限，Portal 会装在你自己的用户文件夹里。{{#release.dmg}}Mac 用户参见[在 Mac 上](#on-a-mac)。{{/release.dmg}}{{#release.appimage}}Linux 用户参见[在 Linux 上](#on-linux)。{{/release.appimage}}

## 下载并运行

1. [下载安装程序]({{release.web}})。它很小，安装时会下载最新的 Portal。想要一个包含全部内容的文件，就下载[完整安装程序]({{release.setup.url}})（{{release.setupSize}}）。
2. 打开这个文件。{{^config.signed}}Windows 可能会显示一个蓝色窗口，写着 **Windows 已保护你的电脑**。点 **更多信息**，再点 **仍要运行**。{{/config.signed}}
3. 点 **安装 Portal**，或者先点 **选项**。在选项里可以选择别的文件夹或版本{{^release.asksStatistics}}，以及添加桌面快捷方式{{/release.asksStatistics}}{{#release.asksStatistics}}、添加桌面快捷方式，以及关闭 **游戏统计**（由 Portal 账户保存，用在你的个人资料里）{{/release.asksStatistics}}。无论改不改选项，安装程序都会把 Portal 设为打开 `modrinth://` 和 `curseforge://` 链接的应用。
4. 装好后，Portal 就在你的“开始”菜单里。

{{^config.signed}}> **为什么会有警告？** Portal 的安装程序还没有代码签名，而 Windows 会对每个未签名的文件发出警告。不想光听我们说，想自己核实，就参见[检查下载的文件](/help/check-your-download)。{{#config.signPath}}以后怎么签名，写在[代码签名政策](/code-signing)里。{{/config.signPath}}

{{/config.signed}}> **完整安装程序的组件页面上也有这些选项。** **Visual Studio Runtime** 和 **Start Menu Shortcut** 已经选中{{#release.asksStatistics}}，**Play statistics** 也是{{/release.asksStatistics}}。默认关闭的 **Shell Association** 会把 Portal 加到整合包文件的 **打开方式** 里。**Visual Studio Runtime** 这一项会从 Microsoft 下载 Microsoft 的 Visual C++ 运行库，并运行 Microsoft 自己的安装程序，后者可能会请求管理员权限。完整安装程序的其他部分都不需要。

{{#release.dmg}}## 在 Mac 上

Portal 可以在 macOS 13 Ventura 或更新版本上运行，支持搭载 Apple 芯片的 Mac 和 Intel Mac。两种 Mac 用的是同一个应用。

1. [下载磁盘映像]({{release.dmg.url}})（{{release.dmgSize}}）并打开它。
2. 把 **Portal Launcher** 拖进 **应用程序**。
3. 从 **应用程序** 打开 Portal。第一次打开时，macOS 会提示无法确认 Portal 不含恶意软件，因为 Portal 还没有经过 Apple 公证。点 **完成**。
4. 打开 **系统设置**，再打开 **隐私与安全性**。在靠近底部的位置找到关于 Portal Launcher 的那一行，点旁边的 **仍要打开**，然后用密码或触控 ID 确认。之后 Portal 就能像其他应用一样直接打开。

在 macOS 13 和 14 上有个更快的办法：在 **应用程序** 中按住 Control 键点按 Portal Launcher，选择 **打开**，再点一次 **打开**。

> **为什么会有警告？** 应用要先用付费的 Apple 开发者账户签名，再送交 Apple 检查，打开时才不会有警告。Portal 的 Mac 版还没有走这一步。不想光听我们说，想自己核实，就参见[检查下载的文件](/help/check-your-download)。

{{/release.dmg}}{{#release.appimage}}## 在 Linux 上

Linux 版 Portal 是一个 AppImage，适用于 64 位 x86 电脑，包括 Steam Deck。需要的东西它都自带了，在大多数发行版上不用另外安装什么就能运行。

1. [下载 AppImage]({{release.appimage.url}})（{{release.appimageSize}}）。
2. 允许这个文件作为程序运行：在文件管理器中打开它的 **属性**，打开 **允许作为程序执行文件**（不同桌面环境的说法不一样），或者在终端里运行 `chmod +x {{release.appimage.name}}`。
3. 打开这个文件。第一次打开时，Portal 会把自己连同图标加到应用程序菜单里；如果还没有别的应用负责打开 `modrinth://` 和 `curseforge://` 链接，就由 Portal 来打开。文件放在哪里都行：移动之后，菜单项会跟着更新；有新版本时，Portal 更新的也是这个文件。

如果你用 AppImageLauncher 或 Gear Lever，菜单项会由它们来建，Portal 不会去动它们的菜单项。想把 Portal 从菜单中去掉，删除 `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop` 即可，Portal 不会再把它加回来。

如果启动不了，就从终端启动，看看原因。在一些较旧的发行版上，AppImage 需要 FUSE：安装你的发行版中叫 `fuse` 或 `libfuse2` 的软件包，或者用 `--appimage-extract-and-run` 运行它。

{{/release.appimage}}## 第一次启动

![设置向导的第一个画面，一角是语言选择，另一角是“跳过设置向导”，中间是“穿过传送门”按钮。](setup)

第一次打开时，Portal 会问你几件事：

- **你的 Minecraft 账户。** Portal 会显示一个简短的代码，你在浏览器中打开的 Microsoft 官方页面上输入它，就能登录。Portal 永远看不到你的密码。这一步可以以后再做，但要登录一个拥有 Minecraft: Java Edition 的账户，游戏才能启动。参见 [Minecraft 账户](/help/minecraft-accounts)。
- **你已有的实例。** 如果装了别的启动器，Portal 可以把其中的实例复制过来。参见[从其他启动器搬过来](/help/move-in)。
- **外观。** 深色、浅色或跟随 Windows，再选一种强调色。两者以后都可以在设置中更改。
- **性能。** Portal 会根据你电脑的配置设置内存和 Java。觉得哪里不合适，改掉就行。
- **你的第一个实例。** 选纯净的 Minecraft 或一个热门整合包，也可以跳过。

## 文件放在哪里

| 内容 | 位置 |
|---|---|
| 启动器 | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| 你的实例、世界、设置和账户 | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| 在 Mac 上：你的实例、世界、设置和账户 | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| 在 Linux 上：你的实例、世界、设置和账户 | `~/.local/share/PortalLauncher` |
{{/release.appimage}}
在 Windows 上，把上面任意一个路径粘贴到文件资源管理器的地址栏里，就能打开。想把实例放在另一个硬盘上，参见[移动你的实例和数据](/help/folders)。

## 不用安装程序

也可以[下载 zip]({{release.zip.url}})，解压到任意位置，然后运行 `portallauncher.exe`。这样不会在“开始”菜单里添加任何东西。你的实例和设置仍然会放到 `%APPDATA%\PortalLauncher`，和用安装程序时一样。

## 从 2.0.1 或更早的版本升级

这些版本内置的更新程序无法安装 2.0.2 或更新的版本，因为启动器的文件改了名字。下载上面的安装程序，运行一次。它会替换旧版本，第一次启动时可以把你的实例和账户从旧文件夹搬过来。旧文件夹会保持原样。
