#!/usr/bin/env node
// 链接检查。
//   node scripts/check-links.mjs             内部链接、锚点、孤立页面、下载链接白名单（离线）
//   node scripts/check-links.mjs --external  额外对外部链接发起请求（只取响应头/少量内容，不下载安装包）
//
// 外部检查的结果分三类：可达、明确失效（404/410）、无法判定（超时、被限流、网络阻断）。
// “无法判定”单独列出，不视为通过，也不让脚本失败。

import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ROOT, SITE_URL, isNoindex, listFiles, loadPages } from './lib/dist.mjs';

const EXTERNAL = process.argv.includes('--external');
const errors = [];
const warnings = [];

function resolveInternal(href, fromPath) {
  const url = new URL(href, `${SITE_URL}${fromPath}`);
  return { pathname: decodeURIComponent(url.pathname), hash: url.hash ? decodeURIComponent(url.hash.slice(1)) : '', search: url.search };
}

function pathToFile(pathname) {
  if (pathname.endsWith('/')) return `${pathname.slice(1)}index.html`;
  return pathname.slice(1);
}

async function checkExternal(urls) {
  const results = { ok: [], broken: [], unknown: [] };
  const queue = [...urls];
  async function worker() {
    for (;;) {
      const url = queue.shift();
      if (!url) return;
      // 安装包只发 HEAD，避免下载大文件；其他页面 HEAD 不被支持时退回 GET。
      const isAsset = /\/releases\/download\//.test(url);
      try {
        let res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'link-check-script' } });
        if (!isAsset && [403, 405, 501].includes(res.status)) {
          res = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'link-check-script' } });
          await res.body?.cancel();
        }
        if (res.ok) results.ok.push({ url, status: res.status, finalUrl: res.url !== url ? res.url : undefined });
        else if (res.status === 404 || res.status === 410) results.broken.push({ url, status: res.status });
        else results.unknown.push({ url, reason: `HTTP ${res.status}` });
      } catch (e) {
        results.unknown.push({ url, reason: e.name === 'TimeoutError' ? '超时' : `${e.cause?.code ?? e.name}` });
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  return results;
}

async function main() {
  const pages = await loadPages();
  const files = new Set(await listFiles());
  const byPath = new Map(pages.map((p) => [p.path, p]));
  const snapshot = JSON.parse(await readFile(join(ROOT, 'src/data/releases.json'), 'utf8'));
  const allowedAssets = new Set([
    ...(snapshot.stable?.assets ?? []).map((a) => a.url),
    ...(snapshot.prerelease?.assets ?? []).map((a) => a.url),
    snapshot.stable?.checksumUrl,
    snapshot.prerelease?.checksumUrl,
  ].filter(Boolean));

  const promo = JSON.parse(await readFile(join(ROOT, 'src/data/providers.json'), 'utf8'));
  const promoUrls = new Set(promo.providers.map((p) => p.url));

  const inbound = new Map(pages.map((p) => [p.path, new Set()]));
  const external = new Map(); // url -> Set(来源页面)
  let internalCount = 0;

  for (const p of pages) {
    const refs = [
      ...p.root.querySelectorAll('a[href]').map((a) => ({ kind: 'a', url: a.getAttribute('href'), el: a })),
      // canonical 由 check-seo 专门校验，这里跳过
      ...p.root
        .querySelectorAll('link[href]')
        .filter((a) => a.getAttribute('rel') !== 'canonical')
        .map((a) => ({ kind: 'link', url: a.getAttribute('href'), el: a })),
      ...p.root.querySelectorAll('script[src]').map((a) => ({ kind: 'script', url: a.getAttribute('src'), el: a })),
      ...p.root.querySelectorAll('img[src]').map((a) => ({ kind: 'img', url: a.getAttribute('src'), el: a })),
      ...p.root.querySelectorAll('form[action]').map((a) => ({ kind: 'form', url: a.getAttribute('action'), el: a })),
    ];

    for (const ref of refs) {
      const href = (ref.url ?? '').trim();
      if (!href) {
        errors.push(`${p.path}：空的 ${ref.kind} 链接`);
        continue;
      }
      if (href.startsWith('mailto:')) continue;
      if (/^javascript:/i.test(href)) {
        errors.push(`${p.path}：不允许 javascript: 链接`);
        continue;
      }

      const isAbsolute = /^[a-z][a-z0-9+.-]*:/i.test(href);
      const sameSite = href.startsWith(SITE_URL);
      if (isAbsolute && !sameSite) {
        if (ref.kind !== 'a') {
          errors.push(`${p.path}：从第三方域名加载资源（${href}）`);
          continue;
        }
        if (!href.startsWith('https://')) errors.push(`${p.path}：外部链接不是 HTTPS（${href}）`);
        // 安装包直链必须是快照中核验过的上游文件
        if (/\/releases\/download\//.test(href) && !allowedAssets.has(href)) {
          errors.push(`${p.path}：下载链接不在已核验的发布快照中（${href}）`);
        }
        if (/github\.com\/[^/]+\/FlClash/i.test(href) && !/github\.com\/concord-net\/FlClash/.test(href)) {
          errors.push(`${p.path}：FlClash 仓库链接未指向当前上游仓库（${href}）`);
        }
        // 推广链接必须标注 sponsored；反过来，非推广外链不应带该标记
        if (promoUrls.has(href) !== /\bsponsored\b/.test(ref.el.getAttribute('rel') ?? '')) {
          errors.push(`${p.path}：推广链接与 rel="sponsored" 标记不一致（${href}）`);
        }
        if (!external.has(href)) external.set(href, new Set());
        external.get(href).add(p.path);
        continue;
      }

      // --- 站内链接 ---
      internalCount++;
      const { pathname, hash } = resolveInternal(href, p.path);
      const file = pathToFile(pathname);
      if (!files.has(file)) {
        errors.push(`${p.path}：站内链接指向不存在的文件（${href}）`);
        continue;
      }
      if (ref.kind === 'a' || ref.kind === 'form') {
        const target = byPath.get(pathname);
        if (file.endsWith('.html') && !pathname.endsWith('/') && pathname !== '/404.html') {
          errors.push(`${p.path}：站内页面链接缺少结尾斜杠（${href}）`);
        }
        if (hash && target) {
          if (!target.root.querySelector(`[id="${hash.replace(/"/g, '\\"')}"]`)) {
            errors.push(`${p.path}：锚点不存在（${href}）`);
          }
        }
        if (target && target.path !== p.path && ref.kind === 'a' && p.path !== '/search/' && p.path !== '/404.html') {
          inbound.get(target.path).add(p.path);
        }
      }
    }
  }

  // --- 孤立页面：除首页外，每个可索引页面至少要有一个来自正文/导航的入链，且至少一个来自“非全站导航”的页面 ---
  for (const p of pages) {
    if (isNoindex(p.root) || p.path === '/') continue;
    const from = inbound.get(p.path);
    if (from.size === 0) errors.push(`孤立页面：${p.path} 没有任何入链`);
    else if (from.size < 2) warnings.push(`${p.path} 只有 ${from.size} 个入链页面`);
  }

  console.log(`页面 ${pages.length} 个；站内链接 ${internalCount} 处；外部链接 ${external.size} 个（去重后）`);
  const hosts = new Map();
  for (const u of external.keys()) {
    const h = new URL(u).host;
    hosts.set(h, (hosts.get(h) ?? 0) + 1);
  }
  console.log(`外部域名：${[...hosts].map(([h, n]) => `${h}×${n}`).join('，')}`);

  if (EXTERNAL) {
    console.log('\n正在检查外部链接（仅请求响应头，不下载安装包）…');
    const externalReport = await checkExternal([...external.keys()]);
    console.log(`  可达 ${externalReport.ok.length}，明确失效 ${externalReport.broken.length}，无法判定 ${externalReport.unknown.length}`);
    for (const b of externalReport.broken) {
      errors.push(`外部链接失效（HTTP ${b.status}）：${b.url}，出现在 ${[...external.get(b.url)].join('、')}`);
    }
    for (const u of externalReport.unknown) {
      console.log(`  ? 无法判定（${u.reason}）：${u.url}`);
    }
    await mkdir(join(ROOT, 'reports'), { recursive: true });
    await writeFile(
      join(ROOT, 'reports', 'external-links.json'),
      JSON.stringify({ checkedAt: new Date().toISOString(), ...externalReport }, null, 2),
      'utf8',
    );
    console.log('  详细结果已写入 reports/external-links.json');
  } else {
    console.log('（未检查外部链接的可达性；需要时运行 npm run check:links:external）');
  }

  if (warnings.length) {
    console.log(`\n警告 ${warnings.length} 条：`);
    for (const m of warnings) console.log(`  ⚠ ${m}`);
  }
  if (errors.length) {
    console.log(`\n错误 ${errors.length} 条：`);
    for (const m of errors) console.log(`  ✗ ${m}`);
    process.exit(1);
  }
  console.log('\n✓ 链接检查通过（无错误）');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
