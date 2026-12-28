source: 505311d0
title: 从其他启动器搬过来
seo: 把其他启动器的实例搬到 Portal Launcher
section: 从这里开始
description: 把实例连同 Mod、世界和设置复制到 Portal，支持 Prism、CurseForge、Modrinth App、GDLauncher 以及另外六款启动器。
keywords: 导入, 迁移, 换启动器, 转移, 导入实例, prism launcher, multimc, polymc, modrinth app, curseforge app, minecraft launcher, 官方启动器, gdlauncher, atlauncher, xmcl, technic
---
Portal 第一次启动时，会查找你已经装了的启动器，并列出找到的实例。选出你想要的，Portal 就会复制它们。原来的启动器里的实例原封不动，你随时可以换回去。

## 能搬过来什么

| 启动器 | Portal 读取的内容 |
|---|---|
| Prism Launcher、MultiMC、PolyMC | 完整的实例，包括设置。 |
| Modrinth App | 你的实例配置（profile）。 |
| CurseForge | CurseForge 的 Instances 文件夹中的每个实例，以及对应的 Mod 加载器。 |
| Minecraft Launcher | 每个配置都会变成一个实例。世界、Mod、资源包和游戏选项都会一起复制过来。 |
| GDLauncher、ATLauncher、XMCL | 各应用数据文件夹中的实例，以及对应的 Minecraft 版本和 Mod 加载器。 |
| Technic | 已安装的整合包。Mod 加载器按整合包自带的版本文件设置。 |

Mod、世界、资源包、光影包、截图和游戏选项会随每个实例一起过来。

## 以后再导入

你随时可以再导入一次。按 **Ctrl K**，输入 **导入**，然后选择 **从其他启动器导入**。游戏库里的 **新建实例** 下也有同样的选项。

## 如果 Portal 找不到你的启动器

比如放在另一个硬盘上的便携版 MultiMC。在导入界面点 **在其他文件夹中查找**，选中它的文件夹。Portal 会自己判断你选的是启动器的数据文件夹、实例文件夹，还是单个实例。

## Prism Launcher 的账户

Portal 找到 Prism Launcher 时，除了实例，还可以复制你的账户，这样就不用重新登录。Prism 里的账户不受影响。

从 Prism Launcher 或 MultiMC 过来的？看看[哪些一样，哪些是新的](/move-from-prism-launcher)。
