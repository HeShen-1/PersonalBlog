/**
 * 内容读取(仅服务端 / 构建期使用)
 *
 * 唯一真相来源:content/posts/*.md 的 frontmatter。
 * 这里不再有任何手抄的元数据表。
 */
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import matter from 'gray-matter'
import type { PostMeta, PostType, PostWithContent, TagCount } from '../types/post'

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts')

/** js-yaml 会把 `date: 2026-06-22` 解析成 Date,这里统一转回 YYYY-MM-DD */
function toDateString(value: unknown): string {
    if (value instanceof Date) return value.toISOString().slice(0, 10)
    return String(value ?? '').slice(0, 10)
}

function estimateReadingTime(text: string): number {
    const cjk = (text.match(/[\u4e00-\u9fa5]/g) ?? []).length
    const latinWords = (text.replace(/[\u4e00-\u9fa5]/g, ' ').match(/[A-Za-z0-9_]+/g) ?? []).length
    // 中文 300 字/分钟,英文 200 词/分钟
    const minutes = cjk / 300 + latinWords / 200
    return Math.max(1, Math.round(minutes))
}

function parseFrontmatter(fileName: string, raw: string): PostWithContent {
    const { data, content } = matter(raw)
    const slug = fileName.replace(/\.md$/i, '')
    const type: PostType = data.type === 'post' ? 'post' : 'note'

    return {
        slug,
        title: String(data.title ?? slug),
        date: toDateString(data.date),
        updated: data.updated ? toDateString(data.updated) : undefined,
        description: String(data.description ?? ''),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        category: data.category ? String(data.category) : undefined,
        type,
        draft: data.draft === true,
        cover: data.cover ? String(data.cover) : undefined,
        featured: data.featured === true,
        readingTime: estimateReadingTime(content),
        hasMermaid: /```mermaid/i.test(content),
        content,
    }
}

let cache: PostWithContent[] | null = null

async function loadAll(): Promise<PostWithContent[]> {
    if (cache) return cache

    const entries = await readdir(POSTS_DIR, { withFileTypes: true })
    const files = entries
        .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.md'))
        .map((e) => e.name)

    const posts = await Promise.all(
        files.map(async (file) => parseFrontmatter(file, await readFile(path.join(POSTS_DIR, file), 'utf8')))
    )

    // 草稿只在本地开发时出现
    const visible = process.env.NODE_ENV === 'production' ? posts.filter((p) => !p.draft) : posts

    visible.sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1
        return a.slug.localeCompare(b.slug)
    })

    cache = visible
    return visible
}

function toMeta(post: PostWithContent): PostMeta {
    const { content: _content, ...meta } = post
    return meta
}

/** 全部文章(按日期倒序) */
export async function getAllPosts(): Promise<PostMeta[]> {
    return (await loadAll()).map(toMeta)
}

/** 只取原创文章 */
export async function getPostsByType(type: PostType): Promise<PostMeta[]> {
    return (await getAllPosts()).filter((p) => p.type === type)
}

/** 单篇,包含原始 markdown */
export async function getPost(slug: string): Promise<PostWithContent | null> {
    const all = await loadAll()
    return all.find((p) => p.slug === slug) ?? null
}

/** 标签及计数(按数量倒序) */
export async function getAllTags(): Promise<TagCount[]> {
    const counter = new Map<string, number>()
    for (const post of await getAllPosts()) {
        for (const tag of post.tags) {
            counter.set(tag, (counter.get(tag) ?? 0) + 1)
        }
    }
    return [...counter.entries()]
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

export async function getPostsByTag(tag: string): Promise<PostMeta[]> {
    return (await getAllPosts()).filter((p) => p.tags.includes(tag))
}

/**
 * 生成独立标签页的标签(默认只保留出现 ≥2 次的)
 * 一次性标签单独开页只是薄内容,留在文章里当标记即可。
 */
export async function getIndexedTags(minCount = 2): Promise<TagCount[]> {
    return (await getAllTags()).filter((tag) => tag.count >= minCount)
}

/** 上一篇/下一篇(按时间倒序排列里的前后邻居) */
export async function getAdjacentPosts(slug: string): Promise<{
    newer: PostMeta | null
    older: PostMeta | null
}> {
    const all = await getAllPosts()
    const index = all.findIndex((p) => p.slug === slug)
    if (index === -1) return { newer: null, older: null }
    return {
        newer: index > 0 ? all[index - 1] ?? null : null,
        older: index < all.length - 1 ? all[index + 1] ?? null : null,
    }
}

/** 首页用的最近文章 */
export async function getRecentPosts(limit = 3): Promise<PostMeta[]> {
    return (await getAllPosts()).slice(0, limit)
}

/** 站内绝对地址(用于 sitemap / RSS / OG) */
export function siteUrl(): string {
    return (process.env.SITE_URL ?? 'https://river911.pages.dev').replace(/\/$/, '')
}
