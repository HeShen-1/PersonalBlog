import { motion } from 'framer-motion'
import { useState } from 'react'
import { Heart, MessageCircle, Reply, Send, User } from 'lucide-react'

interface Comment {
    id: string
    content: string
    author: {
        name: string
        avatar?: string
    }
    createdAt: string
    likeCount: number
    replies?: Comment[]
}

interface CommentSectionProps {
    /** 评论列表 */
    comments: Comment[]
    /** 基础路径 */
    basePath?: string
    /** 是否显示评论功能 */
    showCommentForm?: boolean
}

/**
 * 博客评论区组件
 * 支持评论展示、回复、点赞等功能（静态展示版本）
 */
export default function CommentSection({
    comments = [],
    basePath = '',
    showCommentForm = true
}: CommentSectionProps) {
    const [newComment, setNewComment] = useState('')
    const [replyToId, setReplyToId] = useState<string | null>(null)
    const [replyContent, setReplyContent] = useState('')

    /**
     * 格式化评论时间
     */
    const formatCommentTime = (dateString: string): string => {
        const date = new Date(dateString)
        const now = new Date()
        const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

        if (diffInMinutes < 1) return '刚刚'
        if (diffInMinutes < 60) return `${diffInMinutes}分钟前`
        if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}小时前`
        if (diffInMinutes < 43200) return `${Math.floor(diffInMinutes / 1440)}天前`

        return date.toLocaleDateString('zh-CN')
    }

    /**
     * 模拟评论数据（用于演示）
     */
    const mockComments: Comment[] = [
        {
            id: '1',
            content: '这篇文章写得真好！对React 18的新特性解释得很清楚，特别是并发渲染的部分让我受益匪浅。',
            author: {
                name: '前端小王'
            },
            createdAt: '2024-01-15T10:30:00Z',
            likeCount: 12,
            replies: [
                {
                    id: '1-1',
                    content: '同感！作者对技术的理解很深入，期待更多这样的高质量文章。',
                    author: {
                        name: 'React爱好者'
                    },
                    createdAt: '2024-01-15T11:00:00Z',
                    likeCount: 3
                }
            ]
        },
        {
            id: '2',
            content: '想请教一下，在实际项目中使用并发渲染需要注意哪些问题？有没有什么最佳实践？',
            author: {
                name: '学习中的开发者'
            },
            createdAt: '2024-01-15T14:20:00Z',
            likeCount: 8
        },
        {
            id: '3',
            content: '文章中提到的自动批处理确实很有用，我在项目中尝试了一下，性能提升很明显！感谢分享。',
            author: {
                name: 'Vue转React'
            },
            createdAt: '2024-01-15T16:45:00Z',
            likeCount: 15
        }
    ]

    const displayComments = comments.length > 0 ? comments : mockComments

    /**
     * 单个评论组件
     */
    const CommentItem = ({ comment, isReply = false }: { comment: Comment, isReply?: boolean }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`${isReply ? 'ml-12 pl-4 border-l-2 border-blue-500/20' : ''}`}
        >
            <div className="bg-white/5 dark:bg-black/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                <div className="flex items-start space-x-3">
                    {/* 用户头像 */}
                    <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                        {comment.author.avatar ? (
                            <img
                                src={basePath + comment.author.avatar}
                                alt={comment.author.name}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                                <User size={16} className="text-white" />
                            </div>
                        )}
                    </div>

                    {/* 评论内容 */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                            <span className="font-medium text-gray-900 dark:text-white">
                                {comment.author.name}
                            </span>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                {formatCommentTime(comment.createdAt)}
                            </span>
                        </div>

                        <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-3">
                            {comment.content}
                        </p>

                        {/* 评论操作 */}
                        <div className="flex items-center space-x-4">
                            <button className="flex items-center space-x-1 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors duration-200">
                                <Heart size={14} />
                                <span className="text-xs">{comment.likeCount}</span>
                            </button>

                            {!isReply && (
                                <button
                                    onClick={() => setReplyToId(comment.id)}
                                    className="flex items-center space-x-1 text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-colors duration-200"
                                >
                                    <Reply size={14} />
                                    <span className="text-xs">回复</span>
                                </button>
                            )}
                        </div>

                        {/* 回复表单 */}
                        {replyToId === comment.id && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="mt-3 pt-3 border-t border-white/10"
                            >
                                <div className="flex space-x-3">
                                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                                        <User size={12} className="text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <textarea
                                            value={replyContent}
                                            onChange={(e) => setReplyContent(e.target.value)}
                                            placeholder={`回复 @${comment.author.name}...`}
                                            className="w-full p-3 bg-white/10 dark:bg-black/20 border border-white/20 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
                                            rows={2}
                                        />
                                        <div className="flex justify-end space-x-2 mt-2">
                                            <button
                                                onClick={() => {
                                                    setReplyToId(null)
                                                    setReplyContent('')
                                                }}
                                                className="px-3 py-1 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                                            >
                                                取消
                                            </button>
                                            <button className="px-4 py-1 bg-blue-500/20 text-blue-400 text-sm rounded-lg hover:bg-blue-500/30 transition-colors">
                                                回复
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>

            {/* 回复列表 */}
            {comment.replies && comment.replies.length > 0 && (
                <div className="mt-4 space-y-3">
                    {comment.replies.map(reply => (
                        <CommentItem key={reply.id} comment={reply} isReply={true} />
                    ))}
                </div>
            )}
        </motion.div>
    )

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/10 dark:bg-black/20 backdrop-blur-md rounded-2xl p-6 border border-white/20"
        >
            {/* 评论区标题 */}
            <div className="flex items-center space-x-2 mb-6">
                <MessageCircle size={24} className="text-blue-400" />
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    评论 ({displayComments.length})
                </h3>
            </div>

            {/* 发表评论表单 */}
            {showCommentForm && (
                <div className="mb-8">
                    <div className="flex space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                            <User size={20} className="text-white" />
                        </div>
                        <div className="flex-1">
                            <textarea
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="分享你的想法..."
                                className="w-full p-4 bg-white/10 dark:bg-black/20 border border-white/20 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
                                rows={3}
                            />
                            <div className="flex justify-end mt-3">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="flex items-center space-x-2 px-6 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-xl transition-all duration-300 border border-blue-500/30"
                                >
                                    <Send size={16} />
                                    <span>发表评论</span>
                                </motion.button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 评论列表 */}
            <div className="space-y-6">
                {displayComments.length > 0 ? (
                    displayComments.map((comment, index) => (
                        <motion.div
                            key={comment.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <CommentItem comment={comment} />
                        </motion.div>
                    ))
                ) : (
                    <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                        <MessageCircle size={48} className="mx-auto mb-4 opacity-50" />
                        <p className="text-lg font-medium mb-2">还没有评论</p>
                        <p className="text-sm">成为第一个发表评论的人吧！</p>
                    </div>
                )}
            </div>
        </motion.div>
    )
}
