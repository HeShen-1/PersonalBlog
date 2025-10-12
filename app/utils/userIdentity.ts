/**
 * 用户身份识别工具
 * 用于识别评论作者，支持删除自己的评论
 */

import { logger } from './logger'

const USER_ID_KEY = 'blog_user_id'

/**
 * 生成唯一的用户ID
 */
function generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * 获取当前用户ID
 * 如果不存在则创建新的
 */
export function getCurrentUserId(): string {
    if (typeof window === 'undefined') return ''
    
    try {
        let userId = localStorage.getItem(USER_ID_KEY)
        
        if (!userId) {
            userId = generateUserId()
            localStorage.setItem(USER_ID_KEY, userId)
        }
        
        return userId
    } catch (error) {
        logger.error('获取用户ID失败:', error)
        return generateUserId()
    }
}

/**
 * 检查是否是评论作者
 */
export function isCommentAuthor(commentAuthorId?: string): boolean {
    if (!commentAuthorId) return false
    const currentUserId = getCurrentUserId()
    return currentUserId === commentAuthorId
}

