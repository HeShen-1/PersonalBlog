#!/usr/bin/env node
/**
 * 构建期生成 public/rss.xml(Next 的静态导出不支持动态 feed 路由)。
 * 由 npm 的 prebuild 钩子自动调用。
 */
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import matter from 'gray-matter'

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts')
const OUT = path.join(process.cwd(), 'public', 'rss.xml')
const SITE = (process.env.SITE_URL ?? 'https://river911.pages.dev').replace(/\/$/, '')
const LIMIT = 20

function escapeXml(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;')
}

function toDate(value) {
    if (value instanceof Date) return value.toISOString().slice(0, 10)
    return String(value).slice(0, 10)
}

async function main() {
    const files = (await readdir(POSTS_DIR)).filter((f) => f.toLowerCase().endsWith('.md'))

    const posts = []
    for (const file of files) {
        const { data } = matter(await readFile(path.join(POSTS_DIR, file), 'utf8'))
        if (data.draft === true) continue
        posts.push({
            slug: file.replace(/\.md$/i, ''),
            title: String(data.title ?? ''),
            date: toDate(data.date),
            description: String(data.description ?? ''),
        })
    }

    posts.sort((a, b) => (a.date < b.date ? 1 : -1))
    const items = posts.slice(0, LIMIT)

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>River | 世事漫随流水</title>
    <link>${SITE}/</link>
    <description>技术笔记与原创文章</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
${items
    .map(
        (post) => `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${SITE}/blog/${post.slug}/</link>
      <guid isPermaLink="true">${SITE}/blog/${post.slug}/</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${escapeXml(post.description)}</description>
    </item>`
    )
    .join('\n')}
  </channel>
</rss>
`

    await writeFile(OUT, xml, 'utf8')
    console.log(`[rss] 写入 ${items.length} 条 → public/rss.xml`)
}

main().catch((error) => {
    console.error('[rss] 失败:', error)
    process.exitCode = 1
})
