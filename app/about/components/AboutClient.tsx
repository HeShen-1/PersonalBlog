'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, Github, Mail, Rss, Star } from 'lucide-react'
import PageWrapper from '../../components/PageWrapper'
import type { ProjectStatus } from '../../lib/projectStats'
import { CONTACT_EMAIL } from '../../data/constants'

interface AboutClientProps {
    stats: {
        postCount: number
        tagCount: number
        categoryCount: number
        firstDate: string
        lastDate: string
    }
    categories: { name: string; count: number }[]
    topTags: { tag: string; count: number }[]
    recent: { slug: string; title: string; date: string }[]
    projects: {
        title: string
        subtitle: string
        icon: string
        href: string
        demoUrl?: string
        status: ProjectStatus
        stats?: { stars: number; language: string | null; pushedAt: string } | undefined
    }[]
}

const STATUS_TEXT: Record<ProjectStatus, string> = {
    active: '活跃开发中',
    maintained: '维护中',
    completed: '已完成',
}

/** 滚动容器:PageWrapper 的 #main-scroll-container(不是 window) */
function getScroller(): HTMLElement | Window {
    return document.getElementById('main-scroll-container') ?? window
}

/**
 * 视差:让章节数字随滚动缓慢位移。
 * 只作用于少量装饰元素,位移量小、跑在 rAF 里,并尊重 prefers-reduced-motion。
 */
function useParallax() {
    const rootRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const root = rootRef.current
        if (!root) return

        const scroller = getScroller()
        const targets = [...root.querySelectorAll<HTMLElement>('[data-parallax]')]
        if (targets.length === 0) return

        let frame = 0
        const update = () => {
            frame = 0
            const viewportHeight =
                scroller instanceof Window ? window.innerHeight : scroller.clientHeight
            for (const el of targets) {
                const factor = Number(el.dataset.parallax ?? 0)
                const rect = el.getBoundingClientRect()
                const center = rect.top + rect.height / 2
                const offset = (center - viewportHeight / 2) * factor
                el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`
            }
        }
        const onScroll = () => {
            if (frame) return
            frame = requestAnimationFrame(update)
        }

        update()
        const target = scroller instanceof Window ? window : scroller
        target.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll)
        return () => {
            if (frame) cancelAnimationFrame(frame)
            target.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', onScroll)
        }
    }, [])

    return rootRef
}

function Chapter({
    index,
    title,
    children,
    wide = false,
}: {
    index: string
    title: string
    children: React.ReactNode
    wide?: boolean
}) {
    return (
        <section className="relative border-t border-white/10 py-14 first:border-t-0 sm:py-20">
            <div className={wide ? '' : 'grid gap-8 lg:grid-cols-[11rem_minmax(0,1fr)]'}>
                <div className={wide ? 'mb-8' : 'lg:sticky lg:top-28 lg:self-start'}>
                    <div className="flex items-baseline gap-3">
                        <span
                            data-parallax="0.06"
                            className="block font-mono text-4xl font-bold leading-none text-white/15 sm:text-5xl"
                        >
                            {index}
                        </span>
                        <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-white/45">
                            {title}
                        </h2>
                    </div>
                </div>
                <div className="min-w-0">{children}</div>
            </div>
        </section>
    )
}

export default function AboutClient({
    stats,
    categories,
    topTags,
    recent,
    projects,
}: AboutClientProps) {
    const rootRef = useParallax()

    const maxCategory = Math.max(1, ...categories.map((item) => item.count))
    const maxTag = Math.max(1, ...topTags.map((item) => item.count))
    const yearSpan =
        stats.firstDate && stats.lastDate
            ? stats.firstDate.slice(0, 4) === stats.lastDate.slice(0, 4)
                ? stats.firstDate.slice(0, 4)
                : `${stats.firstDate.slice(0, 4)}–${stats.lastDate.slice(0, 4)}`
            : ''

    return (
        <PageWrapper>
            <div ref={rootRef} className="navbar-safe-area">
                <div className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 lg:px-8">
                    <Chapter index="01" title="开场">
                        <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl">
                            我是 River
                        </h1>
                        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/70">
                            这里没有完整的答案,只有一路记下来的过程:正在做的东西、刚学明白的东西,
                            和一些还没想清楚的问题。写到一半卡住的时候最真实,那部分我也留着。
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-white/45">
                            <span className="glass-soft px-3 py-1.5">
                                {stats.postCount} 条记录
                            </span>
                            {yearSpan && <span className="glass-soft px-3 py-1.5">{yearSpan}</span>}
                            <span className="glass-soft px-3 py-1.5">
                                {stats.categoryCount} 个分类 · {stats.tagCount} 个标签
                            </span>
                        </div>
                    </Chapter>

                    <Chapter index="02" title="我在做什么" wide>
                        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                            <p className="max-w-xl text-base leading-relaxed text-white/60">
                                正正经经在写、也在维护的东西。左右滑一下,或者直接在
                                <Link href="/projects" prefetch={false} className="mx-1 text-emerald-300 underline underline-offset-4 hover:text-emerald-200">
                                    项目页
                                </Link>
                                看全部。
                            </p>
                            <span className="hidden text-xs text-white/30 sm:block">← 横向滑动 →</span>
                        </div>

                        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:-mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
                            {projects.map((project) => (
                                <a
                                    key={project.title}
                                    href={project.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="glass-soft group flex w-[18rem] shrink-0 snap-start flex-col p-5 transition-transform duration-200 hover:-translate-y-1 sm:w-[19rem]"
                                >
                                    <div className="mb-3 flex items-center gap-2">
                                        <span className="text-2xl leading-none">{project.icon}</span>
                                        <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] text-white/55">
                                            {STATUS_TEXT[project.status]}
                                        </span>
                                    </div>
                                    <h3 className="text-base font-semibold text-white transition-colors group-hover:text-emerald-300">
                                        {project.title}
                                    </h3>
                                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/55">
                                        {project.subtitle}
                                    </p>
                                    <div className="mt-auto flex items-center gap-3 pt-4 text-xs text-white/35">
                                        {project.stats?.language && <span>{project.stats.language}</span>}
                                        {typeof project.stats?.stars === 'number' && project.stats.stars > 0 && (
                                            <span className="flex items-center">
                                                <Star className="mr-0.5 h-3 w-3" />
                                                {project.stats.stars}
                                            </span>
                                        )}
                                        {project.stats?.pushedAt && <span>最近推送 {project.stats.pushedAt}</span>}
                                    </div>
                                </a>
                            ))}
                        </div>
                    </Chapter>

                    <Chapter index="03" title="我在记录什么">
                        <p className="max-w-2xl text-base leading-relaxed text-white/60">
                            多数是 AI 协助整理的技术笔记 —— 一边查一边写,顺手把链接和结论留下来。
                            它们不是教程,更像是我的草稿本。下面这些数字是实时的,不是我写死的。
                        </p>

                        <div className="mt-8 grid gap-6 sm:grid-cols-2">
                            <div>
                                <h3 className="mb-3 text-xs font-medium uppercase tracking-widest text-white/35">
                                    按分类
                                </h3>
                                <ul className="space-y-2">
                                    {categories.map((item) => (
                                        <li key={item.name} className="flex items-center gap-3 text-sm">
                                            <span className="w-20 shrink-0 text-white/55">{item.name}</span>
                                            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                                                <span
                                                    className="block h-full rounded-full bg-emerald-400/70"
                                                    style={{ width: `${(item.count / maxCategory) * 100}%` }}
                                                />
                                            </span>
                                            <span className="w-6 text-right font-mono text-xs text-white/35">
                                                {item.count}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div>
                                <h3 className="mb-3 text-xs font-medium uppercase tracking-widest text-white/35">
                                    常出现的主题
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {topTags.map((item) => (
                                        <Link
                                            key={item.tag}
                                            href={`/tags/${encodeURIComponent(item.tag)}/`}
                                            prefetch={false}
                                            className="glass-soft px-2.5 py-1 text-xs text-white/60 transition-colors hover:text-white"
                                            style={{ opacity: 0.55 + (item.count / maxTag) * 0.45 }}
                                        >
                                            {item.tag}
                                            <span className="ml-1 text-white/30">{item.count}</span>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="mt-8">
                            <h3 className="mb-3 text-xs font-medium uppercase tracking-widest text-white/35">
                                最近记下的
                            </h3>
                            <ul className="divide-y divide-white/10">
                                {recent.map((post) => (
                                    <li key={post.slug}>
                                        <Link
                                            href={`/blog/${post.slug}/`}
                                            prefetch={false}
                                            className="group flex items-baseline justify-between gap-4 py-3"
                                        >
                                            <span className="text-sm text-white/75 transition-colors group-hover:text-emerald-300">
                                                {post.title}
                                            </span>
                                            <span className="shrink-0 font-mono text-xs text-white/30">
                                                {post.date}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </Chapter>

                    <Chapter index="04" title="我为什么记录">
                        {/* TODO(river):这一段现在是我代写的草稿,请换成你自己的话(30–50 字即可) */}
                        <blockquote className="glass max-w-2xl p-6 text-lg leading-relaxed text-white/80">
                            因为不记就忘了。而且写下来的时候才会发现自己其实没懂 ——
                            记完、用过一次,才算真的会了。
                        </blockquote>
                    </Chapter>

                    <Chapter index="05" title="怎么找我">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <a
                                href="https://github.com/HeShen-1"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="glass-soft group flex items-center gap-3 p-4 transition-transform duration-200 hover:-translate-y-0.5"
                            >
                                <Github className="h-5 w-5 text-white/60" />
                                <span className="min-w-0">
                                    <span className="block text-sm text-white/85">GitHub</span>
                                    <span className="block truncate text-xs text-white/40">@HeShen-1</span>
                                </span>
                                <ArrowRight className="ml-auto h-4 w-4 text-white/25 transition-transform group-hover:translate-x-0.5" />
                            </a>
                            <a
                                href={`mailto:${CONTACT_EMAIL}`}
                                className="glass-soft group flex items-center gap-3 p-4 transition-transform duration-200 hover:-translate-y-0.5"
                            >
                                <Mail className="h-5 w-5 text-white/60" />
                                <span className="min-w-0">
                                    <span className="block text-sm text-white/85">邮箱</span>
                                    <span className="block truncate text-xs text-white/40">{CONTACT_EMAIL}</span>
                                </span>
                                <ArrowRight className="ml-auto h-4 w-4 text-white/25 transition-transform group-hover:translate-x-0.5" />
                            </a>
                            <Link
                                href="/blog"
                                prefetch={false}
                                className="glass-soft group flex items-center gap-3 p-4 transition-transform duration-200 hover:-translate-y-0.5"
                            >
                                <BookOpen className="h-5 w-5 text-white/60" />
                                <span className="min-w-0">
                                    <span className="block text-sm text-white/85">全部记录</span>
                                    <span className="block text-xs text-white/40">{stats.postCount} 条</span>
                                </span>
                                <ArrowRight className="ml-auto h-4 w-4 text-white/25 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                            <a
                                href={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/rss.xml`}
                                className="glass-soft group flex items-center gap-3 p-4 transition-transform duration-200 hover:-translate-y-0.5"
                            >
                                <Rss className="h-5 w-5 text-white/60" />
                                <span className="min-w-0">
                                    <span className="block text-sm text-white/85">RSS</span>
                                    <span className="block truncate text-xs text-white/40">/rss.xml</span>
                                </span>
                                <ArrowRight className="ml-auto h-4 w-4 text-white/25 transition-transform group-hover:translate-x-0.5" />
                            </a>
                        </div>
                    </Chapter>
                </div>
            </div>
        </PageWrapper>
    )
}
