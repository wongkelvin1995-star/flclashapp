---
path: /guide/ios/
title: FLClash 有 iOS 版本吗？iPhone 与 iPad 的官方平台说明
h1: FLClash 有 iOS 版本吗？官方平台说明
description: 截至核验时，FLClash 上游只发布 Android、Windows、macOS 与 Linux 版本，没有 iOS 安装包或 App Store 条目。本页给出核对方法、识别仿冒 iOS 版的要点，以及 iPhone 用户的可行做法。
section: guide
navLabel: iOS 版本说明
priority: P1
primaryKeyword: FLClash iOS
secondaryKeywords: [flclash苹果版, flclash iPhone, flclash iPad]
platforms: iPhone、iPad（结论：上游未提供）
appliesTo: 以 2026-12-24 核验的上游 README 与 v0.9.7 发布页为准
goal: 确认 FLClash 是否有 iOS 版，并学会自己核对、避开仿冒下载
published: 2026-12-24
updated: 2026-12-24
order: 26
sources:
  - label: 上游中文 README · 功能与下载
    url: https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md
    note: “一个应用覆盖 Android、Windows、macOS 和 Linux”，下载表格中没有 iOS
  - label: concord-net/FlClash Releases
    url: https://github.com/concord-net/FlClash/releases
    note: 发布文件中没有 .ipa 或其他 iOS 安装包
  - label: 上游项目主页
    url: https://concord-net.github.io/FlClash/zh
    note: 下载区只有 Android、Windows、macOS、Linux 四个选项
related:
  - /official-links/
  - /download/
  - /subscription/
  - /download/macos/
---

**结论：没有。** 截至 2026-12-24 本站核验时，FLClash 的上游项目没有发布 iOS 或 iPadOS 版本，也没有 App Store 条目。上游的说明原文是“一个应用覆盖 Android、Windows、macOS 和 Linux”。

## 依据是什么

我们核对了上游的三处公开资料，结论一致：

| 核对的位置 | 看到的内容 |
| --- | --- |
| 中文 README 的功能与下载表格 | 只列出 Android、Windows、macOS、Linux 四个平台 |
| GitHub 发布页 v0.9.7 的文件列表 | 只有 `.apk`、`.exe`、`.zip`、`.dmg`、`.deb`、`.rpm`、AppImage，没有 `.ipa` |
| 上游项目主页的下载区 | 平台选项为 Android、Windows、macOS、Linux |

需要说明的是，“目前没有”不等于“永远不会有”。如果上游今后发布了 iOS 版本，它一定会出现在上面这三个位置，本页也会随之更新。

## 自己核对的方法

不必只相信本站，花一分钟就能自己确认：

1. 打开[上游发布页](https://github.com/concord-net/FlClash/releases/latest)，注意地址栏的域名是 `github.com`，仓库是 `concord-net/FlClash`。
2. 展开 Assets 文件列表，看文件名里的平台片段：`android`、`windows`、`macos`、`linux`。
3. 没有出现 `ios` 或 `.ipa`，就说明这个版本没有 iOS 安装包。

各官方入口的完整清单见[官方项目入口核对](/official-links/)。

## 为什么要警惕“FLClash iOS 版”

因为上游没有发布 iOS 版本，任何自称“FLClash iOS 版”“FLClash 苹果版”的下载都不是上游提供的。常见的几种形式及风险：

- **App Store 里的同名或近似名应用**：与上游项目无关，开发者是谁、如何处理你的流量与配置都无从得知。
- **要求安装描述文件或“企业签名”应用**：描述文件可以改变设备的网络与证书设置，风险很高。
- **所谓的 TestFlight 内测链接**：上游没有公布过这类渠道。
- **要求提供 Apple ID 或共享账号登录**：存在账号被锁、数据泄露的风险。

代理客户端能看到你设备上的全部网络连接，这类软件的来源比一般应用更重要。

## iPhone 与 iPad 用户可以怎么做

- **订阅本身通常不限定客户端。** 如果你已经有一条 Clash 格式的订阅，可以向订阅提供方询问他们支持哪些 iOS 客户端，以及是否提供对应格式的链接。
- **选择 iOS 客户端时看三点**：是否在 App Store 正式上架、开发者是否公开可查、隐私说明里如何描述数据处理。本站只关注 FLClash，不对其他应用做推荐或排名。
- **在其他设备上使用 FLClash。** Android 手机、Windows、macOS 和 Linux 电脑都有上游发布的版本，见[下载中心](/download/)。Mac 用户请看[macOS 下载页](/download/macos/)，那是桌面版，不能安装到 iPhone 或 iPad 上。

## 常见误解

| 说法 | 实际情况 |
| --- | --- |
| “macOS 版可以装在 iPad 上” | 不可以，DMG 只能在 Mac 上使用 |
| “某网站提供了 FLClash iOS 下载” | 不是上游发布的，文件来源不明 |
| “Android 版可以在 iPhone 上运行” | 不可以，APK 只能在 Android 系统上安装 |
| “FLClash 的订阅不能在 iPhone 上用” | 订阅属于提供方，与客户端无关，能否使用取决于你选的 iOS 客户端是否支持该格式 |

## 本页的更新方式

每次上游发布新的稳定版，我们会重新核对发布页的文件列表。如果出现 iOS 安装包或上游公布了 App Store 条目，本页会改写结论并注明日期。发现本页与上游现状不符，请到[联系与纠错](/contact/)告诉我们。
