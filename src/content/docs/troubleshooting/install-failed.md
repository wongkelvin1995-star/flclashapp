---
path: /troubleshooting/install-failed/
title: FLClash 安装失败：系统与包架构检查（安卓、Windows、Mac、Linux）
h1: FLClash 安装失败：系统与包架构检查
description: FLClash 装不上时先查三件事：系统版本是否满足要求、安装包架构是否与处理器一致、文件是否完整。本页按 Android、Windows、macOS、Linux 分别列出报错现象、原因与处理步骤。
section: troubleshooting
navLabel: 安装失败
priority: P1
primaryKeyword: FLClash 安装失败
secondaryKeywords: [flclash apk装不上, flclash电脑安装失败, flclash mac打不开]
platforms: Android、Windows、macOS、Linux
appliesTo: FlClash v0.9.5 及以后的文件命名与系统要求；以上游 README 为准
goal: 找出安装失败的具体原因，并用正确的包重新安装
published: 2026-12-24
updated: 2026-12-24
order: 33
sources:
  - label: 上游中文 README · 下载
    url: https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md
    note: 各平台系统要求、架构对应关系、macOS 首次打开与 Linux 托盘说明
  - label: concord-net/FlClash Releases
    url: https://github.com/concord-net/FlClash/releases
    note: 安装包文件名与 SHA256SUMS
  - label: v0.9.7 发布说明
    url: https://github.com/concord-net/FlClash/releases/tag/v0.9.7
    note: Windows Helper 服务残留修复；32 位 ARM Android 设备修复
  - label: 上游界面文案 arb/intl_zh.arb
    url: https://github.com/concord-net/FlClash/blob/main/arb/intl_zh.arb
    note: Helper 服务相关提示原文
related:
  - /download/
  - /guide/verify-download/
  - /troubleshooting/
  - /guide/
---

安装失败绝大多数出在三件事上：**系统版本不够、架构选错、文件不完整**。先做下面的通用检查，再看对应平台的小节。

## 通用的三项检查

| 检查项 | 怎么查 | 不符合时 |
| --- | --- | --- |
| 系统版本 | 上游说明：Windows 10 及以上、macOS 12 及以上 | 升级系统；或自行在上游发布页查找更早的版本并确认其要求 |
| 架构是否匹配 | 文件名中的 `arm64`、`armv7`、`amd64` 要与处理器一致 | 回到[下载中心](/download/)用设备选择器重新选 |
| 文件是否完整 | 按[安装包校验指南](/guide/verify-download/)比对 SHA-256 | 删除后从上游发布页重新下载 |

文件名里的架构写法对应关系：`amd64` 就是常说的 x64 或 x86_64（Intel 与 AMD 处理器）；`arm64` 也写作 aarch64（Apple 芯片、骁龙等）；`armv7` 是 32 位 ARM。

## Android

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 提示“应用未安装”或“与此设备不兼容” | APK 架构与设备不符 | 多数手机换 `arm64`；较早的 32 位设备换 `armv7` |
| 点开 APK 没有安装界面 | 没有为下载它的应用开启“安装未知应用” | 在系统设置中为该浏览器或文件管理器开启 |
| 覆盖安装失败，提示签名冲突或软件包冲突 | 设备上已有的版本来自另一个打包来源 | 先[备份配置](/guide/backup/)，卸载旧版本后再安装 |
| 提示存储空间不足 | 可用空间不够 | 清理空间后重试 |
| 安装成功但内核无法正常工作（32 位设备） | v0.9.6 的内核在 32 位 ARM 设备上有问题 | 安装 v0.9.7 或更新版本的 `armv7` 包 |

平台细节见[Android 下载页](/download/android/)。

## Windows

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 双击后提示“此应用无法在你的电脑上运行” | 架构不符（例如在 x64 电脑上运行 ARM64 安装包） | 在“设置 → 系统 → 系统信息”查看系统类型后换包 |
| SmartScreen 或安全软件拦截 | 安全软件对不常见的安装程序提出警告 | 先核对 SHA-256 与上游一致，再决定是否继续；不要为此关闭安全软件 |
| 安装完成但虚拟网卡无法开启 | Helper 服务未能注册或已损坏 | 见下方“Helper 服务”说明 |
| 覆盖升级后虚拟网卡授权失败 | 旧版本的 Helper 服务残留 | 升级到 v0.9.7 或更新版本 |
| 便携版运行报错或无反应 | 在压缩软件里直接运行，或未完整解压 | 完整解压到普通文件夹后再运行 |

**Helper 服务。** 应用可能给出两种提示：“Helper 服务不可用，无法启用 TUN 模式，请重新安装 FlClash”——用安装版重新安装；“Helper 的副本目录（Program Files 下的 FlClashHelperService）可被其他账号修改，无法注册 Helper 服务”——检查并收紧该目录的权限。Helper 只影响虚拟网卡，系统代理方式不受影响。

平台细节见[Windows 下载页](/download/windows/)。

## macOS

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 提示“无法验证开发者”或“已损坏，无法打开” | 应用未经 Apple 公证，被系统隔离 | 在“系统设置 → 隐私与安全性”点“仍要打开”，或按上游说明运行 `xattr` 命令 |
| 应用图标带禁止符号 | 在 Intel Mac 上安装了 `arm64` 版 | 换 `macos-amd64` 的 DMG |
| DMG 无法挂载 | 下载不完整 | 重新下载并校验 |
| 系统版本低于 macOS 12 | 低于上游说明的最低要求 | 升级系统 |
| Intel 机型启动后卡住无响应 | 较旧显卡上的渲染问题 | v0.9.5 已修复，使用更新的版本 |

放行命令与完整步骤见[macOS 下载页](/download/macos/)。请在确认文件来自上游且校验一致之后再执行放行。

## Linux

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 安装时提示架构不受支持 | 包的架构与 `uname -m` 的结果不符 | `x86_64` 用 `amd64`，`aarch64` 用 `arm64` |
| `dpkg -i` 后报缺少依赖 | dpkg 不处理依赖 | 运行 `sudo apt -f install`，或直接用 `sudo apt install ./文件名.deb` |
| 发行版不认 `.deb` 或 `.rpm` | 包格式与发行版不匹配 | 换成对应格式，或使用 AppImage |
| AppImage 无法运行 | 没有执行权限，或系统缺少 FUSE 组件 | `chmod +x` 后在终端运行并查看报错，按发行版文档补装 |
| 安装成功但看不到托盘图标 | GNOME 默认不显示 StatusNotifierItem 图标 | 安装“AppIndicator and KStatusNotifierItem Support”扩展 |

平台细节见[Linux 下载页](/download/linux/)。

## 安装成功但无法使用

这类情况不属于安装失败，但经常被归到这里：

- **首次打开停在免责声明**：需要点“同意”才会继续，这是设计如此。
- **配置页是空的**：软件不自带节点，需要[导入你自己的订阅或配置文件](/guide/import/)。
- **打开就提示“启动失败”**：见[故障排查总览](/troubleshooting/)中的“应用无法启动”。

## 排查时不建议做的事

- **不要为了安装而关闭系统的安全防护或安全软件。** 正确的顺序是先校验文件，再决定是否放行这一个文件。
- **不要改用第三方网站的“修改版”“绿色版”或“汉化版”。** FLClash 自带简体中文界面，不需要汉化；重新打包的文件无法与上游校验值对应。
- **不要在不清楚后果时清除应用数据。** 那会丢失所有配置。

## 如何验证安装成功

应用能正常打开，接受免责声明后在“关于”页看到的版本号与下载的文件一致，就说明安装没有问题。接下来按[使用教程](/guide/)完成首次连接。
