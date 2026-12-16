import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, CalendarDays, Clock } from 'lucide-react'
import PageWrapper from '../../components/PageWrapper'
import ArticleToc from '../components/ArticleToc'
import CodeBlockCopy from '../components/CodeBlockCopy'
import GiscusComments from '../components/GiscusComments'
import MermaidRenderer from '../components/MermaidRenderer'
import { getAllPosts, getAdjacentPosts, getIndexedTags, getPost, siteUrl } from '../../lib/posts'
import { renderMarkdown } from '../../lib/markdown'

interface BlogDetailPageProps {
    params: { slug: string }
}

export const dynamicParams = false

export function generateStaticParams() {
    return getAllPosts().then((posts) => posts.map((post) => ({ slug: post.slug })))
}

export async function generateMetadata({ params }: BlogDetailPageProps): Promise<Metadata> {
    const post = await getPost(params.slug)
    if (!post) return { title: '文章未找到 | River' }

    const url = `${siteUrl()}/blog/${post.slug}/`
    return {
        title: `${post.title} | River`,
        description: post.description,
        keywords: post.tags,
        alternates: { canonical: url },
        openGraph: {
            type: 'article',
            title: post.title,
            description: post.description,
            url,
            publishedTime: post.date,
            modifiedTime: post.updated ?? post.date,
            tags: post.tags,
            ...(post.cover ? { images: [{ url: post.cover }] } : {}),
        },
        twitter: {
            card: 'summary_large_image',
            title: post.title,
            description: post.description,
            ...(post.cover ? { images: [post.cover] } : {}),
        },
    }
}

function formatDate(iso: string): string {
    const [year, month, day] = iso.split('-')
    if (!year || !month || !day) return iso
    return `${year} 年 ${Number(month)} 月 ${Number(day)} 日`
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
    const post = await getPost(params.slug)
    if (!post) notFound()

    const [{ html, toc }, { newer, older }, indexedTags] = await Promise.all([
        renderMarkdown(post.content),
        getAdjacentPosts(post.slug),
        getIndexedTags(),
    ])
    const linkableTags = new Set(indexedTags.map((entry) => entry.tag))

    return (
        <PageWrapper>
            <div className="navbar-safe-area">
                <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
                    <Link
                        href="/blog"
                        prefetch={false}
                        className="inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        返回博客
                    </Link>

                    <header className="mt-8 max-w-3xl">
                        <h1 className="text-3xl font-bold leading-tight text-white sm:text-4xl">{post.title}</h1>

                        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/50">
                            <span className="inline-flex items-center gap-1.5">
                                <CalendarDays className="h-4 w-4" />
                                <time dateTime={post.date}>{formatDate(post.date)}</time>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-4 w-4" />
                                约 {post.readingTime} 分钟
                            </span>
                            {post.category && (
                                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-white/60">
                                    {post.category}
                                </span>
                            )}
                        </div>

                        {post.tags.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                {post.tags.map((tag) =>
                                    linkableTags.has(tag) ? (
                                        <Link
                                            key={tag}
                                            href={`/tags/${encodeURIComponent(tag)}/`}
                                            prefetch={false}
                                            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-white/50 transition-colors hover:border-white/25 hover:text-white/80"
                                        >
                                            #{tag}
                                        </Link>
                                    ) : (
                                        <span
                                            key={tag}
                                            className="rounded-full border border-white/5 bg-white/[0.03] px-2.5 py-0.5 text-xs text-white/35"
                                        >
                                            #{tag}
                                        </span>
                                    )
                                )}
                            </div>
                        )}

                        {post.type === 'note' && (
                            <p className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-sm leading-relaxed text-amber-100/80">
                                本文由 AI 协助整理,未经逐篇实测验证。请以官方文档为准。
                            </p>
                        )}
                    </header>

                    {/* 移动端目录 */}
                    {toc.length > 2 && (
                        <details className="glass mt-8 px-4 py-3 lg:hidden">
                            <summary className="cursor-pointer text-sm text-white/60">目录</summary>
                            <ul className="mt-3 space-y-2 border-l border-white/10 pl-4 text-sm">
                                {toc.map((item) => (
                                    <li key={item.id} className={item.level === 3 ? 'pl-3' : undefined}>
                                        <a href={`#${item.id}`} className="text-white/50 hover:text-white">
                                            {item.text}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </details>
                    )}

                    <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_15rem]">
                        <article
                            className="article-body prose prose-invert max-w-none"
                            dangerouslySetInnerHTML={{ __html: html }}
                        />
                        <aside className="hidden lg:block">
                            <ArticleToc toc={toc} />
                        </aside>
                    </div>

                    {/* 上一篇 / 下一篇 */}
                    {(older || newer) && (
                        <nav className="mt-16 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
                            {older ? (
                                <Link
                                    href={`/blog/${older.slug}/`}
                                    prefetch={false}
                                    className="glass-soft group p-4"
                                >
                                    <span className="flex items-center gap-1.5 text-xs text-white/40">
                                        <ArrowLeft className="h-3.5 w-3.5" />
                                        上一篇
                                    </span>
                                    <p className="mt-1.5 line-clamp-2 text-sm font-medium text-white/80 group-hover:text-white">
                                        {older.title}
                                    </p>
                                </Link>
                            ) : (
                                <span />
                            )}
                            {newer && (
                                <Link
                                    href={`/blog/${newer.slug}/`}
                                    prefetch={false}
                                    className="glass-soft group p-4 text-right sm:col-start-2"
                                >
                                    <span className="flex items-center justify-end gap-1.5 text-xs text-white/40">
                                        下一篇
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </span>
                                    <p className="mt-1.5 line-clamp-2 text-sm font-medium text-white/80 group-hover:text-white">
                                        {newer.title}
                                    </p>
                                </Link>
                            )}
                        </nav>
                    )}

                    <GiscusComments />
                    <CodeBlockCopy />
                    {post.hasMermaid && <MermaidRenderer />}
                </div>
            </div>
        </PageWrapper>
    )
}
