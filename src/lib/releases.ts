import snapshot from '@/data/releases.json';
import notesZh from '@/data/release-notes.zh.json';

export type Platform = 'android' | 'windows' | 'macos' | 'linux';

export interface Asset {
  platform: Platform;
  arch: string;
  kind: string;
  name: string;
  size: number;
  url: string;
  sha256: string | null;
}

export interface Release {
  channel: 'stable' | 'prerelease';
  version: string;
  tag: string;
  publishedAt: string;
  releaseUrl: string;
  checksumUrl: string | null;
  assets: Asset[];
  otherAssets: { name: string; size: number }[];
}

export interface HistoryItem {
  tag: string;
  version: string;
  channel: 'stable' | 'prerelease';
  publishedAt: string;
  releaseUrl: string;
  assetCount: number;
}

interface Snapshot {
  repository: string;
  repositoryUrl: string;
  license: string | null;
  legacyRedirect: { from: string; resolvedTo: string; checkedAt: string } | null;
  sourceUrl: string;
  releasesUrl: string;
  latestUrl: string;
  verifiedAt: string;
  stable: Release | null;
  prerelease: Release | null;
  history: HistoryItem[];
}

const data = snapshot as unknown as Snapshot;

export const releases = data;
export const stable: Release | null = data.stable;
export const prerelease: Release | null = data.prerelease;
export const history: HistoryItem[] = data.history ?? [];

export interface ReleaseNote {
  kernel: string;
  summary: string;
  highlights: string[];
  breaking?: string[];
}

/** 人工撰写的中文版本摘要，依据上游发布说明整理；没有条目的版本只展示日期与上游链接。 */
export const releaseNotes = notesZh as Record<string, ReleaseNote>;

export function assetsFor(platform: Platform, release: Release | null = stable): Asset[] {
  return (release?.assets ?? []).filter((a) => a.platform === platform);
}

export function findAsset(platform: Platform, arch: string, kind: string): Asset | undefined {
  return stable?.assets.find((a) => a.platform === platform && a.arch === arch && a.kind === kind);
}

export function formatSize(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** 以 UTC 日期显示，避免不同构建环境的时区造成日期漂移。 */
export function formatDate(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return d.toISOString().slice(0, 10);
}

export const PLATFORM_LABEL: Record<Platform, string> = {
  android: 'Android',
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
};

const ARCH_LABEL: Record<string, Record<string, string>> = {
  android: { arm64: 'ARM64（arm64-v8a）', armv7: 'ARMv7（armeabi-v7a）', amd64: 'x86_64' },
  windows: { amd64: 'x64', arm64: 'ARM64' },
  macos: { arm64: 'Apple 芯片（arm64）', amd64: 'Intel（x86_64）' },
  linux: { amd64: 'x64（amd64）', arm64: 'ARM64（aarch64）' },
};

const KIND_LABEL: Record<string, string> = {
  apk: 'APK',
  setup: '安装版 .exe',
  portable: '便携版 .zip',
  dmg: 'DMG',
  deb: '.deb',
  rpm: '.rpm',
  appimage: 'AppImage',
};

const FIT: Record<string, string> = {
  'android|arm64|apk': '绝大多数近年的 Android 手机与平板',
  'android|armv7|apk': '较早的 32 位 ARM 设备',
  'android|amd64|apk': 'x86_64 设备，例如 PC 上的 Android 模拟器',
  'windows|amd64|setup': 'Intel / AMD 处理器的常见电脑，希望装进系统并使用应用内更新',
  'windows|amd64|portable': 'Intel / AMD 处理器的电脑，希望解压即用、不写入安装目录',
  'windows|arm64|setup': '骁龙等 ARM 处理器的 Windows 笔记本，常规安装',
  'windows|arm64|portable': '骁龙等 ARM 处理器的 Windows 笔记本，解压即用',
  'macos|arm64|dmg': 'M 系列等 Apple 芯片的 Mac',
  'macos|amd64|dmg': 'Intel 处理器的 Mac',
  'linux|amd64|deb': 'Debian、Ubuntu 及其衍生发行版（x64）',
  'linux|amd64|rpm': 'Fedora、openSUSE 等使用 RPM 的发行版（x64）',
  'linux|amd64|appimage': '不想安装系统包、或发行版不在上面两类中（x64）',
  'linux|arm64|deb': 'ARM64 设备上的 Debian、Ubuntu 系发行版',
  'linux|arm64|rpm': 'ARM64 设备上使用 RPM 的发行版',
  'linux|arm64|appimage': 'ARM64 设备，免安装运行',
};

export function archLabel(a: Pick<Asset, 'platform' | 'arch'>): string {
  return ARCH_LABEL[a.platform]?.[a.arch] ?? a.arch;
}

export function kindLabel(a: Pick<Asset, 'kind'>): string {
  return KIND_LABEL[a.kind] ?? a.kind;
}

export function fitLabel(a: Pick<Asset, 'platform' | 'arch' | 'kind'>): string {
  return FIT[`${a.platform}|${a.arch}|${a.kind}`] ?? '';
}
