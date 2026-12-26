import { defineConfig } from 'astro/config';

// 站点为纯静态输出（dist/），部署目标为 Cloudflare Pages。
// 所有 URL 统一以斜杠结尾，canonical 与 sitemap 均基于 `site`。
// Markdown 使用 Astro 7 默认的处理器，不配置 remark/rehype 插件（那需要额外安装 @astrojs/markdown-remark）。
export default defineConfig({
  site: 'https://flclashapp.blog',
  trailingSlash: 'always',
  output: 'static',
  compressHTML: true,
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  devToolbar: { enabled: false },
  markdown: {
    syntaxHighlight: false,
  },
});
