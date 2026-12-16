'use client'

import Link from 'next/link'
import { FileText } from 'lucide-react'
import type { SearchHit } from '../../lib/search'
import { highlightParts } from '../../lib/search'

function Highlighted({ text, query }: { text: string; query: string }) {
    return (
        <>
            {highlightParts(text, query).map((part, index) =>
                part.hit ? (
                    <mark
                        key={index}
                        className="rounded-sm bg-emerald-400/25 px-0.5 text-emerald-200"
                    >
                        {part.text}
                    </mark>
                ) : (
                    <span key={index}>{part.text}</span>
                )
            )}
        </>
    )
}

interface SearchResultsProps {
    hits: SearchHit[]
    query: string
    total: number
    loading: boolean
    error: string | null
}

export default function SearchResults({ hits, query, total, loading, error }: SearchResultsProps) {
    return (
        <div className="space-y-3">
            <p className="flex items-center gap-2 text-xs text-white/40">
                <span>正文命中 {total} 条</span>
                {loading && <span className="text-white/30">· 正在载入全文索引…</span>}
                {error && <span className="text-amber-300/80">· 全文索引不可用({error}),仅按标题/摘要匹配</span>}
            </p>

            {hits.length === 0 ? (
                <div className="glass-soft px-6 py-12 text-center">
                    <p className="text-base font-medium text-white/80">没有匹配的内容</p>
                    <p className="mt-2 text-sm text-white/50">
                        试试更短的关键词,比如一个词而不是一句话。
                    </p>
                </div>
            ) : (
                <ul className="space-y-3">
                    {hits.map((hit) => (
                        <li key={hit.slug} className="cv-auto">
                            <Link
                                href={`/blog/${hit.slug}/`}
                                prefetch={false}
                                className="glass-soft group block p-5 transition-transform duration-200 hover:-translate-y-0.5"
                            >
                                <div className="flex items-center gap-2 text-[11px] text-white/35">
                                    <FileText className="h-3.5 w-3.5" />
                                    <time dateTime={hit.date}>{hit.date}</time>
                                    <span aria-hidden>·</span>
                                    <span>约 {hit.readingTime} 分钟</span>
                                    {hit.type === 'post' && (
                                        <span className="rounded-full border border-emerald-300/30 bg-emerald-400/15 px-2 py-0.5 text-[10px] text-emerald-200/90">
                                            原创
                                        </span>
                                    )}
                                    {hit.category && (
                                        <>
                                            <span aria-hidden>·</span>
                                            <span>{hit.category}</span>
                                        </>
                                    )}
                                </div>

                                <h3 className="mt-2 text-base font-semibold leading-snug text-white/90 transition-colors group-hover:text-emerald-300">
                                    <Highlighted text={hit.title} query={query} />
                                </h3>

                                {hit.snippet && (
                                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/55">
                                        <Highlighted text={hit.snippet} query={query} />
                                    </p>
                                )}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
