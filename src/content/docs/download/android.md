---
path: /download/android/
title: FLClash 安卓 APK 下载与架构选择（arm64 / armv7 / x86_64）
h1: FLClash 安卓 APK 下载与架构选择
description: FLClash 安卓版提供 arm64、armv7、x86_64 三种 APK。本页说明如何判断手机架构、从上游 GitHub 或 F-Droid 仓库安装、首次授权 VPN，以及安装包冲突时的处理方法。
section: download
navLabel: Android 下载
priority: P0
primaryKeyword: FLClash 安卓下载
secondaryKeywords: [flclash apk, flclash Android]
platforms: Android 手机、平板、Android TV
appliesTo: FlClash v0.9.6 及以上（Concord 内核）；安装包表随上游稳定版更新
goal: 选对 APK 架构，从上游渠道完成安装并启动一次 VPN
published: 2026-12-24
updated: 2026-12-24
article: false
assetPlatform: android
order: 11
sources:
  - label: 上游中文 README · 下载
    url: https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md
    note: 三种 APK 的架构对应关系、F-Droid 仓库、Android 自动化 Action
  - label: concord-net/FlClash Releases
    url: https://github.com/concord-net/FlClash/releases
    note: 安装包文件名、大小与校验值
  - label: v0.9.7 发布说明
    url: https://github.com/concord-net/FlClash/releases/tag/v0.9.7
    note: 应用内更新的权限申请、32 位 ARM 设备修复、VPN 相关修复
  - label: 上游界面文案 arb/intl_zh.arb
    url: https://github.com/concord-net/FlClash/blob/main/arb/intl_zh.arb
    note: 访问控制、VPN 权限提示等应用内文字
related:
  - /download/
  - /guide/verify-download/
  - /troubleshooting/install-failed/
  - /guide/import/
---

FLClash 的 Android 版以 APK 文件形式发布。上游说明给出的获取渠道有两个：GitHub 发布页和上游自建的 F-Droid 仓库。每个版本提供三个 APK，区别只在处理器架构；选错了系统会直接拒绝安装，不会损坏设备。

## 三种 APK 怎么选

| 文件名片段 | 对应的 Android ABI | 适合的设备 | 备注 |
| --- | --- | --- | --- |
| `android-arm64` | arm64-v8a | 近几年发售的绝大多数手机与平板 | 上游说明“绝大多数手机选 arm64” |
| `android-armv7` | armeabi-v7a | 较早的 32 位 ARM 设备，部分电视盒子 | v0.9.7 修复了 32 位 ARM 设备上的内核问题 |
| `android-amd64` | x86_64 | 电脑上的 Android 模拟器等 x86_64 环境 | 普通手机不要选这个 |

不确定时的做法：先下载 arm64。如果安装时提示“应用未安装”或“与设备不兼容”，再换 armv7。

## 如何确认设备的处理器架构

有三种方法，任选其一：

1. **看处理器型号。** 在“设置 → 关于手机”里找到处理器名称。近年的骁龙、天玑、麒麟、Exynos、Tensor 都是 64 位 ARM，对应 arm64。
2. **用 adb 查询。** 手机开启 USB 调试并连接电脑后运行下面的命令，输出 `arm64-v8a`、`armeabi-v7a` 或 `x86_64`，与上表第二列直接对应。

   ```bash
   adb shell getprop ro.product.cpu.abi
   ```

3. **直接试装。** 架构不符时系统只会提示安装失败，可以放心换一个包再试。

## 从上游 GitHub 安装的步骤

1. 在本页上方的表格里点击对应文件，浏览器会从 `github.com/concord-net/FlClash` 下载 APK。
2. 下载完成后点开文件。Android 会要求你为当前浏览器或文件管理器开启“安装未知应用”权限，这是系统对所有非应用商店来源的统一要求，安装完可以关掉。
3. 按提示完成安装并打开应用。首次启动会显示免责声明，阅读后点“同意”才会继续；点“退出”则关闭应用。
4. 第一次点“启动”时，系统会弹出“连接请求”对话框，询问是否允许 FLClash 建立 VPN 连接，需要点允许。Android 上 FLClash 通过系统 VPN 接口接管流量。

想在安装前确认文件完整，可以先在电脑上下载并按[安装包校验指南](/guide/verify-download/)比对 SHA-256，再传到手机。

## 通过 F-Droid 仓库安装

上游 README 提供了一个自建的 F-Droid 仓库。在 F-Droid 客户端的“存储库”里添加该仓库地址后，可以像其他应用一样安装和接收更新。仓库地址与指纹请从[上游中文 README](https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md)的“Get it on F-Droid”按钮获取，不要使用其他网页转述的地址。

这种方式适合已经在用 F-Droid、希望统一管理更新的用户；只装这一个应用的话，直接下载 APK 更简单。

## 应用内更新

FLClash 可以在应用内检查并下载新版本。自 v0.9.7 起，应用内更新会先申请“安装应用”权限，即使你取消了这次安装，已下载的文件也会保留。“关于”页的“更新渠道”可选“正式版”或“预览版”，日常使用建议保持正式版。

## Android 上特有的功能

- **快捷设置磁贴**：把 FLClash 的磁贴加到下拉通知栏后，可以不打开应用直接开关。
- **访问控制（分应用代理）**：可设为“只允许选中应用进入 VPN”，或“选中应用将会被排除在 VPN 之外”。只想让个别应用走代理时很有用。
- **Android TV**：可以用遥控器操作界面。
- **自动化**：Tasker、MacroDroid 等应用可以调用上游公布的 Action（`com.follow.clash.action.START`、`STOP`、`TOGGLE`）来启动、停止或切换。

## 常见错误与处理

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| 提示“应用未安装”或“不兼容” | APK 架构与设备不符 | 换另一个架构的 APK |
| 覆盖安装失败，提示签名不一致 | 设备上已有的是其他来源打包的版本 | 先[备份配置](/guide/backup/)，卸载旧版后再装上游版本 |
| 点“启动”后提示未获得 VPN 权限 | 拒绝了系统的连接请求，或其他应用被设为“始终开启的 VPN” | 重新启动并允许；到系统 VPN 设置里关闭其他应用的“始终开启” |
| 安装时没有任何反应 | 没有授予“安装未知应用”权限 | 在系统设置里为下载文件的那个应用开启该权限 |

更多情况见[安装失败排查](/troubleshooting/install-failed/)。

## 安装后如何验证

打开应用的“关于”页，核对显示的版本号与本页表格中的版本一致。然后进入“配置”页，如果看到“添加一个配置文件后即可开始使用”的提示，说明安装正常，下一步是[导入你自己的订阅或配置文件](/guide/import/)。
