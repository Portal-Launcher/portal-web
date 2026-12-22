source: 003ba861
title: 检查你的下载
seo: 确认你下载的 Portal Launcher 是真的
section: 帮助与安全
description: 证明你下载的文件是用 Portal 公开的源代码构建的，而且之后没有被改动过。
keywords: 安全吗, 有没有病毒, 病毒, 恶意软件, 杀毒软件, 报毒, smartscreen, 校验和, sha256, 哈希, 校验, 验证, attestation, provenance, 签名, 未签名, 代码签名, 假下载, 安全, 可信, portal 安全吗
---
Portal 的安装程序里有什么，你不必听信任何人的话。每个版本都由 GitHub Actions 公开构建，来自一个你可以阅读的提交，而且其中每个文件都带着一份关于这一点的签名记录，叫作构建来源证明（build provenance attestation）。

“下载”按钮给你的小安装程序 `{{config.installer.name}}` 目前还没有这份记录。它的校验和在[下载页面](/download)上，而且它获取的每样东西，都会先检查再安装。如果你想让自己运行的文件也有这份记录，就下载完整安装程序。

## 用 GitHub CLI

安装 [GitHub CLI](https://cli.github.com)，然后在下载文件所在的文件夹里运行：

```
gh attestation verify {{release.setup.name}} --repo {{config.repo}}
```

它会告诉你构建这个文件的提交和工作流；如果文件不是当初构建出来的那个，它会报错。

## 用校验和

GitHub 在[发布页面]({{release.url}})上为每个文件列出了 SHA-256，两个安装程序的校验和也都在[下载页面](/download)上。在 PowerShell 中，用你手上那个文件的名称：

```
Get-FileHash {{config.installer.name}}
```

{{#release.dmg}}在 Mac 上，打开终端：`shasum -a 256 {{release.dmg.name}}`。{{/release.dmg}}{{#release.appimage}}在 Linux 上：`sha256sum {{release.appimage.name}}`。{{/release.appimage}}得到的结果应该是同样的字母和数字，大小写不影响。校验和能说明文件完整地到了你手上。对于带有来源证明的文件，上面的来源证明是更强的检查，因为它还能说明文件是从哪里来的。

## Windows 的警告

{{^config.signed}}SmartScreen 会对 Portal 的安装程序发出警告，是因为它还没有代码签名。这个警告针对的是缺少证书，而不是文件内容。想知道内容是什么，就靠这个页面上的这些检查。{{/config.signed}}{{#config.signed}}Portal 的 Windows 文件是经过签名的。在文件资源管理器中右键点击文件，选择 **属性**，再打开 **数字签名**，就能看到签名。{{/config.signed}}{{#config.signPath}}

免费代码签名由 [SignPath.io](https://about.signpath.io) 提供，证书由 [SignPath Foundation](https://signpath.org) 颁发。哪些文件经过签名，以及每个版本如何获得批准，都写在[代码签名政策](/code-signing)里。{{/config.signPath}}

## 只从这里下载

从这个网站或它的 [GitHub releases](https://github.com/{{config.repo}}/releases) 下载 Portal。从其他任何地方得到的副本，都无法用这种方式检查。
