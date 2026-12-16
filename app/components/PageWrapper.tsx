'use client'

import { useTheme } from './ThemeProvider'
import { useBackground } from './BackgroundProvider'
import { getBackgroundImages, BLUR_LEVELS } from '../data/constants'
import dynamic from 'next/dynamic'

// 背景选择器只在点开时才需要,framer-motion 不该因为它进入每页首屏包
const BackgroundSelector = dynamic(() => import('./home/BackgroundSelector'), { ssr: false })

interface PageWrapperProps {
    children: React.ReactNode
    /** 自定义背景样式类名 */
    backgroundClassName?: string
}

/**
 * 页面包装器组件
 * 统一承载三种视觉风格画布(风景毛玻璃 / 深空极光 / 极简杂志)
 * 与主滚动容器 #main-scroll-container
 */
export default function PageWrapper({
    children,
    backgroundClassName = ''
}: PageWrapperProps) {
    const { siteStyle } = useTheme()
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
        <div className={`h-screen relative overflow-hidden ${backgroundClassName}`}>
            {/* 画布背景层 */}
            {siteStyle === 'glass' && (
                <>
                    <div
                        className="fixed inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000"
                        style={{
                            backgroundImage: `url('${currentBg}')`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            backgroundAttachment: 'fixed'
                        }}
                    />
                    {/* 轻微上下渐变护底:既保留风景色彩通透感,又让顶栏与文字区对比度更稳定 */}
                    <div
                        className={`fixed inset-0 bg-gradient-to-b from-black/35 via-black/25 to-black/45 ${BLUR_LEVELS[backgroundBlur]?.blur || 'backdrop-blur-none'}`}
                    />
                </>
            )}

            {siteStyle === 'midnight' && (
                <div className="style-canvas-midnight fixed inset-0 transition-opacity duration-500" />
            )}

            {siteStyle === 'editorial' && (
                <div className="style-canvas-editorial fixed inset-0 transition-opacity duration-500" />
            )}

            {/* 背景选择器 - 仅风景毛玻璃风格下可用 */}
            {siteStyle === 'glass' && showBgSelector && (
                <BackgroundSelector
                    backgroundImages={backgroundImages}
                    currentBg={currentBg}
                    setCurrentBg={setCurrentBg}
                    backgroundBlur={backgroundBlur}
                    setBackgroundBlur={setBackgroundBlur}
                    onClose={() => setShowBgSelector(false)}
                />
            )}

            {/* 页面内容 */}
            <div id="main-scroll-container" className="relative z-10 h-full overflow-y-auto scroll-pt-24">
                {children}
            </div>
        </div>
    )
}
