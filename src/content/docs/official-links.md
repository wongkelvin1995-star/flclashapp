---
path: /official-links/
title: FLClash 官方项目入口与下载来源核对（GitHub 仓库与发布页）
h1: FLClash 官方项目入口与下载来源核对
description: 汇总 FLClash 上游项目的真实入口：GitHub 仓库 concord-net/FlClash、发布页、项目主页、Issues 与 Telegram 频道，说明仓库迁移与旧地址跳转，并给出辨别非官方下载站的方法。本站不是官网。
section: official
navLabel: 官方资源
priority: P0
primaryKeyword: FLClash 官网
secondaryKeywords: [flclash GitHub, flclash 官方仓库, flclash官方下载]
platforms: 不限
appliesTo: 以 2026-12-24 核验的上游仓库与 README 为准
goal: 找到并确认 FLClash 上游项目的真实地址，分清官方渠道与第三方站点
published: 2026-12-24
updated: 2026-12-24
article: false
order: 5
sources:
  - label: GitHub 仓库 concord-net/FlClash
    url: https://github.com/concord-net/FlClash
    note: 仓库归属、协议（GPL-3.0）与仓库登记的项目主页
  - label: 上游中文 README
    url: https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md
    note: 官网、下载、F-Droid、Homebrew、Telegram 与 Issues 等入口
  - label: GitHub REST API · 仓库信息
    url: https://api.github.com/repos/chen08209/FlClash
    note: 旧地址解析结果（核验时返回 concord-net/FlClash）
related:
  - /download/
  - /guide/verify-download/
  - /versions/
  - /about/
---

**先说明身份：本站（flclashapp.blog）不是 FLClash 的官方网站。** 我们是独立维护的中文资料站，不开发、不发布、也不托管这款软件。这一页的用途，是把上游项目真正的入口列清楚，方便你直接前往并自行核对。

## 上游项目的官方入口

以下地址均取自上游仓库及其 README，核验日期为 2026-12-24：

| 入口 | 地址 | 用途 |
| --- | --- | --- |
| GitHub 仓库 | [github.com/concord-net/FlClash](https://github.com/concord-net/FlClash) | 源代码、README、项目动态 |
| 发布页 | [github.com/concord-net/FlClash/releases](https://github.com/concord-net/FlClash/releases) | 所有版本的安装包与发布说明 |
| 最新稳定版 | [github.com/concord-net/FlClash/releases/latest](https://github.com/concord-net/FlClash/releases/latest) | 始终指向最新的正式版 |
| 项目主页 | [concord-net.github.io/FlClash/zh](https://concord-net.github.io/FlClash/zh) | 上游的介绍页与下载选择器 |
| 问题反馈 | [github.com/concord-net/FlClash/issues](https://github.com/concord-net/FlClash/issues) | Bug 与功能建议 |
| 更新日志 | [CHANGELOG.md](https://github.com/concord-net/FlClash/blob/main/CHANGELOG.md) | 各版本改动的完整记录 |
| Telegram 频道 | [t.me/FlClash](https://t.me/FlClash) | 上游的更新通知与讨论 |
| 内核仓库 | [github.com/concord-net/concord](https://github.com/concord-net/concord) | Concord 内核的源代码与文档 |

另有两个安装渠道，地址与用法请直接从上游 README 获取：

- **F-Droid 仓库**：上游自建的仓库，需要在 F-Droid 客户端里手动添加。见 [Android 下载页](/download/android/)。
- **Homebrew**：macOS 上通过 `brew tap chen08209/tap` 安装。见 [macOS 下载页](/download/macos/)。

## 仓库迁移：为什么有两个地址

FLClash 的仓库原先位于 `github.com/chen08209/FlClash`，现在位于 `github.com/concord-net/FlClash`。旧地址会被 GitHub 自动跳转到新地址，所以两个链接最终打开的是同一个仓库。

本站核验的方法是请求 GitHub 接口中旧地址对应的仓库信息，返回的仓库全名为 `concord-net/FlClash`。你也可以自己验证：在浏览器里打开旧地址，观察地址栏是否变成新地址。

需要注意的是，一些周边资源仍沿用旧账号名，这是正常的：例如 Homebrew 的 tap 名称 `chen08209/tap`，以及 F-Droid 仓库所在的 `chen08209.github.io`。判断它们是否可信的依据是**上游 README 里是否这样写**，而不是名字里有没有 `concord-net`。

## 一个容易混淆的点：内核描述

GitHub 仓库页面顶部的一句话简介目前仍写着“based on ClashMeta”，而 README 正文写的是“基于 Concord 内核”。以 README 和发布说明为准：v0.9.6 起内核已更换为 Concord，v0.9.5 及更早版本才是 Clash.Meta（mihomo）。详见[版本记录](/versions/)。

## 如何辨别非官方的下载站

搜索“FLClash 官网”时，结果里有很多带有“官网”“官方下载”字样的站点。判断方法其实很简单：

1. **看域名。** 上游项目没有独立域名，它的主页托管在 `concord-net.github.io`，安装包在 `github.com`。除此之外的域名（包括本站）都不是官方网站。
2. **看下载链接指向哪里。** 把鼠标悬停在下载按钮上，查看实际地址。指向 `github.com/concord-net/FlClash/releases/download/...` 的是上游文件；指向网盘、对象存储或站点自身路径的，是被转存或重新打包的文件。
3. **看版本号是否对得上。** 打开上游的“最新稳定版”入口，对比站点上写的版本。停留在很旧版本的站点，内容多半无人维护。
4. **看有没有不存在的东西。** 上游没有 iOS 版，也没有“官方订阅”或“官方节点”。声称提供这些的站点不可信。见 [FLClash 有 iOS 版本吗](/guide/ios/)。
5. **校验文件。** 无论从哪里下载，都可以按[安装包校验指南](/guide/verify-download/)比对 SHA-256，与上游一致才安装。

本站遵循的做法：所有安装包链接直接指向上游发布页，页面上注明核验日期，并在每页说明自己不是官方网站。

## 各类需求该去哪里

| 你要做的事 | 应该去 |
| --- | --- |
| 下载安装包 | 上游发布页；或本站[下载中心](/download/)（链接指向上游） |
| 报告软件 Bug、提功能建议 | 上游 GitHub Issues |
| 查看某个版本改了什么 | 上游发布页与 CHANGELOG；中文摘要见本站[版本记录](/versions/) |
| 获取更新通知 | 在 GitHub 上关注仓库的发布，或上游 Telegram 频道 |
| 阅读中文使用说明与排查方法 | 本站[使用教程](/guide/)与[故障排查](/troubleshooting/) |
| 指出本站内容的错误 | 本站[联系与纠错](/contact/) |

## 本页的核验方式与更新

每次上游发布新的稳定版，我们会重新确认仓库归属、README 中的入口与发布页地址。如果上游再次迁移或更换主页，本页会更新并注明日期。关于本站的身份与编辑原则，见[关于 FLClash 中文指南](/about/)。
