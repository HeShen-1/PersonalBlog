'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { logger } from '../utils/logger'
import { getBackgroundImages } from '../data/constants'

interface BackgroundContextType {
    currentBg: string
    setCurrentBg: (bg: string) => void
    backgroundBlur: number
    setBackgroundBlur: (blur: number) => void
    showBgSelector: boolean
    setShowBgSelector: (show: boolean) => void
}

const BackgroundContext = createContext<BackgroundContextType | undefined>(undefined)

interface BackgroundProviderProps {
    children: ReactNode
    basePath?: string
}

/**
 * 背景管理提供者
 * 管理全局背景图片、模糊程度和背景选择器状态
 */
export function BackgroundProvider({ children, basePath = '' }: BackgroundProviderProps) {
    const [mounted, setMounted] = useState(false)
    const [currentBg, setCurrentBgState] = useState(`${basePath}/image/bg/aurora-svolvaer.webp`)
    const [backgroundBlur, setBackgroundBlurState] = useState(0)
    const [showBgSelector, setShowBgSelector] = useState(false)

    // 组件挂载后从 localStorage 读取保存的设置
    useEffect(() => {
        setMounted(true)

        try {
            const savedBg = localStorage.getItem('background-image')
            const savedBlur = localStorage.getItem('background-blur')

            const knownBgs = getBackgroundImages(basePath).map((item) => item.name)
            if (savedBg && knownBgs.includes(savedBg)) {
                setCurrentBgState(savedBg)
                document.documentElement.style.setProperty('--site-bg-image', `url('${savedBg}')`)
            } else {
                const defaultBg = `${basePath}/image/bg/aurora-svolvaer.webp`
                document.documentElement.style.setProperty('--site-bg-image', `url('${defaultBg}')`)
            }

            if (savedBlur) {
                const parsed = parseInt(savedBlur, 10)
                if (!Number.isNaN(parsed)) {
                    setBackgroundBlurState(parsed)
                }
            }
        } catch (error) {
            logger.warn('Failed to load background settings from localStorage:', error)
        }
    }, [basePath])

    // 保存背景图片到 localStorage 并同步 CSS 变量(防止路由切换或刷新闪屏)
    const setCurrentBg = (bg: string) => {
        setCurrentBgState(bg)
        if (typeof window !== 'undefined') {
            document.documentElement.style.setProperty('--site-bg-image', `url('${bg}')`)
            if (mounted) {
                try {
                    localStorage.setItem('background-image', bg)
                } catch (error) {
                    logger.warn('Failed to save background image to localStorage:', error)
                }
            }
        }
    }

    // 保存模糊程度到 localStorage
    const setBackgroundBlur = (blur: number) => {
        setBackgroundBlurState(blur)
        if (mounted && typeof window !== 'undefined') {
            try {
                localStorage.setItem('background-blur', blur.toString())
            } catch (error) {
                logger.warn('Failed to save background blur to localStorage:', error)
            }
        }
    }

    const contextValue = {
        currentBg,
        setCurrentBg,
        backgroundBlur,
        setBackgroundBlur,
        showBgSelector,
        setShowBgSelector
    }

    return (
        <BackgroundContext.Provider value={contextValue}>
            {children}
        </BackgroundContext.Provider>
    )
}

/**
 * 使用背景上下文的 Hook
 */
export function useBackground() {
    const context = useContext(BackgroundContext)
    if (context === undefined) {
        throw new Error('useBackground must be used within a BackgroundProvider. Make sure BackgroundProvider wraps your component tree.')
    }
    return context
}

/**
 * 安全版本的背景Hook，在没有Provider时返回默认值
 */
export function useBackgroundSafe() {
    const context = useContext(BackgroundContext)

    // 如果没有Provider，返回默认值
    if (context === undefined) {
        return {
            currentBg: '/image/bg/aurora-svolvaer.webp',
            setCurrentBg: () => { },
            backgroundBlur: 0,
            setBackgroundBlur: () => { },
            showBgSelector: false,
            setShowBgSelector: () => { }
        }
    }

    return context
} 