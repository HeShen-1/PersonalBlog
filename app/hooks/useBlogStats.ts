/**
 * 博客统计数据管理 Hook
 * 管理浏览量、点赞等统计功能
 */

import { useState, useEffect, useCallback } from 'react'
import { getViewCount, incrementViewCount, getLikeStatus, toggleLike } from '@/app/utils/blogStats'

/**
 * 浏览量统计 Hook
 * @param blogId 文章ID
 * @param initialCount 初始浏览量
 * @returns 当前浏览量
 */
export function useViewCount(blogId: string, initialCount: number = 0) {
    const [viewCount, setViewCount] = useState<number>(initialCount)
    const [hasIncremented, setHasIncremented] = useState(false)

    useEffect(() => {
        // 获取当前浏览量
        const currentCount = getViewCount(blogId, initialCount)
        setViewCount(currentCount)

        // 只在首次加载时增加浏览量
        if (!hasIncremented) {
            const newCount = incrementViewCount(blogId)
            setViewCount(initialCount + newCount)
            setHasIncremented(true)
        }
    }, [blogId, initialCount, hasIncremented])

    return viewCount
}

/**
 * 点赞功能 Hook
 * @param blogId 文章ID
 * @param initialCount 初始点赞数
 * @returns { likeCount, isLiked, handleToggleLike }
 */
export function useLike(blogId: string, initialCount: number = 0) {
    const [likeCount, setLikeCount] = useState<number>(initialCount)
    const [isLiked, setIsLiked] = useState<boolean>(false)
    const [isAnimating, setIsAnimating] = useState<boolean>(false)

    // 初始化点赞状态
    useEffect(() => {
        const status = getLikeStatus(blogId, initialCount)
        setLikeCount(status.count)
        setIsLiked(status.isLiked)
    }, [blogId, initialCount])

    // 切换点赞状态
    const handleToggleLike = useCallback(() => {
        // 触发动画
        setIsAnimating(true)
        setTimeout(() => setIsAnimating(false), 600)

        // 更新点赞状态
        const newStatus = toggleLike(blogId, initialCount)
        setLikeCount(newStatus.count)
        setIsLiked(newStatus.isLiked)
    }, [blogId, initialCount])

    return {
        likeCount,
        isLiked,
        isAnimating,
        handleToggleLike
    }
}

