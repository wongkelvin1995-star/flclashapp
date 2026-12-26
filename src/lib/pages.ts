import { getCollection, type CollectionEntry } from 'astro:content';
import { releases } from '@/lib/releases';
import { providers } from '@/lib/providers';

export type DocEntry = CollectionEntry<'docs'>;

export interface PageMeta {
  path: string;
  title: string;
  h1: string;
  description: string;
  navLabel: string;
  section: string;
  priority: 'P0' | 'P1' | 'support';
  primaryKeyword: string;
  secondaryKeywords: string[];
  published: Date;
  updated: Date;
  article: boolean;
  /** 纯文本，用于站内搜索索引 */
  text?: string;
}

const LAUNCH = new Date('2026-12-24T00:00:00Z');
const PROVIDERS_ADDED = new Date('2026-12-26T00:00:00Z');

/** 依赖发布快照的页面：lastmod 取“页面内容修改日”与“快照中稳定版发布日”的较晚者（而不是每日构建时间）。 */
function releaseAwareDate(base: Date): Date {
  const p = releases.stable?.publishedAt ? new Date(releases.stable.publishedAt) : null;
  if (p && p.getTime() > base.getTime()) return new Date(p.toISOString().slice(0, 10) + 'T00:00:00Z');
  return base;
}

/** 用 .astro 编写的页面（首页、下载中心、版本记录）的元数据。 */
export const STATIC_PAGES: PageMeta[] = [
  {
    path: '/',
    title: 'FLClash 下载与使用教程｜Windows、安卓、Mac、Linux 中文指南',
    h1: 'FLClash 下载、安装与使用指南',
    description:
      '通过 FLClash 中文指南查找上游发布入口、Windows、Android、macOS 与 Linux 安装包选型说明，了解订阅导入、版本区别及常见故障排查。',
    navLabel: '首页',
    section: 'home',
    priority: 'P0',
    primaryKeyword: 'FLClash',
    secondaryKeywords: ['flclash客户端', 'flclash中文'],
    published: LAUNCH,
    updated: releaseAwareDate(PROVIDERS_ADDED),
    article: false,
  },
  {
    path: '/download/',
    title: 'FLClash 下载中心：各系统安装包与版本选择',
    h1: 'FLClash 下载中心',
    description:
      '按系统与处理器架构选择 FLClash 安装包：Android APK、Windows 安装版与便携版、macOS DMG、Linux deb/rpm/AppImage，全部链接指向上游 GitHub 发布页并附核验日期。',
    navLabel: '下载中心',
    section: 'download',
    priority: 'P0',
    primaryKeyword: 'FLClash 下载',
    secondaryKeywords: ['flclash最新版', 'flclash安装包', 'flclash官方下载入口'],
    published: LAUNCH,
    updated: releaseAwareDate(LAUNCH),
    article: false,
  },
  {
    path: '/versions/',
    title: 'FLClash 版本记录与更新说明：稳定版、预览版与内核变化',
    h1: 'FLClash 版本记录与更新说明',
    description:
      '按时间线整理 FLClash 近期版本：当前稳定版与发布日期、正式版与预览版的区别、从 mihomo 到 Concord 内核的切换节点，每条记录都链接到上游发布说明。',
    navLabel: '版本记录',
    section: 'versions',
    priority: 'P0',
    primaryKeyword: 'FLClash 最新版本',
    secondaryKeywords: ['flclash版本', 'flclash更新日志'],
    published: LAUNCH,
    updated: releaseAwareDate(LAUNCH),
    article: false,
  },
  {
    path: '/subscription/providers/',
    title: 'FLClash 配置机场推荐 2026–2027：20 家价格、线路与协议排名',
    h1: '2026–2027 年度 FLClash 配置机场推荐',
    description:
      '站长整理的 2026–2027 年度 FLClash 配置机场推荐（含推广链接）：20 家的最低月付、最低年付、IEPL/IPLC 线路、协议、节点、优惠码与退款规则，并说明怎样把订阅导入 FLClash。',
    navLabel: '机场推荐 2026–2027',
    section: 'subscription',
    priority: 'P1',
    primaryKeyword: 'FLClash 机场推荐',
    secondaryKeywords: ['flclash机场', 'flclash订阅服务', 'clash机场推荐'],
    published: PROVIDERS_ADDED,
    updated: PROVIDERS_ADDED,
    article: true,
    text: providers.map((p) => `${p.name} ${p.nameEn}：${p.take}${p.intro}`).join(' '),
  },
];

export function docToMeta(e: DocEntry): PageMeta {
  const d = e.data;
  return {
    path: d.path,
    title: d.title,
    h1: d.h1,
    description: d.description,
    navLabel: d.navLabel,
    section: d.section,
    priority: d.priority,
    primaryKeyword: d.primaryKeyword,
    secondaryKeywords: d.secondaryKeywords,
    published: d.published,
    updated: d.assetPlatform ? releaseAwareDate(d.updated) : d.updated,
    article: d.article,
    text: stripMarkdown(e.body ?? ''),
  };
}

export async function getDocs(): Promise<DocEntry[]> {
  const docs = await getCollection('docs');
  return docs.sort((a, b) => a.data.order - b.data.order || a.data.path.localeCompare(b.data.path));
}

/** 全站可索引页面（即进入 sitemap 的页面）。 */
export async function getAllPages(): Promise<PageMeta[]> {
  const docs = await getDocs();
  const all = [...STATIC_PAGES, ...docs.map(docToMeta)];
  const seen = new Set<string>();
  for (const p of all) {
    if (seen.has(p.path)) throw new Error(`重复的页面路径：${p.path}`);
    seen.add(p.path);
  }
  return all;
}

export async function getPageMap(): Promise<Map<string, PageMeta>> {
  return new Map((await getAllPages()).map((p) => [p.path, p]));
}

export function staticPage(path: string): PageMeta {
  const p = STATIC_PAGES.find((x) => x.path === path);
  if (!p) throw new Error(`未登记的静态页面：${path}`);
  return p;
}

const SECTION_PARENT: Record<string, { label: string; path: string } | undefined> = {
  download: { label: '下载中心', path: '/download/' },
  guide: { label: '使用教程', path: '/guide/' },
  troubleshooting: { label: '故障排查', path: '/troubleshooting/' },
  subscription: { label: '订阅配置', path: '/subscription/' },
};

export interface Crumb {
  label: string;
  path: string;
}

export function breadcrumbsFor(page: Pick<PageMeta, 'path' | 'section' | 'navLabel'>): Crumb[] {
  const crumbs: Crumb[] = [{ label: '首页', path: '/' }];
  if (page.path === '/') return crumbs;
  const parent = SECTION_PARENT[page.section];
  if (parent && parent.path !== page.path) crumbs.push(parent);
  crumbs.push({ label: page.navLabel, path: page.path });
  return crumbs;
}

export function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, ' ')
    .replace(/[#>*_`|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
