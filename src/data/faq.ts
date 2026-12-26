// 首页可见 FAQ。回答必须简短、可由上游资料核对；深入内容链接到专页。
// 同一份数据同时渲染为可见 HTML 与 FAQPage 结构化数据，保证二者一致。

export interface FaqItem {
  q: string;
  a: string;
  more?: { href: string; label: string };
}

export const HOME_FAQ: FaqItem[] = [
  {
    q: 'FLClash 是什么软件？',
    a: 'FLClash（上游写作 FlClash）是一款以 GPL-3.0 协议开源、无广告的多平台代理客户端，提供 Android、Windows、macOS 和 Linux 版本。它读取 Clash 格式的配置，按规则把连接交给不同的出口；自 v0.9.6 起内核由 mihomo 更换为 Rust 编写的 Concord。',
    more: { href: '/guide/', label: '从安装到首次连接的完整教程' },
  },
  {
    q: 'FLClash 是订阅服务吗？自带节点吗？',
    a: '不是。FLClash 只是客户端软件，本身不提供任何节点或线路。首次打开时配置页是空的，需要你导入自己的订阅链接或配置文件后才能使用。',
    more: { href: '/subscription/', label: '软件与订阅的区别、配置兼容性' },
  },
  {
    q: '在哪里下载 FLClash 安装包？',
    a: '上游项目在 GitHub 的 concord-net/FlClash 仓库发布安装包，原地址 chen08209/FlClash 会自动跳转到这里。本站不托管文件，下载中心里的每个链接都直接指向上游发布页，并标注核验日期。',
    more: { href: '/download/', label: '进入下载中心' },
  },
  {
    q: 'Windows 应该选 x64 还是 ARM64？安装版还是便携版？',
    a: 'Intel 或 AMD 处理器的电脑选 x64（文件名含 amd64），骁龙等 ARM 处理器的笔记本选 ARM64。日常使用选安装版 setup.exe；只想解压即用选便携版 portable.zip。上游说明支持 Windows 10 及以上。',
    more: { href: '/download/windows/', label: 'Windows 下载与安装说明' },
  },
  {
    q: 'Android APK 有三个，选哪一个？',
    a: '上游说明绝大多数手机选 arm64（arm64-v8a）。较早的 32 位设备选 armv7（armeabi-v7a），电脑上的模拟器等 x86_64 环境选 amd64。装错架构时系统会提示无法安装，换一个包即可。',
    more: { href: '/download/android/', label: 'Android APK 架构选择' },
  },
  {
    q: '怎么判断 Mac 该下载哪个 DMG？',
    a: '点左上角苹果菜单里的“关于本机”：显示“芯片 Apple M…”下载 arm64 版，显示“处理器 Intel…”下载 amd64 版。上游说明支持 macOS 12 及以上，且应用未经 Apple 公证，首次打开需要手动放行。',
    more: { href: '/download/macos/', label: 'macOS 下载与首次打开' },
  },
  {
    q: 'FLClash 有 iOS 版本吗？',
    a: '截至本站核验时没有。上游说明与发布页只列出 Android、Windows、macOS、Linux 四个平台，没有 iOS 安装包或 App Store 条目。自称“FLClash iOS 版”的下载都不是上游发布的。',
    more: { href: '/guide/ios/', label: 'iOS 情况说明' },
  },
  {
    q: '稳定版和预览版怎么区分？',
    a: '在 GitHub 发布页，预览版带有 Pre-release 标记，标签里通常含有额外后缀（例如 v0.9.5-rs.1）；不带标记的是稳定版。应用内“关于”页的“更新渠道”可在“正式版”与“预览版”之间选择，日常使用建议保持正式版。',
    more: { href: '/versions/', label: '版本记录与渠道说明' },
  },
  {
    q: '订阅导入失败怎么办？',
    a: '先确认链接本身能返回 Clash 格式的 YAML 内容，再确认当前网络能访问订阅地址，最后查看应用给出的错误提示。新内核对配置校验更严格，规则引用了不存在的代理时整份配置会被拒绝。',
    more: { href: '/troubleshooting/import-failed/', label: '订阅导入失败的检查方法' },
  },
  {
    q: '换设备或重装前，配置怎么备份？',
    a: '应用内提供“备份与恢复”，可以备份到 WebDAV 或本地文件，在新设备上恢复。恢复时可选择“仅恢复配置文件”或“恢复所有数据”。来自更高版本的备份需要先把应用更新到相同或更新的版本。',
    more: { href: '/guide/backup/', label: '备份与迁移步骤' },
  },
  {
    q: '升级到 v0.9.6 以后，原来的配置还能用吗？',
    a: '多数可以。Concord 内核读取已有的 Clash 配置，不支持的节点会被搁置并给出警告。但 relay 策略组、少数 Shadowsocks 加密方式等条目会被跳过，升级前建议先做一次备份。',
    more: { href: '/versions/', label: '内核变化与受影响的配置' },
  },
  {
    q: '发现本站内容有错，怎么反馈？',
    a: '请到“联系与纠错”页按说明提交：指出页面地址、有误的句子和你依据的上游资料。核实后我们会修改并更新页面日期。软件本身的 Bug 请提交到上游的 GitHub Issues。',
    more: { href: '/contact/', label: '联系与纠错' },
  },
];
