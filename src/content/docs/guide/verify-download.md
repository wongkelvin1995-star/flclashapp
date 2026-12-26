---
path: /guide/verify-download/
title: 如何验证 FLClash 安装包来源与 SHA-256 校验值
h1: 如何验证 FLClash 安装包来源与校验值
description: 两步确认 FLClash 安装包可信：先核对下载地址是否为上游 GitHub 仓库，再在 Windows、macOS 或 Linux 上计算文件的 SHA-256 并与上游 SHA256SUMS 文件比对，附各系统命令与结果判读。
section: guide
navLabel: 安装包校验
priority: P1
primaryKeyword: FLClash 安装包校验
secondaryKeywords: [flclash sha256, flclash GitHub安装包, flclash 校验值]
platforms: Windows、macOS、Linux（Android 的 APK 建议在电脑上校验后再传输）
appliesTo: 适用于所有带 SHA256SUMS 文件的上游发布；文件命名以 v0.9.5 及以后为例
goal: 自己动手确认下载到的文件与上游发布的完全一致
published: 2026-12-24
updated: 2026-12-24
order: 25
sources:
  - label: concord-net/FlClash Releases
    url: https://github.com/concord-net/FlClash/releases
    note: 每个发布附带的 SHA256SUMS 文件及其格式（本站已比对 v0.9.7 的文件与发布接口返回的摘要）
  - label: 上游中文 README · 下载与 macOS 首次打开
    url: https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md
    note: 官方下载渠道；macOS 应用未经 Apple 公证的说明
  - label: 上游界面文案 arb/intl_zh.arb
    url: https://github.com/concord-net/FlClash/blob/main/arb/intl_zh.arb
    note: 应用内更新“未通过校验”的提示
related:
  - /official-links/
  - /download/
  - /troubleshooting/install-failed/
  - /versions/
---

验证安装包要回答两个问题：**文件是不是从上游渠道来的**，以及**下载到的文件有没有被改动或损坏**。前者靠核对地址，后者靠比对 SHA-256 校验值。两步加起来只需要几分钟。

## 第一步：核对下载来源

上游的安装包只发布在 GitHub 仓库 `concord-net/FlClash` 的发布页。下载前看一眼浏览器地址栏或链接地址，应当符合下面的形式：

```text
https://github.com/concord-net/FlClash/releases/download/<标签>/<文件名>
```

几点说明：

- 旧地址 `github.com/chen08209/FlClash` 会自动跳转到上面的仓库，属于正常现象。
- 域名必须是 `github.com`。其他域名上的“高速下载”“镜像下载”都不是上游渠道，文件是否被改动无从得知。
- 文件名的结构是 `FlClash-<版本>-<平台>-<架构>`，例如 `FlClash-0.9.7-windows-amd64-setup.exe`。

本站[下载中心](/download/)里的文件链接都符合这个形式；完整的官方入口清单见[官方项目入口核对](/official-links/)。

## 第二步：获取上游的校验值

每个发布的文件列表里都有一个名为 `FlClash-<版本>-SHA256SUMS` 的文本文件。它每行对应一个安装包，格式是“64 位十六进制校验值、两个空格、文件名”：

```text
<64 位十六进制字符>  FlClash-<版本>-android-arm64.apk
<64 位十六进制字符>  FlClash-<版本>-windows-amd64-setup.exe
```

另外，GitHub 的发布接口会为每个文件返回 `sha256` 摘要，发布页的文件列表通常也会显示它。两处的数值应当相同。本站各平台下载页的“查看上游提供的 SHA-256 校验值”折叠区列出了核验当日的数值，但请以上游页面为准。

较早的版本里，这个文件的名字是不带版本前缀的 `SHA256SUMS`（例如 v0.9.0 至 v0.9.3）；再早的部分版本（例如 v0.8.80）没有提供校验文件。

## 第三步：计算本地文件的 SHA-256

下面的命令里，把文件名换成你实际下载的文件。

### Windows

在文件所在的文件夹里打开 PowerShell（按住 Shift 右键空白处，选择“在此处打开 PowerShell 窗口”或“在终端中打开”）：

```powershell
Get-FileHash .\FlClash-0.9.7-windows-amd64-setup.exe -Algorithm SHA256
```

或者使用系统自带的 certutil：

```powershell
certutil -hashfile .\FlClash-0.9.7-windows-amd64-setup.exe SHA256
```

### macOS

打开“终端”，进入下载文件夹：

```bash
cd ~/Downloads
shasum -a 256 FlClash-0.9.7-macos-arm64.dmg
```

### Linux

```bash
sha256sum FlClash-0.9.7-linux-amd64.deb
```

Linux 上还可以让工具自动比对：把 SHA256SUMS 文件和安装包放在同一目录，运行下面的命令。`--ignore-missing` 让它跳过你没有下载的其他文件，输出 `OK` 即表示一致。

```bash
sha256sum -c FlClash-0.9.7-SHA256SUMS --ignore-missing
```

### Android

手机上计算校验值不太方便。更稳妥的做法是在电脑上下载 APK、按上面的方法校验后，再通过数据线传到手机安装。

## 第四步：比对结果

把命令输出的那串字符与上游的数值对照。大小写不同不要紧（Windows 的 `Get-FileHash` 输出大写，其他工具输出小写），**字符必须逐位相同**。实际操作时不必逐个字符看，比对开头 8 位和结尾 8 位，再看总长度是否为 64 位，就足以发现问题。

| 结果 | 含义 | 下一步 |
| --- | --- | --- |
| 完全一致 | 文件与上游发布的一致 | 可以安装 |
| 不一致 | 下载不完整，或文件不是上游发布的那个 | 删除文件，从上游发布页重新下载后再比对 |
| 重新下载后仍不一致 | 你比对的可能不是同一个版本或同一个文件 | 确认版本号、平台与架构都对得上；仍不一致就不要安装 |

## 校验值能证明什么，不能证明什么

需要诚实说明校验的边界：

- **能证明**：你手里的文件与上游发布页上的那个文件逐字节相同，没有在下载途中损坏，也没有被中间环节替换。
- **不能证明**：软件本身的行为。校验值与安装包放在同一个发布页上，它只能保证“这就是上游发布的东西”。
- **系统的安全提示是另一回事**：上游说明 macOS 版未经 Apple 公证，首次打开会被系统拦截，这与校验值是否一致无关，处理方法见[macOS 下载页](/download/macos/)。本站没有核验 Windows 安装包的代码签名情况，请不要把“没有弹出警告”当作来源证明，也不要因为弹出警告就关闭安全软件——以校验值为准。

## 应用内更新的校验

通过应用内更新下载新版本时，应用会自行校验文件。如果提示“下载的更新未通过校验”，说明下载到的文件有问题，应用不会安装它；这时可以重试，或到上游发布页手动下载并按本文方法校验。

## 常见错误

- **找不到文件**：命令提示文件不存在，多半是终端当前所在的文件夹不对。先进入下载文件夹再运行。
- **比对了错误的行**：SHA256SUMS 里有十几行，注意找到与你的文件名完全相同的那一行，尤其要分清 `amd64` 与 `arm64`、`setup` 与 `portable`。
- **文件名带有“(1)”**：浏览器对重复下载的文件会自动改名，这不影响校验值，但用 `sha256sum -c` 自动比对时会因为文件名对不上而被跳过。
- **校验的是压缩包里的文件**：便携版应当校验下载到的 `.zip` 本身，而不是解压出来的程序。

安装环节的其他问题见[安装失败排查](/troubleshooting/install-failed/)。
