import type { Metadata } from 'next'
import './globals.css'
import './styles/glass.css'
import './styles/article.css'
import 'highlight.js/styles/github-dark.css'
import { ThemeProvider } from './components/ThemeProvider'
import { BackgroundProvider } from './components/BackgroundProvider'
import LayoutWrapper from './components/LayoutWrapper'

// 获取基础路径，用于GitHub Pages部署
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

export const metadata: Metadata = {
    // 设置元数据基础URL，用于解析社交媒体图片等相对路径
    metadataBase: new URL(process.env.SITE_URL || 'https://riverkits.com'),
    title: 'River | 世事漫随流水，算来一梦浮生。',
    description: 'River 的个人主页:技术记录、项目和生活里读到的东西',
    keywords: '个人博客,技术分享,编程,生活,全栈开发者',
    authors: [{ name: 'River' }],
    manifest: `${basePath}/manifest.json`,
    alternates: {
        types: {
            'application/rss+xml': [
                {
                    title: 'River | 世事漫随流水 RSS',
                    url: `${(process.env.SITE_URL || 'https://riverkits.com').replace(/\/$/, '')}/rss.xml`,
                },
            ],
        },
    },
    icons: {
        icon: [
            { url: `${basePath}/image/ico/favicon.ico`, sizes: 'any' },
            { url: `${basePath}/image/ico/R.png`, sizes: '32x32', type: 'image/png' },
            { url: `${basePath}/image/ico/R.png`, sizes: '16x16', type: 'image/png' }
        ],
        shortcut: `${basePath}/image/ico/favicon.ico`,
        apple: `${basePath}/image/ico/R.png`
    },
    openGraph: {
        title: 'River | 世事漫随流水，算来一梦浮生。',
        description: '技术分享与生活感悟',
        type: 'website',
        locale: 'zh_CN',
        images: [
            {
                url: `${basePath}/image/ico/R.png`,
                width: 512,
                height: 512,
                alt: 'River的个人主页'
            }
        ]
    },
    twitter: {
        card: 'summary',
        title: 'River | 世事漫随流水，算来一梦浮生。',
        description: '技术分享与生活感悟',
        images: [`${basePath}/image/ico/R.png`]
    }
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="zh-CN" suppressHydrationWarning>
            <head>
                {/* 额外的图标链接，确保兼容性 */}
                <link rel="icon" href={`${basePath}/image/ico/favicon.ico`} sizes="any" />
                <link rel="icon" href={`${basePath}/image/ico/R.png`} type="image/png" />
                <link rel="apple-touch-icon" href={`${basePath}/image/ico/R.png`} />
                <meta name="theme-color" content="#000000" />
            </head>
            <body className="min-h-screen">
                <ThemeProvider>
                    <BackgroundProvider basePath={basePath}>
                        <LayoutWrapper>
                            <main>
                                {children}
                            </main>
                        </LayoutWrapper>
                    </BackgroundProvider>
                </ThemeProvider>
            </body>
        </html>
    )
} 