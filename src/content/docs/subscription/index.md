---
path: /subscription/
title: FLClash 订阅配置与兼容性指南：软件、订阅与配置格式
h1: FLClash 订阅配置与兼容性指南
description: 讲清 FLClash 与订阅服务的区别、一份 Clash 配置由哪些部分组成、更换 Concord 内核后的格式兼容性要点，以及订阅链接、信任订阅与 MITM 模块相关的安全注意事项。
section: subscription
navLabel: 订阅配置
priority: P1
primaryKeyword: FLClash 订阅
secondaryKeywords: [flclash订阅链接, flclash配置订阅, flclash配置格式]
platforms: Android、Windows、macOS、Linux
appliesTo: FlClash v0.9.6 及以上（Concord 内核）
goal: 理解订阅与客户端各自负责什么，判断手里的配置能否在 FLClash 上使用
published: 2026-12-24
updated: 2026-12-26
order: 40
sources:
  - label: 上游中文 README · 功能
    url: https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md
    note: 通过订阅链接或文件导入配置、内置编辑器、覆写脚本与自定义规则
  - label: Concord 内核 README
    url: https://github.com/concord-net/concord
    note: 读取 Clash 配置；支持的协议与对不支持条目的处理方式
  - label: Concord 兼容性文档
    url: https://github.com/concord-net/concord/blob/main/docs/compatibility.md
    note: 与 mihomo 的行为差异、被拒绝与被忽略的情形
  - label: v0.9.6 发布说明
    url: https://github.com/concord-net/FlClash/releases/tag/v0.9.6
    note: 更换内核后的不兼容变化
  - label: 上游界面文案 arb/intl_zh.arb
    url: https://github.com/concord-net/FlClash/blob/main/arb/intl_zh.arb
    note: 信任此订阅、MITM 风险提示、订阅信息等文字
related:
  - /subscription/providers/
  - /guide/import/
  - /troubleshooting/import-failed/
  - /versions/
  - /guide/modes/
---

搜索“FLClash 订阅”的人，通常想解决两个问题之一：FLClash 自己有没有订阅，以及手里的订阅能不能在 FLClash 上用。本文依次回答，并说明与订阅有关的安全事项。

## 软件与订阅是两回事

| | FLClash（客户端） | 订阅（配置来源） |
| --- | --- | --- |
| 是什么 | 一个开源的应用程序 | 一条链接，返回一份配置文件 |
| 谁提供 | 上游开源项目 | 你自己搭建的服务，或你购买的服务的提供方 |
| 负责什么 | 读取配置，按规则转发连接 | 提供节点、规则，决定流量与有效期 |
| 是否收费 | 免费，GPL-3.0 协议开源 | 取决于提供方 |
| 出问题找谁 | 上游的 GitHub Issues | 订阅提供方 |

所以：**FLClash 不提供节点，也没有“官方订阅”。** 首次安装后配置页是空的，应用提示“添加一个配置文件后即可开始使用”。上游的免责声明也写明，任何人基于该软件开展的商业活动均与软件的开发者无关。

本站同样不提供订阅链接或“免费节点”，也不会要求你提交订阅地址。还没有订阅的话，可以参考[FLClash 机场推荐对比](/subscription/providers/)（含推广链接）。

## 一份配置里有什么

FLClash 读取的是 Clash 格式的 YAML 配置。了解它的大致结构，有助于看懂报错：

| 部分 | 作用 | 出问题时的表现 |
| --- | --- | --- |
| `proxies` | 节点列表：每个节点的协议、地址与参数 | 节点被搁置，或延迟测试失败 |
| `proxy-groups` | 策略组：把节点组织起来，供规则引用 | 策略组为空，连接被拒绝 |
| `rules` | 规则：决定每条连接交给哪个策略组、直连或拒绝 | 网站走错出口；规则有误时整份配置被拒绝 |
| `dns` | 域名解析方式 | 域名解析失败或变慢 |
| 其他顶层设置 | 端口、模式等 | 一般由应用自身的设置接管 |

订阅链接返回的就是这样一份文件。应用在“配置”页为每份配置显示更新时间；如果订阅服务器提供了用量与到期信息，也会显示出来。

## 配置格式兼容性

v0.9.6 起，FLClash 的内核是 Concord。上游对它的定位是：读取 mihomo 能读取的配置，并力求与 mihomo 行为一致；有差异的地方都记录在兼容性文档里。对普通用户来说，要点如下。

### 大多数现有订阅可以直接使用

Concord 支持的出站协议覆盖了常见的类型，包括 Shadowsocks、VMess、VLESS（含 REALITY）、Trojan、Hysteria2、TUIC、WireGuard、AnyTLS、Snell、SSH、SOCKS5 与 HTTP 等。内容经过 Base64 编码的订阅也可以加载。

### 三种不同的处理结果

当配置里有 Concord 不认识或不支持的东西时，结果分三种，严重程度依次降低：

| 结果 | 触发条件 | 你会看到 |
| --- | --- | --- |
| 整份配置被拒绝 | 配置本身有错：未知或格式错误的规则、非法字段、引用了不存在的对象 | 导入或应用时报错 |
| 节点被搁置并警告 | 节点用了不支持的类型，或其选项无法构成可用节点 | 导入成功，但该节点不可选 |
| 选项被忽略 | 只影响实现方式、不影响结果的选项 | 通常没有任何提示 |

### 升级后需要留意的旧写法

| 旧写法 | 在 v0.9.6 及以后 | 处理建议 |
| --- | --- | --- |
| `relay` 策略组 | 被跳过并警告 | 改用 `dialer-proxy` |
| 仅 sing-shadowsocks2 支持的 Shadowsocks 加密方式 | 节点被跳过 | 请提供方更换加密方式 |
| smart 组的 LightGBM 选项 | 选项被跳过 | 删除 |
| 依赖外部面板的 `/restart`、`/upgrade` | 不再提供 | 在应用内操作 |

如果你的订阅在升级后出现节点减少或报错，先把上表拿去对照，再联系订阅提供方。排查步骤见[订阅导入失败的检查方法](/troubleshooting/import-failed/)；版本与内核的时间线见[版本记录](/versions/)。

## 在订阅之上做自己的定制

直接修改订阅文件有个问题：下次更新可能把改动覆盖掉。上游提供了几种不改动原文件的方式：

- **附加规则、自定义代理与策略组**：在应用里添加，叠加在订阅之上。
- **覆写项**：对所有配置或单个配置覆写某些设置。
- **覆写脚本**：一段脚本，在每次订阅更新后重新处理配置。v0.9.7 起，脚本看到的是下载下来的原始订阅内容。

这些都属于进阶用法。刚开始使用时，原样导入订阅即可。

## 订阅相关的安全注意事项

### 订阅链接等同于凭据

链接里通常包含访问令牌。泄露后别人可以使用你的订阅，消耗你的流量。

- 不要把完整链接发到公开场合；截图前打码。
- 不要把链接粘贴到来源不明的在线转换或检测网站。
- 备份文件里也包含配置，见[配置备份与迁移](/guide/backup/)。
- 怀疑泄露时，到提供方的网站重置订阅链接。

### 谨慎使用来源不明的订阅

一份配置不只决定“怎么出去”。它可以包含入站监听、DNS 设置和规则，来源不明的配置可能把你的流量引向你不知情的地方。应用内有一个“信任此订阅”选项，未信任时订阅里的入站会被移除；应用的说明是“仅建议信任自己的配置或可信的订阅”。

网上流传的“免费订阅”“公益节点”尤其需要警惕：节点的运营者能看到你的连接元数据，未加密的流量内容也可能被看到。

### MITM 模块的风险

v0.9.6 起 FLClash 支持导入用于解密并改写 HTTPS 的模块。应用内的提示写得很直接：开启后，FlClash 能读取发往被解密主机的全部内容，包括 Cookie 和密码；模块的脚本能读取并修改所匹配主机的流量，还能自行发送请求。只在完全信任模块来源时才开启，并且只为确实需要的主机开启。

## 常见问题

**FLClash 能不能用某某服务的订阅？** 取决于该服务是否提供 Clash 格式的订阅链接。多数提供“Clash”或“Clash Meta / mihomo”订阅的服务可以直接使用；个别使用了上表中旧写法的配置需要调整。

**为什么同一个订阅在别的客户端正常，在 FLClash 里节点变少？** 多半是部分节点使用了 Concord 不支持的选项而被搁置。查看应用给出的配置警告。

**订阅显示的流量和到期时间不对？** 这些信息来自订阅服务器，客户端只是显示。请以提供方网站上的数据为准。

**本站会推荐订阅服务吗？** 会。[机场推荐对比](/subscription/providers/)页整理了 20 家可导入 Clash 类客户端的服务，其中的官网链接是推广链接，排序由站长决定，不是官方推荐，也不是实测排名。
