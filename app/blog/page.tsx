import type { Metadata } from 'next'
import PageWrapper from '../components/PageWrapper'
import BlogIndex from './components/BlogIndex'
import { getAllPosts } from '../lib/posts'

export const metadata: Metadata = {
    title: '博客 | River',
    description: '技术笔记与原创文章:AI 应用、后端工程、前端实践。',
}

export default async function BlogPage() {
    const posts = await getAllPosts()
    const categories = [...new Set(posts.map((post) => post.category).filter((c): c is string => Boolean(c)))]

    return (
        <PageWrapper>
            <div className="navbar-safe-area">
                <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
                    <header className="mb-8">
                        <h1 className="text-3xl font-bold text-white sm:text-4xl">博客</h1>
                        <p className="mt-3 text-sm text-white/50">
                            笔记是 AI 协助整理的技术资料;文章是我自己写的原创长文。
                        </p>
                    </header>

                    <BlogIndex posts={posts} categories={categories} />
                </div>
            </div>
        </PageWrapper>
    )
}
