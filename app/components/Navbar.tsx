'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Menu, X, Home, User, Briefcase, BookOpen, Palette, Check, Image as ImageIcon } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { SITE_STYLES, useTheme } from './ThemeProvider'

interface NavbarProps {
    onImageToggle?: () => void
    onCloseBgSelector?: () => void
    showImageToggle?: boolean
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
    onCloseBgSelector,
    showImageToggle = false,
    bgSelectorOpen = false,
    basePath = '',
}: NavbarProps) {
    const pathname = usePathname() || '/'
    const [isOpen, setIsOpen] = useState(false)
    const [scrolled, setScrolled] = useState(false)
    const [styleMenuOpen, setStyleMenuOpen] = useState(false)
    const { siteStyle, setSiteStyle } = useTheme()

    // 共享滑动胶囊导航测量
    const navTrackRef = useRef<HTMLDivElement | null>(null)
    const navLinkRefs = useRef<Array<HTMLAnchorElement | null>>([])
    const [pill, setPill] = useState({ x: 0, width: 0, visible: false })
    const [ghost, setGhost] = useState({ x: 0, width: 0, visible: false })
    const [pillReady, setPillReady] = useState(false)

    // 风格菜单外部点击关闭
    const styleMenuRef = useRef<HTMLDivElement | null>(null)

    const activeIndex = NAV_ITEMS.findIndex((item) => isNavActive(pathname, item.href))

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

    useEffect(() => {
        if (!styleMenuOpen) return
        const onPointerDown = (event: MouseEvent) => {
            if (styleMenuRef.current && !styleMenuRef.current.contains(event.target as Node)) {
                setStyleMenuOpen(false)
            }
        }
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setStyleMenuOpen(false)
        }
        document.addEventListener('mousedown', onPointerDown)
        document.addEventListener('keydown', onKeyDown)
        return () => {
            document.removeEventListener('mousedown', onPointerDown)
            document.removeEventListener('keydown', onKeyDown)
        }
    }, [styleMenuOpen])

    return (
        <>
            <nav
                className={`enter-slide-down fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
                    scrolled
                        ? 'border-b border-white/15 bg-black/45 shadow-lg backdrop-blur-md'
                        : 'bg-transparent'
                }`}
            >
                <div className="w-full px-4 sm:px-8 lg:px-12">
                    <div className="flex h-16 items-center justify-between sm:h-18">
                        {/* Logo 区域 */}
                        <div className="flex items-center lg:w-64">
                            <div className="transition-transform duration-200 hover:scale-105 active:scale-95">
                                <Link href="/" prefetch={false} className="flex items-center space-x-3">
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

                        {/* 中间共享滑动胶囊导航 */}
                        <div className="hidden flex-1 justify-center md:flex">
                            <div
                                ref={navTrackRef}
                                onMouseLeave={() => setGhost((prev) => ({ ...prev, visible: false }))}
                                className="glass-soft relative inline-flex items-center gap-1 rounded-2xl p-1"
                            >
                                {/* 幽灵悬停底块 */}
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute bottom-1 top-1 left-0 rounded-xl bg-white/[0.07] transition-[transform,width,opacity] duration-200 ease-out motion-reduce:transition-none"
                                    style={{
                                        transform: `translate3d(${ghost.x}px, 0, 0)`,
                                        width: `${ghost.width}px`,
                                        opacity: ghost.visible ? 1 : 0,
                                    }}
                                />

                                {/* 共享激活胶囊 */}
                                <span
                                    aria-hidden="true"
                                    className={`pointer-events-none absolute bottom-1 top-1 left-0 rounded-xl border border-white/20 bg-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_8px_rgba(0,0,0,0.3)] motion-reduce:transition-none ${
                                        pillReady
                                            ? 'transition-[transform,width,opacity] duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]'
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
                                            prefetch={false}
                                            aria-current={active ? 'page' : undefined}
                                            onMouseEnter={(e) => {
                                                if (active) {
                                                    setGhost((prev) => ({ ...prev, visible: false }))
                                                    return
                                                }
                                                const el = e.currentTarget
                                                setGhost({ x: el.offsetLeft, width: el.offsetWidth, visible: true })
                                            }}
                                            className={`group relative z-10 flex items-center space-x-2 rounded-xl px-4 py-1.5 text-sm font-medium transition-colors duration-200 ${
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
                            {/* 背景图切换按钮(仅风景毛玻璃模式显示,再次点击可收起) */}
                            {showImageToggle && (
                                <button
                                    type="button"
                                    data-bg-toggle="true"
                                    onClick={() => {
                                        setStyleMenuOpen(false)
                                        onImageToggle?.()
                                    }}
                                    className={`${BUTTON_CLASS} ${bgSelectorOpen ? 'ring-1 ring-emerald-300/45' : ''}`}
                                    title={bgSelectorOpen ? '收起背景设置' : '切换风景背景'}
                                    aria-label={bgSelectorOpen ? '收起背景设置' : '切换风景背景'}
                                    aria-expanded={bgSelectorOpen}
                                >
                                    <ImageIcon size={18} className="text-white" />
                                </button>
                            )}

                            {/* 视觉风格切换菜单 */}
                            <div ref={styleMenuRef} className="relative">
                                <button
                                    type="button"
                                    onClick={() => {
                                        onCloseBgSelector?.()
                                        setStyleMenuOpen((prev) => !prev)
                                    }}
                                    className={`${BUTTON_CLASS} ${styleMenuOpen ? 'ring-1 ring-emerald-300/45' : ''}`}
                                    title="切换视觉风格"
                                    aria-label="切换视觉风格"
                                    aria-expanded={styleMenuOpen}
                                    aria-haspopup="menu"
                                >
                                    <Palette size={18} className="text-white" />
                                </button>

                                {styleMenuOpen && (
                                    <div
                                        role="menu"
                                        aria-label="视觉风格设置"
                                        className="glass-strong absolute right-0 mt-2.5 w-64 p-2 text-left"
                                    >
                                        <p className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-widest text-white/45">
                                            视觉风格
                                        </p>
                                        <div className="space-y-1">
                                            {SITE_STYLES.map((option) => {
                                                const active = option.id === siteStyle
                                                return (
                                                    <button
                                                        key={option.id}
                                                        type="button"
                                                        role="menuitemradio"
                                                        aria-checked={active}
                                                        onClick={() => {
                                                            setSiteStyle(option.id)
                                                            setStyleMenuOpen(false)
                                                        }}
                                                        className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                                                            active
                                                                ? 'bg-white/15 text-white'
                                                                : 'text-white/75 hover:bg-white/[0.08] hover:text-white'
                                                        }`}
                                                    >
                                                        <span
                                                            aria-hidden="true"
                                                            className="h-7 w-7 shrink-0 rounded-lg border border-white/20 shadow-inner"
                                                            style={{ background: option.preview }}
                                                        />
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block text-sm font-medium leading-tight">
                                                                {option.label}
                                                            </span>
                                                            <span className="mt-0.5 block truncate text-[11px] text-white/45">
                                                                {option.desc}
                                                            </span>
                                                        </span>
                                                        {active && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>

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
                        isOpen ? 'max-h-[34rem] opacity-100' : 'max-h-0 opacity-0'
                    }`}
                >
                    <div className="space-y-2 px-6 py-4">
                        {NAV_ITEMS.map((item, index) => {
                            const active = index === activeIndex
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    prefetch={false}
                                    onClick={() => setIsOpen(false)}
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

                        <div className="border-t border-white/10 pt-3">
                            <p className="mb-2 px-1 text-xs text-white/45">视觉风格</p>
                            <div className="grid grid-cols-3 gap-2">
                                {SITE_STYLES.map((option) => {
                                    const active = option.id === siteStyle
                                    return (
                                        <button
                                            key={option.id}
                                            type="button"
                                            onClick={() => setSiteStyle(option.id)}
                                            className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors ${
                                                active
                                                    ? 'border-emerald-300/40 bg-emerald-400/15 text-emerald-200'
                                                    : 'border-white/10 bg-white/5 text-white/65'
                                            }`}
                                        >
                                            {option.label}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        {showImageToggle && (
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
                        )}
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
