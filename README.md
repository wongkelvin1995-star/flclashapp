# FLClash 中文指南：下载、安装、使用与机场推荐

FLClash（上游写作 FlClash）是一款开源、无广告的多平台代理客户端，支持 Android、Windows、macOS 和 Linux。这里整理了安装包选择、安装步骤、使用方法和常见问题，并附 2026–2027 年度机场推荐。

> [!NOTE]
> 本仓库是独立维护的中文资料站源码，**不是 FlClash 官方项目**，也不托管安装包，下载链接都指向上游 [concord-net/FlClash](https://github.com/concord-net/FlClash)。机场推荐部分含推广链接，已在该节注明。

## 目录

- [FLClash 是什么](#flclash-是什么)
- [下载](#下载)
- [安装](#安装)
- [使用指南](#使用指南)
- [常见问题](#常见问题)
- [2026–2027 年度机场推荐](#20262027-年度机场推荐)
- [资料来源与说明](#资料来源与说明)

## FLClash 是什么

- **读取 Clash 格式的配置**：可以用订阅链接、本地文件或二维码导入。
- **按规则分流**：不同网站走不同出口，也可以切换为全局或直连。
- **两种接管方式**：系统代理适合浏览器；虚拟网卡（TUN）可以接管命令行工具、游戏等不读取系统代理的程序。
- **看得到每条连接**：请求、DNS 查询和日志都能查看，连接失败会显示原因。
- **备份与恢复**：支持 WebDAV 或本地文件。

FLClash 只是客户端，**不自带节点**，需要你自己准备订阅或配置文件。

> 从 v0.9.6 起，内核由 mihomo（Clash.Meta）换成了 Rust 编写的 Concord。大多数配置可以直接用，但 `relay` 策略组等少数旧写法会被跳过并给出警告。

## 下载

<!-- downloads:start（由 npm run readme 生成，勿手改） -->
核验时的稳定版是 **[v0.9.7](https://github.com/concord-net/FlClash/releases/tag/v0.9.7)**，发布于 2026-12-20（UTC），校验值见 [SHA256SUMS](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-SHA256SUMS)。更新的版本请看[上游最新发布页](https://github.com/concord-net/FlClash/releases/latest)。

| 系统 | 安装包（直接链接到上游 GitHub） |
| --- | --- |
| Android | [arm64 APK（多数手机）](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-android-arm64.apk) · [armv7 APK（旧 32 位设备）](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-android-armv7.apk) · [x86_64 APK（模拟器）](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-android-amd64.apk) |
| Windows 10+ | [x64 安装版](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-windows-amd64-setup.exe) · [x64 便携版](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-windows-amd64-portable.zip) · [ARM64 安装版](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-windows-arm64-setup.exe) · [ARM64 便携版](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-windows-arm64-portable.zip) |
| macOS 12+ | [Apple 芯片 DMG](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-macos-arm64.dmg) · [Intel DMG](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-macos-amd64.dmg) |
| Linux x64 | [.deb](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-linux-amd64.deb) · [.rpm](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-linux-amd64.rpm) · [AppImage](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-linux-amd64.AppImage) |
| Linux ARM64 | [.deb](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-linux-arm64.deb) · [.rpm](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-linux-arm64.rpm) · [AppImage](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-linux-arm64.AppImage) |
<!-- downloads:end -->

**不确定选哪个？**

- **Android**：先选 arm64；提示不兼容再换 armv7。
- **Windows**：在“设置 → 系统 → 系统信息”查看系统类型。Intel 和 AMD 处理器选 x64，骁龙等 ARM 处理器选 ARM64。
- **macOS**：点苹果菜单的“关于本机”。显示 Apple M 系列选 Apple 芯片版，显示 Intel 选 Intel 版。
- **Linux**：运行 `uname -m`，`x86_64` 对应 x64，`aarch64` 对应 ARM64。Debian、Ubuntu 用 `.deb`，Fedora、openSUSE 用 `.rpm`，其他发行版用 AppImage。
- **iPhone / iPad**：上游没有发布 iOS 版本，自称“FLClash iOS 版”的下载都不是上游提供的。

## 安装

**Android**：打开 APK，按提示允许“安装未知应用”后安装。第一次启动代理时，系统会询问是否建立 VPN 连接，点允许。

**Windows**：运行安装版按向导完成；便携版要先完整解压再运行。安全软件弹出提示时，先核对校验值，不要为此关闭安全软件。

**macOS**：打开 DMG，把 FlClash 拖进“应用程序”。应用未经 Apple 公证，第一次会被拦截，可以在“系统设置 → 隐私与安全性”点“仍要打开”，或运行上游给出的命令：

```bash
xattr -dr com.apple.quarantine /Applications/FlClash*.app
```

也可以用 Homebrew 安装：

```bash
brew tap chen08209/tap
brew install --cask flclash
```

**Linux**：把下面的文件名换成你下载的那个。GNOME 桌面要另装 AppIndicator 扩展才会显示托盘图标。

```bash
sudo apt install ./FlClash-<版本>-linux-amd64.deb    # Debian、Ubuntu
sudo dnf install ./FlClash-<版本>-linux-amd64.rpm    # Fedora
chmod +x FlClash-<版本>-linux-amd64.AppImage && ./FlClash-<版本>-linux-amd64.AppImage
```

**核对文件是否完整**：计算 SHA-256，与发布页的 SHA256SUMS 比对，完全相同再安装。

```bash
sha256sum <文件名>         # Linux
shasum -a 256 <文件名>     # macOS
Get-FileHash <文件名>      # Windows PowerShell
```

## 使用指南

1. **接受免责声明。** 首次打开点“同意”，内核才会启动。
2. **导入配置。** 在“配置”页点“添加配置”，选择“URL”并粘贴订阅链接；也可以选文件或二维码。
3. **选模式。** 在仪表盘的“出站模式”里选择，第一次用建议保持“规则”。
4. **选节点。** 在“代理”页做一次延迟测试，选一个有延迟数值的节点。
5. **启动并确认。** 点“启动”，再访问一个网站。“请求”页出现对应的连接，就说明流量已经经过 FLClash。

| 出站模式 | 效果 | 适合 |
| --- | --- | --- |
| 规则 | 按配置里的规则决定走代理、直连或拒绝 | 日常使用 |
| 全局 | 所有连接走同一个出口 | 临时排查规则问题 |
| 直连 | 不经过代理 | 临时停用代理 |

桌面端要打开“系统代理”，浏览器才会经过 FLClash。只有个别程序不走代理时，再开启“虚拟网卡”，它需要管理员授权。

## 常见问题

| 现象 | 先检查 |
| --- | --- |
| 安装不上 | 架构是否选对、系统版本是否够新、文件校验值是否一致 |
| 订阅导入失败 | 链接是否完整、当前网络能否访问订阅地址、订阅是否为 Clash 格式 |
| 节点比预期少 | 当前内核不支持的节点会被搁置，查看应用给出的配置警告 |
| 启动后没有网络 | 是否选中了配置、出站模式是否正确、节点延迟测试是否全部失败 |
| 浏览器正常，某个程序不走代理 | 开启“虚拟网卡” |
| 提示虚拟网卡授权失败 | 关闭再打开开关，按提示授权；Windows 提示 Helper 服务不可用时，重新安装 |
| 换设备 | 用“备份与恢复”。高版本的备份不能在低版本上恢复 |

软件本身的 Bug 请提交到[上游 Issues](https://github.com/concord-net/FlClash/issues)，提交前删掉日志里的订阅链接。

## 2026–2027 年度机场推荐

> [!IMPORTANT]
> **推广说明：** 本节的“官网”都是推广链接，你通过它们购买，站长可能获得佣金。排序由站长决定，不是行业公认排名，也不是实测成绩，与 FlClash 上游项目无关。价格和规则来自站长整理的资料，本站未独立验证，请以结算页为准。

<!-- providers:start（由 npm run readme 生成，勿手改） -->
资料日期 2026-12-23。价格是未计优惠码的原价，不含限时套餐；最低年付多为流量较小的年付小包。

| 排名 | 机场 | 最低月付 | 最低年付 | 线路 | 协议 | 优惠码 | 官网（推广） |
| :-: | --- | --- | --- | --- | --- | --- | --- |
| 1 | **灵动云** | ¥20<br>100 GB/月 | ¥99<br>70 GB/月 | IEPL 专线 | Shadowsocks | `ld888` | [官网](https://varnexa.lingdongaff.com/#/?code=LUCcoYub) |
| 2 | **暮光加速** | ¥20<br>120 GB/月 | ¥109<br>70 GB/月 | BGP 接入 + IPLC 出口 | VLESS | `mm88` | [官网](https://varnexa.twilightaff.com/#/?code=J541nwG0) |
| 3 | **微风网络** | ¥25<br>200 GB/月 | ¥99<br>60 GB/月 | IPLC 专线 | VLESS | `weifeng90` | [官网](https://edp01.breezenetaff.com/#/?code=ERPDWCI0) |
| 4 | **飞猫云** | ¥25<br>150 GB/月 | ¥84<br>50 GB/月 | IPLC 专线 | Shadowsocks、VLESS | `flycat888` | [官网](https://flycat1.flycatvipaff.cc/#/?code=Sy0560Tc) |
| 5 | **大佬云** | ¥19.99<br>120 GB/月 | ¥96<br>60 GB/月 | IEPL 专线 | VLESS | `dly888` | [官网](https://a01vipaff.dalaoyunaff.com/#/?code=VNBNRLZL) |
| 6 | **飞V** | ¥25<br>150 GB/月 | ¥99<br>65 GB/月 | IEPL / IPLC，美国为 BGP 直连 | Shadowsocks | `fly20` | [官网](https://varnexa.flyvaff.com/#/?code=RQu8TVtE) |
| 7 | **浪网** | ¥30<br>150 GB/月 | ¥119<br>80 GB/月 | IEPL 专线 | VLESS | `lw888` | [官网](https://varnexa.wavenetaff.com/#/?code=auP9Tve0) |
| 8 | **隐形人** | ¥24<br>144 GB/月 | ¥109<br>80 GB/月 | IEPL 专线 | VLESS（配合 TLS / REALITY） | `yxr888` | [官网](https://varnexa.invisibleaff.com/#/?code=EK3xs9ZO) |
| 9 | **梯子云** | ¥25<br>125 GB/月 | ¥89<br>60 GB/月 | 入门档为中转，高阶起为 IEPL | VLESS | `tzy888` | [官网](https://tiziy01.ladderaff.com/#/?code=LGBPYVFE) |
| 10 | **无忧连接** | ¥25<br>160 GB/月 | ¥79<br>50 GB/月 | IPLC 专线 | VLESS、Trojan、Hysteria2 | `wuyou666` | [官网](https://wep01.worryfreeaff.com/#/?code=FCliUHlf) |
| 11 | **Firefly** | ¥25<br>150 GB/月 | ¥96<br>60 GB/月 | IPLC 专线 | VLESS | `firefly` | [官网](https://vip02.fireflyaff.com/#/?code=xoDD1QBg) |
| 12 | **全球云** | ¥20<br>120 GB/月 | ¥99<br>59 GB/月 | BGP 接入 + 专线出口 | VLESS、Shadowsocks | `qq88` | [官网](https://n3oplhjnm.quanqiugttt1.club/#/?code=dNDKX0yU) |
| 13 | **唯兔云** | ¥19.9<br>150 GB/月 | ¥79.9<br>45 GB/月 | IPLC 专线 | VLESS、Shadowsocks | `rabbit` | [官网](https://fast.v2yunvipaff.com/#/?code=j6Rl9xQZ) |
| 14 | **灵猫网络** | ¥25<br>150 GB/月 | ¥85<br>45 GB/月 | IPLC 专线 | Shadowsocks、VLESS | `lingmao` | [官网](https://vip02.civetaff.com/#/?code=V5tYYZpW) |
| 15 | **跨界云** | ¥20<br>120 GB/月 | ¥96<br>60 GB/月 | IPLC 专线 | VLESS、Trojan、Shadowsocks | `kuajie` | [官网](https://vip02.kuajieaff.com/#/?code=RRYaGiux) |
| 16 | **闪跃** | ¥24<br>150 GB/月 | ¥96<br>60 GB/月 | IPLC 专线 | VLESS | `shanyue` | [官网](https://vip02.flashleapaff.com/#/?code=lD8lLXqy) |
| 17 | **Sogo云** | ¥25<br>150 GB/月 | ¥98<br>60 GB/月 | IEPL 专线 | VLESS、Shadowsocks | `SOGO10000` | [官网](https://wzjc.sogoyunaff.cc/#/?code=NVvbkIIM) |
| 18 | **星岛梦** | ¥25<br>150 GB/月 | ¥96<br>60 GB/月 | IEPL / IPLC 专线 | Shadowsocks | `nmw888` | [官网](https://vip05.xdmaffvip.com/#/?code=hwCvKvoe) |
| 19 | **光速云** | ¥25<br>168 GB/月 | ¥99<br>69 GB/月 | IEPL 专线 | VLESS、Shadowsocks | `AMM` | [官网](https://eszqd.guangzssytt.cyou/#/?code=nnRRD56A) |
| 20 | **神行加速** | ¥19.88<br>100 GB/月 | ¥96<br>60 GB/月 | IPLC 专线 | VLESS | `sx0077` | [官网](https://a01vipaff.shenxingaff.com/#/?code=jPcNagIs) |

<details>
<summary><b>展开 20 家机场的介绍、优惠码范围与退款规则</b></summary>

**1. 灵动云**（成立于 2026 年 7 月）：2026 年 7 月上线的新服务。从最便宜的档位到最贵的档位，用的都是同样的 60 个节点，香港占 20 个，其余四地各 10 个。付款周期最长可到三年，周期越长折扣越大；另有不过期的流量包和独享定制线路。

- 推荐理由：四档周期套餐共用同一套 IEPL 专线，只按流量分档，不用纠结哪一档线路更好。任意套餐都可以找客服要订阅链接。
- 需要注意：没有免费试用；节点只有香港、台湾、日本、新加坡、美国五个地区。
- 优惠码：`ld888`，8 折；适用于 拂风、驭浪、破晓、凌霄四档周期套餐（含长周期）
- 退款：可申请退款与升级补差价，具体条件以平台指引为准
- [前往灵动云官网（推广链接）](https://varnexa.lingdongaff.com/#/?code=LUCcoYub)

**2. 暮光加速**（成立于 2026 年 6 月）：2026 年 6 月上线，也叫暮光网络。国内一段用 BGP 智能路由就近接入，跨境一段走 IPLC 专线。四档套餐从每月 120 GB 排到 1500 GB，每档都有月付、季付、半年付和年付。

- 推荐理由：流量买得越多单价越低，适合每月用量在 100 GB 以上、多台设备共用的人。
- 需要注意：客服走工单，不是即时聊天；想用微信或 USDT 付款要先联系客服。
- 优惠码：`mm88`，8 折；适用于 周期套餐
- 退款：提供退款，具体条件请先询问客服
- [前往暮光加速官网（推广链接）](https://varnexa.twilightaff.com/#/?code=J541nwG0)

**3. 微风网络**（成立于 2023 年）：2023 年成立，只做三档周期套餐，每档流量都给得比较多。资料标注节点使用住宅 IP。设备数量不限，但所有设备共用一份流量，家里人多时要留意消耗。

- 推荐理由：入门档 ¥25 就有 200 GB，线路全部标注为 IPLC 专线，适合看视频多、流量消耗大的人。
- 需要注意：不支持退款，也没有免费试用；台湾节点只有 5 个。
- 优惠码：`weifeng90`，9 折；适用于 乘风、破风、御风
- 退款：不支持退款
- [前往微风网络官网（推广链接）](https://edp01.breezenetaff.com/#/?code=ERPDWCI0)

**4. 飞猫云**（成立于 2023 年）：2023 年成立，面向学生、新手和轻度用户。除了五个常用地区，还有韩国、马来西亚、越南、泰国、印度、英国、法国、德国、阿根廷等节点。年付 8 折、两年付 7 折、三年付 6 折。

- 推荐理由：地区铺得比较开，有韩国、东南亚和欧洲节点。学生版 ¥84/年、每月 50 GB，适合轻度使用。
- 需要注意：优惠码不能用于月付，季付及以上才有效；没有免费试用。
- 优惠码：`flycat888`，8 折；适用于 季付及以上周期套餐；新用户专享
- 退款：需联系客服，根据订单条款处理
- [前往飞猫云官网（推广链接）](https://flycat1.flycatvipaff.cc/#/?code=Sy0560Tc)

**5. 大佬云**（成立于 2026 年）：2026 年上线。套餐分两组：初云两档目前只有月付，适合先试；凌云和御云有季付与年付，适合确定长期用的人。资料标注使用原生 IP，单节点最高 2.5 Gbps。

- 推荐理由：¥19.99 的月付能先体验一个月专线，优惠码对所有套餐有效，但只能用一次，留到要买的那一单再填。
- 需要注意：只支持支付宝付款；没有半年付。
- 优惠码：`dly888`，7 折；适用于 所有套餐；一次性使用
- 退款：需联系客服申请退款
- [前往大佬云官网（推广链接）](https://a01vipaff.dalaoyunaff.com/#/?code=VNBNRLZL)

**6. 飞V**（成立于 2026 年）：2026 年上线，按流量分四档，从每月 150 GB 到 1.8 TB。当月流量用完可以买同档重置包继续用，不必升级套餐。想在电视盒子或软路由上用，资料建议先问客服再买。

- 推荐理由：把每个地区走什么线路都标了出来，买之前可以先对照自己常用的地区。
- 需要注意：美国节点是 BGP 直连优化，不是专线；客服工单只在工作时间内处理，订阅链接要提前申请。
- 优惠码：`fly20`，8 折（例如入门方案月付折后约 ¥20）；适用于 入门、进阶、高端、商业四档周期套餐（含长周期）；新用户首单专享，每个账号限用一次
- 退款：联系客服确认订单退款条件
- [前往飞V官网（推广链接）](https://varnexa.flyvaff.com/#/?code=RQu8TVtE)

**7. 浪网**（成立于 2026 年 7 月）：2026 年 7 月上线，卖点集中在线路：企业级 IEPL 专线，加上三网优化和负载均衡。四档套餐从每月 150 GB 到 2000 GB，还有独享专线和独立公网 IP 的定制包。客服有 Telegram 真人和工单两种。

- 推荐理由：商业档每月 2000 GB、月付 ¥200，面向重度用量和小团队。
- 需要注意：入门档月付 ¥30，起步价高于这份名单里的其他服务；退款和试用规则都要先问客服。
- 优惠码：`lw888`，8 折；适用于 常规周期套餐；新用户首单专享
- 退款：需联系客服
- [前往浪网官网（推广链接）](https://varnexa.wavenetaff.com/#/?code=auP9Tve0)

**8. 隐形人**（成立于 2026 年）：2026 年上线，全部节点标注为 IEPL 专线，协议是配合 TLS / REALITY 的 VLESS。常规订阅不限设备，另有年付小包、不过期流量包和独享带宽的定制版。客服标注为 24 小时在线。

- 推荐理由：资料中写明支持不满意退款（以条款为准），也列出了 Linux 支持，在意售后的人可以先看它。
- 需要注意：一次性流量包按档位限 1、2、3 台设备；没有免费试用。
- 优惠码：`yxr888`，8 折；适用于 全部套餐（个别套餐无法使用时，需联系客服核对）；新用户限用一次
- 退款：支持不满意退款，适用范围以条款为准
- [前往隐形人官网（推广链接）](https://varnexa.invisibleaff.com/#/?code=EK3xs9ZO)

**9. 梯子云**（成立于 2025 年）：2025 年成立。它和别家不同的是线路跟着档位走：初阶是基础中转，中阶做了三网入口优化，高阶才是 IEPL 专线。所以在这里选套餐，等于同时在选流量和线路。

- 推荐理由：订阅链接的用途写得最具体，除 Clash 外还列出了 Clash Verge、sing-box，适合同时用几种客户端的人。
- 需要注意：¥25 的初阶档是基础中转，不是专线；未见正式的退款政策。
- 优惠码：`tzy888`，8 折；适用于 初阶网络·基础视界（125 GB/月）
- 退款：未见正式退款政策，以面板条款或客服书面答复为准
- [前往梯子云官网（推广链接）](https://tiziy01.ladderaff.com/#/?code=LGBPYVFE)

**10. 无忧连接**（成立于 2026 年）：2026 年上线，强调跨境电商和 TikTok 场景。线路分等级：入门的舒心是高级 IPLC，往上是黄金和钻石 IPLC，另有一档单独的 IEPL 专线套餐。买之前先看清每一档对应的等级。

- 推荐理由：协议有 VLESS、Trojan、Hysteria2 三种；¥79/年的 MINI 套餐每月 50 GB，适合当备用线路。
- 需要注意：台湾节点只有 5 个；没有免费试用，只能买月付体验。
- 优惠码：`wuyou666`，8 折；适用于 舒心链接（160 GB/月，月付 ¥25）
- 退款：依实际订单条件处理，以客服答复为准
- [前往无忧连接官网（推广链接）](https://wep01.worryfreeaff.com/#/?code=FCliUHlf)

**11. Firefly**（成立于 2026 年）：2026 年上线的入门型服务。四档套餐从每月 150 GB 到 1000 GB，线路类型相同，不用比较线路等级。用量小可以看每月 60 GB 的年付版，偶尔用可以看 100 GB 的不限时套餐。

- 推荐理由：只有四档周期套餐，结构简单，一眼能看懂，适合不想研究套餐的人。
- 需要注意：付款只有支付宝和 USDT；没有半年付。
- 优惠码：`firefly`，8 折；适用于 Lite、Plus、Blaze、Nova；新用户专享
- 退款：通过工单申请，以客服答复为准
- [前往Firefly官网（推广链接）](https://vip02.fireflyaff.com/#/?code=xoDD1QBg)

**12. 全球云**（成立于 2026 年）：2026 年上线，四档套餐从每月 120 GB 到 1500 GB。周期越长折扣越深：年付 8 折、两年付 7 折、三年付 6 折。需要固定 IP 的人，可以看带独立公网 IP 的独享节点。

- 推荐理由：长周期折扣给得深，三年付 6 折，资料也写明支持路由器。
- 需要注意：五个常用地区以外的节点要联系客服增加；退款没有公开的固定规则，买长周期前务必先问清楚。
- 优惠码：`qq88`，8 折；适用于 BGP 智能优化·入门方案（120 GB/月，月付 ¥20）；新用户专享
- 退款：以客服答复为准
- [前往全球云官网（推广链接）](https://n3oplhjnm.quanqiugttt1.club/#/?code=dNDKX0yU)

**13. 唯兔云**（成立于 2025 年）：2025 年成立，也叫 V2云。共 65 个节点，在五个常用地区之外多了马来西亚 2 个、英国、德国、法国各 1 个。档位分得细，节假日还会限时开放更便宜的 100 GB 档。

- 推荐理由：¥19.9 的普通版每月 150 GB，另有马来西亚和欧洲节点。
- 需要注意：优惠码是 9 折，力度较小；退款不公布固定比例和期限。
- 优惠码：`rabbit`，9 折；适用于 普通版、进阶版、专业版、至尊版；新用户专享
- 退款：依实际订单处理，不公布固定比例和期限
- [前往唯兔云官网（推广链接）](https://fast.v2yunvipaff.com/#/?code=j6Rl9xQZ)

**14. 灵猫网络**（成立于 2026 年）：2026 年上线，主力套餐只有 Small 和 Big 两档，按用量二选一即可。年付价比较突出：Big 月付 ¥45，一年只要 ¥295。流量用完可以买加油包，资料标注最大带宽 1000 Mbps。

- 推荐理由：年付更划算：Big 套餐每月 300 GB，一年 ¥295。
- 需要注意：主力套餐只有两档；没有公布正式的退款条款，年付前要先咨询客服。
- 优惠码：`lingmao`，8 折；适用于 Small、Big
- 退款：未公布正式退款条款，需咨询客服
- [前往灵猫网络官网（推广链接）](https://vip02.civetaff.com/#/?code=V5tYYZpW)

**15. 跨界云**（成立于 2023 年）：2023 年成立，流量越大单价降得越明显，从入门的 120 GB 到顶档的 1800 GB。只有轻云一档提供季付，其余三档是月付和年付。不限制登录设备数。

- 推荐理由：顶档每月 1800 GB、月付 ¥130，适合流量用得特别多的人。
- 需要注意：客服只在上班时间可咨询，索取订阅链接别拖到晚上；中高档没有季付。
- 优惠码：`kuajie`，8 折；适用于 全部周期套餐；新用户专享
- 退款：可通过工单申请，以客服答复为准
- [前往跨界云官网（推广链接）](https://vip02.kuajieaff.com/#/?code=RRYaGiux)

**16. 闪跃**（成立于 2026 年）：2026 年上线，英文名 FlashLeap。四档套餐走同样的线路，只差流量和价格，每档有月付、季付、年付。除了常见的四个系统，资料还列出了 Linux。

- 推荐理由：全部节点都标注为 IPLC 专线，不做线路分级，也支持 Linux。
- 需要注意：台湾节点只有 5 个；没有免费试用。
- 优惠码：`shanyue`，8 折；适用于 闪动、飞跃、瞬移、跃迁
- 退款：可通过工单申请，以客服答复为准
- [前往闪跃官网（推广链接）](https://vip02.flashleapaff.com/#/?code=lD8lLXqy)

**17. Sogo云**（成立于 2026 年）：2026 年上线，有两条产品线：每 30 天刷新的周期套餐，和用完为止的不限时流量包。天天用选前者，偶尔用选后者。IEPL 专线之外还做了三网 BGP 优化。

- 推荐理由：不限时流量包从 120 GB 到 1000 GB 共四种，用量忽多忽少的人不用被每月清零催着用；支持主流软路由。
- 需要注意：不支持退款，也没有免费试用；客服渠道是工单。
- 优惠码：`SOGO10000`，8 折；适用于 基础版（150 GB/月，月付 ¥25）
- 退款：不支持退款
- [前往Sogo云官网（推广链接）](https://wzjc.sogoyunaff.cc/#/?code=NVvbkIIM)

**18. 星岛梦**（成立于 2025 年 10 月）：2025 年 10 月上线。买法分三种：按月刷新的周期套餐、每月 60 GB 的年付小包、永不过期的流量包。电脑、手机和路由器可以同时在线，资料标注单节点峰值可到 2.5 Gbps。

- 推荐理由：按月、按年、买断流量都有，1 TB 永久不限时包 ¥600，适合想买一次慢慢用的人。
- 需要注意：优惠码是 9 折且只用于入门档；没有固定的无理由退款承诺。
- 优惠码：`nmw888`，9 折；适用于 超量150G（150 GB/月，月付 ¥25）；新用户专享
- 退款：按订单及套餐条款执行，无固定无理由退款承诺
- [前往星岛梦官网（推广链接）](https://vip05.xdmaffvip.com/#/?code=hwCvKvoe)

**19. 光速云**（成立于 2020 年）：2020 年成立。主力节点在香港、日本、新加坡和美国，另有马来西亚、英国、法国、德国、土耳其、泰国、巴西等地。半年付和年付的价格降幅比较大，还有一款 ¥147 的 247 GB 永久套餐。

- 推荐理由：资料标注 2020 年成立，是这份名单里成立最早的一家；地区也多，包括英国、法国、德国、土耳其、巴西等。
- 需要注意：优惠码不适用于年付；特殊商品不支持退款，下单前要确认所买套餐是否属于此类。
- 优惠码：`AMM`，8 折；适用于 极速A版（168 GB/月，月付 ¥25）；新用户专享
- 退款：特殊商品不支持退款
- [前往光速云官网（推广链接）](https://eszqd.guangzssytt.cyou/#/?code=nnRRD56A)

**20. 神行加速**（成立于 2026 年 9 月）：2026 年 9 月上线，是名单里最新的一家。四档套餐从每月 100 GB 到 666 GB，资料标注节点使用原生家宽 IP，并做了三网优化。首次购买有新客折扣，续费按原价算。

- 推荐理由：¥19.88 的月付是名单里最低的常规月付，新客优惠码是 7 折。
- 需要注意：退款条款未公开，也没有免费试用；资料标注的最高带宽是 500 Mbps。
- 优惠码：`sx0077`，7 折；适用于 神行·性价比包、基础包、进阶包、尊享包；新客专享（请勿与客户端识别码 xs0077 混淆）
- 退款：退款条款未公开
- [前往神行加速官网（推广链接）](https://a01vipaff.shenxingaff.com/#/?code=jPcNagIs)

</details>
<!-- providers:end -->

**买完怎么导入 FLClash**

1. 这些服务的订阅链接都要找客服获取。告诉客服：“我要在 FLClash 里使用，需要 Clash 格式的订阅链接。”
2. 在 FLClash 的“配置”页点“添加配置 → URL”，粘贴链接。
3. 选中这份配置，做一次延迟测试，然后启动。

**付款前先确认**

- 第一次先买月付，在晚上高峰时段多试几天，满意再考虑年付。
- 问清楚退款条件，以及你要买的那一档能不能在 FLClash 里使用。
- 核对优惠码的适用范围，以结算页显示的金额为准。
- 订阅链接等同于账号凭据，不要发给别人。
- 请自行了解并遵守所在地关于网络服务的法律法规。

## 资料来源与说明

- 软件信息依据上游的 [README](https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md)、[发布说明](https://github.com/concord-net/FlClash/releases)和应用中文界面文案整理，没有在每种设备上逐一实测。
- FlClash 是上游项目的名称，以 GPL-3.0 协议开源。本仓库与该项目没有隶属关系。
- 网站的开发、更新与部署说明见 [DEVELOPMENT.md](DEVELOPMENT.md)。
