/**
 * 博客统计工具函数
 * 用于管理浏览量、点赞等统计数据
 */

import { logger } from './logger'

/**
 * 浏览量统计数据接口
 */
interface ViewStats {
    [blogId: string]: {
        count: number
        lastViewed: string
    }
}

/**
 * 点赞数据接口
 */
interface LikeStats {
    [blogId: string]: {
        count: number
        isLiked: boolean
    }
}

// localStorage 的键名
const VIEW_STATS_KEY = 'blog_view_stats'
const LIKE_STATS_KEY = 'blog_like_stats'

/**
 * 从 localStorage 获取浏览量统计
 */
function getViewStatsFromStorage(): ViewStats {
    if (typeof window === 'undefined') return {}
    
    try {
        const data = localStorage.getItem(VIEW_STATS_KEY)
        return data ? JSON.parse(data) : {}
    } catch (error) {
        logger.error('读取浏览量数据失败:', error)
        return {}
    }
}

/**
 * 保存浏览量统计到 localStorage
 */
function saveViewStatsToStorage(stats: ViewStats): void {
    if (typeof window === 'undefined') return
    
    try {
        localStorage.setItem(VIEW_STATS_KEY, JSON.stringify(stats))
    } catch (error) {
        logger.error('保存浏览量数据失败:', error)
    }
}

/**
 * 从 localStorage 获取点赞统计
 */
function getLikeStatsFromStorage(): LikeStats {
    if (typeof window === 'undefined') return {}
    
    try {
        const data = localStorage.getItem(LIKE_STATS_KEY)
        return data ? JSON.parse(data) : {}
    } catch (error) {
        logger.error('读取点赞数据失败:', error)
        return {}
    }
}

/**
 * 保存点赞统计到 localStorage
 */
function saveLikeStatsToStorage(stats: LikeStats): void {
    if (typeof window === 'undefined') return
    
    try {
        localStorage.setItem(LIKE_STATS_KEY, JSON.stringify(stats))
    } catch (error) {
        logger.error('保存点赞数据失败:', error)
    }
}

/**
 * 增加文章浏览量
 * @param blogId 文章ID
 * @returns 当前浏览量
 */
export function incrementViewCount(blogId: string): number {
    const stats = getViewStatsFromStorage()
    const now = new Date().toISOString()
    
    // 检查是否已经浏览过（24小时内不重复计数）
    if (stats[blogId]) {
        const lastViewed = new Date(stats[blogId].lastViewed)
        const hoursSinceLastView = (Date.now() - lastViewed.getTime()) / (1000 * 60 * 60)
        
        // 如果距离上次浏览超过24小时，则增加计数
        if (hoursSinceLastView >= 24) {
            stats[blogId].count += 1
            stats[blogId].lastViewed = now
        }
    } else {
        // 首次浏览
        stats[blogId] = {
            count: 1,
            lastViewed: now
        }
    }
    
    saveViewStatsToStorage(stats)
    return stats[blogId].count
}

/**
 * 获取文章浏览量
 * @param blogId 文章ID
 * @param initialCount 初始浏览量（来自数据库）
 * @returns 当前浏览量
 */
export function getViewCount(blogId: string, initialCount: number = 0): number {
    const stats = getViewStatsFromStorage()
    const localCount = stats[blogId]?.count || 0
    return initialCount + localCount
}

/**
 * 切换文章点赞状态
 * @param blogId 文章ID
 * @param initialCount 初始点赞数（来自数据库）
 * @returns { count: 当前点赞数, isLiked: 是否已点赞 }
 */
export function toggleLike(blogId: string, initialCount: number = 0): { count: number; isLiked: boolean } {
    const stats = getLikeStatsFromStorage()
    
    if (!stats[blogId]) {
        // 首次点赞
        stats[blogId] = {
            count: 1,
            isLiked: true
        }
    } else {
        // 切换点赞状态
        stats[blogId].isLiked = !stats[blogId].isLiked
        stats[blogId].count = stats[blogId].isLiked 
            ? stats[blogId].count + 1 
            : Math.max(0, stats[blogId].count - 1)
    }
    
    saveLikeStatsToStorage(stats)
    
    return {
        count: initialCount + stats[blogId].count,
        isLiked: stats[blogId].isLiked
    }
}

/**
 * 获取文章点赞信息
 * @param blogId 文章ID
 * @param initialCount 初始点赞数（来自数据库）
 * @returns { count: 当前点赞数, isLiked: 是否已点赞 }
 */
export function getLikeStatus(blogId: string, initialCount: number = 0): { count: number; isLiked: boolean } {
    const stats = getLikeStatsFromStorage()
    const localStats = stats[blogId]
    
    if (!localStats) {
        return {
            count: initialCount,
            isLiked: false
        }
    }
    
    return {
        count: initialCount + localStats.count,
        isLiked: localStats.isLiked
    }
}

/**
 * 清除所有统计数据（用于测试或重置）
 */
export function clearAllStats(): void {
    if (typeof window === 'undefined') return
    
    try {
        localStorage.removeItem(VIEW_STATS_KEY)
        localStorage.removeItem(LIKE_STATS_KEY)
        logger.log('统计数据已清除')
    } catch (error) {
        logger.error('清除统计数据失败:', error)
    }
}

