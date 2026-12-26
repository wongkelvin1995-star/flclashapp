// 读取构建产物 dist/ 的公共工具，供 check-seo 与 check-links 共用。
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DIST = join(ROOT, 'dist');
export const SITE_URL = 'https://flclashapp.blog';

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

export async function listFiles() {
  return (await walk(DIST)).map((p) => relative(DIST, p).split(sep).join('/'));
}

/** dist 内的 HTML 文件 → 站内 URL 路径（index.html 对应目录路径）。 */
export function fileToPath(file) {
  if (file === 'index.html') return '/';
  if (file.endsWith('/index.html')) return '/' + file.slice(0, -'index.html'.length);
  return '/' + file;
}

export async function loadPages() {
  const files = (await listFiles()).filter((f) => f.endsWith('.html'));
  const pages = [];
  for (const file of files) {
    const html = await readFile(join(DIST, file), 'utf8');
    const root = parse(html, { comment: false });
    pages.push({ file, path: fileToPath(file), html, root });
  }
  return pages;
}

export function textOf(node) {
  return (node?.text ?? '').replace(/\s+/g, ' ').trim();
}

export function isNoindex(root) {
  const robots = root.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '';
  return /noindex/i.test(robots);
}

export async function readDistText(file) {
  return readFile(join(DIST, file), 'utf8');
}
