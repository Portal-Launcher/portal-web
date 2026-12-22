source: 99899739
title: 你的年度回顾：游戏统计
seo: Portal Launcher 里的 Minecraft 统计
section: 你的游戏
description: Portal 会保存你在自己的世界和服务器上的哪些游戏记录，怎么在网站上查看你的年度回顾，以及怎么关闭或删除它。
keywords: 统计, 游戏统计, 年度回顾, 年度总结, wrapped, 游戏时长, 玩了多久, 连续天数, 挖掘方块数, 服务器, 追踪, 关闭统计, 删除统计
needs: accounts
---
Portal 会用你的 [Portal 账户](/help/portal-account)记下你的游戏情况，为你展示你在 Minecraft 里的这一年。新账户一开始就是开启的。你随时可以关掉它，或者删除已经保存的内容。

## 会记录什么

- 你什么时候玩、玩了多久，在哪个整合包、哪个 Minecraft 版本和 Mod 加载器里玩，以及这个整合包的 Mod。
- 你电脑的时钟和 UTC 差多少，这样深夜在你那里也算作夜里。不记录你在哪里。
{{^release.asksHelp}}- 一个游戏时段是怎么结束的，包括崩溃。
{{/release.asksHelp}}- 你加入过的公共服务器，以及和你一起玩的好友。
- Minecraft 为你记录的各种计数，比如挖掘的方块数、步行的距离和获得的进度，包括你自己的世界和[服务器上](#on-servers)的。
{{^release.asksHelp}}- 你用了 Portal 的哪些功能，以及你用什么样的电脑玩。{{/release.asksHelp}}

绝不记录世界名称、种子、坐标或聊天内容。

这些你都可以在这个网站上看到。Portal 的管理员也能看到，用来查明某个东西为什么出问题：[隐私页面](/privacy)写明了管理员能看到什么，以及每次查看是如何被记录下来的。

{{#release.asksHelp}}你用了 Portal 的哪些功能、你的电脑是什么样的，以及什么崩溃了，都不在其中。它们属于[帮助改进 Portal](#help-make-portal-better)，那是另外单独的一项选择。

{{/release.asksHelp}}没有网络时玩的游戏时段会先留在你的电脑上，随下一次一起发送。

## 在服务器上

在你电脑上的世界里，Minecraft 会把计数写进一个文件，Portal 在游戏关闭后读取这个文件。在服务器上，计数由服务器保存，所以 Portal 启动游戏时会加上一个它自己的小助手。它支持 Minecraft 1.19 及更新版本上的原版、Fabric、Forge 和 NeoForge。它不是 Mod，也绝不会放进你的 mods 文件夹。

这个助手向服务器索取你的统计数据的方式，和游戏自己的“统计信息”画面一样：在你加入大约一分钟后一次，你待在服务器上期间每 2 小时一次，以及每当你自己打开那个画面时。它不发送任何其他东西，也只和你所在的服务器通信。服务器的回答会保存在实例的文件夹里，在游戏关闭后随你的统计数据一起发送。

暂时还不统计 Realms。

想让某个实例不带这个助手，在那个实例的设置里打开 **不使用 Portal 代理**。统计关闭时，每个实例都不会带它。

## 页面上显示什么

- **Time played**（游戏时长）、**Sessions**（游戏时段）的次数、你的 **Longest sitting**（最长的一次），以及 **Longest streak**（最长连续天数）。
- **Through the year**（全年）：每天一个方格，按玩得少到玩得多深浅不同。
- **When you play**（你什么时候玩）：你在一周中的哪几天、一天中的哪些时段玩得最多。
- **What you played**（你玩了什么），以及 **Minecraft versions**（Minecraft 版本）和 **Mod loaders**（Mod 加载器），各自按时长排列。
- **In the game**（游戏中）：游戏自己的计数器，把你那一年玩过的世界加在一起。

在[你的年度回顾](/stats)打开它。你需要先登录：参见[你的 Portal 账户](/help/portal-account#sign-in-to-the-website)。

## 关闭或开启

- **在启动器里：** **设置**，然后 {{^release.asksHelp}}**Portal 账户**{{/release.asksHelp}}{{#release.asksHelp}}**账户**{{/release.asksHelp}}，然后 **保留我的游戏统计**。
- **在这个网站上：** [你的账户页面](/account)上 **Privacy**（隐私）下的 **Play statistics**（游戏统计），或者[你的年度回顾](/stats)页面底部的按钮。
{{#release.asksStatistics}}- **安装时：** 在安装程序的 **选项** 里关闭 **游戏统计**，或者在完整安装程序的组件页面上取消勾选 **Play statistics**。这样，Portal 第一次登录时就会在你的账户上关闭它，在发送任何东西之前。{{/release.asksStatistics}}

关闭它会停止记录，而且关闭期间，账户服务会拒绝接收任何关于你游戏情况的内容。到目前为止收集到的内容会一直保留，直到你删除它。

在 Portal 2.1.0 之前创建的账户会保留它原来的选择，所以它的统计会保持关闭，直到你把它打开。

{{#release.asksHelp}}## 帮助改进 Portal

Portal 只会在首次设置时问你一次，而且不会替你预先选好。如果你同意，它会发送你多久用一次 Portal 的各项功能、你的电脑是什么样的、每个游戏时段是怎么结束的，以及游戏崩溃时它运行在什么环境上、最后查出是哪个 Mod 的问题。在你同意之前，这些都不会发送。绝不发送文件、日志或聊天内容。

它和你的游戏统计没有关系：两者可以只开其中一个。不开它，你的年度回顾里就看不出哪些游戏时段崩溃过。你随时可以再关掉它：之后不会再发送任何内容，以前发送过的会一直保留，直到你[删除它](#delete-what-was-gathered)。

- **在启动器里：** **设置**，然后 **账户**，然后 **帮助改进 Portal**。
- **在这个网站上：** [你的账户页面](/account)上 **Privacy**（隐私）下的 **Help make Portal better**（帮助改进 Portal）。

在 Portal 开始询问之前就有的账户，两项都沿用原来那一个开关的选择。

{{/release.asksHelp}}## 删除已收集的内容

在[你的年度回顾](/stats)页面底部点 **Delete my statistics**（删除我的统计），或者在启动器的 {{^release.asksHelp}}**Portal 账户**{{/release.asksHelp}}{{#release.asksHelp}}**账户**{{/release.asksHelp}} 设置里点 **移除我的统计**。到目前为止收集到的每一年都会被删除，而且无法撤销。开关决定是否保存新的统计，所以想停止，也要把它关掉。

删除整个账户也会删除你的统计。参见[下载或删除你的账户数据](/help/account-data)。
