'use client'

import { useState, useEffect } from 'react'
import { Menu, X, Home, User, Briefcase, BookOpen, Sun, Moon, Image as ImageIcon } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useTheme } from './ThemeProvider'

interface NavbarProps {
    onImageToggle?: () => void
    showImageToggle?: boolean
    basePath?: string
}

const BUTTON_CLASS =
    'glass-soft p-3 transition-transform duration-200 hover:scale-110 active:scale-90'

export default function Navbar({ onImageToggle, showImageToggle = false, basePath = '' }: NavbarProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [scrolled, setScrolled] = useState(false)
    const { theme, toggleTheme } = useTheme()

    useEffect(() => {
        // 全站滚动发生在 PageWrapper 的 #main-scroll-container 里,不是 window;
        // 早先读 window.scrollY 导致导航栏永远停在透明状态。
        // scroll 不冒泡但会捕获,所以在 document 上挂捕获监听最稳。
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

    const navItems = [
        { name: '首页', href: '/', icon: Home },
        { name: '博客', href: '/blog', icon: BookOpen },
        { name: '关于', href: '/about', icon: User },
        { name: '项目', href: '/projects', icon: Briefcase },
    ]

    // 入场动画全部走 CSS(见 globals.css):framer-motion 的 initial 初值会被写进
    // 预渲染 HTML,导致导航文字在水合前不可见,并且把 framer 塞进每个页面的首屏包。
    return (
        <>
            <nav
                className={`enter-slide-down fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${scrolled
                    ? 'border-b border-white/20 bg-black/40 shadow-lg backdrop-blur-md'
                    : 'bg-transparent'
                    }`}
            >
                <div className="w-full px-6 sm:px-8 lg:px-12">
                    <div className="flex items-center h-18">
                        {/* Logo区域 - 左端对齐 */}
                        <div className="w-80 flex items-center">
                            <div className="transition-transform duration-200 hover:scale-105 active:scale-95">
                                <Link href="/" prefetch={false} className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-zinc-600/20 rounded-xl overflow-hidden shadow-lg">
                                        <Image
                                            src={`${basePath}/image/ico/logo-128.webp`}
                                            alt="River Logo"
                                            width={40}
                                            height={40}
                                            className="w-full h-full object-cover"
                                            unoptimized
                                        />
                                    </div>
                                    <span className="font-bold text-white text-2xl tracking-tight">River</span>
                                </Link>
                            </div>
                        </div>

                        {/* 中间导航区域 */}
                        <div className="flex-1 flex justify-center">
                            <div className="hidden md:flex items-center space-x-1">
                                {navItems.map((item, index) => (
                                    <div
                                        key={item.name}
                                        className="enter-rise"
                                        style={{ animationDelay: `${index * 0.06}s` }}
                                    >
                                        <Link
                                            href={item.href}
                                            prefetch={false}
                                            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200 group"
                                        >
                                            <item.icon size={18} className="group-hover:scale-110 transition-transform" />
                                            <span className="font-medium">{item.name}</span>
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 右侧按钮区域 */}
                        <div className="flex items-center justify-end space-x-4 w-80">
                            {/* 背景切换按钮 - 放在最左边，隐藏时不影响其他按钮 */}
                            <div className="w-12 flex justify-center">
                                {showImageToggle && (
                                    <button
                                        onClick={onImageToggle}
                                        className={BUTTON_CLASS}
                                        title="切换背景"
                                        aria-label="切换背景"
                                    >
                                        <ImageIcon size={20} className="text-white" />
                                    </button>
                                )}
                            </div>

                            {/* 主题切换按钮 */}
                            <button
                                onClick={toggleTheme}
                                className={BUTTON_CLASS}
                                title="切换主题"
                                aria-label="切换主题"
                            >
                                {theme === 'dark' ? (
                                    <Sun size={20} className="text-white" />
                                ) : (
                                    <Moon size={20} className="text-white" />
                                )}
                            </button>

                            {/* Mobile menu button */}
                            <div className="md:hidden">
                                <button
                                    onClick={() => setIsOpen(!isOpen)}
                                    className={BUTTON_CLASS}
                                    title={isOpen ? '关闭菜单' : '打开菜单'}
                                    aria-label={isOpen ? '关闭菜单' : '打开菜单'}
                                    aria-expanded={isOpen}
                                >
                                    {isOpen ? (
                                        <X size={22} className="text-white" />
                                    ) : (
                                        <Menu size={22} className="text-white" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile Navigation */}
                <div
                    className={`md:hidden overflow-hidden glass-strong glass-bar transition-[max-height,opacity] duration-300 ease-out ${isOpen ? 'max-h-[28rem] opacity-100' : 'max-h-0 opacity-0'
                        }`}
                >
                    <div className="px-6 py-4 space-y-2">
                        {navItems.map((item, index) => (
                            <div
                                key={item.name}
                                className="enter-rise"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <Link
                                    href={item.href}
                                    prefetch={false}
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center space-x-3 px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200"
                                >
                                    <item.icon size={20} />
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            </div>
                        ))}

                        <div className="enter-rise">
                            <button
                                onClick={toggleTheme}
                                className="flex items-center space-x-3 px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200 w-full"
                            >
                                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                                <span className="font-medium">切换主题</span>
                            </button>
                        </div>
                        {showImageToggle && (
                            <div className="enter-rise">
                                <button
                                    onClick={() => {
                                        onImageToggle?.()
                                        setIsOpen(false)
                                    }}
                                    className="flex items-center space-x-3 px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200 w-full"
                                >
                                    <ImageIcon size={20} />
                                    <span className="font-medium">切换背景</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            {/* Mobile menu overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    onClick={() => setIsOpen(false)}
                    aria-hidden
                />
            )}
        </>
    )
}
