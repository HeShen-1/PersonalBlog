'use client'

import { useEffect, useState } from 'react'
import type { TocEntry } from '../../types/post'

interface ArticleTocProps {
    toc: TocEntry[]
}

/**
 * 文章目录
 * 桌面端固定在右侧;通过 IntersectionObserver 高亮当前章节。
 */
export default function ArticleToc({ toc }: ArticleTocProps) {
    const [activeId, setActiveId] = useState(toc[0]?.id ?? '')

    useEffect(() => {
        if (toc.length === 0) return
        const headings = toc
            .map((item) => document.getElementById(item.id))
            .filter((el): el is HTMLElement => el !== null)

        if (headings.length === 0) return

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
                if (visible[0]?.target.id) {
                    setActiveId(visible[0].target.id)
                    return
                }
                // 全部离开视口时,取最后一个已经滚过去的标题
                const passed = headings.filter((h) => h.getBoundingClientRect().top < 120)
                const last = passed[passed.length - 1]
                if (last) setActiveId(last.id)
            },
            { rootMargin: '-96px 0px -70% 0px', threshold: [0, 1] }
        )

        headings.forEach((heading) => observer.observe(heading))
        return () => observer.disconnect()
    }, [toc])

    if (toc.length === 0) return null

    return (
        <nav aria-label="文章目录" className="glass-soft sticky top-28 max-h-[calc(100vh-9rem)] overflow-auto p-4">
            <p className="mb-3 text-xs font-medium uppercase tracking-widest text-white/40">目录</p>
            <ul className="space-y-1.5 border-l border-white/10">
                {toc.map((item) => {
                    const isActive = item.id === activeId
                    return (
                        <li key={item.id} className={item.level === 3 ? 'pl-6' : 'pl-3'}>
                            <a
                                href={`#${item.id}`}
                                className={`block border-l-2 py-0.5 pl-3 text-sm leading-snug transition-colors ${
                                    isActive
                                        ? 'border-emerald-400/70 text-white'
                                        : 'border-transparent text-white/50 hover:text-white/80'
                                }`}
                            >
                                {item.text}
                            </a>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
