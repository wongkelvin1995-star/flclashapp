---
path: /compare/flclash-clash-verge/
title: FLClash 与 Clash Verge Rev 区别：平台、内核与设备选择
h1: FLClash 与 Clash Verge Rev：设备和功能选择
description: 基于两个项目的公开资料对比 FLClash 与 Clash Verge Rev：支持的平台、所用内核、界面技术、安装包形式与更新节奏，并按“有没有安卓设备、配置是否依赖 mihomo 特性”给出选择建议。
section: compare
navLabel: 与 Clash Verge Rev 对比
priority: P1
primaryKeyword: FLClash 和 Clash Verge 区别
secondaryKeywords: [flclash clash verge rev对比, flclash还是clash verge]
platforms: Android、Windows、macOS、Linux
appliesTo: FlClash v0.9.7 与 Clash Verge Rev v2.6.0（均为 2026-12-24 核验时的最新稳定版）
goal: 根据自己的设备与配置，在两个客户端之间做出有依据的选择
published: 2026-12-24
updated: 2026-12-24
order: 50
sources:
  - label: concord-net/FlClash 中文 README
    url: https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md
    note: FlClash 的平台、内核、系统要求与功能
  - label: concord-net/FlClash Releases
    url: https://github.com/concord-net/FlClash/releases
    note: v0.9.7 的发布日期与安装包形式
  - label: clash-verge-rev/clash-verge-rev README
    url: https://github.com/clash-verge-rev/clash-verge-rev
    note: Clash Verge Rev 的定位、支持的平台与系统要求
  - label: clash-verge-rev/clash-verge-rev Releases
    url: https://github.com/clash-verge-rev/clash-verge-rev/releases
    note: v2.6.0 的发布日期与安装包形式
  - label: Concord 兼容性文档
    url: https://github.com/concord-net/concord/blob/main/docs/compatibility.md
    note: Concord 与 mihomo 的行为差异
related:
  - /versions/
  - /download/
  - /subscription/
  - /guide/
---

FLClash 和 Clash Verge Rev 都是开源的图形客户端，都读取 Clash 格式的配置，同一份订阅通常在两边都能用。它们的差别主要在**支持哪些设备**和**用的是哪个内核**。

先说明本文的依据与边界：下面的对比全部来自两个项目的公开资料（README、发布页与文档），核验日期为 2026-12-24。本站没有对两者做性能或稳定性的对比实测，因此不会给出“谁更快、谁更稳”的结论。

## 一表看清差异

| 对比项 | FLClash | Clash Verge Rev |
| --- | --- | --- |
| 上游仓库 | `concord-net/FlClash` | `clash-verge-rev/clash-verge-rev` |
| 核验时的稳定版 | v0.9.7（2026-12-20 发布） | v2.6.0（2026-12-15 发布） |
| 支持的平台 | Android、Windows、macOS、Linux | Windows、macOS、Linux |
| 有无 Android 版 | 有 | 没有 |
| 有无 iOS 版 | 没有 | 没有 |
| 内核 | Concord（Rust 编写），自 v0.9.6 起 | Clash Meta（mihomo） |
| 界面技术 | Flutter，四个平台共用一套界面 | Tauri |
| 系统要求（上游说明） | Windows 10 及以上、macOS 12 及以上 | macOS 11 及以上；Windows 与 Linux 见其 README |
| 开源协议 | GPL-3.0 | GPL-3.0 |
| 配置格式 | Clash 格式 YAML | Clash 格式 YAML |

## 差异一：平台覆盖

这是最直接的分界线。

- **需要在 Android 手机、平板或 Android TV 上使用**：只有 FLClash 提供 Android 版。
- **只在电脑上使用**：两者都可以。
- **希望手机和电脑用同一个应用、同一套界面**：FLClash 的界面在所有平台上是同一套，布局只随窗口宽度变化；它的备份可以在设备之间恢复（跨平台恢复时建议只恢复配置文件，见[配置备份与迁移](/guide/backup/)）。
- **iPhone 与 iPad**：两者都没有 iOS 版，见[FLClash 有 iOS 版本吗](/guide/ios/)。

## 差异二：内核

内核决定了“同一份配置会不会被同样地理解”。

FLClash 在 v0.9.6 把内核从 mihomo 换成了 Concord。上游对 Concord 的定位是读取 mihomo 能读取的配置并力求行为一致，同时公开列出了差异。对选择有实际影响的几点：

| 场景 | FLClash（Concord） | Clash Verge Rev（mihomo） |
| --- | --- | --- |
| 配置里用了 `relay` 策略组 | 被跳过并警告，需改用 `dialer-proxy` | 按 mihomo 的行为处理 |
| 某个节点的类型或选项不受支持 | 该节点被搁置并警告，其余照常 | 按 mihomo 的行为处理，可能导致整份配置加载失败 |
| 规则引用了不存在的代理 | v0.9.7 起整份配置被拒绝 | 按 mihomo 的行为处理 |
| 想用 Surge、Loon、Quantumult X 格式的 MITM 模块 | v0.9.6 起支持导入 | 不在本文核验范围内 |
| 内置 Tailscale | v0.9.6 起支持 | 不在本文核验范围内 |

上表右列写“按 mihomo 的行为处理”的地方，是因为本站只核对了 Concord 文档中对两者差异的描述，没有逐项核验 Clash Verge Rev 当前版本的表现。

结论是：如果你的配置或订阅**明确依赖 mihomo 的某个特性**（最常见的是 `relay` 策略组），在桌面上用 Clash Verge Rev 可以免去修改配置；如果配置是常规写法，两边都能用。

关于性能：Concord 的上游公布了它与 mihomo、sing-box 的对比数据，那是内核作者自己的测试，本站未做独立验证，不据此下结论。感兴趣可以阅读其[性能文档](https://github.com/concord-net/concord/blob/main/docs/performance.md)中的方法与完整结果。

## 差异三：安装与更新

| 对比项 | FLClash | Clash Verge Rev |
| --- | --- | --- |
| Windows | 安装版 `.exe` 与便携版 `.zip`，分 x64 与 ARM64 | 安装版 `.exe`，另有内置固定版 WebView2 的安装包 |
| macOS | DMG，分 Apple 芯片与 Intel；可用 Homebrew | DMG，分 Apple 芯片与 Intel |
| Linux | `.deb`、`.rpm`、AppImage | `.deb`、`.rpm` |
| 校验文件 | 发布页附带 SHA256SUMS | 发布页为部分文件附带 `.sig` 签名文件 |
| 发布渠道 | 正式版与预览版 | Stable 与滚动更新的 AutoBuild |

两者都通过各自的 GitHub 发布页分发，都请从上游仓库下载。FLClash 的下载与校验方法见[下载中心](/download/)与[安装包校验指南](/guide/verify-download/)。

## 按情况选择

| 你的情况 | 建议 | 理由 |
| --- | --- | --- |
| 主要在 Android 上用 | FLClash | 另一个没有 Android 版 |
| 手机和电脑都要用，想要一致的体验 | FLClash | 同一套界面，备份可跨设备恢复 |
| 只用电脑，配置里有 `relay` 等 mihomo 特有写法，且不想改 | Clash Verge Rev | 继续使用 mihomo 内核 |
| 只用电脑，配置是常规写法 | 都可以 | 按界面喜好选择，可以都装上试用 |
| 想用 MITM 模块或内置 Tailscale | FLClash | v0.9.6 起提供这些功能 |
| 设备是 Windows on ARM | 都提供 ARM64 安装包 | 各自从上游发布页选择 ARM64 文件 |

## 两个都装可以吗

可以安装在同一台电脑上，但**不要同时运行**：两者都会设置系统代理或创建虚拟网卡，同时运行会互相覆盖设置，表现为时好时坏。切换时先完全退出其中一个。

订阅链接可以分别导入两个客户端，互不影响。注意两者的本地设置与备份格式并不通用，换客户端时需要重新导入订阅。

## 常见误解

- **“FLClash 基于 Clash Meta”**：这是 v0.9.5 及更早版本的情况。上游仓库的一句话简介仍保留着旧描述，但 README 与 v0.9.6 的发布说明已明确内核为 Concord。
- **“Clash Verge Rev 有安卓版”**：其 README 与发布页只列出 Windows、macOS 和 Linux。
- **“换客户端要重新买订阅”**：不需要。订阅属于提供方，与客户端无关。

## 本页的更新方式

两个项目都在活跃更新。本页表格中的版本号与功能以核验日期为准；发现与上游现状不符的地方，请到[联系与纠错](/contact/)告诉我们。
