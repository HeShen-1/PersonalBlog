import Link from 'next/link'
import { Tag } from 'lucide-react'
import type { PostMeta } from '../../types/post'

interface BlogListProps {
    posts: PostMeta[]
}

/**
 * 文章列表(列表页按年分组后调用)
 */
export default function BlogList({ posts }: BlogListProps) {
    return (
        <div className="grid gap-4">
            {posts.map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}/`} prefetch={false} className="cv-auto group block">
                    <article className="glass-soft rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-white/40">
                            <time dateTime={post.date}>{post.date}</time>
                            <span aria-hidden>·</span>
                            <span>{post.readingTime} 分钟</span>
                            {post.type === 'post' ? (
                                <span className="rounded-full border border-emerald-300/30 bg-emerald-400/15 px-2 py-0.5 text-emerald-200/90">
                                    原创
                                </span>
                            ) : (
                                <span className="rounded-full border border-amber-300/25 bg-amber-300/10 px-2 py-0.5 text-amber-200/75">
                                    AI 笔记
                                </span>
                            )}
                            {post.category && (
                                <span className="rounded-full bg-white/10 px-2 py-0.5 text-white/60">{post.category}</span>
                            )}
                        </div>

                        <h3 className="mt-3 text-lg font-semibold text-white transition-colors group-hover:text-emerald-300">
                            {post.title}
                        </h3>

                        {post.description && (
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/60">{post.description}</p>
                        )}

                        {post.tags.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2 text-xs text-white/40">
                                {post.tags.slice(0, 3).map((tag) => (
                                    <span key={tag} className="flex items-center gap-1 rounded bg-white/5 px-2 py-1">
                                        <Tag className="h-3 w-3" />
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </article>
                </Link>
            ))}
        </div>
    )
}
