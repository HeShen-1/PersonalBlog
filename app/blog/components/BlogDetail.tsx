import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, Clock, Tag, User } from 'lucide-react'
import { BlogPost } from '../../types/blog'

interface BlogDetailProps {
    blog: BlogPost
    onBack: () => void
}

/**
 * 博客详情组件
 * 展示单篇博客文章的详细内容
 */
export default function BlogDetail({ blog, onBack }: BlogDetailProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 border border-gray-700"
        >
            {/* 返回按钮 */}
            <button
                onClick={onBack}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
            >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-sm sm:text-base">返回文章列表</span>
            </button>

            {/* 文章标题 */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4 leading-tight">
                {blog.title}
            </h1>

            {/* 文章元信息 */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mb-6 pb-6 border-b border-gray-700">
                {/* 左侧信息 */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                    <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {blog.publishDate}
                    </span>
                    <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {blog.readTime}
                    </span>
                    <span className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        River
                    </span>
                </div>

                {/* 分类标签 */}
                {blog.category && (
                    <div className="flex items-center">
                        <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm">
                            {blog.category}
                        </span>
                    </div>
                )}
            </div>

            {/* 文章摘要 */}
            <div className="mb-8">
                <p className="text-lg text-gray-300 leading-relaxed">
                    {blog.excerpt}
                </p>
            </div>

            {/* 文章内容 */}
            <div className="prose prose-lg prose-invert max-w-none mb-8">
                <div className="text-gray-300 leading-relaxed space-y-4">
                    {/* 这里应该是渲染Markdown内容，目前显示占位内容 */}
                    <p>
                        这里是文章的详细内容区域。在实际项目中，您可以集成Markdown渲染器（如react-markdown）
                        来显示博客文章的完整内容。
                    </p>
                    <p>
                        文章内容支持各种格式：
                    </p>
                    <ul>
                        <li>标题和段落</li>
                        <li>代码块和行内代码</li>
                        <li>图片和链接</li>
                        <li>列表和表格</li>
                    </ul>
                    <p>
                        后续可以根据需要添加更多功能，如评论系统、分享按钮、相关文章推荐等。
                    </p>
                </div>
            </div>

            {/* 文章标签 */}
            <div className="flex flex-wrap gap-2 mb-6">
                {blog.tags.map(tag => (
                    <span
                        key={tag}
                        className="flex items-center gap-1 px-3 py-1 bg-gray-700/50 text-gray-300 rounded-full text-sm hover:bg-gray-600/50 transition-colors cursor-pointer"
                    >
                        <Tag className="w-3 h-3" />
                        {tag}
                    </span>
                ))}
            </div>

            {/* 文章底部 */}
            <div className="pt-6 border-t border-gray-700">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-400">
                        如果您觉得这篇文章有帮助，欢迎分享给更多人。
                    </div>
                    <button
                        onClick={onBack}
                        className="px-4 py-2 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg hover:bg-blue-500/30 transition-colors text-sm"
                    >
                        阅读更多文章
                    </button>
                </div>
            </div>
        </motion.div>
    )
}
