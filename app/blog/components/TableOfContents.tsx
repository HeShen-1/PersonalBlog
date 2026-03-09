'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { TocItem } from '@/app/utils/markdown'
import { logger } from '@/app/utils/logger'

interface TableOfContentsProps {
    toc: TocItem[]
    collapsed?: boolean
    onToggleCollapse?: () => void
}

export default function TableOfContents({
    toc,
    collapsed = false,
    onToggleCollapse
}: TableOfContentsProps) {
    const [activeId, setActiveId] = useState('')
    const tocNavRef = useRef<HTMLElement>(null)

    useEffect(() => {
        const scrollContainer = document.getElementById('main-scroll-container')
        if (!scrollContainer) {
            logger.error('TableOfContents: main-scroll-container not found')
            return
        }

        const handleScroll = () => {
            const headings = document.querySelectorAll(
                '.markdown-content h1, .markdown-content h2, .markdown-content h3, .markdown-content h4, .markdown-content h5, .markdown-content h6'
            )

            if (headings.length === 0) {
                return
            }

            const scrollTop = scrollContainer.scrollTop
            const containerRect = scrollContainer.getBoundingClientRect()

            let foundActiveId = ''
            for (let index = headings.length - 1; index >= 0; index -= 1) {
                const heading = headings[index] as HTMLElement
                const headingRect = heading.getBoundingClientRect()
                const headingTop = headingRect.top - containerRect.top + scrollTop

                if (headingTop <= scrollTop + 150) {
                    foundActiveId = heading.id
                    break
                }
            }

            if (foundActiveId) {
                setActiveId(foundActiveId)
                return
            }

            const firstHeading = headings[0] as HTMLElement
            setActiveId(firstHeading.id)
        }

        scrollContainer.addEventListener('scroll', handleScroll, { passive: true })

        const initTimer = setTimeout(handleScroll, 500)

        return () => {
            scrollContainer.removeEventListener('scroll', handleScroll)
            clearTimeout(initTimer)
        }
    }, [toc])

    const scrollToActiveItem = (activeItemId: string) => {
        if (!tocNavRef.current || !activeItemId) return

        const activeButton = tocNavRef.current.querySelector(
            `button[data-toc-id="${activeItemId}"]`
        ) as HTMLElement | null

        if (!activeButton) return

        const navContainer = tocNavRef.current
        const containerRect = navContainer.getBoundingClientRect()
        const buttonRect = activeButton.getBoundingClientRect()
        const buttonTop = buttonRect.top - containerRect.top + navContainer.scrollTop
        const buttonBottom = buttonTop + buttonRect.height
        const containerHeight = containerRect.height
        const scrollTop = navContainer.scrollTop
        const scrollBottom = scrollTop + containerHeight
        const isVisible = buttonTop >= scrollTop && buttonBottom <= scrollBottom

        if (!isVisible) {
            const targetScrollTop = buttonTop - containerHeight / 2 + buttonRect.height / 2
            navContainer.scrollTo({
                top: Math.max(0, targetScrollTop),
                behavior: 'smooth'
            })
        }
    }

    useEffect(() => {
        if (activeId) {
            scrollToActiveItem(activeId)
        }
    }, [activeId])

    const scrollToHeading = (id: string) => {
        const element = document.getElementById(id)
        const scrollContainer = document.getElementById('main-scroll-container')

        if (!element || !scrollContainer) {
            logger.error('TableOfContents: heading or scroll container missing', { id })
            return
        }

        const containerRect = scrollContainer.getBoundingClientRect()
        const elementRect = element.getBoundingClientRect()
        const currentScrollTop = scrollContainer.scrollTop
        const targetScrollTop = currentScrollTop + elementRect.top - containerRect.top - 100

        scrollContainer.scrollTo({
            top: Math.max(0, targetScrollTop),
            behavior: 'smooth'
        })

        setActiveId(id)
    }

    const renderTocItem = (item: TocItem, index: number) => {
        const isActive = activeId === item.id
        const hasChildren = item.children && item.children.length > 0

        return (
            <li key={`${item.id}-${index}`} className="relative">
                <button
                    type="button"
                    onClick={() => scrollToHeading(item.id)}
                    data-toc-id={item.id}
                    className={`
                        block w-full rounded-md py-2 px-3 text-left transition-all duration-200
                        hover:bg-gray-700/50
                        ${isActive ? 'bg-blue-500/20 text-blue-400 font-medium' : 'text-gray-400'}
                        ${item.level === 1 ? 'text-sm xl:text-base font-semibold' : ''}
                        ${item.level === 2 ? 'text-xs xl:text-sm' : ''}
                        ${item.level >= 3 ? 'text-xs' : ''}
                    `}
                    style={{
                        paddingLeft: `${(item.level - 1) * 0.75 + 0.75}rem`
                    }}
                >
                    <span className="flex items-center gap-2">
                        {isActive && (
                            <motion.span
                                layoutId="activeToc"
                                className="absolute left-0 h-6 w-1 rounded-r bg-blue-500"
                                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                            />
                        )}
                        <span className="line-clamp-2">{item.text}</span>
                    </span>
                </button>

                {hasChildren && (
                    <ul className="space-y-1">
                        {item.children!.map((child, childIndex) => renderTocItem(child, childIndex))}
                    </ul>
                )}
            </li>
        )
    }

    if (toc.length === 0) {
        return null
    }

    return (
        <div className="h-fit">
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className={`rounded-xl border border-gray-700 bg-gray-800/50 backdrop-blur-sm transition-all duration-300 ${collapsed ? 'p-2' : 'p-4'}`}
            >
                <div className={`flex items-center ${collapsed ? 'justify-center' : 'mb-4 justify-between gap-3'}`}>
                    {collapsed ? (
                        <button
                            type="button"
                            onClick={onToggleCollapse}
                            aria-label="展开目录"
                            title="展开目录"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-700 bg-gray-700/50 text-gray-300 transition-colors hover:bg-gray-600/60 hover:text-white"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    ) : (
                        <>
                            <h2 className="flex items-center gap-2 text-base font-semibold text-white xl:text-lg">
                                <svg
                                    className="h-4 w-4 xl:h-5 xl:w-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M4 6h16M4 12h16M4 18h7"
                                    />
                                </svg>
                                目录
                            </h2>

                            {onToggleCollapse && (
                                <button
                                    type="button"
                                    onClick={onToggleCollapse}
                                    aria-label="收起目录"
                                    title="收起目录"
                                    className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-gray-700 bg-gray-700/50 text-gray-300 transition-colors hover:bg-gray-600/60 hover:text-white"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </button>
                            )}
                        </>
                    )}
                </div>

                {!collapsed && (
                    <>
                        <nav
                            ref={tocNavRef}
                            className="max-h-[calc(100vh-18rem)] overflow-x-hidden overflow-y-auto scrollbar-thin scrollbar-track-gray-800 scrollbar-thumb-gray-600 hover:scrollbar-thumb-gray-500"
                        >
                            <ul className="space-y-1 pr-1">
                                {toc.map((item, index) => renderTocItem(item, index))}
                            </ul>
                        </nav>

                        <button
                            type="button"
                            onClick={() => {
                                const scrollContainer = document.getElementById('main-scroll-container')
                                if (scrollContainer) {
                                    scrollContainer.scrollTo({ top: 0, behavior: 'smooth' })
                                }
                            }}
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-700 bg-gray-700/50 px-3 py-2 text-xs text-gray-400 transition-colors duration-200 hover:bg-gray-600/50 hover:text-white xl:px-4 xl:text-sm"
                        >
                            <svg
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M5 10l7-7m0 0l7 7m-7-7v18"
                                />
                            </svg>
                            回到顶部
                        </button>
                    </>
                )}
            </motion.div>
        </div>
    )
}
