import { motion } from 'framer-motion'
import Link from 'next/link'
import { Calendar, Tag, ArrowRight } from 'lucide-react'
import { BlogPost } from '../../types/blog'

interface BlogListProps {
    blogs: BlogPost[]
}

/**
 * 博客列表组件
 * 展示博客文章卡片列表
 */
export default function BlogList({ blogs }: BlogListProps) {
    return (
        <div className="space-y-6">
            {/* 博客文章列表 */}
            <div className="grid grid-cols-1 gap-6">
                {blogs.map((blog, index) => (
                    <Link
                        key={blog.id}
                        href={`/blog/${blog.slug}`}
                        prefetch={false}
                        className="block"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className="cursor-pointer"
                        >
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-700 hover:border-gray-600 transition-all duration-300 hover:transform hover:scale-[1.02] group">
                                {/* 文章标题 */}
                                <h2 className="text-lg sm:text-xl font-semibold text-white mb-3 group-hover:text-blue-400 transition-colors">
                                    {blog.title}
                                </h2>

                                {/* 文章摘要 */}
                                <p className="text-gray-400 text-sm sm:text-base leading-relaxed mb-4">
                                    {blog.excerpt}
                                </p>

                                {/* 文章信息 */}
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                                    {/* 左侧信息 */}
                                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500">
                                        {/* 发布日期 */}
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                                            {blog.publishDate}
                                        </span>


                                        {/* 分类 */}
                                        {blog.category && (
                                            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs">
                                                {blog.category}
                                            </span>
                                        )}
                                    </div>

                                    {/* 右侧标签和阅读更多 */}
                                    <div className="flex items-center justify-between sm:justify-end gap-3">
                                        {/* 标签 */}
                                        <div className="flex flex-wrap gap-1 sm:gap-2">
                                            {blog.tags.slice(0, 2).map(tag => (
                                                <span
                                                    key={tag}
                                                    className="flex items-center gap-1 px-2 py-1 bg-gray-700/50 text-gray-300 rounded text-xs"
                                                >
                                                    <Tag className="w-3 h-3" />
                                                    {tag}
                                                </span>
                                            ))}
                                            {blog.tags.length > 2 && (
                                                <span className="text-xs text-gray-500">
                                                    +{blog.tags.length - 2}
                                                </span>
                                            )}
                                        </div>

                                        {/* 阅读更多 */}
                                        <span className="flex items-center gap-1 text-blue-400 group-hover:text-blue-300 transition-colors text-sm">
                                            阅读更多
                                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </Link>
                ))}
            </div>

            {/* 空状态 */}
            {blogs.length === 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                >
                    <div className="text-6xl mb-4">📝</div>
                    <h3 className="text-xl font-semibold text-gray-400 mb-2">暂无博客文章</h3>
                    <p className="text-gray-500">精彩内容正在路上...</p>
                </motion.div>
            )}
        </div>
    )
}
