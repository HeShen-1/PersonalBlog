'use client'

import { useEffect, useRef, useState } from 'react'

const GISCUS_REPO = process.env.NEXT_PUBLIC_GISCUS_REPO || ''
const GISCUS_REPO_ID = process.env.NEXT_PUBLIC_GISCUS_REPO_ID || ''
const GISCUS_CATEGORY = process.env.NEXT_PUBLIC_GISCUS_CATEGORY || ''
const GISCUS_CATEGORY_ID = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || ''

const IS_CONFIGURED = Boolean(GISCUS_REPO && GISCUS_REPO_ID && GISCUS_CATEGORY && GISCUS_CATEGORY_ID)

/**
 * 文章底部评论区(基于 GitHub Discussions / Giscus)
 * - 未配置环境变量时自动隐藏,不产生任何网络请求或报错
 * - 已配置时通过 IntersectionObserver 滚动到附近再懒加载脚本,不占首屏预算
 */
export default function GiscusComments() {
    const containerRef = useRef<HTMLDivElement | null>(null)
    const [shouldLoad, setShouldLoad] = useState(false)

    useEffect(() => {
        if (!IS_CONFIGURED) return
        const node = containerRef.current
        if (!node) return

        if (typeof IntersectionObserver === 'undefined') {
            setShouldLoad(true)
            return
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setShouldLoad(true)
                    observer.disconnect()
                }
            },
            { rootMargin: '240px 0px' }
        )

        observer.observe(node)
        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        if (!IS_CONFIGURED || !shouldLoad) return
        const node = containerRef.current
        if (!node || node.querySelector('script[src*="giscus.app"]')) return

        const script = document.createElement('script')
        script.src = 'https://giscus.app/client.js'
        script.async = true
        script.crossOrigin = 'anonymous'
        script.setAttribute('data-repo', GISCUS_REPO)
        script.setAttribute('data-repo-id', GISCUS_REPO_ID)
        script.setAttribute('data-category', GISCUS_CATEGORY)
        script.setAttribute('data-category-id', GISCUS_CATEGORY_ID)
        script.setAttribute('data-mapping', 'pathname')
        script.setAttribute('data-strict', '0')
        script.setAttribute('data-reactions-enabled', '1')
        script.setAttribute('data-emit-metadata', '0')
        script.setAttribute('data-input-position', 'top')
        script.setAttribute('data-theme', 'transparent_dark')
        script.setAttribute('data-lang', 'zh-CN')
        script.setAttribute('data-loading', 'lazy')

        node.appendChild(script)
    }, [shouldLoad])

    if (!IS_CONFIGURED) return null

    return (
        <section aria-label="文章评论" className="mt-14 border-t border-white/10 pt-10">
            <h2 className="mb-6 text-sm font-medium uppercase tracking-widest text-white/45">评论</h2>
            <div ref={containerRef} className="glass-soft min-h-[120px] p-5" />
        </section>
    )
}
