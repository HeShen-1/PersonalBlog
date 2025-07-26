'use client'

import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { usePathname } from 'next/navigation'
import Navbar from './Navbar'
import AIChat from './home/modals/AIChat'
import { useTheme } from './ThemeProvider'
import { useBackground } from './BackgroundProvider'

interface LayoutWrapperProps {
    children: React.ReactNode
}

/**
 * 布局包装组件
 * 提供全局导航栏和AI聊天功能
 */
export default function LayoutWrapper({ children }: LayoutWrapperProps) {
    const [showAIChat, setShowAIChat] = useState(false)
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
    const pathname = usePathname()
    const { theme } = useTheme()
    const { setShowBgSelector } = useBackground()

    // 判断是否在首页
    const isHomePage = pathname === '/'

    // 处理背景切换
    const handleImageToggle = () => {
        setShowBgSelector(true)
    }

    return (
        <>
            {/* 全局导航栏 */}
            <Navbar
                basePath={basePath}
                onAIToggle={() => setShowAIChat(true)}
                // 在浅色模式下显示图片切换按钮
                showImageToggle={theme === 'light'}
                onImageToggle={handleImageToggle}
            />

            {children}

            {/* 全局AI聊天组件 */}
            <AnimatePresence>
                {showAIChat && (
                    <AIChat
                        onClose={() => setShowAIChat(false)}
                    />
                )}
            </AnimatePresence>
        </>
    )
} 