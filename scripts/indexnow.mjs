#!/usr/bin/env node
// 按 IndexNow 协议通知搜索引擎 URL 的新增、实质更新或移除。
// 文档：https://www.indexnow.org/documentation
//
// 用法：
//   node scripts/indexnow.mjs                      预演：列出将提交的 URL，不发送
//   node scripts/indexnow.mjs --submit             提交 dist/sitemap.xml 中的全部 URL（首次上线）
//   node scripts/indexnow.mjs --submit /guide/ /download/windows/   只提交指定路径（日常更新）
//
// 环境变量：INDEXNOW_KEY（必需，由站长生成并在 Cloudflare Pages 中配置；不要写入仓库）。
// 提交前会先请求 https://flclashapp.blog/<key>.txt，确认返回 200 且内容与 key 一致；不一致则不提交。
// 注意：接口返回 200/202 只表示“已接收”，不代表已收录或有排名。

import { appendFile, mkdir, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'flclashapp.blog';
const ORIGIN = `https://${HOST}`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

const argv = process.argv.slice(2);
const SUBMIT = argv.includes('--submit');
const paths = argv.filter((a) => !a.startsWith('--'));

async function sitemapUrls() {
  const xml = await readFile(join(ROOT, 'dist', 'sitemap.xml'), 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

async function main() {
  const key = (process.env.INDEXNOW_KEY ?? '').trim();
  let urlList;
  if (paths.length) {
    urlList = paths.map((p) => new URL(p, ORIGIN).toString());
  } else {
    urlList = await sitemapUrls().catch(() => {
      console.error('无法读取 dist/sitemap.xml，请先运行 npm run build。');
      process.exit(1);
    });
  }

  // 协议要求：所有 URL 必须与 host 同源；单次最多 10000 条。
  const bad = urlList.filter((u) => new URL(u).host !== HOST);
  if (bad.length) {
    console.error(`存在非本站 URL，已中止：${bad.join(', ')}`);
    process.exit(1);
  }
  urlList = [...new Set(urlList)].slice(0, 10000);

  console.log(`待提交 URL ${urlList.length} 个：`);
  for (const u of urlList) console.log(`  ${u}`);

  if (!SUBMIT) {
    console.log('\n（预演模式，未发送。确认无误后加 --submit）');
    return;
  }
  if (!key) {
    console.error('\n未设置 INDEXNOW_KEY，跳过提交。人工动作：生成 key → 在 Cloudflare Pages 配置 INDEXNOW_KEY → 重新部署 → 再运行本脚本。');
    process.exit(1);
  }
  if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) {
    console.error('INDEXNOW_KEY 格式不符合协议（8–128 位，仅字母、数字与短横线）。');
    process.exit(1);
  }

  // 1) 验证 key 文件已随站点发布
  const keyLocation = `${ORIGIN}/${key}.txt`;
  let verified = false;
  try {
    const res = await fetch(keyLocation, { signal: AbortSignal.timeout(15000) });
    const body = (await res.text()).trim();
    verified = res.status === 200 && body === key;
    if (!verified) console.error(`key 文件验证失败：HTTP ${res.status}，内容${body === key ? '一致' : '不一致'}`);
  } catch (e) {
    console.error(`无法访问 key 文件（${e.cause?.code ?? e.name}）：站点可能尚未部署或域名未解析。`);
  }
  if (!verified) {
    console.error('未提交。请确认站点已部署、INDEXNOW_KEY 在构建环境中已配置，并且 key 文件可公开访问。');
    process.exit(1);
  }

  // 2) 提交
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key, keyLocation, urlList }),
    signal: AbortSignal.timeout(20000),
  });
  const meaning =
    {
      200: '已接收',
      202: '已接收，key 验证待完成',
      400: '请求格式错误',
      403: 'key 无效（未找到 key 文件或内容不匹配）',
      422: 'URL 与 host 不匹配，或 key 与协议不符',
      429: '请求过于频繁',
    }[res.status] ?? '未知状态';
  console.log(`\nIndexNow 响应：HTTP ${res.status}（${meaning}）`);
  console.log('提示：接收不等于收录。请在 Bing Webmaster Tools 的 IndexNow 报告与 URL 检查中确认实际状态。');

  // 3) 记录响应（不记录 key）
  await mkdir(join(ROOT, 'reports'), { recursive: true });
  await appendFile(
    join(ROOT, 'reports', 'indexnow-log.jsonl'),
    JSON.stringify({ at: new Date().toISOString(), status: res.status, meaning, count: urlList.length, urls: urlList }) + '\n',
    'utf8',
  );
  if (res.status !== 200 && res.status !== 202) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
