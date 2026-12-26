# FLClash 中文指南（flclashapp.blog）

独立维护的 FLClash 中文资料站：下载导航、使用教程与故障排查。**不是 FlClash 官方网站**，不托管任何安装包，所有下载链接指向上游 [concord-net/FlClash](https://github.com/concord-net/FlClash) 的 GitHub 发布页。

- 框架：Astro 7（静态输出）+ TypeScript + Markdown Content Collections
- 运行时依赖：仅 `astro`；页面默认零框架 JS（主题切换与站内搜索是两个不到 6 KB 的原生脚本）
- 部署目标：Cloudflare Pages

## 本地开发

需要 Node.js ≥ 22.23.4（见 `.nvmrc`），包管理器为 npm（已提交 `package-lock.json`）。

```bash
npm ci
npm run dev        # 开发服务器 http://localhost:4321
npm run build      # 构建到 dist/
npm run preview    # 预览构建产物
```

## 常用脚本

| 命令 | 作用 |
| --- | --- |
| `npm run verify` | 一次跑完：类型检查 → lint → 测试 → 构建 → SEO 自检 → 链接检查 |
| `npm run check` | `astro check` 类型检查 |
| `npm run lint` | ESLint（脚本与浏览器端 JS） |
| `npm test` | Node 内置测试：发布资产解析、内容与数据一致性 |
| `npm run check:seo` | 对 `dist/` 做技术 SEO 自检（标题、描述、H1、canonical、结构化数据、sitemap、重复度等） |
| `npm run check:links` | 站内链接、锚点、孤立页面、下载链接白名单 |
| `npm run check:links:external` | 额外检查外部链接可达性（只发 HEAD，不下载安装包） |
| `npm run releases:update` | 核对上游 GitHub Releases 并更新 `src/data/releases.json` |
| `npm run og` | 重新生成分享图与图标（需本机有中文字体） |
| `npm run indexnow` | IndexNow 预演；加 `-- --submit` 才真正提交 |

## 目录结构

```text
src/
  config/site.ts            站点常量、导航、上游地址
  content.config.ts         内容集合 schema
  content/docs/**           21 篇 Markdown 内容页（URL 由 frontmatter 的 path 决定）
  data/releases.json        上游发布快照（脚本生成，勿手改）
  data/release-notes.zh.json 人工撰写的版本中文摘要
  data/faq.ts               首页 FAQ（同时生成可见内容与 FAQPage 结构化数据）
  lib/                      页面注册表、发布数据、JSON-LD
  layouts/ components/      布局与组件
  pages/                    首页、下载中心、版本记录、搜索、404、sitemap、RSS
public/                     robots.txt、_headers、_redirects、图标、OG 图、浏览器端 JS
scripts/                    更新发布快照、SEO/链接自检、IndexNow、OG 生成
tests/                      单元与一致性测试
docs/                       SEO 计划、关键词映射、来源登记、上线步骤、审计记录
```

## 更新版本信息

上游发布新版本后：

```bash
npm run releases:update     # 刷新快照；上游不可达时保留旧快照并提示
```

若稳定版发生变化，还需要人工完成：

1. 在 `src/data/release-notes.zh.json` 为新标签撰写中文摘要（依据上游发布说明，不要翻译全文）。
2. 检查受影响的页面（版本记录中的说明、各平台页的“常见错误”、排查页的“已修复”表），修改后更新这些页面 frontmatter 的 `updated`。
3. `npm run verify`，通过后提交。

不要手工编辑 `releases.json`，也不要在页面里硬编码版本号、文件路径或哈希值。没有实际内容改动时不要修改 `updated`。

## 更新机场推荐

```bash
npm run providers:import -- "C:\路径\机场资料库_前20家_YYYY-MM-DD.md"
```

- 价格、优惠码、推广链接等字段写入 `src/data/providers.json`（勿手改）；缺字段或链接不一致时脚本会报错且不写入。
- “最低月付 / 最低年付”由 `src/lib/providers.ts` 自动计算（不含限时套餐，未计优惠码），不用手填。
- 介绍、点评与不足写在 `src/data/provider-notes.json`，增减机场时要同步增减，否则构建失败。
- 首页取前 6 家做卡片，其余进列表；完整资料在 `/subscription/providers/`。

## 首页开场动画

首页首屏是滚动驱动的“电影式缩放”（`src/components/CinematicHero.astro`），纯 CSS、无脚本。

- 开关：`src/config/site.ts` 的 `OPENING_ANIMATION`，`'cinematic-zoom'` 开启，`'none'` 为静态首屏。
- 节奏：组件里的 `--travel` 控制推进所需的滚动距离，各图层的 `--to` 控制最终放大倍数。
- 不支持 `animation-timeline` 的浏览器，以及开启“减少动态效果”的用户，会看到静态首屏。

## 新增或修改内容页

1. 在 `src/content/docs/` 下新建 `.md`，文件位置要与 `path` 对应（测试会校验）。
2. 填完整 frontmatter：标题、H1、描述、主关键词（全站唯一）、适用平台与版本、读者目标、来源、相关页面。
3. 同步更新 `docs/KEYWORD-MAP.md`；需要入口的话在 `src/config/site.ts` 的页脚或相关页面中加链接（孤立页面会被 `check:links` 判为错误）。
4. `npm run verify`。

写作约束见 `docs/SEO-PLAN.md`：只写能在上游资料中核对的内容，引用应用内提示时使用原文，未核验的事项直接说明。

## 环境变量

全部为可选，只在部署环境配置，不要提交到仓库（示例见 `.env.example`）：

| 变量 | 用途 |
| --- | --- |
| `PUBLIC_CONTACT_EMAIL` | 联系与纠错页显示的邮箱。**上线前必须配置**，否则该页没有实际联系方式 |
| `BING_VERIFICATION_TOKEN` | Bing Webmaster Tools 的 `msvalidate.01` 值；未配置则不输出验证标签 |
| `INDEXNOW_KEY` | IndexNow key；配置后构建会在站点根目录生成 `<key>.txt` |
| `GITHUB_TOKEN` | 仅 `releases:update` 使用，用于提高 GitHub API 限额 |

## 部署到 Cloudflare Pages

| 设置项 | 值 |
| --- | --- |
| 框架预设 | Astro |
| 构建命令 | `npm run build` |
| 输出目录 | `dist` |
| Node 版本 | 环境变量 `NODE_VERSION=22.23.4`（或更高） |
| 包管理器 | npm（根据 `package-lock.json` 自动识别） |

`public/_headers` 与 `public/_redirects` 会随构建输出，由 Cloudflare Pages 解析。完整的上线、Bing 验证与 IndexNow 步骤见 [docs/BING-LAUNCH.md](docs/BING-LAUNCH.md)。

## 文档

- [docs/SEO-PLAN.md](docs/SEO-PLAN.md)：定位、内容标准与维护节奏
- [docs/KEYWORD-MAP.md](docs/KEYWORD-MAP.md)：关键词与页面映射（含未发布的 P2 计划）
- [docs/SOURCE-REGISTER.md](docs/SOURCE-REGISTER.md)：上游资料核验登记
- [docs/BING-LAUNCH.md](docs/BING-LAUNCH.md)：部署、Bing 与 IndexNow 上线步骤，上线后监控计划
- [docs/SEO-AUDIT.md](docs/SEO-AUDIT.md)：实际执行的验收与测试记录
