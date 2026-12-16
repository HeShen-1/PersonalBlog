'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export interface SlidingPillOption<T extends string> {
    value: T
    label: string
    count?: number
}

interface SlidingPillTabsProps<T extends string> {
    options: SlidingPillOption<T>[]
    value: T
    onChange: (value: T) => void
    ariaLabel: string
    className?: string
}

interface PillRect {
    x: number
    width: number
    visible: boolean
}

/**
 * 共享滑动胶囊分段切换器(对应前端视觉 #002):
 * - 独立共享指示层 + offsetLeft/offsetWidth 实时测量 + translate3d 硬件加速
 * - 悬停幽灵磁吸预览(Ghost Hover Preview)
 * - ResizeObserver 同步尺寸 + role="tablist" 键盘左右方向键导航 + reduced-motion 降级
 */
export default function SlidingPillTabs<T extends string>({
    options,
    value,
    onChange,
    ariaLabel,
    className = '',
}: SlidingPillTabsProps<T>) {
    const containerRef = useRef<HTMLDivElement | null>(null)
    const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])
    const [activeRect, setActiveRect] = useState<PillRect>({ x: 0, width: 0, visible: false })
    const [ghostRect, setGhostRect] = useState<PillRect>({ x: 0, width: 0, visible: false })
    const [ready, setReady] = useState(false)

    const measureActive = useCallback(() => {
        const index = options.findIndex((opt) => opt.value === value)
        const el = index >= 0 ? buttonRefs.current[index] : null
        if (!el) {
            setActiveRect((prev) => ({ ...prev, visible: false }))
            return
        }
        setActiveRect({
            x: el.offsetLeft,
            width: el.offsetWidth,
            visible: true,
        })
    }, [options, value])

    useLayoutEffect(() => {
        measureActive()
        const id = window.requestAnimationFrame(() => setReady(true))
        return () => window.cancelAnimationFrame(id)
    }, [measureActive])

    useEffect(() => {
        const container = containerRef.current
        if (!container || typeof ResizeObserver === 'undefined') return
        const ro = new ResizeObserver(() => measureActive())
        ro.observe(container)
        buttonRefs.current.forEach((btn) => {
            if (btn) ro.observe(btn)
        })
        return () => ro.disconnect()
    }, [measureActive, options.length])

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
        const currentIndex = options.findIndex((opt) => opt.value === value)
        if (currentIndex === -1) return
        event.preventDefault()
        const delta = event.key === 'ArrowRight' ? 1 : -1
        const nextIndex = (currentIndex + delta + options.length) % options.length
        const next = options[nextIndex]
        if (!next) return
        onChange(next.value)
        buttonRefs.current[nextIndex]?.focus()
    }

    return (
        <div
            ref={containerRef}
            role="tablist"
            aria-label={ariaLabel}
            onKeyDown={handleKeyDown}
            onMouseLeave={() => setGhostRect((prev) => ({ ...prev, visible: false }))}
            className={`glass-soft relative inline-flex items-center p-1 ${className}`}
        >
            {/* 幽灵磁吸预览底块 */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 top-1 left-0 rounded-xl bg-white/[0.06] transition-[transform,width,opacity] duration-200 ease-out motion-reduce:transition-none"
                style={{
                    transform: `translate3d(${ghostRect.x}px, 0, 0)`,
                    width: `${ghostRect.width}px`,
                    opacity: ghostRect.visible ? 1 : 0,
                }}
            />

            {/* 共享激活胶囊滑块 */}
            <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-1 top-1 left-0 rounded-xl border border-white/20 bg-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_8px_rgba(0,0,0,0.3)] motion-reduce:transition-none ${
                    ready ? 'transition-[transform,width,opacity] duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]' : ''
                }`}
                style={{
                    transform: `translate3d(${activeRect.x}px, 0, 0)`,
                    width: `${activeRect.width}px`,
                    opacity: activeRect.visible ? 1 : 0,
                }}
            />

            {options.map((opt, index) => {
                const selected = opt.value === value
                return (
                    <button
                        key={opt.value}
                        ref={(el) => {
                            buttonRefs.current[index] = el
                        }}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => onChange(opt.value)}
                        onMouseEnter={(e) => {
                            if (selected) {
                                setGhostRect((prev) => ({ ...prev, visible: false }))
                                return
                            }
                            const el = e.currentTarget
                            setGhostRect({ x: el.offsetLeft, width: el.offsetWidth, visible: true })
                        }}
                        className={`relative z-10 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 ${
                            selected ? 'text-white' : 'text-white/55 hover:text-white/85'
                        }`}
                    >
                        <span>{opt.label}</span>
                        {opt.count !== undefined && (
                            <span
                                className={`font-mono text-[11px] tabular-nums ${
                                    selected ? 'text-emerald-300' : 'text-white/35'
                                }`}
                            >
                                {opt.count}
                            </span>
                        )}
                    </button>
                )
            })}
        </div>
    )
}
