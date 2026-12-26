// 上游发布资产的文件名解析。
// 原则：只识别与已核验命名规则完全匹配的文件；不匹配的一律归入 other，绝不根据标签或片段猜测架构。

const ASSET_RE =
  /^FlClash-(?<version>\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)-(?<platform>android|windows|macos|linux)-(?<arch>amd64|arm64|armv7)(?:-(?<variant>setup|portable))?\.(?<ext>apk|exe|zip|dmg|deb|rpm|AppImage)$/;

const CHECKSUM_RE = /^FlClash-(?<version>\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)-SHA256SUMS$/;

/** 平台允许的 (ext, variant) 组合 → 包类型 kind。 */
const KIND_RULES = {
  android: { 'apk|': 'apk' },
  windows: { 'exe|setup': 'setup', 'zip|portable': 'portable' },
  macos: { 'dmg|': 'dmg' },
  linux: { 'deb|': 'deb', 'rpm|': 'rpm', 'AppImage|': 'appimage' },
};

const ARCH_RULES = {
  android: ['arm64', 'armv7', 'amd64'],
  windows: ['amd64', 'arm64'],
  macos: ['arm64', 'amd64'],
  linux: ['amd64', 'arm64'],
};

/** 标签 v0.9.5-rs.2+1 在文件名中写作 0.9.5-rs.2.1（上游把 + 换成 .）。 */
export function tagToFileVersion(tag) {
  return String(tag).replace(/^v/, '').replace(/\+/g, '.');
}

/**
 * 解析单个资产文件名。
 * @returns {{platform:string, arch:string, kind:string, version:string} | null}
 */
export function classifyAsset(name) {
  const m = ASSET_RE.exec(String(name));
  if (!m) return null;
  const { version, platform, arch, variant = '', ext } = m.groups;
  const kind = KIND_RULES[platform]?.[`${ext}|${variant}`];
  if (!kind) return null;
  if (!ARCH_RULES[platform].includes(arch)) return null;
  return { platform, arch, kind, version };
}

export function isChecksumAsset(name, fileVersion) {
  const m = CHECKSUM_RE.exec(String(name));
  return Boolean(m && m.groups.version === fileVersion);
}

function sha256FromDigest(digest) {
  const m = /^sha256:([0-9a-f]{64})$/.exec(String(digest ?? ''));
  return m ? m[1] : null;
}

function isTrustedAssetUrl(url, repository, tag) {
  // 只接受上游仓库该标签下的 HTTPS 发布文件地址。
  const prefix = `https://github.com/${repository}/releases/download/${encodeURIComponent(tag)}/`;
  const prefixRaw = `https://github.com/${repository}/releases/download/${tag}/`;
  return typeof url === 'string' && (url.startsWith(prefix) || url.startsWith(prefixRaw));
}

/**
 * 把 GitHub API 的单个 release 对象转换为站点使用的结构。
 * 资产文件名中的版本号必须与标签一致，否则归入 other。
 */
export function normalizeRelease(apiRelease, repository) {
  const tag = apiRelease.tag_name;
  const fileVersion = tagToFileVersion(tag);
  const assets = [];
  const otherAssets = [];
  let checksumUrl = null;

  for (const a of apiRelease.assets ?? []) {
    const trusted = isTrustedAssetUrl(a.browser_download_url, repository, tag);
    if (trusted && isChecksumAsset(a.name, fileVersion)) {
      checksumUrl = a.browser_download_url;
      continue;
    }
    const c = classifyAsset(a.name);
    if (c && c.version === fileVersion && trusted && a.state !== 'new') {
      assets.push({
        platform: c.platform,
        arch: c.arch,
        kind: c.kind,
        name: a.name,
        size: a.size,
        url: a.browser_download_url,
        sha256: sha256FromDigest(a.digest),
      });
    } else {
      otherAssets.push({ name: a.name, size: a.size });
    }
  }

  const order = ['android', 'windows', 'macos', 'linux'];
  assets.sort(
    (x, y) =>
      order.indexOf(x.platform) - order.indexOf(y.platform) ||
      x.arch.localeCompare(y.arch) ||
      x.kind.localeCompare(y.kind),
  );

  return {
    channel: apiRelease.prerelease ? 'prerelease' : 'stable',
    version: String(tag).replace(/^v/, ''),
    tag,
    publishedAt: apiRelease.published_at,
    releaseUrl: `https://github.com/${repository}/releases/tag/${encodeURIComponent(tag)}`,
    checksumUrl,
    assets,
    otherAssets,
  };
}

/**
 * 从 API 返回的列表中挑出：最新稳定版、比稳定版更新的预发布版（没有则为 null）、历史列表。
 * 草稿与没有发布时间的条目被忽略。
 */
export function selectReleases(apiReleases, repository, historyLimit = 30) {
  const published = (apiReleases ?? [])
    .filter((r) => r && !r.draft && r.published_at && r.tag_name)
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));

  const stableRaw = published.find((r) => !r.prerelease) ?? null;
  const newestPreRaw = published.find((r) => r.prerelease) ?? null;

  const stable = stableRaw ? normalizeRelease(stableRaw, repository) : null;
  let prerelease = null;
  if (
    newestPreRaw &&
    (!stableRaw || Date.parse(newestPreRaw.published_at) > Date.parse(stableRaw.published_at))
  ) {
    prerelease = normalizeRelease(newestPreRaw, repository);
  }

  const history = published.slice(0, historyLimit).map((r) => ({
    tag: r.tag_name,
    version: String(r.tag_name).replace(/^v/, ''),
    channel: r.prerelease ? 'prerelease' : 'stable',
    publishedAt: r.published_at,
    releaseUrl: `https://github.com/${repository}/releases/tag/${encodeURIComponent(r.tag_name)}`,
    assetCount: (r.assets ?? []).length,
  }));

  return { stable, prerelease, history };
}
