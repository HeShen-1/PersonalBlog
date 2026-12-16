'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

/**
 * 文章阅读辅助工具:
 * - 顶栏下方 2px 硬件加速阅读进度条(scaleX)
 * - 右下角轻量回到顶部按钮(滚动超过 360px 浮现)
 */
export default function ArticleReadingTools() {
    const [progress, setProgress] = useState(0)
    const [showTop, setShowTop] = useState(false)

    useEffect(() => {
        const container = document.getElementById('main-scroll-container')

        const update = () => {
            const top = container ? container.scrollTop : window.scrollY
            const max = container
                ? container.scrollHeight - container.clientHeight
                : document.documentElement.scrollHeight - window.innerHeight
            const ratio = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0
            setProgress(ratio)
            setShowTop(top > 360)
        }

        update()
        const target: EventTarget = container ?? window
        target.addEventListener('scroll', update, { passive: true })
        window.addEventListener('resize', update, { passive: true })
        return () => {
            target.removeEventListener('scroll', update)
            window.removeEventListener('resize', update)
        }
    }, [])

    const scrollToTop = () => {
        const container = document.getElementById('main-scroll-container')
        if (container) {
            container.scrollTo({ top: 0, behavior: 'smooth' })
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' })
        }
    }

    return (
        <>
            {/* 顶部 2px 阅读进度条 */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed top-0 left-0 right-0 z-[60] h-[2px] bg-transparent"
            >
                <div
                    className="h-full origin-left bg-gradient-to-r from-emerald-400 via-cyan-300 to-sky-400 transition-transform duration-100 ease-out motion-reduce:transition-none"
                    style={{ transform: `scaleX(${progress})` }}
                />
            </div>

            {/* 右下角回到顶部按钮 */}
            <button
                type="button"
                onClick={scrollToTop}
                aria-label="回到顶部"
                title="回到顶部"
                className={`glass-soft fixed bottom-6 right-5 z-40 flex h-10 w-10 items-center justify-center rounded-full text-white/75 transition-all duration-200 hover:-translate-y-0.5 hover:text-white motion-reduce:transition-none sm:bottom-8 sm:right-8 ${
                    showTop ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
                }`}
            >
                <ArrowUp className="h-4 w-4" />
            </button>
        </>
    )
}
