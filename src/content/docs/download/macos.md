---
path: /download/macos/
title: FLClash macOS 下载与芯片架构选择：Apple 芯片与 Intel
h1: FLClash macOS 下载与芯片架构选择
description: FLClash Mac 版支持 macOS 12 及以上，分 Apple 芯片（arm64）与 Intel（amd64）两个 DMG。本页说明如何识别芯片、安装后首次打开被拦截的处理方法，以及 Homebrew 安装方式。
section: download
navLabel: macOS 下载
priority: P0
primaryKeyword: FLClash Mac 下载
secondaryKeywords: [flclash macOS, flclash M系列, flclash Intel]
platforms: macOS 12 及以上（Apple 芯片与 Intel）
appliesTo: FlClash v0.9.6 及以上（Concord 内核）；安装包表随上游稳定版更新
goal: 识别 Mac 的芯片类型，装好并顺利通过首次打开的系统拦截
published: 2026-12-24
updated: 2026-12-24
article: false
assetPlatform: macos
order: 13
sources:
  - label: 上游中文 README · 下载与 macOS 首次打开
    url: https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md
    note: 系统要求、两种 DMG、未经公证的说明、xattr 命令与 Homebrew 命令
  - label: concord-net/FlClash Releases
    url: https://github.com/concord-net/FlClash/releases
    note: 安装包文件名、大小与校验值
  - label: v0.9.5 发布说明
    url: https://github.com/concord-net/FlClash/releases/tag/v0.9.5
    note: macOS 应用内安装更新；Intel Mac 渲染修复
related:
  - /download/
  - /guide/verify-download/
  - /guide/tun/
  - /troubleshooting/install-failed/
---

FLClash 的 macOS 版以 DMG 磁盘映像发布，Apple 芯片和 Intel 处理器各一个。上游说明支持 macOS 12 及以上。和很多开源软件一样，它没有经过 Apple 公证，所以第一次打开时需要多一步手动放行。

## 第一步：确认芯片类型

点屏幕左上角的苹果菜单，选择“关于本机”：

| “关于本机”中显示 | 应下载的文件名片段 | 说明 |
| --- | --- | --- |
| 芯片：Apple M1、M2、M3、M4 等 | `macos-arm64` | Apple 芯片机型 |
| 处理器：Intel Core 等 | `macos-amd64` | Intel 机型 |

也可以在“终端”里运行 `uname -m`：输出 `arm64` 对应 Apple 芯片，输出 `x86_64` 对应 Intel。

Intel 机型无法运行 arm64 版；Apple 芯片机型请直接使用 arm64 版，原生运行，不需要转译。

## 第二步：安装

1. 在本页上方的表格里点击对应的 DMG，从上游 GitHub 下载。建议下载后先[核对 SHA-256](/guide/verify-download/)。
2. 双击打开 DMG，把 FlClash 图标拖进“应用程序”文件夹。
3. 弹出磁盘映像，从“应用程序”或启动台打开 FlClash。

## 第三步：处理“无法打开”的提示

因为应用未经 Apple 公证，macOS 第一次会拒绝打开，并显示无法验证开发者之类的提示。上游给出了两种放行方式，任选其一：

**方式一：在系统设置里放行。** 先尝试打开一次并关掉提示，然后进入“系统设置 → 隐私与安全性”，在页面下方找到关于 FlClash 的那一条，点“仍要打开”。

**方式二：移除隔离属性。** 在“终端”里运行上游 README 给出的命令：

```bash
xattr -dr com.apple.quarantine /Applications/FlClash*.app
```

这条命令的作用是删除系统给“从网络下载的应用”打上的隔离标记，只影响 FlClash 这一个应用，不会降低系统对其他软件的检查。正因为它相当于你亲自为这个文件做了担保，请务必在确认文件来自上游发布页、且校验值一致之后再执行。

放行只需要做一次。上游说明之后的更新可以在应用内直接安装（macOS 的应用内更新自 v0.9.5 加入）。

## 用 Homebrew 安装

习惯用 Homebrew 管理软件的话，可以使用上游提供的 tap：

```bash
brew tap chen08209/tap
brew install --cask flclash
```

这个 tap 的名字沿用了项目迁移前的账号名，命令以[上游中文 README](https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md)为准。通过 Homebrew 安装的应用同样未经公证，首次打开时仍可能需要上面的放行步骤。

## macOS 上值得了解的行为

- **菜单栏图标**：应用带有菜单栏图标。关闭窗口时是退出还是继续在后台运行，由设置里的“退出时最小化”决定。
- **虚拟网卡需要授权**：开启“虚拟网卡”时需要按系统弹窗完成授权。授权失败时应用会提示“虚拟网卡授权失败，本次运行不使用虚拟网卡”，重新打开开关可再次授权。详见[TUN 模式说明与排查](/guide/tun/)。
- **Intel 机型**：v0.9.5 修复了较旧显卡上启动卡住的问题。如果你在 Intel Mac 上使用更早的版本并遇到启动无响应，升级即可。

## 常见错误

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 提示应用“已损坏”或无法验证开发者 | 未经公证的应用被隔离 | 按上面第三步放行 |
| 图标上有禁止符号，无法打开 | 在 Intel 机型上装了 arm64 版 | 换 `macos-amd64` 的 DMG |
| DMG 打不开或提示映像损坏 | 下载不完整 | 重新下载并核对 SHA-256 |
| 系统版本低于 macOS 12 | 低于上游说明的最低版本 | 升级系统，或在[版本记录](/versions/)里查找上游的旧版本并自行确认其要求 |

更多情况见[安装失败排查](/troubleshooting/install-failed/)。

## 安装后如何验证

打开应用，接受免责声明后进入“关于”页核对版本号。然后到“配置”页[导入订阅或配置文件](/guide/import/)，启动后在“请求”页看到新连接，即说明一切正常。
