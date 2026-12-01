'use client'

import { useEffect, useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import type { PostMeta } from '../../types/post'
import BlogList from './BlogList'
import Pagination from './Pagination'
import SearchResults from './SearchResults'
import { useSearchIndex } from '../../hooks/useSearchIndex'
import { search } from '../../lib/search'

const PAGE_SIZE = 20

interface BlogIndexProps {
    posts: PostMeta[]
    categories: string[]
}

/** 按年份分组(文章已按日期倒序传入) */
function groupByYear(posts: PostMeta[]): { year: string; items: PostMeta[] }[] {
    const groups: { year: string; items: PostMeta[] }[] = []
    for (const post of posts) {
        const year = post.date.slice(0, 4)
        const last = groups[groups.length - 1]
        if (last && last.year === year) {
            last.items.push(post)
        } else {
            groups.push({ year, items: [post] })
        }
    }
    return groups
}

export default function BlogIndex({ posts, categories }: BlogIndexProps) {
    const [category, setCategory] = useState('全部')
    const [keyword, setKeyword] = useState('')
    const [page, setPage] = useState(1)
    const { docs, loading: indexLoading, error: indexError, load: loadIndex } = useSearchIndex()

    const trimmed = keyword.trim()
    const searching = trimmed.length > 0

    // 载入全文索引的时机:用户开始输入(而不是页面一打开)
    useEffect(() => {
        if (searching) void loadIndex()
    }, [searching, loadIndex])

    const filtered = useMemo(() => {
        const kw = keyword.trim().toLowerCase()
        return posts
            .filter((p) => category === '全部' || p.category === category)
            .filter(
                (p) =>
                    !kw ||
                    p.title.toLowerCase().includes(kw) ||
                    p.description.toLowerCase().includes(kw) ||
                    p.tags.some((tag) => tag.toLowerCase().includes(kw))
            )
    }, [posts, category, keyword])

    // 全文命中(索引就绪后接管列表)
    const hits = useMemo(() => {
        if (!docs || !searching) return null
        const all = search(docs, trimmed)
        return category === '全部' ? all : all.filter((hit) => hit.category === category)
    }, [docs, searching, trimmed, category])

    const useFullText = hits !== null && hits.length > 0
    const resultTotal = useFullText ? hits.length : filtered.length
    const totalPages = Math.max(1, Math.ceil(resultTotal / PAGE_SIZE))
    const currentPage = Math.min(page, totalPages)
    const paged = useFullText
        ? []
        : filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    const pagedHits = useFullText
        ? hits.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
        : []
    const groups = groupByYear(paged)

    const resetAnd = (fn: () => void) => {
        fn()
        setPage(1)
    }

    return (
        <div className="space-y-8">
            {/* 搜索 + 分类 */}
            <div className="space-y-4">
                <div className="relative">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                    <input
                        type="search"
                        value={keyword}
                        onChange={(event) => resetAnd(() => setKeyword(event.target.value))}
                        onFocus={() => void loadIndex()}
                        placeholder="搜标题、摘要、标签,以及正文…"
                        className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-10 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-emerald-400/50"
                    />
                    {keyword && (
                        <button
                            type="button"
                            aria-label="清空搜索"
                            onClick={() => resetAnd(() => setKeyword(''))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-white/40 hover:text-white"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    {['全部', ...categories].map((item) => {
                        const active = item === category
                        return (
                            <button
                                key={item}
                                type="button"
                                onClick={() => resetAnd(() => setCategory(item))}
                                className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                                    active
                                        ? 'bg-emerald-400/20 text-emerald-200'
                                        : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/80'
                                }`}
                            >
                                {item}
                            </button>
                        )
                    })}
                </div>
            </div>

            <p className="text-xs text-white/40">
                {filtered.length > 0
                    ? `共 ${resultTotal} 条记录${category !== '全部' ? ` · ${category}` : ''}${useFullText ? ' · 已检索正文' : ''}`
                    : ''}
            </p>

            {/* 列表:全文命中优先,否则退回年份分组的常规列表 */}
            {useFullText ? (
                <SearchResults
                    hits={pagedHits}
                    query={trimmed}
                    total={hits.length}
                    loading={indexLoading}
                    error={indexError}
                />
            ) : filtered.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 px-6 py-14 text-center">
                                        <p className="text-base font-medium text-white/80">没有匹配的内容</p>
                    <p className="mt-2 text-sm text-white/50">
                        {indexLoading ? '正在载入全文索引…' : '换个关键词或分类试试。'}
                    </p>
                </div>
            ) : (
                <div className="space-y-10">
                    {groups.map((group) => (
                        <section key={group.year} className="space-y-4">
                            <h2 className="flex items-center gap-3 text-sm font-medium text-white/40">
                                {group.year}
                                <span className="h-px flex-1 bg-white/10" />
                            </h2>
                            <BlogList posts={group.items} />
                        </section>
                    ))}
                </div>
            )}

            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
                pageSize={PAGE_SIZE}
                total={resultTotal}
            />
        </div>
    )
}
