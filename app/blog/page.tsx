import type { Metadata } from 'next'
import { Rss } from 'lucide-react'
import PageWrapper from '../components/PageWrapper'
import BlogIndex from './components/BlogIndex'
import { getAllPosts } from '../lib/posts'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

export const metadata: Metadata = {
    title: '博客 | River',
    description: '技术记录:AI 应用、后端工程、前端实践。多数由 AI 协助整理。',
}

export default async function BlogPage() {
    const posts = await getAllPosts()
    const categories = [...new Set(posts.map((post) => post.category).filter((c): c is string => Boolean(c)))]

    return (
        <PageWrapper>
            <div className="navbar-safe-area">
                <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
                    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-white sm:text-4xl">博客</h1>
                            <p className="mt-3 text-sm text-white/50">
                                一边学一边记下来的技术记录。多数由 AI 协助整理,难免有疏漏。
                            </p>
                        </div>
                        <a
                            href={`${basePath}/rss.xml`}
                            className="glass-soft inline-flex items-center gap-1.5 px-3.5 py-2 text-xs text-white/70 transition-colors hover:text-emerald-300"
                            title="订阅 RSS Feed"
                        >
                            <Rss className="h-3.5 w-3.5" />
                            <span>RSS 订阅</span>
                        </a>
                    </header>

                    <BlogIndex posts={posts} categories={categories} />
                </div>
            </div>
        </PageWrapper>
    )
}
