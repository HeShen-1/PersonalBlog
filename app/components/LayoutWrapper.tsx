'use client'

import Navbar from './Navbar'
import { useTheme } from './ThemeProvider'
import { useBackground } from './BackgroundProvider'

interface LayoutWrapperProps {
    children: React.ReactNode
}

/**
 * 布局包装组件
 * 提供全局导航栏、风格切换与背景图切换入口
 */
export default function LayoutWrapper({ children }: LayoutWrapperProps) {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
    const { siteStyle } = useTheme()
    const { setShowBgSelector } = useBackground()

    const handleImageToggle = () => {
        setShowBgSelector(true)
    }

    return (
        <>
            <Navbar
                basePath={basePath}
                showImageToggle={siteStyle === 'glass'}
                onImageToggle={handleImageToggle}
            />

            {children}
        </>
    )
}
