'use client'

import { useEffect, useState } from 'react'

/**
 * 极简数字钟。
 * 没有外框按钮、没有折叠状态:只有时间和日期,玻璃由 .glass 统一提供。
 * 首帧渲染占位符,挂载后再显示真实时间(避免 SSR 水合不一致)。
 */
export default function TimeDisplay() {
    const [now, setNow] = useState<Date | null>(null)

    useEffect(() => {
        setNow(new Date())
        const timer = setInterval(() => setNow(new Date()), 1000)
        return () => clearInterval(timer)
    }, [])

    const time = now
        ? now.toLocaleTimeString('zh-CN', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        })
        : '--:--:--'

    const date = now
        ? now.toLocaleDateString('zh-CN', {
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        })
        : ''

    return (
        <div className="glass rounded-2xl px-4 py-3 text-right">
            <div className="min-w-[7.5ch] font-mono text-lg font-medium leading-none tabular-nums text-white sm:text-2xl">
                {time}
            </div>
            <div className="mt-1.5 text-[11px] font-medium tracking-wide text-white/55">
                {date}
            </div>
        </div>
    )
}
