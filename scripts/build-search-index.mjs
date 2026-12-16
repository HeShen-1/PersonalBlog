#!/usr/bin/env node
/**
 * 构建全文搜索索引 → public/search-index.json
 *
 * 为什么自己做而不用 Pagefind:
 *  - 全站 67 篇中文正文,Pagefind 的 WASM + 分块索引对这点体量是杀鸡用牛刀,
 *    而且中文分词质量不可控
 *  - 自己建索引可以精确控制 CJK:查询按二元组(bigram)切成 n-gram,
 *    和文档里的 n-gram 取交集打分,中文不需要分词器
 *  - 输出一个 JSON,前端在**聚焦搜索框时**才懒加载,不占首屏预算
 *
 * 正文处理:剥掉代码块(对搜索几乎无用且占体积)、图片、链接语法、HTML 标签,
 * 只留可读文字。
 */
import { readdir, readFile, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import matter from 'gray-matter'

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts')
const OUT = path.join(process.cwd(), 'public', 'search-index.json')

/** markdown → 纯文本(够用于检索,不求排版正确) */
function toPlainText(markdown) {
    let text = markdown
    // 代码块:整段丢掉
    text = text.replace(/```[\s\S]*?```/g, ' ')
    text = text.replace(/~~~[\s\S]*?~~~/g, ' ')
    // 行内代码保留内容
    text = text.replace(/`([^`]*)`/g, '$1')
    // 图片直接丢,链接留文字
    text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    text = text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    // HTML 标签
    text = text.replace(/<[^>]+>/g, ' ')
    // 标题/列表/引用/表格标记
    text = text.replace(/^[#>\-*+\s|]+/gm, ' ')
    text = text.replace(/^\d+\.\s*/gm, ' ')
    text = text.replace(/[*_~]/g, '')
    // 表格分隔线
    text = text.replace(/^\s*[-:| ]{3,}\s*$/gm, ' ')
    return text.replace(/\s+/g, ' ').trim()
}

function pickDate(value) {
    if (value instanceof Date) return value.toISOString().slice(0, 10)
    return String(value ?? '').slice(0, 10)
}

async function main() {
    let files
    try {
        files = await readdir(POSTS_DIR)
    } catch {
        console.error(`[search] ✗ 找不到 ${POSTS_DIR}`)
        process.exit(1)
    }

    const posts = []
    let totalBody = 0

    for (const file of files) {
        if (!file.endsWith('.md')) continue
        const raw = await readFile(path.join(POSTS_DIR, file), 'utf8')
        const { data, content } = matter(raw)
        if (data.draft === true) continue

        const body = toPlainText(content)
        totalBody += body.length
        posts.push({
            s: String(data.slug ?? file.replace(/\.md$/, '')),
            t: String(data.title ?? ''),
            d: String(data.description ?? ''),
            g: Array.isArray(data.tags) ? data.tags.map(String) : [],
            c: data.category ? String(data.category) : '',
            k: data.type === 'post' ? 'post' : 'note',
            y: pickDate(data.date),
            // 阅读时长在前端由 posts.ts 估算,这里按中文 400 字/分钟自己算一份
            w: Math.max(1, Math.round(body.length / 400)),
            b: body,
        })
    }

    posts.sort((a, b) => (a.y < b.y ? 1 : a.y > b.y ? -1 : 0))

    const payload = { updatedAt: new Date().toISOString().slice(0, 10), posts }
    const json = JSON.stringify(payload)
    await writeFile(OUT, json, 'utf8')

    const size = (await stat(OUT)).size
    console.log(
        `[search] ✓ ${posts.length} 篇,正文 ${Math.round(totalBody / 1024)} KB 原始 / ` +
        `索引 ${Math.round(size / 1024)} KB → ${path.relative(process.cwd(), OUT)}`
    )
}

main().catch((error) => {
    console.error(`[search] ✗ ${error.message}`)
    process.exit(1)
})
