// 站点级常量。所有外部地址都来自已核验的上游资料（见 docs/SOURCE-REGISTER.md）。

export const SITE = {
  name: 'FLClash 中文指南',
  nameEn: 'FLClash Guide',
  url: 'https://flclashapp.blog',
  lang: 'zh-CN',
  locale: 'zh_CN',
  description:
    '通过 FLClash 中文指南查找上游发布入口、Windows、Android、macOS 与 Linux 安装包选型说明，了解订阅导入、版本区别及常见故障排查。',
  editor: 'FLClash 中文指南编辑组',
  ogImage: '/og/default.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  // 纠错与反馈方式由站长在上线前确认（见 docs/BING-LAUNCH.md 的待确认项）。
  feedbackUrl: '/contact/',
} as const;

/** 首页开场动画：'cinematic-zoom' 为滚动推进的电影式缩放；'none' 为静态首屏。 */
export const OPENING_ANIMATION: 'cinematic-zoom' | 'none' = 'cinematic-zoom';

export const UPSTREAM = {
  repo: 'https://github.com/concord-net/FlClash',
  releases: 'https://github.com/concord-net/FlClash/releases',
  latest: 'https://github.com/concord-net/FlClash/releases/latest',
  issues: 'https://github.com/concord-net/FlClash/issues',
  readmeZh: 'https://github.com/concord-net/FlClash/blob/main/README_zh_CN.md',
  changelog: 'https://github.com/concord-net/FlClash/blob/main/CHANGELOG.md',
  site: 'https://concord-net.github.io/FlClash/zh',
  telegram: 'https://t.me/FlClash',
  concord: 'https://github.com/concord-net/concord',
  concordCompat: 'https://github.com/concord-net/concord/blob/main/docs/compatibility.md',
  concordPerf: 'https://github.com/concord-net/concord/blob/main/docs/performance.md',
  fdroid:
    'https://chen08209.github.io/FlClash-fdroid-repo/repo?fingerprint=789D6D32668712EF7672F9E58DEEB15FBD6DCEEC5AE7A4371EA72F2AAE8A12FD',
} as const;

export const NAV = [
  { label: '下载', href: '/download/' },
  { label: '使用教程', href: '/guide/' },
  { label: '订阅配置', href: '/subscription/' },
  { label: '机场推荐', href: '/subscription/providers/', badge: '2026–2027' },
  { label: '版本记录', href: '/versions/' },
  { label: '故障排查', href: '/troubleshooting/' },
  { label: '官方资源', href: '/official-links/' },
] as const;

export const FOOTER_GROUPS = [
  {
    title: '下载',
    links: [
      { label: '下载中心', href: '/download/' },
      { label: 'Android APK', href: '/download/android/' },
      { label: 'Windows', href: '/download/windows/' },
      { label: 'macOS', href: '/download/macos/' },
      { label: 'Linux', href: '/download/linux/' },
      { label: '校验安装包', href: '/guide/verify-download/' },
    ],
  },
  {
    title: '教程',
    links: [
      { label: '使用教程', href: '/guide/' },
      { label: '导入订阅与配置', href: '/guide/import/' },
      { label: '出站模式', href: '/guide/modes/' },
      { label: 'TUN（虚拟网卡）', href: '/guide/tun/' },
      { label: '备份与迁移', href: '/guide/backup/' },
      { label: '有 iOS 版吗', href: '/guide/ios/' },
    ],
  },
  {
    title: '排查与对比',
    links: [
      { label: '故障排查', href: '/troubleshooting/' },
      { label: '订阅导入失败', href: '/troubleshooting/import-failed/' },
      { label: '无法连接', href: '/troubleshooting/no-connection/' },
      { label: '安装失败', href: '/troubleshooting/install-failed/' },
      { label: '订阅配置与兼容性', href: '/subscription/' },
      { label: '年度机场推荐（含推广）', href: '/subscription/providers/' },
      { label: '与 Clash Verge Rev 对比', href: '/compare/flclash-clash-verge/' },
    ],
  },
  {
    title: '本站',
    links: [
      { label: '关于本站', href: '/about/' },
      { label: '联系与纠错', href: '/contact/' },
      { label: '隐私政策', href: '/privacy/' },
      { label: '官方资源', href: '/official-links/' },
      { label: '版本记录', href: '/versions/' },
      { label: '全部页面', href: '/search/' },
      { label: '站点地图（XML）', href: '/sitemap.xml' },
      { label: 'RSS', href: '/rss.xml' },
    ],
  },
] as const;

export function absoluteUrl(path: string): string {
  return new URL(path, SITE.url).toString();
}
