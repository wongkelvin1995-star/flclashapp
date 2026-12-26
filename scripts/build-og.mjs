#!/usr/bin/env node
// 生成分享图与图标（PNG/ICO），输出到 public/。图形为本站原创的抽象几何构图，不包含任何应用截图。
// 这些文件已提交到仓库；只有在修改了设计时才需要重新运行：npm run og
// 说明：文字渲染依赖本机已安装的中文字体（如 Microsoft YaHei、PingFang SC、Noto Sans CJK SC），
// 因此请在装有中文字体的机器上运行，运行后务必打开 public/og/default.png 目视确认。

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');
const FONT = "'Microsoft YaHei UI','Microsoft YaHei','PingFang SC','Noto Sans CJK SC','Source Han Sans SC',sans-serif";

const mark = (x, y, s) => `
  <g transform="translate(${x} ${y}) scale(${s / 64})">
    <rect width="64" height="64" rx="16" fill="#6949DC"/>
    <path d="M17 47V24a7 7 0 0 1 7-7h6" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M17 32h8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <path d="M49 26a9 9 0 1 0 0 12" fill="none" stroke="#D9D0FF" stroke-width="6" stroke-linecap="round"/>
  </g>`;

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${mark(0, 0, 64)}</svg>`;

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F7F8FC"/>
      <stop offset="1" stop-color="#EDE9FF"/>
    </linearGradient>
    <linearGradient id="v" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#9D89F5"/>
      <stop offset="1" stop-color="#6949DC"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#9D89F5" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#9D89F5" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="1010" cy="90" r="330" fill="url(#glow)"/>
  <circle cx="120" cy="620" r="260" fill="url(#glow)"/>

  <g>
    <rect x="700" y="130" width="360" height="236" rx="24" fill="#FFFFFF" stroke="#C4C5DC" stroke-width="2"/>
    <rect x="700" y="130" width="360" height="46" rx="24" fill="#F1F0FB"/>
    <circle cx="730" cy="153" r="7" fill="#9D89F5"/>
    <circle cx="754" cy="153" r="7" fill="#C9BDFB"/>
    <rect x="726" y="200" width="100" height="62" rx="16" fill="#EDE9FF"/>
    <circle cx="776" cy="231" r="16" fill="url(#v)"/>
    <rect x="840" y="200" width="194" height="62" rx="16" fill="#F1F0FB"/>
    <path d="M858 244c24 0 24-26 48-26s24 22 48 22 24-16 48-16 18 8 22 8" fill="none" stroke="url(#v)" stroke-width="5" stroke-linecap="round"/>
    <rect x="726" y="278" width="308" height="16" rx="8" fill="#F1F0FB"/>
    <rect x="726" y="304" width="230" height="16" rx="8" fill="#F1F0FB"/>
    <rect x="726" y="330" width="270" height="16" rx="8" fill="#F1F0FB"/>
  </g>
  <g>
    <rect x="960" y="270" width="150" height="250" rx="28" fill="#FFFFFF" stroke="#C4C5DC" stroke-width="2"/>
    <rect x="1007" y="284" width="56" height="9" rx="4.5" fill="#C4C5DC"/>
    <circle cx="1035" cy="366" r="38" fill="none" stroke="url(#v)" stroke-width="9"/>
    <path d="M1035 348v20" stroke="url(#v)" stroke-width="9" stroke-linecap="round"/>
    <rect x="984" y="430" width="102" height="15" rx="7.5" fill="#EDE9FF"/>
    <rect x="984" y="456" width="74" height="15" rx="7.5" fill="#F1F0FB"/>
    <rect x="984" y="482" width="90" height="15" rx="7.5" fill="#F1F0FB"/>
  </g>

  ${mark(84, 96, 84)}
  <text x="190" y="132" font-family="${FONT}" font-size="30" font-weight="700" fill="#171827">FLClash 中文指南</text>
  <text x="190" y="168" font-family="${FONT}" font-size="20" fill="#555A70">flclashapp.blog · 独立维护 · 非官方</text>

  <text x="84" y="318" font-family="${FONT}" font-size="68" font-weight="700" fill="#171827">跨平台下载</text>
  <text x="84" y="406" font-family="${FONT}" font-size="68" font-weight="700" fill="#6949DC">与配置指南</text>
  <text x="84" y="478" font-family="${FONT}" font-size="28" fill="#555A70">Android · Windows · macOS · Linux</text>
  <text x="84" y="524" font-family="${FONT}" font-size="24" fill="#555A70">安装包选型 · 订阅导入 · 版本差异 · 故障排查</text>
</svg>`;

/** 把一张 PNG 封装为单图像 ICO（Vista 及以后的系统与浏览器均支持 PNG 内嵌的 ICO）。 */
function pngToIco(png, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0);
  entry.writeUInt8(size >= 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(22, 12);
  return Buffer.concat([header, entry, png]);
}

async function main() {
  await mkdir(join(PUBLIC, 'og'), { recursive: true });
  await mkdir(join(PUBLIC, 'icons'), { recursive: true });

  await sharp(Buffer.from(ogSvg)).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(join(PUBLIC, 'og', 'default.png'));

  for (const [name, size] of [['icon-512.png', 512], ['icon-192.png', 192], ['apple-touch-icon.png', 180]]) {
    await sharp(Buffer.from(iconSvg), { density: 72 * (size / 64) * 2 }).resize(size, size).png({ compressionLevel: 9 }).toFile(join(PUBLIC, 'icons', name));
  }
  const png32 = await sharp(Buffer.from(iconSvg), { density: 72 * 4 }).resize(32, 32).png({ compressionLevel: 9 }).toBuffer();
  await writeFile(join(PUBLIC, 'favicon.ico'), pngToIco(png32, 32));

  console.log('已生成：public/og/default.png、public/icons/*.png、public/favicon.ico');
  console.log('请打开 public/og/default.png 目视确认中文文字渲染正常。');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
