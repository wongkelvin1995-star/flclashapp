import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyAsset, isChecksumAsset, normalizeRelease, selectReleases, tagToFileVersion } from '../scripts/lib/classify.mjs';

const REPO = 'concord-net/FlClash';
const asset = (name, tag, extra = {}) => ({
  name,
  size: 1000,
  state: 'uploaded',
  digest: 'sha256:' + 'a'.repeat(64),
  browser_download_url: `https://github.com/${REPO}/releases/download/${tag}/${name}`,
  ...extra,
});

test('识别各平台的标准文件名', () => {
  assert.deepEqual(classifyAsset('FlClash-0.9.7-android-arm64.apk'), { platform: 'android', arch: 'arm64', kind: 'apk', version: '0.9.7' });
  assert.deepEqual(classifyAsset('FlClash-0.9.7-windows-amd64-setup.exe'), { platform: 'windows', arch: 'amd64', kind: 'setup', version: '0.9.7' });
  assert.deepEqual(classifyAsset('FlClash-0.9.7-windows-arm64-portable.zip'), { platform: 'windows', arch: 'arm64', kind: 'portable', version: '0.9.7' });
  assert.deepEqual(classifyAsset('FlClash-0.9.7-macos-arm64.dmg'), { platform: 'macos', arch: 'arm64', kind: 'dmg', version: '0.9.7' });
  assert.deepEqual(classifyAsset('FlClash-0.9.7-linux-amd64.AppImage'), { platform: 'linux', arch: 'amd64', kind: 'appimage', version: '0.9.7' });
  assert.deepEqual(classifyAsset('FlClash-0.9.7-linux-arm64.rpm'), { platform: 'linux', arch: 'arm64', kind: 'rpm', version: '0.9.7' });
});

test('不匹配已核验命名规则的文件一律不归类（不猜测架构）', () => {
  for (const name of [
    'manifest.json',
    'FlClash-0.9.7-SHA256SUMS',
    'FlClash-dev-0.9.5-android-arm64.apk', // dev 渠道文件
    'FlClash-0.9.4-android-arm64-v8a.apk', // 旧命名
    'FlClash-0.9.0-windows-amd64.zip', // 旧便携版命名
    'FlClash-0.9.7-ios-arm64.ipa', // 不存在的平台
    'FlClash-0.9.7-windows-amd64.dmg', // 平台与扩展名不符
    'FlClash-0.9.7-macos-armv7.dmg', // 平台不存在该架构
    'FlClash-0.9.7-windows-amd64-setup.exe.torrent',
    'flclash-0.9.7-android-arm64.apk', // 大小写不同
  ]) {
    assert.equal(classifyAsset(name), null, name);
  }
});

test('预发布标签中的加号在文件名里写作点号', () => {
  assert.equal(tagToFileVersion('v0.9.5-rs.2+1'), '0.9.5-rs.2.1');
  assert.equal(tagToFileVersion('v0.9.7'), '0.9.7');
  assert.equal(classifyAsset('FlClash-0.9.5-rs.2.1-android-arm64.apk').version, '0.9.5-rs.2.1');
  assert.equal(isChecksumAsset('FlClash-0.9.5-rs.2.1-SHA256SUMS', '0.9.5-rs.2.1'), true);
  assert.equal(isChecksumAsset('FlClash-dev-0.9.5-SHA256SUMS', '0.9.5'), false);
});

test('normalizeRelease：版本不一致或地址不可信的文件不会进入安装包列表', () => {
  const r = normalizeRelease(
    {
      tag_name: 'v0.9.7',
      prerelease: false,
      published_at: '2026-12-20T19:27:15Z',
      assets: [
        asset('FlClash-0.9.7-android-arm64.apk', 'v0.9.7'),
        asset('FlClash-0.9.6-android-arm64.apk', 'v0.9.7'), // 版本与标签不符
        asset('FlClash-0.9.7-android-armv7.apk', 'v0.9.7', { browser_download_url: 'https://example.com/FlClash-0.9.7-android-armv7.apk' }),
        asset('FlClash-0.9.7-SHA256SUMS', 'v0.9.7'),
        asset('manifest.json', 'v0.9.7'),
        asset('FlClash-0.9.7-macos-arm64.dmg', 'v0.9.7', { digest: null }),
      ],
    },
    REPO,
  );
  assert.equal(r.channel, 'stable');
  assert.equal(r.version, '0.9.7');
  assert.deepEqual(r.assets.map((a) => a.name), ['FlClash-0.9.7-android-arm64.apk', 'FlClash-0.9.7-macos-arm64.dmg']);
  assert.equal(r.assets[0].sha256, 'a'.repeat(64));
  assert.equal(r.assets[1].sha256, null, '上游未提供摘要时不填写');
  assert.equal(r.checksumUrl, `https://github.com/${REPO}/releases/download/v0.9.7/FlClash-0.9.7-SHA256SUMS`);
  assert.equal(r.otherAssets.length, 3);
});

test('selectReleases：忽略草稿，区分稳定版与预发布', () => {
  const list = [
    { tag_name: 'v1.0.0', draft: true, prerelease: false, published_at: '2027-01-10T00:00:00Z', assets: [] },
    { tag_name: 'v0.9.7', draft: false, prerelease: false, published_at: '2026-12-20T19:27:15Z', assets: [asset('FlClash-0.9.7-linux-amd64.deb', 'v0.9.7')] },
    { tag_name: 'v0.9.5-rs.2+1', draft: false, prerelease: true, published_at: '2026-11-25T12:24:03Z', assets: [] },
    { tag_name: 'v0.9.6', draft: false, prerelease: false, published_at: '2026-12-15T10:39:25Z', assets: [] },
  ];
  const { stable, prerelease, history } = selectReleases(list, REPO);
  assert.equal(stable.tag, 'v0.9.7');
  assert.equal(prerelease, null, '预发布早于稳定版时不作为当前预览版');
  assert.deepEqual(history.map((h) => h.tag), ['v0.9.7', 'v0.9.6', 'v0.9.5-rs.2+1']);
  assert.equal(history[2].channel, 'prerelease');

  const withNewerPre = selectReleases([...list, { tag_name: 'v0.9.8-rs.1', draft: false, prerelease: true, published_at: '2026-12-28T00:00:00Z', assets: [] }], REPO);
  assert.equal(withNewerPre.prerelease.tag, 'v0.9.8-rs.1');
  assert.equal(withNewerPre.stable.tag, 'v0.9.7');
});

test('selectReleases：空列表或没有稳定版时返回 null，不编造版本', () => {
  assert.deepEqual(selectReleases([], REPO), { stable: null, prerelease: null, history: [] });
  const onlyPre = selectReleases([{ tag_name: 'v0.1.0-rc.1', draft: false, prerelease: true, published_at: '2026-01-01T00:00:00Z', assets: [] }], REPO);
  assert.equal(onlyPre.stable, null);
  assert.equal(onlyPre.prerelease.tag, 'v0.1.0-rc.1');
});
