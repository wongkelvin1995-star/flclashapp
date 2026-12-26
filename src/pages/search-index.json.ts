import type { APIRoute } from 'astro';
import { getAllPages } from '@/lib/pages';

// 本地搜索索引：只包含本站页面的标题、描述与正文纯文本。
export const GET: APIRoute = async () => {
  const pages = await getAllPages();
  const index = pages.map((p) => ({
    u: p.path,
    t: p.h1,
    d: p.description,
    k: [p.primaryKeyword, ...p.secondaryKeywords].join(' '),
    c: (p.text ?? '').slice(0, 6000),
  }));
  return new Response(JSON.stringify(index), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
