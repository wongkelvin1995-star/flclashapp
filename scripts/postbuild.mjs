#!/usr/bin/env node
// 构建后处理：
// 1) 若配置了 INDEXNOW_KEY，在 dist 根目录生成 <key>.txt（内容为 key 本身），供 IndexNow 验证站点所有权。
// 2) 打印构建产物的页面数量，便于在 CI 日志中核对。
// 不配置 key 时什么都不生成，也不会失败。

import { readdir, writeFile, access } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

async function countHtml(dir) {
  let n = 0;
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) n += await countHtml(join(dir, e.name));
    else if (e.name.endsWith('.html')) n += 1;
  }
  return n;
}

async function main() {
  try {
    await access(DIST);
  } catch {
    console.error('dist/ 不存在，请先运行 astro build。');
    process.exit(1);
  }

  const key = (process.env.INDEXNOW_KEY ?? '').trim();
  if (key) {
    if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) {
      console.error('INDEXNOW_KEY 格式不符合 IndexNow 协议（8–128 位，仅字母、数字与短横线），未生成 key 文件。');
      process.exit(1);
    }
    await writeFile(join(DIST, `${key}.txt`), key, 'utf8');
    console.log(`[postbuild] 已生成 IndexNow key 文件：/${key.slice(0, 4)}…${key.slice(-2)}.txt`);
  } else {
    console.log('[postbuild] 未配置 INDEXNOW_KEY，跳过 key 文件生成。');
  }

  console.log(`[postbuild] dist 中共有 ${await countHtml(DIST)} 个 HTML 文件。`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
