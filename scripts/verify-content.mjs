#!/usr/bin/env node
/**
 * 内容校验 — 在构建前跑,任何一条不满足就直接失败(C1 之后的中枢闸门)。
 *
 * 规则:
 *  1. content/posts/*.md 必须存在(迁移完成后)。
 *  2. 每篇文章的 frontmatter 必须包含 title / date / description。
 *  3. date 必须是 YYYY-MM-DD 且可解析。
 *  4. slug(文件名去扩展名)必须唯一,且只允许 a-z0-9-。
 *  5. type 只能是 post | note(缺省视为 note)。
 */
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import matter from 'gray-matter'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts')
const REQUIRED = ['title', 'date', 'description']
const ALLOWED_TYPES = new Set(['post', 'note'])

async function main() {
    let entries
    try {
        entries = await readdir(CONTENT_DIR, { withFileTypes: true })
    } catch {
        console.warn(`[verify] 跳过:${path.relative(process.cwd(), CONTENT_DIR)} 还不存在(内容迁移尚未完成)`)
        return
    }

    const files = entries
        .filter((e) => e.isFile() && e.name.endsWith('.md') && e.name.toLowerCase() !== 'readme.md')
        .map((e) => e.name)
        .sort()

    if (files.length === 0) {
        console.error('[verify] content/posts 里没有任何文章')
        process.exitCode = 1
        return
    }

    const errors = []
    const seen = new Map()

    for (const file of files) {
        const slug = file.replace(/\.md$/i, '')
        const full = path.join(CONTENT_DIR, file)
        const raw = await readFile(full, 'utf8')

        if (!/^[a-z0-9-]+$/.test(slug)) {
            errors.push(`${file}: 文件名只允许小写字母、数字、连字符`)
        }
        if (seen.has(slug)) {
            errors.push(`${file}: slug 与 ${seen.get(slug)} 重复`)
        }
        seen.set(slug, file)

        let data
        try {
            ;({ data } = matter(raw))
        } catch (err) {
            errors.push(`${file}: frontmatter 解析失败 — ${err.message}`)
            continue
        }

        for (const key of REQUIRED) {
            const value = data[key]
            if (value === undefined || value === null || String(value).trim() === '') {
                errors.push(`${file}: 缺少必填 frontmatter 字段 "${key}"`)
            }
        }

        if (data.date !== undefined) {
            // js-yaml 会把 `date: 2026-06-22` 解析成 Date,这里先归一化
            const iso = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date)
            if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || Number.isNaN(Date.parse(iso))) {
                errors.push(`${file}: date 必须是 YYYY-MM-DD,现在是 "${iso}"`)
            }
        }

        const type = data.type === undefined ? 'note' : String(data.type)
        if (!ALLOWED_TYPES.has(type)) {
            errors.push(`${file}: type 只能是 post 或 note,现在是 "${type}"`)
        }

        if (data.tags !== undefined && !Array.isArray(data.tags)) {
            errors.push(`${file}: tags 必须是数组`)
        }
    }

    if (errors.length > 0) {
        console.error(`[verify] ${errors.length} 个内容问题:\n` + errors.map((e) => `  ✗ ${e}`).join('\n'))
        process.exitCode = 1
        return
    }

    console.log(`[verify] ✓ ${files.length} 篇文章的 frontmatter 全部合法`)
}

main().catch((err) => {
    console.error('[verify] 意外错误:', err)
    process.exitCode = 1
})
