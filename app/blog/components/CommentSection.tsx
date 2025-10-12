'use client'

import { motion } from 'framer-motion'
import { useState, useEffect, useCallback, memo } from 'react'
import { Reply, Send, User, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { Comment, getCommentsByBlogId, addComment, deleteComment } from '@/app/utils/commentStorage'
import { getCurrentUserId, isCommentAuthor } from '@/app/utils/userIdentity'

interface CommentSectionProps {
    /** 博客文章ID */
    blogId: string
    /** 基础路径 */
    basePath?: string
}

/**
 * 单个评论项组件
 * 独立出来避免输入框失焦问题
 */
const CommentItem = memo(({ 
    comment, 
    isReply = false,
    basePath = '',
    blogId,
    onReplySubmit,
    onDelete,
    formatCommentTime
}: {
    comment: Comment
    isReply?: boolean
    basePath?: string
    blogId: string
    onReplySubmit: () => void
    onDelete: (commentId: string) => void
    formatCommentTime: (dateString: string) => string
}) => {
    const [showReplyForm, setShowReplyForm] = useState(false)
    const [replyContent, setReplyContent] = useState('')
    const [replyAuthorName, setReplyAuthorName] = useState('')
    const [isDeleting, setIsDeleting] = useState(false)
    
    // 检查是否是评论作者
    const canDelete = isCommentAuthor(comment.author.userId)

    useEffect(() => {
        // 从localStorage读取用户名
        const savedName = localStorage.getItem('blog_author_name')
        if (savedName) {
            setReplyAuthorName(savedName)
        }
    }, [])

    const handleReply = useCallback(() => {
        if (!replyContent.trim()) {
            alert('请输入回复内容')
            return
        }

        const name = replyAuthorName.trim() || '匿名用户'
        const userId = getCurrentUserId()
        localStorage.setItem('blog_author_name', name)
        
        // 添加回复评论
        addComment(blogId, replyContent.trim(), name, userId, comment.id)
        
        setReplyContent('')
        setShowReplyForm(false)
        onReplySubmit()
    }, [replyContent, replyAuthorName, comment.id, blogId, onReplySubmit])

    const handleDelete = useCallback(() => {
        if (isDeleting) return
        
        const confirmed = window.confirm('确定要删除这条评论吗？删除后无法恢复。')
        if (confirmed) {
            setIsDeleting(true)
            onDelete(comment.id)
        }
    }, [comment.id, onDelete, isDeleting])

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`${isReply ? 'ml-8 sm:ml-12' : ''} mb-4`}
        >
            <div className="bg-gray-800/30 backdrop-blur-sm rounded-lg p-4 border border-gray-700/50 hover:border-gray-600/50 transition-colors duration-200">
                <div className="flex items-start space-x-3">
                    {/* 头像 */}
                    <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                            {comment.author.avatar ? (
                                <Image
                                    src={basePath + comment.author.avatar}
                                    alt={comment.author.name}
                                    width={40}
                                    height={40}
                                    className="w-full h-full rounded-full object-cover"
                                    unoptimized
                                />
                            ) : (
                                <User size={20} className="text-white" />
                            )}
                        </div>
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                                <span className="font-medium text-white text-sm sm:text-base">
                                    {comment.author.name}
                                </span>
                                <span className="text-xs sm:text-sm text-gray-400">
                                    {formatCommentTime(comment.createdAt)}
                                </span>
                            </div>
                            
                            {/* 删除按钮 - 仅作者可见 */}
                            {canDelete && (
                                <button
                                    onClick={handleDelete}
                                    disabled={isDeleting}
                                    className="flex items-center space-x-1 text-gray-400 hover:text-red-400 transition-colors duration-200 text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                    title="删除评论"
                                >
                                    <Trash2 size={14} />
                                    <span className="hidden sm:inline">删除</span>
                                </button>
                            )}
                        </div>

                        <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-3 break-words">
                            {comment.content}
                        </p>

                        {/* 评论操作 */}
                        {!isReply && (
                            <div className="flex items-center space-x-4">
                                <button
                                    onClick={() => setShowReplyForm(!showReplyForm)}
                                    className="flex items-center space-x-1 text-gray-400 hover:text-blue-400 transition-colors duration-200 text-xs sm:text-sm"
                                >
                                    <Reply size={14} />
                                    <span>{showReplyForm ? '取消回复' : '回复'}</span>
                                </button>
                            </div>
                        )}

                        {/* 回复表单 */}
                        {showReplyForm && !isReply && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-4 space-y-3"
                            >
                                <input
                                    type="text"
                                    placeholder="输入您的昵称（可选）"
                                    value={replyAuthorName}
                                    onChange={(e) => setReplyAuthorName(e.target.value)}
                                    className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors text-sm"
                                />
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="写下你的回复..."
                                        value={replyContent}
                                        onChange={(e) => setReplyContent(e.target.value)}
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault()
                                                handleReply()
                                            }
                                        }}
                                        className="flex-1 px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors text-sm"
                                        autoFocus
                                    />
                                    <button
                                        onClick={handleReply}
                                        disabled={!replyContent.trim()}
                                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors text-sm flex items-center gap-1"
                                    >
                                        <Send size={14} />
                                        发送
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowReplyForm(false)
                                            setReplyContent('')
                                        }}
                                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                                    >
                                        取消
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>

            {/* 回复列表 */}
            {comment.replies && comment.replies.length > 0 && (
                <div className="mt-4">
                    {comment.replies.map(reply => (
                        <CommentItem 
                            key={reply.id} 
                            comment={reply} 
                            isReply 
                            basePath={basePath}
                            blogId={blogId}
                            onReplySubmit={onReplySubmit}
                            onDelete={onDelete}
                            formatCommentTime={formatCommentTime}
                        />
                    ))}
                </div>
            )}
        </motion.div>
    )
})

CommentItem.displayName = 'CommentItem'

/**
 * 博客评论区组件
 * 支持评论展示、回复、删除等功能
 */
export default function CommentSection({
    blogId,
    basePath = ''
}: CommentSectionProps) {
    const [comments, setComments] = useState<Comment[]>([])
    const [newComment, setNewComment] = useState('')
    const [authorName, setAuthorName] = useState('')

    // 加载评论
    useEffect(() => {
        loadComments()
        
        // 从localStorage读取用户名
        const savedName = localStorage.getItem('blog_author_name')
        if (savedName) {
            setAuthorName(savedName)
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [blogId])

    /**
     * 加载评论列表
     */
    const loadComments = useCallback(() => {
        const blogComments = getCommentsByBlogId(blogId)
        setComments(blogComments)
    }, [blogId])

    /**
     * 格式化评论时间
     */
    const formatCommentTime = useCallback((dateString: string): string => {
        const date = new Date(dateString)
        const now = new Date()
        const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

        if (diffInMinutes < 1) return '刚刚'
        if (diffInMinutes < 60) return `${diffInMinutes}分钟前`
        if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}小时前`
        if (diffInMinutes < 43200) return `${Math.floor(diffInMinutes / 1440)}天前`

        return date.toLocaleDateString('zh-CN')
    }, [])

    /**
     * 提交新评论
     */
    const handleSubmitComment = useCallback(() => {
        if (!newComment.trim()) {
            alert('请输入评论内容')
            return
        }

        const name = authorName.trim() || '匿名用户'
        const userId = getCurrentUserId()
        
        // 保存用户名到localStorage
        localStorage.setItem('blog_author_name', name)

        // 添加评论
        addComment(blogId, newComment.trim(), name, userId)
        
        // 清空输入框并重新加载评论
        setNewComment('')
        loadComments()
    }, [blogId, newComment, authorName, loadComments])

    /**
     * 处理删除评论
     */
    const handleDelete = useCallback((commentId: string) => {
        const success = deleteComment(commentId)
        if (success) {
            loadComments()
        } else {
            alert('删除失败，请稍后重试')
        }
    }, [loadComments])

    return (
        <div className="space-y-6">
            {/* 评论表单 */}
            <div className="bg-gray-800/30 backdrop-blur-sm rounded-lg p-4 sm:p-6 border border-gray-700">
                <h3 className="text-lg font-semibold text-white mb-4">发表评论</h3>
                <div className="space-y-4">
                    <input
                        type="text"
                        placeholder="输入您的昵称（可选，默认为匿名用户）"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors text-sm sm:text-base"
                    />
                    <textarea
                        placeholder="写下你的评论..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none transition-colors text-sm sm:text-base"
                    />
                    <div className="flex justify-end">
                        <button
                            onClick={handleSubmitComment}
                            disabled={!newComment.trim()}
                            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex items-center space-x-2 text-sm sm:text-base"
                        >
                            <Send size={18} />
                            <span>发表评论</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* 评论列表 */}
            <div className="space-y-4">
                {comments.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                        <p className="text-sm sm:text-base">暂无评论，快来发表第一条评论吧！</p>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-white">
                                全部评论 ({comments.length})
                            </h3>
                        </div>
                        {comments.map(comment => (
                            <CommentItem 
                                key={comment.id} 
                                comment={comment}
                                basePath={basePath}
                                blogId={blogId}
                                onReplySubmit={loadComments}
                                onDelete={handleDelete}
                                formatCommentTime={formatCommentTime}
                            />
                        ))}
                    </>
                )}
            </div>
        </div>
    )
}
