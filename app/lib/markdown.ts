/**
 * Markdown → HTML(构建期完成)
 *
 * - GFM(表格/删除线/任务列表)
 * - 允许内联 HTML(rehype-raw)
 * - 代码块构建期高亮(rehype-highlight)
 * - 标题自动加 id,并顺手产出目录
 */
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import rehypeHighlight from 'rehype-highlight'
import rehypeStringify from 'rehype-stringify'
import { visit } from 'unist-util-visit'
import type { TocEntry } from '../types/post'

interface HastNode {
    type: string
    tagName?: string
    value?: string
    properties?: Record<string, unknown>
    children?: HastNode[]
}

/** 生成锚点:保留中文与字母数字,空格转连字符 */
export function slugifyHeading(text: string): string {
    return text
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\p{Script=Han}a-z0-9-]/gu, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
}

function textOf(node: HastNode): string {
    if (typeof node.value === 'string' && node.type === 'text') return node.value
    if (!node.children) return ''
    return node.children.map(textOf).join('')
}

/** rehype 插件:给 h1–h6 写 id,同时收集 h2/h3 进目录 */
function headingCollector(toc: TocEntry[]) {
    const used = new Map<string, number>()
    return (tree: HastNode) => {
        visit(tree as never, 'element', (node: HastNode) => {
            if (!node.tagName || !/^h[1-6]$/.test(node.tagName)) return
            const text = textOf(node).trim()
            if (!text) return
            const base = slugifyHeading(text) || `heading-${toc.length + 1}`
            const count = used.get(base) ?? 0
            used.set(base, count + 1)
            const id = count === 0 ? base : `${base}-${count}`
            node.properties = { ...(node.properties ?? {}), id }
            const level = Number(node.tagName.slice(1))
            if (level === 2 || level === 3) {
                toc.push({ id, text, level })
            }
        })
        return tree
    }
}

export async function renderMarkdown(markdown: string): Promise<{ html: string; toc: TocEntry[] }> {
    const toc: TocEntry[] = []
    const file = await unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkRehype, { allowDangerousHtml: true })
        .use(rehypeRaw)
        // 注意:headingCollector 是 attacher(toc => transformer),必须把 toc 作为插件参数传进去
        .use(headingCollector as never, toc)
        .use(rehypeHighlight, { detect: false, ignoreMissing: true })
        .use(rehypeStringify, { allowDangerousHtml: true })
        .process(markdown)

    return { html: String(file), toc }
}
