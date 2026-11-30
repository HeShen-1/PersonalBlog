import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import PageWrapper from '../../components/PageWrapper'
import BlogList from '../../blog/components/BlogList'
import { getIndexedTags, getPostsByTag } from '../../lib/posts'

interface TagPageProps {
    params: { tag: string }
}

export const dynamicParams = false

export async function generateStaticParams() {
    const tags = await getIndexedTags()
    return tags.map(({ tag }) => ({ tag: encodeURIComponent(tag) }))
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
    const tag = decodeURIComponent(params.tag)
    return {
        title: `#${tag} | River`,
        description: `标签 ${tag} 下的全部笔记与文章`,
    }
}

export default async function TagPage({ params }: TagPageProps) {
    const tag = decodeURIComponent(params.tag)
    const posts = await getPostsByTag(tag)

    return (
        <PageWrapper>
            <div className="navbar-safe-area">
                <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
                    <Link
                        href="/blog"
                        prefetch={false}
                        className="inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        返回博客
                    </Link>

                    <header className="mb-8 mt-8">
                        <h1 className="text-3xl font-bold text-white sm:text-4xl">#{tag}</h1>
                        <p className="mt-3 text-sm text-white/50">共 {posts.length} 篇</p>
                    </header>

                    <BlogList posts={posts} />
                </div>
            </div>
        </PageWrapper>
    )
}
