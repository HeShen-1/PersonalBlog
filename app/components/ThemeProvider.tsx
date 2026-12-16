'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

export type SiteStyle = 'glass' | 'midnight' | 'editorial'
type Theme = 'light' | 'dark'

export interface SiteStyleOption {
    id: SiteStyle
    label: string
    desc: string
    preview: string
}

export const SITE_STYLES: SiteStyleOption[] = [
    {
        id: 'glass',
        label: '风景毛玻璃',
        desc: '实拍风景与五层通透玻璃',
        preview: 'linear-gradient(135deg, #0f2d38 0%, #1d4e5a 55%, #0c1824 100%)',
    },
    {
        id: 'midnight',
        label: '深空极光',
        desc: '低饱和光斑暗场与立体玻璃',
        preview: 'radial-gradient(circle at 25% 25%, #164e63 0%, #0b1220 55%, #060911 100%)',
    },
    {
        id: 'editorial',
        label: '极简杂志',
        desc: '哑光炭黑画布与细描边沉浸阅读',
        preview: 'linear-gradient(135deg, #161a23 0%, #0b0d12 100%)',
    },
]

const STYLE_STORAGE_KEY = 'site-style'
const VALID_STYLES = new Set<SiteStyle>(['glass', 'midnight', 'editorial'])

interface ThemeContextType {
    /** 当前视觉风格(glass / midnight / editorial) */
    siteStyle: SiteStyle
    setSiteStyle: (style: SiteStyle) => void
    /** 兼容旧调用的明暗标识:glass 为 light(带风景图),其余为 dark */
    theme: Theme
    toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [siteStyle, setSiteStyleState] = useState<SiteStyle>('glass')
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
        try {
            const savedStyle = localStorage.getItem(STYLE_STORAGE_KEY) as SiteStyle | null
            if (savedStyle && VALID_STYLES.has(savedStyle)) {
                setSiteStyleState(savedStyle)
                return
            }
            // 兼容老用户的 theme 存储
            const legacyTheme = localStorage.getItem('theme')
            if (legacyTheme === 'dark') {
                setSiteStyleState('midnight')
            }
        } catch {
            // 忽略隐私模式下 localStorage 异常
        }
    }, [])

    useEffect(() => {
        const root = window.document.documentElement
        const theme: Theme = siteStyle === 'glass' ? 'light' : 'dark'
        root.dataset.style = siteStyle
        root.classList.remove('light', 'dark')
        root.classList.add(theme)
        if (mounted) {
            try {
                localStorage.setItem(STYLE_STORAGE_KEY, siteStyle)
                localStorage.setItem('theme', theme)
            } catch {
                // ignore
            }
        }
    }, [siteStyle, mounted])

    const setSiteStyle = (style: SiteStyle) => {
        setSiteStyleState(style)
    }

    const toggleTheme = () => {
        setSiteStyleState((prev) => (prev === 'glass' ? 'midnight' : 'glass'))
    }

    const theme: Theme = siteStyle === 'glass' ? 'light' : 'dark'

    return (
        <ThemeContext.Provider value={{ siteStyle, setSiteStyle, theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    const context = useContext(ThemeContext)
    if (context === undefined) {
        return {
            siteStyle: 'glass' as SiteStyle,
            setSiteStyle: () => {},
            theme: 'light' as Theme,
            toggleTheme: () => {},
        }
    }
    return context
}
