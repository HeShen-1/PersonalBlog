'use client'

import { useTheme } from './ThemeProvider'
import { useBackground } from './BackgroundProvider'
import { getBackgroundImages, BLUR_LEVELS } from '../data/constants'
import BackgroundSelector from './home/BackgroundSelector'
import { AnimatePresence } from 'framer-motion'

interface PageWrapperProps {
    children: React.ReactNode
    /** 是否为首页（首页有特殊的背景处理） */
    isHomePage?: boolean
    /** 自定义背景样式类名 */
    backgroundClassName?: string
}

/**
 * 页面包装器组件
 * 提供统一的背景管理和主题支持
 */
export default function PageWrapper({
    children,
    isHomePage = false,
    backgroundClassName = ''
}: PageWrapperProps) {
    const { theme } = useTheme()
    const {
        currentBg,
        setCurrentBg,
        backgroundBlur,
        setBackgroundBlur,
        showBgSelector,
        setShowBgSelector
    } = useBackground()

    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
    const backgroundImages = getBackgroundImages(basePath)

    return (
        <div className={`min-h-screen relative overflow-hidden ${backgroundClassName}`}>
            {/* 背景层 */}
            {theme === 'dark' ? (
                // 深色模式：全黑背景
                <div className="fixed inset-0 bg-black" />
            ) : (
                // 浅色模式：显示背景图片
                <div
                    className="fixed inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000"
                    style={{
                        backgroundImage: `url('${currentBg}')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundAttachment: 'fixed'
                    }}
                />
            )}

            {/* 背景遮罩层 */}
            <div className={`fixed inset-0 ${theme === 'dark'
                    ? 'bg-black/20'
                    : 'bg-black/30'
                } ${BLUR_LEVELS[backgroundBlur]?.blur || 'backdrop-blur-sm'}`} />

            {/* 背景选择器 - 浅色模式下显示 */}
            {theme === 'light' && showBgSelector && (
                <AnimatePresence>
                    <BackgroundSelector
                        backgroundImages={backgroundImages}
                        currentBg={currentBg}
                        setCurrentBg={setCurrentBg}
                        backgroundBlur={backgroundBlur}
                        setBackgroundBlur={setBackgroundBlur}
                        onClose={() => setShowBgSelector(false)}
                    />
                </AnimatePresence>
            )}

            {/* 页面内容 */}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    )
} 