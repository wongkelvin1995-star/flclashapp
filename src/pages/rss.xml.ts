import type { APIRoute } from 'astro';
import { SITE, absoluteUrl } from '@/config/site';
import { getAllPages } from '@/lib/pages';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// RSS 只包含真实的文章类页面（教程、排查、对比等），日期为页面的真实修改日期。
export const GET: APIRoute = async () => {
  const items = (await getAllPages())
    .filter((p) => p.article)
    .sort((a, b) => b.updated.getTime() - a.updated.getTime() || a.path.localeCompare(b.path));

  const body = items
    .map(
      (p) => `    <item>
      <title>${esc(p.h1)}</title>
      <link>${absoluteUrl(p.path)}</link>
      <guid isPermaLink="true">${absoluteUrl(p.path)}</guid>
      <description>${esc(p.description)}</description>
      <pubDate>${p.updated.toUTCString()}</pubDate>
    </item>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(SITE.name)}</title>
    <link>${SITE.url}/</link>
    <description>${esc(SITE.description)}</description>
    <language>zh-CN</language>
    <atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml" />
${body}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
