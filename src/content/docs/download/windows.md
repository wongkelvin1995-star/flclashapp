---
path: /download/windows/
title: FLClash Windows 下载与安装：x64 / ARM64，安装版与便携版
h1: FLClash Windows 下载与安装
description: FLClash 电脑版支持 Windows 10 及以上，提供 x64 与 ARM64 的安装版 exe 和便携版 zip。本页说明如何查看处理器架构、两种包的区别、Helper 服务与虚拟网卡的关系以及安装注意事项。
section: download
navLabel: Windows 下载
priority: P0
primaryKeyword: FLClash Windows 下载
secondaryKeywords: [flclash电脑版, flclash win, flclash exe]
platforms: Windows 10、Windows 11（x64 与 ARM64）
appliesTo: FlClash v0.9.6 及以上（Concord 内核）；安装包表随上游稳定版更新
goal: 判断处理器架构，在安装版与便携版之间做出选择并完成安装
published: 2026-12-24
updated: 2026-12-24
article: false
assetPlatform: windows
order: 12
sources:
  - label: 上游中文 README · 下载
    url: https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md
    note: 系统要求（Windows 10 及以上）、安装版与便携版、ARM64 说明
  - label: concord-net/FlClash Releases
    url: https://github.com/concord-net/FlClash/releases
    note: 安装包文件名、大小与校验值
  - label: v0.9.7 发布说明
    url: https://github.com/concord-net/FlClash/releases/tag/v0.9.7
    note: Helper 服务残留、Teredo、局域网访问等 Windows 修复
  - label: 上游界面文案 arb/intl_zh.arb
    url: https://github.com/concord-net/FlClash/blob/main/arb/intl_zh.arb
    note: 虚拟网卡、Helper 服务、自启动等应用内文字
related:
  - /download/
  - /guide/verify-download/
  - /guide/tun/
  - /troubleshooting/install-failed/
---

FLClash 的 Windows 版每个版本有四个文件：x64 和 ARM64 各一个安装版（`setup.exe`）和一个便携版（`portable.zip`）。先确定处理器架构，再决定要哪种包。

## 第一步：查看处理器架构

打开“设置 → 系统 → 系统信息”，找到“系统类型”一行：

- 显示“基于 x64 的处理器”：下载文件名含 `windows-amd64` 的包。Intel 和 AMD 处理器的电脑都属于这一类。
- 显示“基于 ARM 的处理器”：下载文件名含 `windows-arm64` 的包。常见于搭载骁龙处理器的笔记本。

也可以在 PowerShell 里运行下面的命令，输出 `AMD64` 对应 x64，输出 `ARM64` 对应 ARM64：

```powershell
$env:PROCESSOR_ARCHITECTURE
```

上游说明支持 Windows 10 及以上。发布页没有提供 32 位（x86）安装包。

## 第二步：安装版还是便携版

| 对比项 | 安装版 `setup.exe` | 便携版 `portable.zip` |
| --- | --- | --- |
| 使用方式 | 运行安装向导，安装到系统 | 解压到任意文件夹，直接运行其中的程序 |
| 开始菜单与卸载 | 有开始菜单项，可在系统“应用”里卸载 | 没有；删除文件夹即移除 |
| 适合 | 自己的常用电脑，长期使用 | 临时使用、不想改动系统，或放在移动硬盘里 |
| 升级 | 运行新版安装程序覆盖，或用应用内更新 | 下载新版压缩包解压替换 |

拿不准就选安装版。两种包的功能相同，区别只在安装与更新方式。

## 安装步骤

1. 在本页上方的表格里点击对应文件，从上游 GitHub 下载。
2. 建议先[核对 SHA-256](/guide/verify-download/)。如果 Windows 安全中心或 SmartScreen 弹出提示，请以校验值是否与上游一致作为判断依据，不要为了安装而关闭安全软件。
3. 运行 `setup.exe` 并按向导完成安装；便携版则把压缩包完整解压后再运行，不要在压缩软件的预览窗口里直接双击。
4. 首次启动会显示免责声明，点“同意”后才会启动内核。应用带有系统托盘图标；关闭窗口时是退出还是留在托盘，由设置里的“退出时最小化”决定。

## 虚拟网卡与 Helper 服务

在 Windows 上，系统代理不需要额外权限；但“虚拟网卡”（TUN）需要管理员权限才能创建网卡。FLClash 通过一个名为 Helper 的系统服务来完成这件事，应用内对此的说明是“虚拟网卡仅在管理员模式生效”。

与 Helper 有关的提示及含义：

| 应用内提示 | 含义 | 处理 |
| --- | --- | --- |
| Helper 服务不可用，无法启用 TUN 模式，请重新安装 FlClash。 | Helper 服务文件缺失或损坏 | 用安装版重新安装一次 |
| Helper 的副本目录（Program Files 下的 FlClashHelperService）可被其他账号修改，无法注册 Helper 服务。 | 该目录的权限过于宽松，出于安全考虑拒绝注册 | 检查并收紧该目录的权限后重试 |
| 虚拟网卡授权失败，本次运行不使用虚拟网卡。 | 授权被拒绝或失败 | 重新打开虚拟网卡开关，按提示授权 |

如果你是从较早的版本覆盖升级后出现虚拟网卡授权失败，v0.9.7 的发布说明提到已修复“旧版 Helper 服务残留”导致的这一问题，升级到 v0.9.7 或更新版本即可。更完整的说明见[TUN 模式说明与排查](/guide/tun/)。

## Windows 上值得了解的设置

- **自启动**与**静默启动**：开机后自动运行，并且不弹出主窗口。
- **自动运行**：打开应用时自动启动代理。
- **UWP 回环解锁**：部分 UWP 应用默认不能访问本机代理端口，需要在这里为它们解除限制。
- **局域网代理**：允许同一局域网内的其他设备使用本机的代理端口。v0.9.7 修复了安装 Helper 服务后局域网设备无法访问代理端口的问题。

## 常见错误

- **下载了 ARM64 包但电脑是 x64**（或相反）：安装程序无法运行或提示不兼容，换对应架构的包。
- **便携版双击没反应**：通常是没有完整解压。把整个压缩包解压到一个普通文件夹（路径里不要有需要管理员权限的位置）再运行。
- **开启 Teredo 的电脑上连接每 30 秒中断一次**：这是 v0.9.7 修复的问题，升级即可。

其他情况见[安装失败排查](/troubleshooting/install-failed/)。

## 安装后如何验证

打开“关于”页核对版本号。然后进入“配置”页[导入订阅或配置文件](/guide/import/)，回到仪表盘点“启动”，在“请求”页能看到新产生的连接，就说明安装与基本功能正常。
