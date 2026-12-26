#!/usr/bin/env node
// 对构建产物 dist/ 做技术 SEO 自检。发现“错误”时以非零状态退出；“警告”只报告。
// 用法：npm run build && node scripts/check-seo.mjs

import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DIST, ROOT, SITE_URL, isNoindex, listFiles, loadPages, readDistText, textOf } from './lib/dist.mjs';

const errors = [];
const warnings = [];
const info = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

// 关键词映射中的 P0 与支撑页面：必须存在且有真实正文。
const REQUIRED = [
  '/',
  '/download/',
  '/download/android/',
  '/download/windows/',
  '/download/macos/',
  '/download/linux/',
  '/guide/',
  '/guide/import/',
  '/official-links/',
  '/versions/',
  '/troubleshooting/',
  '/about/',
  '/privacy/',
  '/contact/',
];
const MIN_MAIN_CHARS = 500;
const PLACEHOLDER_RE = /TODO|FIXME|lorem ipsum|待补充|待填写|此处填写|占位符|coming soon|敬请期待/i;
// 参考站页面上的旧版本号：禁止被硬编码为“当前版本”。
const FORBIDDEN = [/v?0\.8\.91(?![0-9])/];

function len(s) {
  return [...s].length;
}

function shingles(text, n = 6) {
  const t = text.replace(/\s+/g, '');
  const set = new Set();
  for (let i = 0; i + n <= t.length; i++) set.add(t.slice(i, i + n));
  return set;
}

function jaccard(a, b) {
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter || 1);
}

async function main() {
  try {
    await access(DIST);
  } catch {
    console.error('dist/ 不存在，请先运行 npm run build。');
    process.exit(1);
  }

  const pages = await loadPages();
  const files = new Set(await listFiles());
  const indexable = [];
  const seen = { title: new Map(), description: new Map(), h1: new Map(), canonical: new Map() };

  for (const p of pages) {
    const { root, path } = p;
    const where = path;

    // --- 基础元数据 ---
    if (root.querySelector('html')?.getAttribute('lang') !== 'zh-CN') err(`${where}：<html lang> 不是 zh-CN`);
    const titles = root.querySelectorAll('head > title');
    const title = textOf(titles[0]);
    if (titles.length !== 1 || !title) err(`${where}：<title> 数量为 ${titles.length} 或为空`);
    const description = root.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() ?? '';
    if (!description) err(`${where}：缺少 meta description`);
    const canonical = root.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '';
    const h1s = root.querySelectorAll('h1');
    if (h1s.length !== 1) err(`${where}：H1 数量为 ${h1s.length}（应为 1）`);
    const h1 = textOf(h1s[0]);
    const noindex = isNoindex(root);

    if (root.querySelector('meta[name="keywords"]')) err(`${where}：不应输出 meta keywords`);
    if (!root.querySelector('meta[name="viewport"]')) err(`${where}：缺少 viewport`);

    // --- canonical ---
    const expectedCanonical = path === '/404.html' ? `${SITE_URL}/404/` : `${SITE_URL}${path}`;
    if (canonical !== expectedCanonical) err(`${where}：canonical 为 ${canonical || '(空)'}，应为 ${expectedCanonical}`);
    if (!canonical.startsWith('https://')) err(`${where}：canonical 不是 HTTPS`);
    if (path !== '/404.html' && !path.endsWith('/')) err(`${where}：页面路径不以斜杠结尾`);

    // --- 标题层级：不允许向下跳级（如 H2 直接到 H4） ---
    const headings = root.querySelectorAll('h1, h2, h3, h4, h5, h6').map((h) => Number(h.tagName[1]));
    for (let i = 1; i < headings.length; i++) {
      if (headings[i] - headings[i - 1] > 1) {
        err(`${where}：标题层级从 H${headings[i - 1]} 跳到 H${headings[i]}`);
        break;
      }
    }
    if (headings[0] !== 1) err(`${where}：第一个标题不是 H1`);

    // --- 社交分享 ---
    for (const prop of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type']) {
      if (!root.querySelector(`meta[property="${prop}"]`)?.getAttribute('content')) err(`${where}：缺少 ${prop}`);
    }
    if (root.querySelector('meta[name="twitter:card"]')?.getAttribute('content') !== 'summary_large_image') {
      err(`${where}：缺少 twitter:card`);
    }
    const ogImage = root.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '';
    if (ogImage.startsWith(SITE_URL) && !files.has(ogImage.slice(SITE_URL.length + 1))) {
      err(`${where}：og:image 指向的文件不存在：${ogImage}`);
    }

    // --- 图片 alt ---
    for (const img of root.querySelectorAll('img')) {
      if (img.getAttribute('alt') == null) err(`${where}：<img> 缺少 alt（${img.getAttribute('src')}）`);
    }

    // --- 结构化数据 ---
    const types = [];
    for (const s of root.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        const data = JSON.parse(s.textContent);
        types.push(data['@type']);
        if (data['@context'] !== 'https://schema.org') err(`${where}：JSON-LD 缺少 @context`);
        if (data['@type'] === 'Article') {
          for (const k of ['headline', 'datePublished', 'dateModified', 'author', 'image']) {
            if (!data[k]) err(`${where}：Article 缺少 ${k}`);
          }
          if (data.headline !== h1) err(`${where}：Article.headline 与 H1 不一致`);
        }
        if (data['@type'] === 'BreadcrumbList') {
          const last = data.itemListElement?.at(-1)?.item;
          if (last !== canonical) err(`${where}：面包屑最后一项（${last}）与 canonical 不一致`);
        }
        if (data['@type'] === 'FAQPage') {
          const visible = root.querySelectorAll('.faq details summary').map((x) => textOf(x));
          const declared = (data.mainEntity ?? []).map((q) => q.name);
          if (visible.length !== declared.length || declared.some((q) => !visible.includes(q))) {
            err(`${where}：FAQPage 结构化数据与页面可见 FAQ 不一致`);
          }
          const body = textOf(root.querySelector('.faq'));
          for (const q of data.mainEntity ?? []) {
            if (!body.includes(q.acceptedAnswer?.text ?? '\u0000')) err(`${where}：FAQ 答案未在页面可见：${q.name}`);
          }
        }
        if (data['@type'] === 'SoftwareApplication') {
          for (const k of ['aggregateRating', 'review', 'offers']) {
            if (data[k]) err(`${where}：SoftwareApplication 不应包含 ${k}`);
          }
          if (!/github\.com\/concord-net\/FlClash/.test(JSON.stringify(data.author ?? ''))) {
            err(`${where}：SoftwareApplication.author 必须指向上游项目`);
          }
        }
      } catch (e) {
        err(`${where}：JSON-LD 无法解析（${e.message}）`);
      }
    }

    // --- 正文与占位内容 ---
    const main = root.querySelector('main');
    const mainText = textOf(main);
    if (PLACEHOLDER_RE.test(mainText)) err(`${where}：正文含有占位内容（${mainText.match(PLACEHOLDER_RE)[0]}）`);
    for (const re of FORBIDDEN) {
      if (re.test(mainText) && !/历史|旧|更早|参考/.test(mainText.slice(Math.max(0, mainText.search(re) - 40), mainText.search(re) + 40))) {
        err(`${where}：正文出现被禁止硬编码的版本号（${mainText.match(re)[0]}）`);
      }
    }

    if (noindex) {
      info.push(`noindex：${where}`);
      continue;
    }

    // --- 仅对可索引页面的检查 ---
    if (!types.includes('WebPage')) err(`${where}：缺少 WebPage 结构化数据`);
    if (path !== '/' && !types.includes('BreadcrumbList')) err(`${where}：缺少 BreadcrumbList 结构化数据`);
    if (path === '/' && !types.includes('WebSite')) err(`${where}：首页缺少 WebSite 结构化数据`);
    if (path !== '/' && !root.querySelector('nav.breadcrumbs')) err(`${where}：缺少可见面包屑`);
    if (len(title) > 62) warn(`${where}：title 偏长（${len(title)} 字）`);
    if (len(description) < 50 || len(description) > 160) warn(`${where}：description 长度 ${len(description)} 字（建议 50–160）`);
    if (len(mainText) < MIN_MAIN_CHARS) err(`${where}：正文过短（${len(mainText)} 字）`);

    for (const [key, value] of [['title', title], ['description', description], ['h1', h1], ['canonical', canonical]]) {
      if (seen[key].has(value)) err(`${where}：${key} 与 ${seen[key].get(value)} 重复`);
      else seen[key].set(value, where);
    }
    indexable.push({ path, title, description, h1, mainText, root });
  }

  // --- 必备页面 ---
  const indexablePaths = new Set(indexable.map((p) => p.path));
  for (const r of REQUIRED) if (!indexablePaths.has(r)) err(`缺少必备页面或其不可索引：${r}`);

  // --- sitemap ---
  const sitemap = await readDistText('sitemap.xml').catch(() => null);
  if (!sitemap) {
    err('缺少 sitemap.xml');
  } else {
    const entries = [...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>/g)].map((m) => ({ loc: m[1], lastmod: m[2] }));
    const locs = new Set(entries.map((e) => e.loc));
    const expected = new Set([...indexablePaths].map((p) => `${SITE_URL}${p}`));
    for (const l of locs) if (!expected.has(l)) err(`sitemap 中的 URL 不是可索引页面：${l}`);
    for (const e of expected) if (!locs.has(e)) err(`可索引页面未进入 sitemap：${e}`);
    if (entries.length !== locs.size) err('sitemap 中存在重复 URL');
    const tomorrow = Date.now() + 36 * 3600 * 1000;
    for (const e of entries) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(e.lastmod) || Number.isNaN(Date.parse(e.lastmod))) err(`sitemap lastmod 格式错误：${e.loc} → ${e.lastmod}`);
      else if (Date.parse(e.lastmod) > tomorrow) err(`sitemap lastmod 在未来：${e.loc} → ${e.lastmod}`);
    }
    info.push(`sitemap：${entries.length} 个 URL`);
  }

  // --- robots.txt ---
  const robots = await readDistText('robots.txt').catch(() => null);
  if (!robots) err('缺少 robots.txt');
  else {
    if (!robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) err('robots.txt 未声明 sitemap');
    if (/^Disallow:\s*\/\s*$/m.test(robots)) err('robots.txt 屏蔽了全站');
  }

  // --- 404 ---
  const p404 = pages.find((p) => p.path === '/404.html');
  if (!p404) err('缺少 404.html');
  else if (!isNoindex(p404.root)) err('404.html 应为 noindex');

  // --- 跳转规则：目标必须存在，来源不能与真实页面冲突 ---
  const redirects = await readDistText('_redirects').catch(() => null);
  if (redirects) {
    for (const line of redirects.split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const [from, to, code] = t.split(/\s+/);
      if (code !== '301') err(`_redirects：${from} 的状态码不是 301`);
      if (to.startsWith('/')) {
        const target = to.endsWith('/') ? `${to.slice(1)}index.html` : to.slice(1);
        if (!files.has(target)) err(`_redirects：${from} 的目标不存在：${to}`);
      }
      const src = from.endsWith('/') ? from : `${from}/`;
      if (indexablePaths.has(src)) err(`_redirects：来源 ${from} 与真实页面冲突`);
    }
  } else warn('未找到 _redirects');

  // --- 站点资源 ---
  for (const f of ['favicon.svg', 'favicon.ico', 'og/default.png', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'site.webmanifest', 'rss.xml', 'search-index.json', '_headers']) {
    if (!files.has(f)) err(`缺少站点资源：${f}`);
  }

  // --- 重复内容审查：正文 6 字片段的 Jaccard 相似度 ---
  const sh = indexable.map((p) => ({ path: p.path, set: shingles(textOf(p.root.querySelector('.prose') ?? p.root.querySelector('main'))) }));
  let maxSim = { v: 0, a: '', b: '' };
  for (let i = 0; i < sh.length; i++) {
    for (let j = i + 1; j < sh.length; j++) {
      const v = jaccard(sh[i].set, sh[j].set);
      if (v > maxSim.v) maxSim = { v, a: sh[i].path, b: sh[j].path };
      if (v > 0.45) err(`正文重复度过高（${(v * 100).toFixed(0)}%）：${sh[i].path} 与 ${sh[j].path}`);
      else if (v > 0.25) warn(`正文相似度偏高（${(v * 100).toFixed(0)}%）：${sh[i].path} 与 ${sh[j].path}`);
    }
  }
  info.push(`正文最高相似度：${(maxSim.v * 100).toFixed(1)}%（${maxSim.a} ↔ ${maxSim.b}）`);

  // --- 上线前必须处理的事项（不阻断构建，但会醒目报告） ---
  const contact = pages.find((p) => p.path === '/contact/');
  if (contact?.root.querySelector('[data-contact-configured="false"]')) {
    warn('联系页未配置 PUBLIC_CONTACT_EMAIL：上线前必须配置，否则纠错入口没有实际联系方式');
  }
  if (!pages[0]?.root.querySelector('meta[name="msvalidate.01"]')) {
    info.push('未输出 Bing 验证标签（BING_VERIFICATION_TOKEN 未配置，属预期；部署时配置）');
  }

  // --- 版本快照 ---
  const snap = JSON.parse(await readFile(join(ROOT, 'src/data/releases.json'), 'utf8'));
  if (!snap.stable) warn('releases.json 中没有稳定版快照：站点仅显示官方发布页入口');
  else {
    const ageDays = (Date.now() - Date.parse(snap.verifiedAt)) / 86400000;
    info.push(`版本快照：${snap.stable.tag}，核验于 ${snap.verifiedAt.slice(0, 10)}（${ageDays.toFixed(0)} 天前）`);
    if (ageDays > 14) warn(`版本快照已 ${ageDays.toFixed(0)} 天未核验，请运行 npm run releases:update`);
  }

  // --- 输出 ---
  console.log(`检查页面：${pages.length} 个 HTML，其中可索引 ${indexable.length} 个`);
  for (const m of info) console.log(`  ℹ ${m}`);
  if (warnings.length) {
    console.log(`\n警告 ${warnings.length} 条：`);
    for (const m of warnings) console.log(`  ⚠ ${m}`);
  }
  if (errors.length) {
    console.log(`\n错误 ${errors.length} 条：`);
    for (const m of errors) console.log(`  ✗ ${m}`);
    process.exit(1);
  }
  console.log('\n✓ SEO 自检通过（无错误）');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
