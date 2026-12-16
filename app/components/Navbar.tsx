'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Menu, X, Home, User, Briefcase, BookOpen, Image as ImageIcon } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

interface NavbarProps {
    onImageToggle?: () => void
    bgSelectorOpen?: boolean
    basePath?: string
}

const BUTTON_CLASS =
    'glass-soft p-2.5 sm:p-3 transition-transform duration-200 hover:scale-105 active:scale-95'

const NAV_ITEMS = [
    { name: '首页', href: '/', icon: Home },
    { name: '博客', href: '/blog/', icon: BookOpen },
    { name: '关于', href: '/about/', icon: User },
    { name: '项目', href: '/projects/', icon: Briefcase },
] as const

function isNavActive(pathname: string, href: string): boolean {
    const clean = pathname.replace(/\/+$/, '') || '/'
    const target = href.replace(/\/+$/, '') || '/'
    if (target === '/') return clean === '/'
    if (target === '/blog') return clean === '/blog' || clean.startsWith('/blog/') || clean.startsWith('/tags/')
    return clean === target || clean.startsWith(`${target}/`)
}

export default function Navbar({
    onImageToggle,
    bgSelectorOpen = false,
    basePath = '',
}: NavbarProps) {
    const pathname = usePathname() || '/'
    const [isOpen, setIsOpen] = useState(false)
    const [scrolled, setScrolled] = useState(false)
    // 乐观激活态:点击瞬间 0ms 驱动滑块位移,不等路由挂载完成
    const [pendingHref, setPendingHref] = useState<string | null>(null)

    const navTrackRef = useRef<HTMLDivElement | null>(null)
    const navLinkRefs = useRef<Array<HTMLAnchorElement | null>>([])
    const [pill, setPill] = useState({ x: 0, width: 0, visible: false })
    const [ghost, setGhost] = useState({ x: 0, width: 0, visible: false })
    const [pillReady, setPillReady] = useState(false)

    // 路由落地后清空乐观态
    useEffect(() => {
        setPendingHref(null)
    }, [pathname])

    const effectivePath = pendingHref ?? pathname
    const activeIndex = NAV_ITEMS.findIndex((item) => isNavActive(effectivePath, item.href))

    const measureNavPill = useCallback(() => {
        const el = activeIndex >= 0 ? navLinkRefs.current[activeIndex] : null
        if (!el) {
            setPill((prev) => ({ ...prev, visible: false }))
            return
        }
        setPill({ x: el.offsetLeft, width: el.offsetWidth, visible: true })
    }, [activeIndex])

    useLayoutEffect(() => {
        measureNavPill()
        const raf = window.requestAnimationFrame(() => setPillReady(true))
        return () => window.cancelAnimationFrame(raf)
    }, [measureNavPill])

    useEffect(() => {
        const track = navTrackRef.current
        if (!track || typeof ResizeObserver === 'undefined') return
        const ro = new ResizeObserver(() => measureNavPill())
        ro.observe(track)
        return () => ro.disconnect()
    }, [measureNavPill])

    useEffect(() => {
        const handleScroll = (event: Event) => {
            const target = event.target
            const top =
                target instanceof HTMLElement && target.id === 'main-scroll-container'
                    ? target.scrollTop
                    : window.scrollY
            setScrolled(top > 50)
        }
        const options: AddEventListenerOptions = { capture: true, passive: true }
        document.addEventListener('scroll', handleScroll, options)
        return () => document.removeEventListener('scroll', handleScroll, options)
    }, [])

    return (
        <>
            <nav
                className={`enter-slide-down fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
                    scrolled
                        ? 'border-b border-white/15 bg-black/55 shadow-lg backdrop-blur-md'
                        : 'bg-transparent'
                }`}
            >
                <div className="w-full px-4 sm:px-8 lg:px-12">
                    <div className="flex h-16 items-center justify-between sm:h-18">
                        {/* Logo 区域 */}
                        <div className="flex items-center lg:w-64">
                            <div className="transition-transform duration-200 hover:scale-105 active:scale-95">
                                <Link
                                    href="/"
                                    onClick={() => setPendingHref('/')}
                                    className="flex items-center space-x-3"
                                >
                                    <div className="h-9 w-9 overflow-hidden rounded-xl bg-zinc-600/20 shadow-lg sm:h-10 sm:w-10">
                                        <Image
                                            src={`${basePath}/image/ico/logo-128.webp`}
                                            alt="River Logo"
                                            width={40}
                                            height={40}
                                            className="h-full w-full object-cover"
                                            unoptimized
                                        />
                                    </div>
                                    <span className="text-xl font-bold tracking-tight text-white sm:text-2xl">River</span>
                                </Link>
                            </div>
                        </div>

                        {/* 中间共享滑动胶囊导航:滚动后取消内层模糊避免双层 backdrop-filter 嵌套 */}
                        <div className="hidden flex-1 justify-center md:flex">
                            <div
                                ref={navTrackRef}
                                onMouseLeave={() => setGhost((prev) => ({ ...prev, visible: false }))}
                                className={`relative inline-flex items-center gap-1 rounded-2xl p-1 ${
                                    scrolled
                                        ? 'border border-white/12 bg-white/[0.06]'
                                        : 'glass-soft'
                                }`}
                            >
                                {/* 幽灵悬停底块:纯 transform 驱动 */}
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute bottom-1 top-1 left-0 rounded-xl bg-white/[0.07] will-change-transform transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none"
                                    style={{
                                        transform: `translate3d(${ghost.x}px, 0, 0)`,
                                        width: `${ghost.width}px`,
                                        opacity: ghost.visible ? 1 : 0,
                                    }}
                                />

                                {/* 共享激活胶囊:等宽导航项保证只做纯 transform GPU 合成,零 layout 重排 */}
                                <span
                                    aria-hidden="true"
                                    className={`pointer-events-none absolute bottom-1 top-1 left-0 rounded-xl border border-white/20 bg-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_8px_rgba(0,0,0,0.3)] will-change-transform motion-reduce:transition-none ${
                                        pillReady
                                            ? 'transition-[transform,opacity] duration-250 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]'
                                            : ''
                                    }`}
                                    style={{
                                        transform: `translate3d(${pill.x}px, 0, 0)`,
                                        width: `${pill.width}px`,
                                        opacity: pill.visible ? 1 : 0,
                                    }}
                                />

                                {NAV_ITEMS.map((item, index) => {
                                    const active = index === activeIndex
                                    return (
                                        <Link
                                            key={item.name}
                                            ref={(el) => {
                                                navLinkRefs.current[index] = el
                                            }}
                                            href={item.href}
                                            aria-current={active ? 'page' : undefined}
                                            onClick={() => {
                                                if (!isNavActive(pathname, item.href)) {
                                                    setPendingHref(item.href)
                                                }
                                            }}
                                            onMouseEnter={(e) => {
                                                if (active) {
                                                    setGhost((prev) => ({ ...prev, visible: false }))
                                                    return
                                                }
                                                const el = e.currentTarget
                                                setGhost({ x: el.offsetLeft, width: el.offsetWidth, visible: true })
                                            }}
                                            className={`group relative z-10 flex w-[5.5rem] items-center justify-center space-x-1.5 rounded-xl py-1.5 text-sm font-medium transition-colors duration-200 ${
                                                active ? 'text-white' : 'text-white/70 hover:text-white'
                                            }`}
                                        >
                                            <item.icon size={16} className="transition-transform group-hover:scale-110" />
                                            <span>{item.name}</span>
                                        </Link>
                                    )
                                })}
                            </div>
                        </div>

                        {/* 右侧按钮区域 */}
                        <div className="flex items-center justify-end space-x-2.5 sm:space-x-3 lg:w-64">
                            {/* 背景图切换按钮(再次点击可收起) */}
                            <button
                                type="button"
                                data-bg-toggle="true"
                                onClick={onImageToggle}
                                className={`${BUTTON_CLASS} ${bgSelectorOpen ? 'ring-1 ring-emerald-300/45' : ''}`}
                                title={bgSelectorOpen ? '收起背景设置' : '切换风景背景'}
                                aria-label={bgSelectorOpen ? '收起背景设置' : '切换风景背景'}
                                aria-expanded={bgSelectorOpen}
                            >
                                <ImageIcon size={18} className="text-white" />
                            </button>

                            {/* 移动端菜单按钮 */}
                            <div className="md:hidden">
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(!isOpen)}
                                    className={BUTTON_CLASS}
                                    title={isOpen ? '关闭菜单' : '打开菜单'}
                                    aria-label={isOpen ? '关闭菜单' : '打开菜单'}
                                    aria-expanded={isOpen}
                                >
                                    {isOpen ? (
                                        <X size={20} className="text-white" />
                                    ) : (
                                        <Menu size={20} className="text-white" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile Navigation */}
                <div
                    className={`glass-strong glass-bar overflow-hidden transition-[max-height,opacity] duration-300 ease-out md:hidden ${
                        isOpen ? 'max-h-[28rem] opacity-100' : 'max-h-0 opacity-0'
                    }`}
                >
                    <div className="space-y-2 px-6 py-4">
                        {NAV_ITEMS.map((item, index) => {
                            const active = index === activeIndex
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={() => {
                                        setPendingHref(item.href)
                                        setIsOpen(false)
                                    }}
                                    className={`flex items-center space-x-3 rounded-xl px-4 py-3 transition-all duration-200 ${
                                        active
                                            ? 'bg-white/15 text-white'
                                            : 'text-white/80 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    <item.icon size={20} />
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            )
                        })}

                        <button
                            type="button"
                            onClick={() => {
                                onImageToggle?.()
                                setIsOpen(false)
                            }}
                            className="flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-white/80 transition-all duration-200 hover:bg-white/10 hover:text-white"
                        >
                            <ImageIcon size={20} />
                            <span className="font-medium">切换风景背景</span>
                        </button>
                    </div>
                </div>
            </nav>

            {/* Mobile menu overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 md:hidden"
                    onClick={() => setIsOpen(false)}
                    aria-hidden
                />
            )}
        </>
    )
}
