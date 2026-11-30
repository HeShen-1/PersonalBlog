'use client'

import Navbar from './Navbar'
import { useTheme } from './ThemeProvider'
import { useBackground } from './BackgroundProvider'

interface LayoutWrapperProps {
    children: React.ReactNode
}

/**
 * 布局包装组件
 * 提供全局导航栏与背景切换入口
 */
export default function LayoutWrapper({ children }: LayoutWrapperProps) {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
    const { theme } = useTheme()
    const { setShowBgSelector } = useBackground()

    // 处理背景切换
    const handleImageToggle = () => {
        setShowBgSelector(true)
    }

    return (
        <>
            {/* 全局导航栏 */}
            <Navbar
                basePath={basePath}
                // 在浅色模式下显示图片切换按钮
                showImageToggle={theme === 'light'}
                onImageToggle={handleImageToggle}
            />

            {children}
        </>
    )
}
