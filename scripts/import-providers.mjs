#!/usr/bin/env node
// 把站长提供的机场资料库 MD 转成 src/data/providers.json。
//
// 用法：npm run providers:import -- "C:\路径\机场资料库_前20家_YYYY-MM-DD.md"
//
// 只提取字段（价格、流量、线路、优惠码、退款等），原样保留数值，不换算、不四舍五入。
// 资料库里的说明文字不进入站点；页面上的点评写在 src/data/provider-notes.json，由人撰写。
// 任何一家缺少必要字段时脚本失败且不写文件，避免把残缺数据发布出去。

import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../src/data/providers.json');
const src = process.argv[2];
if (!src) {
  console.error('请传入资料库 MD 的路径：npm run providers:import -- "<文件路径>"');
  process.exit(1);
}

const text = (await readFile(src, 'utf8')).replace(/\r\n/g, '\n');
const problems = [];

const libraryDate = /^更新日期：(\d{4}-\d{2}-\d{2})/m.exec(text)?.[1];
if (!libraryDate) problems.push('文件开头没有“更新日期”');

const table = [...text.matchAll(/^\| (\d\d) \| (.+?) \| (.+?) \| (https:\/\/\S+) \|$/gm)].map((m) => ({
  rank: Number(m[1]),
  name: m[2].trim(),
  nameEn: m[3].trim(),
  url: m[4],
}));

// 每家正文以“标题 + ==== 下划线”开头；第一个是文件总标题，跳过。
const heads = [...text.matchAll(/^(.+)\n={10,}$/gm)].slice(1);
const bodies = heads.map((h, i) => text.slice(h.index, heads[i + 1]?.index ?? text.length));

/** 取“一、”到“九、”中某一节的正文。 */
function section(body, mark) {
  const m = new RegExp(`^${mark}、.*\\n-{10,}\\n([\\s\\S]*?)(?=^.+\\n-{10,}$|(?![\\s\\S]))`, 'm').exec(body);
  return m ? m[1] : '';
}
/** 取顶层字段 `- 名称：值`；同名字段取最后一个（前面的是说明文字，后面的是核实字段）。 */
function field(part, name) {
  const all = [...part.matchAll(new RegExp(`^- ${name}[^：\\n]{0,12}：(.*)$`, 'gm'))];
  return all.at(-1)?.[1].trim() || null;
}
/** 取某字段下的缩进子项。 */
function children(part, name) {
  const m = new RegExp(`^- ${name}[^\\n]*：\\n((?:  - .*\\n?)+)`, 'm').exec(part);
  return m ? m[1].trim().split('\n').map((l) => l.replace(/^\s*- /, '').trim()) : [];
}

const providers = table.map((t, i) => {
  const body = bodies[i] ?? '';
  const need = (label, v) => {
    if (!v || (Array.isArray(v) && v.length === 0)) problems.push(`${t.name}：缺少「${label}」`);
    return v;
  };
  const [s1, s2, s3, s5, s7, s8] = ['一', '二', '三', '五', '七', '八'].map((n) => section(body, n));

  if (field(s1, '中文名') !== t.name) problems.push(`第 ${t.rank} 名：排名表写作「${t.name}」，正文写作「${field(s1, '中文名')}」`);
  if (field(s1, '推广链接') !== t.url) problems.push(`${t.name}：排名表与正文的推广链接不一致`);

  const plans = children(s3, '周期套餐').map((line) => {
    const m = /^(.+?)：(\d[\d.]*) ?(GB|TB)\/月，(.+)$/.exec(line);
    if (!m) {
      problems.push(`${t.name}：无法识别套餐行「${line}」`);
      return null;
    }
    const rest = m[4];
    const monthly = /月付 ¥([\d.]+)/.exec(rest)?.[1] ?? /¥([\d.]+)\/月/.exec(rest)?.[1];
    if (!monthly) problems.push(`${t.name}：套餐「${m[1]}」没有月付价`);
    // 年付价通常与月付同行；个别条目（如飞V）写在“长周期”下的同名行里
    const longLine = children(s3, '长周期').find((l) => l.startsWith(`${m[1]}：`)) ?? '';
    const yearlyOf = (s) => /(?<![半两三二])年付 ¥([\d.]+)/.exec(s)?.[1] ?? null;
    return { name: m[1], data: `${m[2]} ${m[3]}`, dataGB: Number(m[2]) * (m[3] === 'TB' ? 1000 : 1), monthly, yearly: yearlyOf(rest) ?? yearlyOf(longLine), limited: /限时/.test(m[1] + rest) };
  });

  return {
    ...t,
    founded: need('成立时间', field(s1, '成立时间')),
    regions: need('节点地区', field(s2, '节点地区')),
    line: need('线路类型', field(s2, '线路类型') || children(s2, '(?:各地区)?线路类型').join('；')),
    // 个别条目把协议写在“线路特点”里，例如“BGP 三网优化，VLESS 协议”
    protocol: need('协议', field(s2, '协议') || /(VLESS|Shadowsocks|Trojan|Hysteria2) 协议/.exec(field(s2, '线路特点') ?? '')?.[1]),
    nodes: field(s2, '各地区节点数'),
    rate: need('倍率', field(s2, '倍率')),
    support: need('客服渠道', field(s8, '客服渠道')),
    supportHours: field(s8, '客服时间'),
    plans: need('周期套餐', plans.filter(Boolean)),
    yearlySmall: [...children(s3, '年付小包'), ...children(s3, '年付轻量版')],
    dataPacks: children(s3, '不限时流量包'),
    devices: need('设备数', field(s5, '设备')),
    systems: need('支持系统', field(s5, '支持系统')),
    clash: need('可导入 Clash', field(s5, '可导入 Clash')),
    subscription: need('订阅链接获取', field(s5, '订阅链接获取')),
    coupon: {
      code: need('优惠码', field(s7, '优惠码')),
      discount: need('折扣', field(s7, '折扣')),
      applies: need('适用套餐', field(s7, '适用套餐')),
      excludes: field(s7, '不适用'),
      limit: field(s7, '使用限制'),
    },
    refund: need('退款', field(s8, '退款')),
    trial: need('试用', field(s8, '试用')),
    payment: need('付款方式', field(s8, '付款方式')),
    verifiedAt: need('核对日期', /^资料核实：.*?(\d{4}-\d{2}-\d{2}) 核对/m.exec(body)?.[1]),
  };
});

if (providers.length === 0 || providers.length !== bodies.length) problems.push(`排名表 ${table.length} 家，正文 ${bodies.length} 家，数量不一致`);
providers.forEach((p, i) => p.rank !== i + 1 && problems.push(`排名不连续：${p.name}`));

if (problems.length) {
  console.error(`未写入，发现 ${problems.length} 个问题：`);
  for (const p of problems) console.error(`  ✗ ${p}`);
  process.exit(1);
}
await writeFile(OUT, JSON.stringify({ libraryDate, providers }, null, 2) + '\n', 'utf8');
console.log(`已写入 ${providers.length} 家（资料日期 ${libraryDate}）`);
if (process.argv.includes('--print')) {
  for (const p of providers) console.log(`${p.rank} ${p.name} | ${p.founded} | ${p.plans.map((x) => `${x.dataGB}G ¥${x.monthly}/${x.yearly}`).join(' , ')} | ${p.line} | ${p.protocol} | ${p.verifiedAt}`);
}
