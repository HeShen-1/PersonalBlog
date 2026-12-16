'use client'

import dynamic from 'next/dynamic'
import Navbar from './Navbar'
import { useBackground } from './BackgroundProvider'
import { BLUR_LEVELS, getBackgroundImages } from '../data/constants'

// 背景选择器只在点开时才需要,framer-motion 不该因为它进入每页首屏包
const BackgroundSelector = dynamic(() => import('./home/BackgroundSelector'), { ssr: false })

interface LayoutWrapperProps {
    children: React.ReactNode
}

/**
 * 布局包装组件(挂载在 RootLayout,切页时常驻不卸载):
 * - 统一承载实拍风景背景层与模糊遮罩,避免路由切换时壁纸重绘闪烁
 * - 承载全局导航栏与背景选择器弹窗(支持再次点击按钮 / 点击空白处 / Esc 收起)
 */
export default function LayoutWrapper({ children }: LayoutWrapperProps) {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
    const {
        currentBg,
        setCurrentBg,
        backgroundBlur,
        setBackgroundBlur,
        showBgSelector,
        setShowBgSelector,
    } = useBackground()

    const backgroundImages = getBackgroundImages(basePath)
    const fallbackBg = `${basePath}/image/bg/aurora-svolvaer.webp`

    const handleImageToggle = () => {
        setShowBgSelector(!showBgSelector)
    }

    return (
        <>
            {/* 常驻风景背景层:使用 CSS 变量 --site-bg-image,首帧即显示已选壁纸 */}
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
                <div
                    className="fixed inset-0 bg-cover bg-center bg-no-repeat"
                    style={{
                        backgroundImage: `var(--site-bg-image, url('${fallbackBg}'))`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                />
                <div
                    className={`fixed inset-0 bg-gradient-to-b from-black/35 via-black/25 to-black/45 ${BLUR_LEVELS[backgroundBlur]?.blur || 'backdrop-blur-none'}`}
                />
            </div>

            {/* 全局导航栏 */}
            <Navbar
                basePath={basePath}
                bgSelectorOpen={showBgSelector}
                onImageToggle={handleImageToggle}
            />

            {/* 背景选择器 */}
            {showBgSelector && (
                <BackgroundSelector
                    backgroundImages={backgroundImages}
                    currentBg={currentBg}
                    setCurrentBg={setCurrentBg}
                    backgroundBlur={backgroundBlur}
                    setBackgroundBlur={setBackgroundBlur}
                    onClose={() => setShowBgSelector(false)}
                />
            )}

            {children}
        </>
    )
}
