#!/usr/bin/env node
// 核对上游 GitHub Releases，并更新 src/data/releases.json 快照。
//
// 用法：
//   node scripts/update-releases.mjs            更新快照；上游不可达时保留旧快照并以 0 退出（打印警告）
//   node scripts/update-releases.mjs --check    只比较不写入；有差异时以 2 退出（供 CI 提醒）
//   node scripts/update-releases.mjs --strict   上游不可达时以 1 退出
//
// 环境变量：GITHUB_TOKEN（可选，仅用于提高 API 限额；不要写入仓库）。
// 本脚本只读取发布元数据，不下载任何安装包。

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { selectReleases } from './lib/classify.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SNAPSHOT = resolve(ROOT, 'src/data/releases.json');

// 旧地址 chen08209/FlClash 已重定向到当前仓库；这里以当前仓库为准，并在运行时复核重定向结果。
const CONFIGURED_REPOSITORY = 'concord-net/FlClash';
const LEGACY_REPOSITORY = 'chen08209/FlClash';
const API = 'https://api.github.com';

const args = new Set(process.argv.slice(2));
const CHECK_ONLY = args.has('--check');
const STRICT = args.has('--strict');

function headers() {
  const h = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'release-snapshot-script',
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

class UpstreamError extends Error {}

async function getJson(url) {
  let res;
  try {
    res = await fetch(url, { headers: headers(), redirect: 'follow', signal: AbortSignal.timeout(20000) });
  } catch (err) {
    throw new UpstreamError(`网络请求失败：${url}（${err.cause?.code ?? err.name}: ${err.message}）`);
  }
  if (res.status === 403 || res.status === 429) {
    const remaining = res.headers.get('x-ratelimit-remaining');
    const reset = res.headers.get('x-ratelimit-reset');
    const when = reset ? new Date(Number(reset) * 1000).toISOString() : '未知';
    throw new UpstreamError(`GitHub API 限额或拒绝访问（HTTP ${res.status}，剩余 ${remaining ?? '?'}，重置时间 ${when}）`);
  }
  if (!res.ok) throw new UpstreamError(`GitHub API 返回 HTTP ${res.status}：${url}`);
  return res.json();
}

async function readSnapshot() {
  try {
    return JSON.parse(await readFile(SNAPSHOT, 'utf8'));
  } catch {
    return null;
  }
}

function comparable(s) {
  if (!s) return null;
  // verifiedAt 与 legacyRedirect.checkedAt 只代表核验时间，不参与"内容是否变化"的比较。
  const rest = { ...s, legacyTarget: s.legacyRedirect?.resolvedTo ?? null };
  delete rest.verifiedAt;
  delete rest.legacyRedirect;
  return JSON.stringify(rest);
}

async function main() {
  const previous = await readSnapshot();

  let next;
  try {
    // 1) 复核仓库当前归属（处理改名/迁移）。
    const repo = await getJson(`${API}/repos/${CONFIGURED_REPOSITORY}`);
    const repository = repo.full_name;
    if (repository !== CONFIGURED_REPOSITORY) {
      console.warn(`⚠ 仓库已从 ${CONFIGURED_REPOSITORY} 变为 ${repository}，请人工复核后更新脚本常量与站内链接。`);
    }
    const legacy = await getJson(`${API}/repos/${LEGACY_REPOSITORY}`).catch((e) => {
      console.warn(`⚠ 无法复核旧地址重定向：${e.message}`);
      return null;
    });

    // 2) 读取发布列表（含预发布；草稿不会出现在未授权的响应中，仍做过滤）。
    const releases = await getJson(`${API}/repos/${repository}/releases?per_page=30`);
    if (!Array.isArray(releases) || releases.length === 0) {
      throw new UpstreamError('上游没有返回任何发布条目');
    }
    const { stable, prerelease, history } = selectReleases(releases, repository);
    if (!stable) throw new UpstreamError('上游列表中没有可用的稳定版');
    if (stable.assets.length === 0) {
      console.warn(`⚠ 稳定版 ${stable.tag} 没有可识别的安装包（可能是命名规则变更或资产尚未上传），站点将只显示发布页入口。`);
    }
    if (stable.otherAssets.length > 0) {
      console.warn(`ℹ ${stable.tag} 中未归类的文件：${stable.otherAssets.map((a) => a.name).join(', ')}`);
    }

    next = {
      repository,
      repositoryUrl: `https://github.com/${repository}`,
      description: repo.description ?? null,
      license: repo.license?.spdx_id ?? null,
      homepage: repo.homepage ?? null,
      legacyRedirect: legacy
        ? { from: LEGACY_REPOSITORY, resolvedTo: legacy.full_name, checkedAt: new Date().toISOString() }
        : (previous?.legacyRedirect ?? null),
      sourceUrl: `https://api.github.com/repos/${repository}/releases`,
      releasesUrl: `https://github.com/${repository}/releases`,
      latestUrl: `https://github.com/${repository}/releases/latest`,
      verifiedAt: new Date().toISOString(),
      stable,
      prerelease,
      history,
    };
  } catch (err) {
    if (!(err instanceof UpstreamError)) throw err;
    console.warn(`⚠ 上游核验失败：${err.message}`);
    if (previous) {
      console.warn(`  保留现有快照（核验时间 ${previous.verifiedAt}，稳定版 ${previous.stable?.tag ?? '无'}）。站点会继续显示该核验日期。`);
    } else {
      console.warn('  没有可用快照：站点将退化为只显示官方发布页入口，不显示版本号。');
    }
    process.exit(STRICT ? 1 : 0);
  }

  const changed = comparable(previous) !== comparable(next);

  if (CHECK_ONLY) {
    if (changed) {
      console.log(`上游与快照不一致：快照稳定版 ${previous?.stable?.tag ?? '无'} → 上游 ${next.stable.tag}`);
      process.exit(2);
    }
    console.log(`快照与上游一致（稳定版 ${next.stable.tag}）。`);
    return;
  }

  await mkdir(dirname(SNAPSHOT), { recursive: true });
  await writeFile(SNAPSHOT, JSON.stringify(next, null, 2) + '\n', 'utf8');

  console.log(`已写入 ${SNAPSHOT}`);
  console.log(`  仓库：${next.repository}（旧地址解析为：${next.legacyRedirect?.resolvedTo ?? '未复核'}）`);
  console.log(`  稳定版：${next.stable.tag}，发布于 ${next.stable.publishedAt}，可识别安装包 ${next.stable.assets.length} 个`);
  console.log(`  预发布：${next.prerelease ? next.prerelease.tag : '当前没有比稳定版更新的预发布版'}`);
  console.log(`  核验时间：${next.verifiedAt}`);
  if (changed && previous?.stable?.tag && previous.stable.tag !== next.stable.tag) {
    console.log('  ⚠ 稳定版已变化：请同步更新 src/data/release-notes.zh.json、版本页相关说明与受影响页面的 updated 日期。');
  } else if (!changed) {
    console.log('  内容与上次快照一致，仅刷新了核验时间。');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
