---
path: /download/linux/
title: FLClash Linux 下载与安装包选择：deb、rpm 与 AppImage
h1: FLClash Linux 下载与安装包选择
description: FLClash Linux 版提供 deb、rpm 与 AppImage 三种格式，分 x64 与 ARM64。本页说明如何按发行版选择包格式、对应的安装命令、GNOME 下托盘图标的依赖，以及无人值守环境的启动方式。
section: download
navLabel: Linux 下载
priority: P0
primaryKeyword: FLClash Linux 下载
secondaryKeywords: [flclash Linux 安装, flclash deb, flclash AppImage]
platforms: 桌面 Linux 发行版（x64 与 ARM64）
appliesTo: FlClash v0.9.6 及以上（Concord 内核）；安装包表随上游稳定版更新
goal: 按发行版选对包格式与架构，装好并让托盘图标正常显示
published: 2026-12-24
updated: 2026-12-24
article: false
assetPlatform: linux
order: 14
sources:
  - label: 上游中文 README · 下载、Linux 托盘图标、无人值守环境
    url: https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md
    note: 三种包格式、StatusNotifierItem 托盘说明、FLCLASH_ACCEPT_DISCLAIMER 环境变量
  - label: concord-net/FlClash Releases
    url: https://github.com/concord-net/FlClash/releases
    note: 安装包文件名、大小与校验值
  - label: v0.9.7 发布说明
    url: https://github.com/concord-net/FlClash/releases/tag/v0.9.7
    note: 桌面 Linux 的 TUN auto-redirect、KDE Wayland 图标、更新后需重新固定图标
related:
  - /download/
  - /guide/verify-download/
  - /guide/tun/
  - /troubleshooting/install-failed/
---

FLClash 的 Linux 版每个版本有六个文件：`.deb`、`.rpm`、AppImage 三种格式，各有 x64（文件名写作 `amd64`）和 ARM64 两种架构。选择顺序是先看发行版用哪种包管理器，再看处理器架构。

## 第一步：确认架构

在终端运行：

```bash
uname -m
```

输出 `x86_64` 选文件名含 `linux-amd64` 的包；输出 `aarch64` 选 `linux-arm64`。

## 第二步：按发行版选包格式

| 你的发行版 | 推荐格式 | 原因 |
| --- | --- | --- |
| Debian、Ubuntu、Linux Mint、Deepin 等 | `.deb` | 由 apt 管理，依赖自动处理，卸载干净 |
| Fedora、openSUSE、RHEL 系 | `.rpm` | 由 dnf 或 zypper 管理 |
| Arch 系、NixOS、其他发行版 | AppImage | 不依赖特定包管理器，单文件运行 |
| 只想临时试用、不想装系统包 | AppImage | 删除文件即移除 |

## 第三步：安装

下面的命令里，把 `<版本>` 换成你实际下载的文件名中的版本号。建议安装前先[核对 SHA-256](/guide/verify-download/)。

**Debian / Ubuntu 系（.deb）：**

```bash
sudo apt install ./FlClash-<版本>-linux-amd64.deb
```

用 `apt install` 加本地路径（注意前面的 `./`）而不是 `dpkg -i`，可以让 apt 顺带解决依赖。

**Fedora 等（.rpm）：**

```bash
sudo dnf install ./FlClash-<版本>-linux-amd64.rpm
```

**AppImage：**

```bash
chmod +x FlClash-<版本>-linux-amd64.AppImage
./FlClash-<版本>-linux-amd64.AppImage
```

部分发行版默认没有安装运行 AppImage 所需的 FUSE 组件。如果启动时报与 FUSE 相关的错误，请按你所用发行版的文档安装对应软件包。

## 托盘图标：GNOME 用户需要多做一步

上游说明 FLClash 的托盘图标使用 StatusNotifierItem 规范：

- **KDE Plasma、XFCE 和多数面板**：直接显示，无需额外设置。
- **GNOME**：默认不显示这类图标，需要安装名为“AppIndicator and KStatusNotifierItem Support”的 GNOME Shell 扩展。

如果看不到托盘图标，应用其实仍在运行，只是没有入口可点。v0.9.5 起，托盘图标无法显示时日志里会写明原因，可以在应用的日志页查看。

另外两条来自 v0.9.7 发布说明的提示：如果之前把 FLClash 固定在了面板或收藏夹，升级到该版本后需要重新固定一次；KDE Plasma（Wayland）概览中不显示应用图标的问题已在该版本修复。

## 虚拟网卡与权限

Linux 上开启“虚拟网卡”需要管理员授权，应用会在开启时请求。授权失败时会提示“虚拟网卡授权失败，本次运行不使用虚拟网卡”。v0.9.7 起，桌面 Linux 支持 TUN 的 auto-redirect，并可按 MAC 地址跳过特定设备。原理与排查见[TUN 模式说明与排查](/guide/tun/)。

## 无人值守环境（容器、远程桌面）

FLClash 要在免责声明被接受之后才会启动内核。在容器这类没有人能点击按钮的环境里，上游提供了一个环境变量，设置后首次启动即视为接受：

```bash
FLCLASH_ACCEPT_DISCLAIMER=1
```

设置这个变量等同于你本人已阅读并接受免责声明，请先在有界面的环境里读过声明内容再使用。

## 常见错误

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| 安装时提示架构不匹配 | 在 ARM64 设备上装了 amd64 包，或相反 | 按 `uname -m` 的结果换包 |
| `dpkg -i` 后提示缺少依赖 | dpkg 不会自动安装依赖 | 运行 `sudo apt -f install`，或改用 `apt install ./文件` |
| AppImage 双击没反应 | 没有执行权限，或缺少 FUSE | `chmod +x` 后从终端运行，查看报错 |
| 窗口内容偏移、显示不全 | 部分显卡驱动上的绘制问题 | v0.9.5 已修复，升级到更新的版本 |
| 启动后找不到窗口和图标 | GNOME 下没有托盘扩展 | 安装上文提到的扩展，或从应用菜单再次打开 |

更多情况见[安装失败排查](/troubleshooting/install-failed/)。

## 安装后如何验证

从应用菜单打开 FlClash，接受免责声明，在“关于”页核对版本号。随后到“配置”页[导入订阅或配置文件](/guide/import/)并启动，在“请求”页看到新产生的连接即表示工作正常。
