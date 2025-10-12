/**
 * 评论存储和管理工具函数
 * 使用 localStorage 实现评论数据的持久化
 */

import { logger } from './logger'

/**
 * 评论接口定义
 */
export interface Comment {
    id: string
    blogId: string
    content: string
    author: {
        name: string
        avatar?: string
        userId?: string  // 用户唯一标识，用于识别评论作者
    }
    createdAt: string
    parentId?: string  // 父评论ID，用于回复功能
    replies?: Comment[]
}

// localStorage 键名
const COMMENTS_KEY = 'blog_comments'

/**
 * 从 localStorage 获取所有评论
 */
function getAllCommentsFromStorage(): Comment[] {
    if (typeof window === 'undefined') return []
    
    try {
        const data = localStorage.getItem(COMMENTS_KEY)
        return data ? JSON.parse(data) : []
    } catch (error) {
        logger.error('读取评论数据失败:', error)
        return []
    }
}

/**
 * 保存所有评论到 localStorage
 */
function saveAllCommentsToStorage(comments: Comment[]): void {
    if (typeof window === 'undefined') return
    
    try {
        localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments))
    } catch (error) {
        logger.error('保存评论数据失败:', error)
    }
}

/**
 * 获取指定博客的所有评论
 * @param blogId 博客文章ID
 * @returns 评论列表（包含回复）
 */
export function getCommentsByBlogId(blogId: string): Comment[] {
    const allComments = getAllCommentsFromStorage()
    const blogComments = allComments.filter(c => c.blogId === blogId && !c.parentId)
    
    // 为每个评论添加回复
    return blogComments.map(comment => ({
        ...comment,
        replies: allComments.filter(c => c.parentId === comment.id)
    }))
}

/**
 * 添加新评论
 * @param blogId 博客文章ID
 * @param content 评论内容
 * @param authorName 作者名称
 * @param userId 用户ID
 * @param parentId 父评论ID（可选，用于回复）
 * @returns 新创建的评论对象
 */
export function addComment(
    blogId: string,
    content: string,
    authorName: string,
    userId: string,
    parentId?: string
): Comment {
    const allComments = getAllCommentsFromStorage()
    
    const newComment: Comment = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        blogId,
        content,
        author: {
            name: authorName || '匿名用户',
            userId
        },
        createdAt: new Date().toISOString(),
        ...(parentId ? { parentId } : {})
    }
    
    allComments.push(newComment)
    saveAllCommentsToStorage(allComments)
    
    return newComment
}

/**
 * 删除评论
 * @param commentId 评论ID
 * @returns 是否删除成功
 */
export function deleteComment(commentId: string): boolean {
    const allComments = getAllCommentsFromStorage()
    const filteredComments = allComments.filter(c => c.id !== commentId && c.parentId !== commentId)
    
    if (filteredComments.length === allComments.length) {
        return false // 未找到要删除的评论
    }
    
    saveAllCommentsToStorage(filteredComments)
    return true
}

/**
 * 获取评论总数（包括回复）
 * @param blogId 博客文章ID
 * @returns 评论总数
 */
export function getCommentCount(blogId: string): number {
    const allComments = getAllCommentsFromStorage()
    return allComments.filter(c => c.blogId === blogId).length
}

/**
 * 清除所有评论（用于测试或重置）
 */
export function clearAllComments(): void {
    if (typeof window === 'undefined') return
    
    try {
        localStorage.removeItem(COMMENTS_KEY)
        logger.log('所有评论已清除')
    } catch (error) {
        logger.error('清除评论数据失败:', error)
    }
}

