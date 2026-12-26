import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 所有 Markdown 内容页。URL 由 frontmatter 的 `path` 决定（必须以 / 开头和结尾）。
const docs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/docs' }),
  schema: z.object({
    path: z.string().regex(/^\/[a-z0-9\-/]+\/$/),
    title: z.string().min(8).max(70),
    h1: z.string().min(4).max(60),
    description: z.string().min(40).max(170),
    section: z.enum(['download', 'guide', 'troubleshooting', 'subscription', 'compare', 'official', 'support']),
    navLabel: z.string().max(24),
    priority: z.enum(['P0', 'P1', 'support']),
    primaryKeyword: z.string(),
    secondaryKeywords: z.array(z.string()).default([]),
    // 文章信息框：适用平台 / 适用版本 / 读者目标
    platforms: z.string(),
    appliesTo: z.string(),
    goal: z.string(),
    published: z.coerce.date(),
    updated: z.coerce.date(),
    // 是否作为文章输出 Article 结构化数据并进入 RSS
    article: z.boolean().default(true),
    // 下载平台页：在正文前插入来自 releases.json 的安装包表
    assetPlatform: z.enum(['android', 'windows', 'macos', 'linux']).optional(),
    // 联系页：在正文前插入由环境变量驱动的联系方式框
    contactBox: z.boolean().default(false),
    order: z.number().default(100),
    sources: z
      .array(z.object({ label: z.string(), url: z.url(), note: z.string().optional() }))
      .default([]),
    related: z.array(z.string()).default([]),
  }),
});

export const collections = { docs };
