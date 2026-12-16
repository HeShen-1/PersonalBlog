'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { TocEntry } from '../../types/post'

interface MobileTocProps {
    toc: TocEntry[]
}

/**
 * 移动端平滑网格折叠目录(对应前端视觉 #006):
 * - grid-template-rows: 0fr → 1fr 过渡,零 JS 测高
 * - 中层 min-height: 0 + overflow-hidden,收起时设置 inert 阻断 Tab 焦点
 */
export default function MobileToc({ toc }: MobileTocProps) {
    const [open, setOpen] = useState(false)
    const panelId = useId()
    const panelRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        const el = panelRef.current
        if (!el) return
        if (open) {
            el.removeAttribute('inert')
        } else {
            el.setAttribute('inert', '')
        }
    }, [open])

    if (toc.length <= 2) return null

    return (
        <div className="glass mt-8 lg:hidden">
            <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen((prev) => !prev)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-white/75"
            >
                <span className="font-medium">目录（{toc.length} 节）</span>
                <ChevronDown
                    className={`h-4 w-4 text-white/50 transition-transform duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        open ? 'rotate-180' : ''
                    }`}
                />
            </button>

            <div
                id={panelId}
                ref={panelRef}
                aria-hidden={!open}
                className={`grid transition-[grid-template-rows] duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
            >
                <div className="min-h-0 overflow-hidden">
                    <ul
                        className={`space-y-2 border-t border-white/10 px-4 py-3 text-sm transition-[opacity,transform] duration-200 motion-reduce:transition-none ${
                            open ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'
                        }`}
                    >
                        {toc.map((item) => (
                            <li key={item.id} className={item.level === 3 ? 'pl-4' : undefined}>
                                <a
                                    href={`#${item.id}`}
                                    onClick={() => setOpen(false)}
                                    className="block py-0.5 text-white/55 transition-colors hover:text-white"
                                >
                                    {item.text}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    )
}
