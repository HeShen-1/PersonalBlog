'use client'

import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import type { PostMeta, PostType } from '../../types/post'
import BlogList from './BlogList'
import Pagination from './Pagination'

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

const TABS: { key: PostType; label: string }[] = [
    { key: 'note', label: '笔记' },
    { key: 'post', label: '文章' },
]

export default function BlogIndex({ posts, categories }: BlogIndexProps) {
    const [tab, setTab] = useState<PostType>('note')
    const [category, setCategory] = useState('全部')
    const [keyword, setKeyword] = useState('')
    const [page, setPage] = useState(1)

    const counts = useMemo(
        () => ({
            note: posts.filter((p) => p.type === 'note').length,
            post: posts.filter((p) => p.type === 'post').length,
        }),
        [posts]
    )

    const filtered = useMemo(() => {
        const kw = keyword.trim().toLowerCase()
        return posts
            .filter((p) => p.type === tab)
            .filter((p) => category === '全部' || p.category === category)
            .filter(
                (p) =>
                    !kw ||
                    p.title.toLowerCase().includes(kw) ||
                    p.description.toLowerCase().includes(kw) ||
                    p.tags.some((tag) => tag.toLowerCase().includes(kw))
            )
    }, [posts, tab, category, keyword])

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const currentPage = Math.min(page, totalPages)
    const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    const groups = groupByYear(paged)

    const resetAnd = (fn: () => void) => {
        fn()
        setPage(1)
    }

    return (
        <div className="space-y-8">
            {/* 分区 tab */}
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                {TABS.map((item) => {
                    const active = item.key === tab
                    return (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => resetAnd(() => setTab(item.key))}
                            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                                active ? 'bg-white/15 text-white' : 'text-white/50 hover:text-white/80'
                            }`}
                        >
                            {item.label}
                            <span className="ml-2 text-xs text-white/30">{counts[item.key]}</span>
                        </button>
                    )
                })}
            </div>

            {/* 搜索 + 分类 */}
            <div className="space-y-4">
                <div className="relative">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                    <input
                        type="search"
                        value={keyword}
                        onChange={(event) => resetAnd(() => setKeyword(event.target.value))}
                        placeholder="搜索标题、摘要或标签…"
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
                    ? `共 ${filtered.length} 篇${tab === 'note' ? '笔记' : '文章'}${category !== '全部' ? ` · ${category}` : ''}`
                    : ''}
            </p>

            {/* 列表 */}
            {filtered.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 px-6 py-14 text-center">
                    {tab === 'post' && counts.post === 0 ? (
                        <>
                            <p className="text-base font-medium text-white/80">还没有原创长文</p>
                            <p className="mt-2 text-sm text-white/50">
                                目前收录的是 AI 协助整理的笔记,
                                <button
                                    type="button"
                                    onClick={() => resetAnd(() => setTab('note'))}
                                    className="text-emerald-300 underline underline-offset-4"
                                >
                                    先看笔记 →
                                </button>
                            </p>
                        </>
                    ) : (
                        <>
                            <p className="text-base font-medium text-white/80">没有匹配的内容</p>
                            <p className="mt-2 text-sm text-white/50">换个关键词或分类试试。</p>
                        </>
                    )}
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
                total={filtered.length}
            />
        </div>
    )
}
