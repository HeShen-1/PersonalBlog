#!/usr/bin/env node
/**
 * 一次性迁移脚本:app/data/blogData.ts + public/posts/*.md → content/posts/*.md(frontmatter)
 *
 * 迁移完成后这个脚本就没有用了,保留在这里只作为历史记录。
 * 运行:npm run content:migrate
 */
import { mkdir, readdir, readFile, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import ts from 'typescript'

const ROOT = process.cwd()
const SRC_POSTS = path.join(ROOT, 'public', 'posts')
const OUT_POSTS = path.join(ROOT, 'content', 'posts')
const BLOG_DATA = path.join(ROOT, 'app', 'data', 'blogData.ts')

/** 把 blogData.ts 转成可执行的 CommonJS 并取出文章数组 */
async function loadLegacyPosts() {
    const source = await readFile(BLOG_DATA, 'utf8')
    const { outputText } = ts.transpileModule(source, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2020,
            esModuleInterop: true,
        },
        fileName: 'blogData.ts',
    })
    const shim = { exports: {} }
    // eslint-disable-next-line no-new-func
    const factory = new Function('exports', 'module', 'require', 'process', outputText)
    factory(shim.exports, shim, () => ({}), process)
    const posts = shim.exports.mockBlogPosts
    if (!Array.isArray(posts)) throw new Error('blogData.ts 里没有找到 mockBlogPosts 数组')
    return posts
}

function yamlString(value) {
    return JSON.stringify(String(value))
}

function yamlDate(value) {
    const iso = String(value).slice(0, 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new Error(`非法日期: ${value}`)
    return iso
}

/** 去掉正文开头的 H1(标题由 frontmatter + 页面模板负责渲染) */
function stripLeadingH1(body) {
    const normalized = body.replace(/\r\n/g, '\n').trimStart()
    const lines = normalized.split('\n')
    if (/^#\s+\S/.test(lines[0] ?? '')) {
        lines.shift()
        while (lines.length > 0 && lines[0].trim() === '') lines.shift()
    }
    return lines.join('\n').trimEnd() + '\n'
}

async function main() {
    const legacy = await loadLegacyPosts()
    await mkdir(OUT_POSTS, { recursive: true })

    const available = new Set(
        (await readdir(SRC_POSTS)).filter((f) => f.toLowerCase().endsWith('.md')).map((f) => f)
    )

    const report = { written: 0, skipped: [], renamed: [] }

    for (const post of legacy) {
        const slug = String(post.slug)
        const declared = path.basename(String(post.markdownFile ?? `${slug}.md`))
        // 修复历史遗留的错误文件名(...-gusluge.md → ...-guide.md)
        const fixed = declared.replace(/gusluge/g, 'guide')
        if (fixed !== declared) report.renamed.push(`${declared} → ${fixed}`)

        const fileName = available.has(fixed) ? fixed : available.has(declared) ? declared : null
        if (!fileName) {
            report.skipped.push(`${slug}: 找不到源文件 ${declared}`)
            continue
        }
        if (slug === 'mermaid-test') {
            report.skipped.push(`${slug}: 纯脚手架测试文,按要求删除`)
            continue
        }

        const raw = await readFile(path.join(SRC_POSTS, fileName), 'utf8')
        const body = stripLeadingH1(raw)

        const fm = [
            '---',
            `title: ${yamlString(post.title)}`,
            `date: ${yamlDate(post.publishDate)}`,
            ...(post.updateDate ? [`updated: ${yamlDate(post.updateDate)}`] : []),
            `description: ${yamlString(post.excerpt)}`,
            `tags: ${JSON.stringify(post.tags ?? [])}`,
            ...(post.category ? [`category: ${yamlString(post.category)}`] : []),
            'type: note',
            'draft: false',
            `cover: "/image/covers/${slug}.svg"`,
            ...(post.featured ? ['featured: true'] : []),
            '---',
            '',
        ].join('\n')

        await writeFile(path.join(OUT_POSTS, `${slug}.md`), fm + body, 'utf8')
        report.written += 1
    }

    console.log(`[migrate] 写入 ${report.written} 篇到 content/posts`)
    if (report.renamed.length) console.log('[migrate] 修正文件名:\n  ' + report.renamed.join('\n  '))
    if (report.skipped.length) console.log('[migrate] 跳过:\n  ' + report.skipped.join('\n  '))

    // 把 Obsidian 配置一起搬到新目录(保持本地写作流程可用)
    const obsidian = path.join(SRC_POSTS, '.obsidian')
    if (await stat(obsidian).catch(() => null)) {
        const target = path.join(OUT_POSTS, '.obsidian')
        await mkdir(target, { recursive: true })
        for (const entry of await readdir(obsidian, { withFileTypes: true })) {
            if (!entry.isFile()) continue
            await writeFile(
                path.join(target, entry.name),
                await readFile(path.join(obsidian, entry.name))
            )
        }
        console.log('[migrate] 已复制 Obsidian 配置到 content/posts/.obsidian')
    }
}

main().catch((err) => {
    console.error('[migrate] 失败:', err)
    process.exitCode = 1
})
