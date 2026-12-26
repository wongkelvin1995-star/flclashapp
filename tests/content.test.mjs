// 内容与数据的一致性测试：不依赖构建产物。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyAsset, tagToFileVersion } from '../scripts/lib/classify.mjs';
import { renderReadme } from '../scripts/build-readme.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'src/content/docs');

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

function frontmatter(src) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(src);
  assert.ok(m, '缺少 frontmatter');
  const get = (k) => new RegExp(`^${k}:\\s*(.+)$`, 'm').exec(m[1])?.[1]?.trim();
  return { raw: m[1], get, body: src.slice(m[0].length) };
}

const docs = await Promise.all(
  (await walk(DOCS)).map(async (file) => {
    const src = await readFile(file, 'utf8');
    return { file, ...frontmatter(src) };
  }),
);

test('每个内容页的 path、title、h1、主关键词都唯一', () => {
  for (const key of ['path', 'title', 'h1', 'primaryKeyword', 'description']) {
    const seen = new Map();
    for (const d of docs) {
      const v = d.get(key);
      assert.ok(v, `${d.file} 缺少 ${key}`);
      assert.ok(!seen.has(v), `${key} 重复：${v}（${d.file} 与 ${seen.get(v)}）`);
      seen.set(v, d.file);
    }
  }
});

test('文件位置与 path 一致', () => {
  for (const d of docs) {
    const rel = d.file.slice(DOCS.length + 1).split('\\').join('/').replace(/\.md$/, '');
    const expected = '/' + rel.replace(/(^|\/)index$/, '') + '/';
    assert.equal(d.get('path'), expected.replace(/\/\/$/, '/'), d.file);
  }
});

test('正文中的站内链接都以斜杠结尾且指向已知页面', () => {
  const known = new Set([...docs.map((d) => d.get('path')), '/', '/download/', '/versions/', '/search/', '/subscription/providers/']);
  for (const d of docs) {
    for (const m of d.body.matchAll(/\]\((\/[^)\s#]*)(#[^)\s]*)?\)/g)) {
      assert.ok(m[1].endsWith('/'), `${d.file}：${m[1]} 缺少结尾斜杠`);
      assert.ok(known.has(m[1]), `${d.file}：链接到未知页面 ${m[1]}`);
    }
  }
});

test('正文不包含推广参数、短链或非 HTTPS 外链', () => {
  for (const d of docs) {
    for (const m of d.body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) {
      const url = new URL(m[1]);
      assert.equal(url.protocol, 'https:', `${d.file}：${m[1]}`);
      assert.ok(!/[?&](utm_|ref=|aff=|code=|invite)/i.test(url.search), `${d.file}：外链带有推广参数 ${m[1]}`);
      assert.ok(!/^(bit\.ly|t\.cn|dwz\.|tinyurl\.com)/.test(url.host), `${d.file}：使用了短链 ${m[1]}`);
    }
  }
});

test('发布快照：稳定版与安装包字段自洽', async () => {
  const snap = JSON.parse(await readFile(join(ROOT, 'src/data/releases.json'), 'utf8'));
  assert.equal(snap.repository, 'concord-net/FlClash');
  assert.ok(!Number.isNaN(Date.parse(snap.verifiedAt)));
  assert.ok(Date.parse(snap.verifiedAt) <= Date.now() + 60_000, 'verifiedAt 不能在未来');
  if (!snap.stable) return; // 没有快照时站点退化为官方入口，属允许状态
  const s = snap.stable;
  assert.equal(s.channel, 'stable');
  assert.match(s.tag, /^v\d+\.\d+\.\d+$/);
  const fileVersion = tagToFileVersion(s.tag);
  for (const a of s.assets) {
    const c = classifyAsset(a.name);
    assert.ok(c, `无法识别：${a.name}`);
    assert.equal(c.version, fileVersion);
    assert.deepEqual([c.platform, c.arch, c.kind], [a.platform, a.arch, a.kind]);
    assert.ok(a.url.startsWith(`https://github.com/concord-net/FlClash/releases/download/${s.tag}/`), a.url);
    assert.ok(a.url.endsWith(`/${a.name}`));
    assert.ok(a.sha256 === null || /^[0-9a-f]{64}$/.test(a.sha256));
    assert.ok(a.size > 1_000_000, `${a.name} 的大小异常`);
  }
  if (snap.prerelease) {
    assert.ok(Date.parse(snap.prerelease.publishedAt) > Date.parse(s.publishedAt), '预览版必须比稳定版新');
  }
});

test('机场资料：字段完整、点评一一对应、链接为 HTTPS', async () => {
  const { providers } = JSON.parse(await readFile(join(ROOT, 'src/data/providers.json'), 'utf8'));
  const notes = JSON.parse(await readFile(join(ROOT, 'src/data/provider-notes.json'), 'utf8'));
  assert.deepEqual(Object.keys(notes).sort(), providers.map((p) => p.name).sort());
  assert.equal(new Set(Object.values(notes).map((n) => n.slug)).size, providers.length, 'slug 必须唯一');
  providers.forEach((p, i) => {
    assert.equal(p.rank, i + 1);
    assert.match(p.url, /^https:\/\/[^/]+\/#\/\?code=\w+$/);
    assert.ok(p.plans.length > 0 && p.plans.every((x) => Number(x.monthly) > 0 && x.dataGB > 0), p.name);
    assert.ok(notes[p.name].take && notes[p.name].intro && notes[p.name].caution, `${p.name} 必须同时有点评、介绍与不足`);
  });
});

test('README 的下载表与机场表和数据一致', async () => {
  const now = (await readFile(join(ROOT, 'README.md'), 'utf8')).replace(/\r\n/g, '\n');
  assert.equal(now, await renderReadme(), 'README 已过期，请运行 npm run readme');
});

test('人工版本摘要只对应快照历史中真实存在的标签', async () => {
  const snap = JSON.parse(await readFile(join(ROOT, 'src/data/releases.json'), 'utf8'));
  const notes = JSON.parse(await readFile(join(ROOT, 'src/data/release-notes.zh.json'), 'utf8'));
  const tags = new Set(snap.history.map((h) => h.tag));
  for (const tag of Object.keys(notes)) assert.ok(tags.has(tag), `摘要对应的标签不在快照中：${tag}`);
});
