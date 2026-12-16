/**
 * 站内全文检索(纯函数,无依赖)
 *
 * 中文不切词:查询按「二元组」切成 n-gram,和文档里的 n-gram 取交集打分。
 * 这样「检索增强」能命中「…的检索增强生成…」,也不需要维护词典。
 * 英文/数字按单词切,做子串匹配。
 *
 * 索引由 scripts/build-search-index.mjs 在构建期生成,
 * 前端在第一次需要全文检索时才懒加载。
 */

export interface SearchDoc {
    /** slug */
    s: string
    /** title */
    t: string
    /** description */
    d: string
    /** tags */
    g: string[]
    /** category */
    c: string
    /** kind: post | note */
    k?: 'post' | 'note'
    /** date */
    y: string
    /** readingTime */
    w: number
    /** body(纯文本) */
    b: string
}

export interface SearchHit {
    slug: string
    title: string
    date: string
    category: string
    type: 'post' | 'note'
    tags: string[]
    readingTime: number
    score: number
    /** 正文里的命中上下文,没命中正文则为 null */
    snippet: string | null
}

const CJK_RUN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]+/g
const LATIN_TOKEN = /[a-z0-9][a-z0-9+#._-]*/g

export interface QueryTerms {
    /** 原文(小写),用于高亮 */
    raw: string
    latin: string[]
    grams: string[]
}

export function tokenize(query: string): QueryTerms {
    const raw = query.trim().toLowerCase()
    const latin = [...new Set((raw.match(LATIN_TOKEN) ?? []).filter((token) => token.length >= 1))]
    const grams = new Set<string>()
    for (const run of raw.match(CJK_RUN) ?? []) {
        if (run.length === 1) {
            grams.add(run)
            continue
        }
        for (let i = 0; i + 1 < run.length; i += 1) grams.add(run.slice(i, i + 2))
    }
    return { raw, latin, grams: [...grams] }
}

/** 非重叠出现次数 */
function countOccurrences(haystack: string, needle: string): number {
    if (!needle) return 0
    let count = 0
    let from = 0
    for (;;) {
        const index = haystack.indexOf(needle, from)
        if (index === -1) break
        count += 1
        from = index + needle.length
    }
    return count
}

function fieldScore(text: string, terms: string[], weight: number): number {
    let score = 0
    for (const term of terms) score += countOccurrences(text, term) * weight
    return score
}

const WEIGHT_TITLE = 14
const WEIGHT_TAG = 8
const WEIGHT_DESC = 4
const WEIGHT_BODY = 1

/** 取正文里第一个命中位置附近的一段上下文(大小写不敏感匹配,保留原文大小写) */
function buildSnippet(body: string, lowerBody: string, terms: string[]): { snippet: string; index: number } | null {
    let best: { index: number; length: number } | null = null
    for (const term of terms) {
        const index = lowerBody.indexOf(term)
        if (index === -1) continue
        if (!best || index < best.index) best = { index, length: term.length }
    }
    if (!best) return null

    const before = 42
    const after = 72
    const start = Math.max(0, best.index - before)
    const end = Math.min(body.length, best.index + best.length + after)
    const prefix = start > 0 ? '…' : ''
    const suffix = end < body.length ? '…' : ''
    return { snippet: `${prefix}${body.slice(start, end)}${suffix}`, index: best.index }
}

export function search(docs: SearchDoc[], query: string, limit = 40): SearchHit[] {
    const terms = tokenize(query)
    const all = [...terms.latin, ...terms.grams]
    if (all.length === 0) return []

    const hits: SearchHit[] = []
    for (const doc of docs) {
        const title = doc.t.toLowerCase()
        const tags = doc.g.join(' ').toLowerCase()
        const desc = doc.d.toLowerCase()
        const body = doc.b.toLowerCase()

        let score = 0
        score += fieldScore(title, all, WEIGHT_TITLE)
        score += fieldScore(tags, all, WEIGHT_TAG)
        score += fieldScore(desc, all, WEIGHT_DESC)
        score += fieldScore(body, all, WEIGHT_BODY)
        if (score === 0) continue

        // 整串命中额外加权,让"检索增强"这种连续词排前面
        if (terms.raw.length >= 2) {
            if (title.includes(terms.raw)) score += 60
            else if (desc.includes(terms.raw)) score += 20
            else if (body.includes(terms.raw)) score += 10
        }

        // 覆盖度:命中了多少个不同的查询单元,避免单个高频字刷屏
        const covered = all.filter(
            (term) => title.includes(term) || tags.includes(term) || desc.includes(term) || body.includes(term)
        ).length
        if (covered < Math.max(1, Math.ceil(all.length * 0.4))) continue
        score *= covered / all.length + 0.4

        const snippet = buildSnippet(doc.b, body, all)

        hits.push({
            slug: doc.s,
            title: doc.t,
            date: doc.y,
            category: doc.c,
            type: doc.k === 'post' ? 'post' : 'note',
            tags: doc.g,
            readingTime: doc.w,
            score,
            snippet: snippet?.snippet ?? null,
        })
    }

    hits.sort((a, b) => b.score - a.score || (a.date < b.date ? 1 : -1))
    return hits.slice(0, limit)
}

/**
 * 把一段文本按查询词切成「普通/命中」片段,交给 React 渲染 <mark>。
 * 不用 dangerouslySetInnerHTML,避免把正文里的 HTML 当标签渲染。
 */
export function highlightParts(text: string, query: string): { text: string; hit: boolean }[] {
    const terms = [...tokenize(query).latin, ...tokenize(query).grams]
        .filter((term) => term.length >= 2)
        .sort((a, b) => b.length - a.length)
    if (terms.length === 0) return [{ text, hit: false }]

    const escaped = terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    const re = new RegExp(`(${escaped.join('|')})`, 'gi')
    return text
        .split(re)
        .filter((part) => part.length > 0)
        .map((part) => ({ text: part, hit: terms.some((term) => term.toLowerCase() === part.toLowerCase()) }))
}
