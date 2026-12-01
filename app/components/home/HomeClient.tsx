'use client'

// React核心导入
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

// 组件导入
import PageWrapper from '../PageWrapper'

// 新的自定义Hooks导入
import { useProfile } from '../../hooks/useProfile'
import { useTimeline } from '../../hooks/useTimeline'
import { useGitHubContributions } from '../../hooks/useGitHubContributions'
import { logger } from '../../utils/logger'

// 配置数据导入
import {
    getSocialLinks,
    SITE_CONFIGS,
    PROJECT_CONFIGS
} from '../../data/constants'

// 组件导入
import ProfileCard from './ProfileCard'
import SkillsDisplay from './SkillsDisplay'
import TimelineSection from './TimelineSection'
import GitHubContributions from './GitHubContributions'
import SitesSection from './SitesSection'
import ProjectsSection from './ProjectsSection'
import TimeCalendarWidget from './TimeCalendarWidget'

// 弹窗组件导入
import EmailCard from './modals/EmailCard'
import PraiseCode from './modals/PraiseCode'

import type { PostMeta } from '../../types/post'

interface HomeClientProps {
    /** 首页展示的最近文章(构建期由服务端读取 content/posts 得到) */
    recentPosts: PostMeta[]
}

/**
 * 个人博客首页(客户端交互部分)
 * 数据由 app/page.tsx(服务端)注入,避免首页把文章列表打进客户端包。
 */
export default function HomeClient({ recentPosts }: HomeClientProps) {
    // 获取主题状态


    // 基础路径配置
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

    // 弹窗状态
    const [showPraiseCode, setShowPraiseCode] = useState(false)
    const [showEmailCard, setShowEmailCard] = useState(false)
    const [showCopySuccess, setShowCopySuccess] = useState(false)

    // 使用自定义Hooks管理状态
    const profile = useProfile(basePath)
    const timeline = useTimeline()
    const github = useGitHubContributions()

    // 获取配置数据
    const socialLinks = getSocialLinks(setShowEmailCard, setShowPraiseCode)

    // 邮箱复制处理函数
    const handleCopyEmail = async () => {
        try {
            await navigator.clipboard.writeText('river-911@qq.com')
            setShowCopySuccess(true)
            setTimeout(() => setShowCopySuccess(false), 700)
        } catch (err) {
            logger.error('复制失败:', err)
        }
    }

    return (
        <PageWrapper>
            {/* 时间挂件 - 右上角浮动 */}
            <TimeCalendarWidget />

            {/* 主要内容区域 */}
            <div className="flex flex-col lg:flex-row min-h-screen navbar-safe-area">
                {/* 左侧栏 - 首屏可见,用 CSS 入场,避免水合前不可见 */}
                <div className="enter-slide-left w-full lg:w-80 p-4 sm:p-6 space-y-4 sm:space-y-6 h-fit">
                    {/* 个人信息卡片 */}
                    <ProfileCard
                        profileData={profile.profileData}
                    />

                    {/* 时间线区域 */}
                    <TimelineSection
                        timelineData={timeline.getSortedTimelineData()}
                    />
                </div>

                {/* 主要内容区域 */}
                <div className="flex-1 p-4 sm:p-6 space-y-6 sm:space-y-8 min-h-screen flex flex-col">
                    {/* 欢迎区域 - 首屏,LCP 元素在这里,必须首帧可见 */}
                    <div className="enter-rise text-left w-full sm:max-w-[38rem] mb-6 sm:mb-8">
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4">
                            Hello I&apos;m <span className="bg-gradient-to-r from-blue-400 to-blue-400 bg-clip-text text-transparent">River</span>
                        </h1>

                        {/* 动态文字效果 */}
                        <div className="mb-4 sm:mb-6">
                            <span className="text-base sm:text-lg bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent font-medium text-gradient-drift">
                                Interest is the best guiding factor for development.
                            </span>
                        </div>

                        <p className="text-base sm:text-lg mb-6 sm:mb-8">
                            <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent font-medium text-gradient-drift">
                                How there&apos;s so many things i wanna get to know.
                            </span>
                        </p>

                        {/* 社交链接 */}
                        <div className="flex space-x-4 mb-6 sm:mb-8">
                            {socialLinks.map((link) => {
                                if (link.type === 'button') {
                                    return (
                                        <button
                                            key={link.label}
                                            onClick={link.onClick}
                                            className="p-2.5 sm:p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-all duration-300"
                                            title={link.label}
                                        >
                                            <link.icon size={18} className="sm:w-5 sm:h-5 text-white" />
                                        </button>
                                    )
                                } else {
                                    return (
                                        <a
                                            key={link.label}
                                            href={link.href}
                                            className="p-2.5 sm:p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-all duration-300"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title={link.label}
                                        >
                                            <link.icon size={18} className="sm:w-5 sm:h-5 text-white" />
                                        </a>
                                    )
                                }
                            })}
                        </div>
                    </div>

                    {/* 最近文章 - 桌面端在首屏内,同样走 CSS 入场 */}
                    {recentPosts.length > 0 && (
                        <section className="enter-rise enter-d2 space-y-4">
                            <div className="flex items-baseline justify-between">
                                <h2 className="text-sm font-medium uppercase tracking-widest text-white/40">最近</h2>
                                <Link href="/blog" prefetch={false} className="text-sm text-white/50 transition-colors hover:text-white">
                                    全部 →
                                </Link>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                {recentPosts.map((post) => (
                                    <Link
                                        key={post.slug}
                                        href={`/blog/${post.slug}/`}
                                        prefetch={false}
                                        className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-4 transition-colors hover:border-white/25 hover:bg-white/[0.08]"
                                    >
                                        <div className="flex items-center gap-2 text-[11px] text-white/40">
                                            <time dateTime={post.date}>{post.date}</time>
                                            <span aria-hidden>·</span>
                                            <span>{post.type === 'note' ? 'AI 笔记' : '文章'}</span>
                                        </div>
                                        <h3 className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-white/90 transition-colors group-hover:text-emerald-300">
                                            {post.title}
                                        </h3>
                                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/50">
                                            {post.description}
                                        </p>
                                        <span className="mt-auto pt-3 text-[11px] text-white/35">约 {post.readingTime} 分钟</span>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* GitHub贡献图 */}
                    <GitHubContributions
                        contributions={github.contributions}
                        username={github.githubUsername}
                        totalContributions={github.totalContributions}
                        currentYear={github.contributionsYear}
                        availableYears={github.availableYears}
                        updatedAt={github.updatedAt}
                        onYearChange={github.updateContributionsYear}
                    />

                    {/* 站点区域 */}
                    <SitesSection sites={SITE_CONFIGS} />

                    {/* 项目区域 */}
                    <ProjectsSection projects={PROJECT_CONFIGS} />

                    {/* 技能图标展示区域 */}
                    <SkillsDisplay basePath={basePath} />
                </div>
            </div>

            {/* 成功提示动画 */}
            <AnimatePresence>
                {showCopySuccess && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -50, scale: 0.8 }}
                        className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[60]"
                    >
                        <div className="bg-green-500/20 backdrop-blur-md border border-green-400/30 rounded-2xl px-6 py-4 shadow-2xl">
                            <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-green-500/30 rounded-full flex items-center justify-center">
                                    <span className="text-green-300 text-lg">✓</span>
                                </div>
                                <div>
                                    <p className="text-green-300 font-medium">复制成功！</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 弹窗组件 */}
            <AnimatePresence>
                {showEmailCard && (
                    <EmailCard
                        onClose={() => setShowEmailCard(false)}
                        onCopy={handleCopyEmail}
                    />
                )}

                {showPraiseCode && (
                    <PraiseCode
                        onClose={() => setShowPraiseCode(false)}
                        basePath={basePath}
                    />
                )}
            </AnimatePresence>
        </PageWrapper>
    )
} 