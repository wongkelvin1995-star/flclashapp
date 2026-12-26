#!/usr/bin/env node
// 用 releases.json 与 providers.json 刷新 README.md 中 <!-- xxx:start --> 与 <!-- xxx:end --> 之间的表格。
//   npm run readme             写入
//   npm run readme -- --check  只检查是否最新，过期时以 1 退出（测试会调用）

import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lowestOffers } from '../src/lib/offers.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const json = async (f) => JSON.parse(await readFile(join(ROOT, 'src/data', f), 'utf8'));

const PICK = [
  ['Android', 'android', [['arm64', 'apk', 'arm64 APK（多数手机）'], ['armv7', 'apk', 'armv7 APK（旧 32 位设备）'], ['amd64', 'apk', 'x86_64 APK（模拟器）']]],
  ['Windows 10+', 'windows', [['amd64', 'setup', 'x64 安装版'], ['amd64', 'portable', 'x64 便携版'], ['arm64', 'setup', 'ARM64 安装版'], ['arm64', 'portable', 'ARM64 便携版']]],
  ['macOS 12+', 'macos', [['arm64', 'dmg', 'Apple 芯片 DMG'], ['amd64', 'dmg', 'Intel DMG']]],
  ['Linux x64', 'linux', [['amd64', 'deb', '.deb'], ['amd64', 'rpm', '.rpm'], ['amd64', 'appimage', 'AppImage']]],
  ['Linux ARM64', 'linux', [['arm64', 'deb', '.deb'], ['arm64', 'rpm', '.rpm'], ['arm64', 'appimage', 'AppImage']]],
];

function downloads(rel) {
  const s = rel.stable;
  if (!s) return `请前往[上游最新发布页](${rel.latestUrl})下载。`;
  const rows = PICK.map(([label, platform, items]) => {
    const links = items.flatMap(([arch, kind, text]) => {
      const a = s.assets.find((x) => x.platform === platform && x.arch === arch && x.kind === kind);
      return a ? [`[${text}](${a.url})`] : [];
    });
    return `| ${label} | ${links.join(' · ') || `[见发布页](${s.releaseUrl})`} |`;
  });
  const sums = s.checksumUrl ? `，校验值见 [SHA256SUMS](${s.checksumUrl})` : '';
  return [
    `核验时的稳定版是 **[${s.tag}](${s.releaseUrl})**，发布于 ${s.publishedAt.slice(0, 10)}（UTC）${sums}。更新的版本请看[上游最新发布页](${rel.latestUrl})。`,
    '',
    '| 系统 | 安装包（直接链接到上游 GitHub） |',
    '| --- | --- |',
    ...rows,
  ].join('\n');
}

function providers(lib, notes) {
  const rows = lib.providers.map((p) => {
    const { minMonthly: m, minYearly: y } = lowestOffers(p);
    return `| ${p.rank} | **${p.name}** | ¥${m.price}<br>${m.data}/月 | ¥${y.price}<br>${y.data}/月 | ${notes[p.name].line} | ${p.protocol} | \`${p.coupon.code}\` | [官网](${p.url}) |`;
  });
  const details = lib.providers.flatMap((p) => {
    const n = notes[p.name];
    const c = p.coupon;
    return [
      `**${p.rank}. ${p.name}**（成立于 ${p.founded}）：${n.intro}`,
      '',
      `- 推荐理由：${n.take}`,
      `- 需要注意：${n.caution}`,
      `- 优惠码：\`${c.code}\`，${c.discount}；适用于 ${c.applies}${c.limit ? `；${c.limit}` : ''}`,
      `- 退款：${p.refund}`,
      `- [前往${p.name}官网（推广链接）](${p.url})`,
      '',
    ];
  });
  return [
    `资料日期 ${lib.libraryDate}。价格是未计优惠码的原价，不含限时套餐；最低年付多为流量较小的年付小包。`,
    '',
    '| 排名 | 机场 | 最低月付 | 最低年付 | 线路 | 协议 | 优惠码 | 官网（推广） |',
    '| :-: | --- | --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
    '<details>',
    `<summary><b>展开 ${lib.providers.length} 家机场的介绍、优惠码范围与退款规则</b></summary>`,
    '',
    ...details,
    '</details>',
  ].join('\n');
}

/** 返回按当前数据生成的 README 全文（统一为 LF）。 */
export async function renderReadme() {
  let md = (await readFile(join(ROOT, 'README.md'), 'utf8')).replace(/\r\n/g, '\n');
  const blocks = {
    downloads: downloads(await json('releases.json')),
    providers: providers(await json('providers.json'), await json('provider-notes.json')),
  };
  for (const [name, body] of Object.entries(blocks)) {
    const re = new RegExp(`(<!-- ${name}:start[^>]*-->\\n)[\\s\\S]*?(<!-- ${name}:end -->)`);
    if (!re.test(md)) throw new Error(`README.md 缺少 ${name} 标记`);
    md = md.replace(re, (_, a, b) => `${a}${body}\n${b}`);
  }
  return md;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const next = await renderReadme();
  const now = (await readFile(join(ROOT, 'README.md'), 'utf8')).replace(/\r\n/g, '\n');
  if (process.argv.includes('--check')) {
    if (next !== now) {
      console.error('README.md 中的表格已过期，请运行 npm run readme');
      process.exit(1);
    }
    console.log('README.md 与数据一致。');
  } else {
    await writeFile(join(ROOT, 'README.md'), next, 'utf8');
    console.log('README.md 已刷新。');
  }
}
