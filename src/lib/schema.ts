// JSON-LD 构造。只描述页面上真实可见的内容；不包含评分、评论或价格。
import { SITE, UPSTREAM, absoluteUrl } from '@/config/site';
import type { Crumb, PageMeta } from '@/lib/pages';
import { stable, releases } from '@/lib/releases';

type Json = Record<string, unknown>;

const PUBLISHER: Json = {
  '@type': 'Organization',
  '@id': `${SITE.url}/#publisher`,
  name: SITE.name,
  alternateName: SITE.nameEn,
  url: `${SITE.url}/`,
  logo: { '@type': 'ImageObject', url: absoluteUrl('/icons/icon-512.png'), width: 512, height: 512 },
};

export function websiteSchema(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    url: `${SITE.url}/`,
    name: SITE.name,
    alternateName: SITE.nameEn,
    description: SITE.description,
    inLanguage: SITE.lang,
    publisher: PUBLISHER,
  };
}

export function webPageSchema(page: PageMeta): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${absoluteUrl(page.path)}#webpage`,
    url: absoluteUrl(page.path),
    name: page.title,
    description: page.description,
    inLanguage: SITE.lang,
    isPartOf: { '@id': `${SITE.url}/#website` },
    datePublished: page.published.toISOString(),
    dateModified: page.updated.toISOString(),
  };
}

export function breadcrumbSchema(crumbs: Crumb[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      item: absoluteUrl(c.path),
    })),
  };
}

export function articleSchema(page: PageMeta): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: { '@id': `${absoluteUrl(page.path)}#webpage` },
    headline: page.h1,
    description: page.description,
    inLanguage: SITE.lang,
    image: [absoluteUrl(SITE.ogImage)],
    datePublished: page.published.toISOString(),
    dateModified: page.updated.toISOString(),
    // 编辑身份为团队署名，不虚构个人作者。
    author: { '@type': 'Organization', name: SITE.editor, url: absoluteUrl('/about/') },
    publisher: PUBLISHER,
  };
}

export function faqSchema(items: { q: string; a: string }[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  };
}

/** 软件信息：开发者明确为上游项目，本站不是开发者或发布者。没有稳定版快照时不输出版本字段。 */
export function softwareSchema(): Json {
  const base: Json = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'FlClash',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Android, Windows, macOS, Linux',
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    url: UPSTREAM.repo,
    author: { '@type': 'Organization', name: 'concord-net（FlClash 上游项目）', url: UPSTREAM.repo },
    downloadUrl: releases.latestUrl,
  };
  if (stable) {
    base.softwareVersion = stable.version;
    base.datePublished = stable.publishedAt;
    base.releaseNotes = stable.releaseUrl;
  }
  return base;
}
