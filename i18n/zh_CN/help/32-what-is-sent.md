source: 32f98984
title: Portal 会发送什么，发给谁
seo: Portal Launcher 会发送什么，发给谁
section: 帮助与安全
description: 启动器会连接哪些服务器、各自会收到什么信息、你的好友能看到什么，以及如何关掉可选的部分。
keywords: 隐私, 遥测, 追踪, 数据统计, 数据收集, 网络, 连接地址, 防火墙, 联网地址, 间谍软件, 在线状态, 好友能看到什么, token, 令牌, 密码, cloudflare, 开源, minecraft 启动器 隐私, telemetry
---
Portal 没有广告，也没有第三方统计。{{^accounts}}Portal 不会记录你点了什么，也不会报告给开发者。{{/accounts}}{{#accounts}}没有 [Portal 账户](/help/portal-account)时，Portal 不会记录你做了什么，也不会报告给开发者。有了账户，你的游戏统计会随账户保存，直到你关掉它：[Portal 账户服务](#the-portal-account-service)一节说明了这意味着什么。{{/accounts}}

Portal 确实需要和其他计算机通信才能工作，而且有一类信息会直接分享给别人，不会另外问你：你登录 Modrinth 后，你的 Modrinth 好友能看到 Portal 开着，以及你正在玩的实例的名字。[你的好友能看到什么](#what-your-friends-can-see)一节说明了如何关掉它。

下面的表格列出了启动器会连接的所有地方。

## 只要 Portal 开着

| 谁 | 地址 | 用途 |
|---|---|---|
| Prism Launcher 的服务器 | `meta.prismlauncher.org` | Minecraft、Mod 加载器和 Java 的版本列表。 |
| GitHub | `api.github.com`、`github.com` | 检查 Portal 有没有新版本，并下载它。 |
| Modrinth | `api.modrinth.com`、`cdn.modrinth.com` | 搜索和下载 Mod 与整合包，并询问你的哪些 Mod 有更新。 |
| CurseForge | `api.curseforge.com`、`edge.forgecdn.net`、`mediafilez.forgecdn.net` | 同上，针对 CurseForge。 |
{{#accounts}}| Portal | `api.portallauncher.com` | 你打开“发现”时，获取当天的首页。所有人拿到的都是同一份列表。启动器不会说明是谁在请求。 |
{{/accounts}}| 项目图片所在的网站 | 任何地址 | “发现”里的项目页面会显示作者写的介绍。介绍里的图片从作者存放的网站加载，视频来自 YouTube 或 Vimeo。 |

检查更新时，Modrinth 和 CurseForge 会知道你有哪些 Mod 文件。你可以在 **设置** 的 **Mod 和整合包** 下关掉启动时的检查，在 **常规** 下关掉 Portal 自身的更新检查。

## 登录和游戏时

| 谁 | 地址 | 用途 |
|---|---|---|
| Microsoft | `login.microsoftonline.com`、`user.auth.xboxlive.com`、`xsts.auth.xboxlive.com` | 登录。你在浏览器里打开 `microsoft.com/link` 输入代码。 |
| Mojang | `api.minecraftservices.com`、`sessionserver.mojang.com`、`textures.minecraft.net` | 确认这个账户拥有游戏，获取你的玩家名、皮肤和披风，以及你的 Minecraft 档案的创建日期。当你按名称查找某个玩家或打开对方的个人资料时：对方的 Minecraft ID、名称、皮肤和披风。 |
| Mojang | `piston-meta.mojang.com`、`resources.download.minecraft.net`、`libraries.minecraft.net`、`s3.amazonaws.com` | 下载游戏及其所需的 Java。最后一个地址存放着很老版本的声音和语言文件。 |
| 版本列表里写明的下载服务器 | 各不相同 | Mod 加载器从各自开发者的服务器下载。你自己从 Eclipse Temurin 或 Azul Zulu 选择的 Java 也是如此。 |
| Prism Launcher 的服务器 | `files.prismlauncher.org` | 旧的 Forge 库，仅用于 Minecraft 1.5.2 及更早版本。 |
| 你服务器列表里的服务器 | 它们各自的地址 | 显示它们是否在线，和游戏本身的做法一样。 |

Minecraft 运行起来之后，游戏和它的 Mod 会自己建立连接，比如连到你加入的服务器。那些连接与 Portal 无关。

## 只在用到相应功能时

| 谁 | 地址 | 什么时候 |
|---|---|---|
| Modrinth | `api.modrinth.com`、`shared-instances.modrinth.com` | 如果你登录了 Modrinth：你的好友列表、一条用来显示谁在线的实时连接，以及共享整合包。 |
| 整合包文件里列出的地址 | 通常是 `cdn.modrinth.com` | `.mrpack` 文件会写明其中每个文件从哪里下载。不是来自 Modrinth 的整合包文件可能会写其他地址。 |
| 日志分享网站 | `api.mclo.gs`，除非你选了别的 | 只在你点了日志的 **上传**，并且 Portal 问过你之后。**设置** 的 **网络** 下可以把它换成 0x0.st、hst.sh 或 paste.gg。 |
| 你提供的地址 | 那个地址 | 当你通过链接添加皮肤，或通过链接创建实例时。 |
| Modrinth | `api.modrinth.com` | 如果某个实例开着[运行加速](/help/runtime-boost)：询问哪些性能 Mod 适合，并下载它们。 |
| Discord，在你自己的电脑上 | 没有地址 | 只在你打开 **在 Discord 上显示我正在游戏** 时。Portal 与你电脑上的 Discord 应用通信，而不是与 Discord 的服务器通信。 |
{{#config.googleDrive}}| Google | `accounts.google.com`、`oauth2.googleapis.com`、`www.googleapis.com` | 如果你连接了 Google Drive：用于登录，以及在那里存放你共享的世界。你从好友的 Google Drive 获取共享的世界时也会连接。 |
{{/config.googleDrive}}| Mojang | `launchercontent.mojang.com` | 首次设置期间：最新 Minecraft 版本的图片，来自 Mojang 的更新日志。 |
| Microsoft | `aka.ms` | 设置期间，如果选中了 **Visual Studio Runtime**：安装程序会下载 Microsoft 的 Visual C++ 运行库。 |

[经典窗口](/help/find-your-way#the-classic-window)有几个主窗口没有的功能。如果你在那里使用它们，Portal 还会连接 Imgur（`api.imgur.com`）来上传截图，以及 Feed The Beast、ATLauncher 和 Technic（`api.feed-the-beast.com`、`dist.creeper.host`、`api.atlauncher.com`、`download.nodecdn.net`、`api.technicpack.net`）来浏览和安装它们的整合包。

## 你的好友能看到什么

登录 Modrinth 之后才会这样。没有登录的话，谁都看不到任何信息。

- **Portal 开着。** 只要你处于登录状态，就一直可见。
- **你正在玩的实例的名字。** 默认开启。在 **设置** 的 **分享与隐私** 下关掉 **我在玩什么**。之后好友只能看到你在线。

如果完全不想被看到，就退出 Modrinth 登录，在“好友”页面或 **设置** 的 **账户** 下都可以。

## Portal 往游戏里加了什么

你开始游戏时，Portal 会给 Minecraft 附带一个自己的辅助程序。它会读取多人游戏里的玩家列表，好让“好友”页面显示你遇到过的人。它只在你的电脑上读取，不会自己建立任何连接。{{#accounts}}

在你的游戏统计开着时，另一个辅助程序会向你正在玩的服务器请求你的统计数据，方式和游戏自己的“统计信息”界面一样：加入后大约一分钟请求一次，之后每 2 小时一次。它只和那台服务器通信。见[游戏统计](/help/play-statistics#on-servers)。{{/accounts}}

## 你的 Microsoft 账户

Portal 永远看不到你的密码。你在浏览器里 Microsoft 官方页面上登录，然后 Microsoft 交给 Portal 一个令牌（token）。令牌保存在你的电脑上，在启动器的数据文件夹里。

## 你的 Modrinth 账户

同样在浏览器里登录。令牌保存在数据文件夹的 `portallauncher.cfg` 中，只会发送给 Modrinth 自己的服务器。

## 更改 Portal 连接的服务器

**设置** 的 **网络** 下有代理设置，还可以更改版本列表服务器、游戏资源服务器，以及日志上传到哪里。除非你清楚自己为什么要改，否则别动这些服务器地址。
{{#accounts}}

## Portal 账户服务

你的 [Portal 账户](/help/portal-account)由 Portal 自己的服务保存，地址是 `api.portallauncher.com`，运行在 Cloudflare 上。下面是它会收到和保存的内容。

| 内容 | 详细说明 |
|---|---|
| 你是谁 | 你的 Minecraft ID 和名字。没有密码，也没有邮箱地址。在启动器里，你的 Microsoft 和 Minecraft 登录信息永远不会发给 Portal。如果你在网站上用 Microsoft 登录，Microsoft 会给 Portal 一份只能用于 Xbox Live 的登录凭据。Portal 只用它一次，用来得知你的 Minecraft ID，并且不会保存它。 |
| 每日上报 | 启动器每天报告一次它运行在哪个操作系统上、是哪个 Portal 版本。Portal 只从中保留不带名字的每日总数：活跃账户和新账户、操作系统和启动器版本。如果你{{^release.asksHelp}}保留游戏统计{{/release.asksHelp}}{{#release.asksHelp}}打开了“帮助改进 Portal”{{/release.asksHelp}}，你的 Portal 版本和你连接时所在的国家也会和它们一起保存。 |
| 已登录的设备 | 启动器给每台设备起的名字，以及它上次使用的时间。登录令牌只以哈希值的形式存储。不存储 IP 地址。 |
| 好友 | 你的好友、好友请求和屏蔽列表。邀请保留 30 分钟，加入整合包的邀请保留 7 天。 |
| 好友能看到什么 | 你是否在线、你在玩什么，除非你关掉 **向好友显示我在做什么**。 |
| 开放的世界 | 有世界开着，以及谁正在加入，只在世界开着期间保存。Portal 不保存世界的地址，游戏本身也不经过 Portal。 |
{{#config.sharedWorlds}}| 共享世界 | 它的名称和 Minecraft 版本、谁可以加入或当房主、谁正在使用它，以及最近 200 次存档分别是谁在什么时候保存的。哪些电脑上有副本，用随机词代表。从不包括世界本身。见[共享世界](/help/shared-worlds)。 |
{{/config.sharedWorlds}}| 你同步的内容 | 你选择在多台电脑之间保持一致的设置和列表。 |
| Modrinth | 如果你连接了它：你的 Modrinth ID 和名字。登录凭据只用一次，用来向 Modrinth 确认账户属于谁，不会保存。如果你申请“创作者”徽章，Portal 会查看你在那里发布的、所有人都能看到的内容，以及它们被下载了多少次。 |
| 评价 | 你的回答、你写的文字、谁可以看、你当时玩了多久以及玩的是哪个版本。没有人能看到的回答也会保存，因为它计入评分。你把哪些评价标为有帮助或举报了，会保存下来，但不会给别人看。 |
| 你关注的创作者 | 保存这份名单，让你的所有电脑上都一样。 |
| 你的个人资料 | 你写的内容（简介、你的昵称、人称代词、所在地）、谁可以看到每个部分、你的[徽章](/help/badges)以及你展示了其中哪些、Portal 见过的名称、披风和皮肤、你的 Minecraft 档案的创建日期（由启动器向 Minecraft 询问），以及一份给好友看的摘要：每一年的累计时长、你做得最多的事，以及你玩得最多的整合包。你第一次做到某件事的日期，比如第一次找到钻石，会一起保存，但不会显示在你的个人资料上。这份摘要最多每三天发送一次，只在别人可以看到你的页面时才发送，而且从不说明你离开了多久。见[你的个人资料](/help/your-profile)。 |
| 你连接的账户 | 用于你的个人资料，只有在你连接时才有：网站、你在那里的名称，以及网站用来识别你的编号。如果你连接 Discord，还包括你在那里关联并经过验证的账户。登录凭据只用一次，用来确认账户属于谁，不会保存。对于 Twitch 和 Bluesky，Portal 还会询问网站该账户是否已认证：在你连接时询问一次，之后大约每周一次。 |
| 你的累计记录 | 在游戏统计开着期间保存，即使你什么都不同步也一样：你每个月和每个实例的时长、每个世界的时长和计数、你的首次达成，以及每台电脑的两项合计：你在键盘前多久、离开了多久。它让你的累计时长在多台电脑之间保持准确。其他玩家都看不到它，你删除统计时它也会一起删除。 |
| 你个人资料上的皮肤 | 你从哪天起穿哪款皮肤，以及你自己添加的以前的皮肤。除了你隐藏的，所有人都能看到。Portal 只保存 Mojang 给那张图片起的名称，从不保存图片本身。 |
| 留言 | 你写的留言和你个人资料上的留言，连同日期和写的人。 |
{{#config.messages}}| 发给好友的消息 | 只在消息等待时保存：等不在线的好友，最多 30 天；或者等你自己的电脑，如果你是在网站上写的。聊天内容保存在你和好友的电脑上。如果你举报了消息：你选中的那几条。 |
{{/config.messages}}| 关注 | 你关注了谁，以及谁关注了你。 |
| 你查看的玩家 | 你登录后打开任何 Minecraft 玩家的个人资料时，Portal 会获取该玩家由 Mojang 签名的名称、皮肤和披风，用来保存变更历史。不会记录是谁查看的。你自己的历史属于你的个人资料。除了你隐藏的名称和皮肤，所有人都能看到。 |
| 举报 | 如果你举报了某人写的内容或一款皮肤：举报的是什么、为什么举报，以及举报的人是你。对方不会收到通知。 |
{{^release.asksHelp}}| 游戏统计 | 新账户默认开启，直到你把它关掉：每次游玩的时间和时长、整合包及其 Mod、它是怎么结束的、你加入过的公共服务器和一起玩的好友、Minecraft 自己对你的世界和服务器的计数、你使用了 Portal 的哪些功能，以及你的电脑配置。还有游戏启动花了多久、分配了多少内存和哪个 Java、你截了多少张图，以及当时还有多少其他人在玩。每个实例的：Minecraft 版本、加载器、Mod、资源包和光影包的数量，以及启用的光影。崩溃时的：退出代码、崩溃报告指认的 Mod，以及“修复”是否奏效。从不包括世界名称、种子、坐标或聊天内容。见[游戏统计](/help/play-statistics)。 |
{{/release.asksHelp}}{{#release.asksHelp}}| 游戏统计 | 新账户默认开启，直到你把它关掉：每次游玩的时间和时长、整合包及其 Mod、你加入过的公共服务器和一起玩的好友，以及 Minecraft 自己对你的世界和服务器的计数。还有游戏启动花了多久、你截了多少张图。每个实例的：Minecraft 版本、加载器、Mod、资源包和光影包的数量，以及启用的光影。从不包括世界名称、种子、坐标或聊天内容。见[游戏统计](/help/play-statistics)。 |
| “帮助改进 Portal”发送的内容 | {{^release.helpsFromStart}}只有在你同意之后才有，在首次设置时或在“设置”里：{{/release.helpsFromStart}}{{#release.helpsFromStart}}默认开启，你可以在首次设置时或在“设置”里关掉：{{/release.helpsFromStart}}你每天使用 Portal 各项功能的次数、你的电脑配置（处理器和显卡的型号、游戏用的是哪块显卡、系统、内存、处理器核心数、屏幕，以及分配给游戏的内存和 Java）、你第一次有了实例、第一次点“开始游戏”和第一次看到游戏启动起来分别是什么时候，或者是什么让你没走到那一步、每次启动游戏的情况和花了多久、你玩的时候电脑或 Portal 有没有中途关掉、服务器上的计数有没有统计到、每次游戏是怎么结束的；崩溃时还有：发生的时间、Minecraft 版本、加载器、退出代码、崩溃报告指认的 Mod，以及“修复”是否奏效。{{#release.helpsFromStart}}它还会发送帧率、游戏有多少个 Mod、是哪种崩溃、你在“发现”的哪个位置安装了内容、搜索没有结果的次数（绝不包含你搜索的内容），以及哪些安装、更新、导入、登录和加入好友的尝试失败了、原因是什么。在你保留游戏统计期间，还包括每次启动的是哪个整合包。启动器还会获取一份整合包启动用时的列表，所有人拿到的都一样，用来显示在你的用时旁边。{{/release.helpsFromStart}}电脑配置信息在你登录时和有变化时发送。型号可以单独关掉。在 Portal 开始询问之前就有的账户，以前这一项和统计共用一个开关：如果它当时是打开的，就算作你已经同意。从不包括文件、日志或聊天内容，也从不包括序列号或你电脑的名称。 |
{{/release.asksHelp}}

互相加入对方世界的好友是直接连接的，所以能看到彼此的 IP 地址。如果无法直接连接，启动器可能会通过 Cloudflare 运营的中继服务器连接。

Portal 只有一位管理员，就是开发它的人。管理员能看到名字、谁在线、在玩什么、哪些世界开着、每位玩家的统计，以及他们通过“帮助改进 Portal”发送的内容。搜索某个人、打开其账户、查看其统计，每一项都会记录到日志中。

所有这些你都能查看、下载和删除。见[下载或删除你的账户数据](/help/account-data)。
{{/accounts}}

## 这个网站

这个网站通过托管方 Vercel 统计访问量，不使用 Cookie。它的字体、图片和声音都来自网站本身。你选的颜色和主题只保存在你自己的浏览器里。{{#accounts}}如果你在网站上登录，它会为这次登录保存一个 Cookie，页面自己的脚本无法读取它；如果你选择了语言，还会再保存一个记录语言的 Cookie。{{/accounts}}{{^accounts}}它唯一的 Cookie 保存你选择的语言，而且只在你选择了语言时才有。{{/accounts}}更多内容见[隐私页面](/privacy)。

## 阅读代码

Portal 是开源软件，采用 GPL-3.0 许可证。以上所有内容都可以在[源代码](https://github.com/{{config.repo}})中核实。
