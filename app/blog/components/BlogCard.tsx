import { motion } from 'framer-motion'
import { Calendar, Clock, Eye, Heart, MessageCircle, User, Tag } from 'lucide-react'
import Link from 'next/link'
import { BlogPost } from '../../types/blog'

interface BlogCardProps {
    /** 博客文章数据 */
    post: BlogPost
    /** 动画延迟时间 */
    delay?: number
    /** 基础路径 */
    basePath?: string
}

/**
 * 博客文章卡片组件
 * 用于在博客列表中展示单篇文章的基本信息
 */
export default function BlogCard({ post, delay = 0, basePath = '' }: BlogCardProps) {
    /**
     * 格式化日期显示
     * @param dateString 日期字符串
     * @returns 格式化后的日期字符串
     */
    const formatDate = (dateString: string): string => {
        const date = new Date(dateString)
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    /**
     * 格式化数字显示（大于1000时显示k）
     * @param num 数字
     * @returns 格式化后的字符串
     */
    const formatNumber = (num: number): string => {
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'k'
        }
        return num.toString()
    }

    return (
        <motion.article
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay }}
            whileHover={{ y: -8, scale: 1.02 }}
            className="group bg-white/10 dark:bg-black/20 backdrop-blur-md rounded-2xl overflow-hidden border border-white/20 hover:border-white/40 transition-all duration-300 shadow-lg hover:shadow-2xl"
        >
            {/* 文章封面图片 */}
            <div className="relative h-48 overflow-hidden">
                {post.coverImage ? (
                    <img
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                        <div className="text-6xl text-white/30">📝</div>
                    </div>
                )}

                {/* 特色文章标识 */}
                {post.featured && (
                    <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-sm font-medium rounded-full shadow-lg">
                            ⭐ 特色
                        </span>
                    </div>
                )}

                {/* 文章分类标签 */}
                {post.category && (
                    <div className="absolute top-4 right-4">
                        <span className="px-3 py-1 bg-black/30 backdrop-blur-sm text-white text-sm rounded-full border border-white/20">
                            {post.category}
                        </span>
                    </div>
                )}

                {/* 悬停时的阅读按钮 */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <Link
                        href={`/blog/${post.id}`}
                        className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-full border border-white/30 hover:bg-white/30 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0"
                    >
                        阅读文章 →
                    </Link>
                </div>
            </div>

            {/* 文章内容区域 */}
            <div className="p-6 space-y-4">
                {/* 文章标题 */}
                <Link href={`/blog/${post.id}`}>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300 line-clamp-2 cursor-pointer">
                        {post.title}
                    </h2>
                </Link>

                {/* 文章摘要 */}
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed line-clamp-3">
                    {post.excerpt}
                </p>

                {/* 文章标签 */}
                <div className="flex flex-wrap gap-2">
                    {post.tags.slice(0, 3).map((tag, index) => (
                        <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 bg-blue-100/20 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs rounded-md border border-blue-200/30 dark:border-blue-700/30"
                        >
                            <Tag size={12} className="mr-1" />
                            {tag}
                        </span>
                    ))}
                    {post.tags.length > 3 && (
                        <span className="inline-flex items-center px-2 py-1 bg-gray-100/20 dark:bg-gray-800/20 text-gray-600 dark:text-gray-400 text-xs rounded-md">
                            +{post.tags.length - 3}
                        </span>
                    )}
                </div>

                {/* 文章元信息 */}
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-200/20 dark:border-gray-700/20">
                    {/* 左侧：作者和发布时间 */}
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                            <div className="w-6 h-6 rounded-full overflow-hidden">
                                {post.author.avatar ? (
                                    <img
                                        src={basePath + post.author.avatar}
                                        alt={post.author.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                                        <User size={12} className="text-white" />
                                    </div>
                                )}
                            </div>
                            <span className="font-medium">{post.author.name}</span>
                        </div>

                        <div className="flex items-center space-x-1">
                            <Calendar size={14} />
                            <span>{formatDate(post.publishDate)}</span>
                        </div>
                    </div>

                    {/* 右侧：统计信息 */}
                    <div className="flex items-center space-x-3">
                        {/* 阅读时长 */}
                        {post.readTime && (
                            <div className="flex items-center space-x-1">
                                <Clock size={14} />
                                <span>{post.readTime}分钟</span>
                            </div>
                        )}

                        {/* 浏览量 */}
                        <div className="flex items-center space-x-1">
                            <Eye size={14} />
                            <span>{formatNumber(post.viewCount)}</span>
                        </div>

                        {/* 点赞数 */}
                        {post.likeCount && (
                            <div className="flex items-center space-x-1">
                                <Heart size={14} />
                                <span>{formatNumber(post.likeCount)}</span>
                            </div>
                        )}

                        {/* 评论数 */}
                        {post.commentCount && (
                            <div className="flex items-center space-x-1">
                                <MessageCircle size={14} />
                                <span>{post.commentCount}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </motion.article>
    )
}
