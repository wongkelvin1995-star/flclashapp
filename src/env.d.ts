/// <reference path="../.astro/types.d.ts" />

interface ImportMetaEnv {
  /** Bing Webmaster Tools 的 msvalidate.01 值；仅在部署环境配置 */
  readonly BING_VERIFICATION_TOKEN?: string;
  /** 纠错与反馈邮箱；仅在部署环境配置 */
  readonly PUBLIC_CONTACT_EMAIL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
