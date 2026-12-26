import type { APIRoute } from 'astro';
import { absoluteUrl } from '@/config/site';
import { getAllPages } from '@/lib/pages';

// 只收录返回 200、可索引、canonical 指向自身的页面；lastmod 取页面内容的真实修改日期。
// 搜索页、404 等 noindex 页面不在 getAllPages() 中，因此不会出现在这里。
export const GET: APIRoute = async () => {
  const pages = await getAllPages();
  const urls = pages
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(
      (p) =>
        `  <url>\n    <loc>${absoluteUrl(p.path)}</loc>\n    <lastmod>${p.updated.toISOString().slice(0, 10)}</lastmod>\n  </url>`,
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
