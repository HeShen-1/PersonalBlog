import { useState, useEffect } from 'react'
import { logger } from '../utils/logger'

/**
 * GitHub 仓库统计信息接口
 */
interface GitHubStats {
    stars: number
    forks: number
    isLoading: boolean
    error: string | null
}

/**
 * GitHub 仓库统计信息 Hook
 * 获取指定仓库的 stars 和 forks 数量
 */
export const useGitHubStats = (repoUrl: string): GitHubStats => {
    const [stats, setStats] = useState<GitHubStats>({
        stars: 0,
        forks: 0,
        isLoading: true,
        error: null
    })

    useEffect(() => {
        const fetchGitHubStats = async () => {
            if (!repoUrl || !repoUrl.includes('github.com')) {
                setStats({
                    stars: 0,
                    forks: 0,
                    isLoading: false,
                    error: '无效的 GitHub 仓库链接'
                })
                return
            }

            try {
                // 从 GitHub URL 提取 owner 和 repo
                const urlMatch = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/)
                if (!urlMatch) {
                    throw new Error('无法解析 GitHub 仓库 URL')
                }

                const [, owner, repo] = urlMatch
                const apiUrl = `https://api.github.com/repos/${owner}/${repo}`

                const response = await fetch(apiUrl, {
                    headers: {
                        'Accept': 'application/vnd.github.v3+json',
                    }
                })

                if (!response.ok) {
                    if (response.status === 404) {
                        throw new Error('仓库不存在或为私有仓库')
                    }
                    throw new Error(`GitHub API 请求失败: ${response.status}`)
                }

                const data = await response.json()
                
                setStats({
                    stars: data.stargazers_count || 0,
                    forks: data.forks_count || 0,
                    isLoading: false,
                    error: null
                })

            } catch (error) {
                logger.warn(`获取 ${repoUrl} 的 GitHub 统计信息失败:`, error)
                setStats({
                    stars: 0,
                    forks: 0,
                    isLoading: false,
                    error: error instanceof Error ? error.message : '获取统计信息失败'
                })
            }
        }

        fetchGitHubStats()
    }, [repoUrl])

    return stats
}

/**
 * 批量获取多个 GitHub 仓库统计信息
 * @param repoUrls GitHub 仓库 URL 数组
 * @returns 统计信息映射表（以 URL 为 key）
 */
export const useMultipleGitHubStats = (repoUrls: string[]) => {
    const [statsMap, setStatsMap] = useState<Record<string, GitHubStats>>({})
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // 如果没有仓库 URL，直接返回
        if (!repoUrls || repoUrls.length === 0) {
            setIsLoading(false)
            return
        }

        const fetchAllStats = async () => {
            setIsLoading(true)
            
            try {
                const promises = repoUrls.map(async (repoUrl) => {
                    if (!repoUrl || !repoUrl.includes('github.com')) {
                        return {
                            url: repoUrl,
                            stats: {
                                stars: 0,
                                forks: 0,
                                isLoading: false,
                                error: '无效的 GitHub 仓库链接'
                            }
                        }
                    }

                    try {
                        // 从 GitHub URL 提取 owner 和 repo
                        const urlMatch = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/)
                        if (!urlMatch) {
                            throw new Error('无法解析 GitHub 仓库 URL')
                        }

                        // 从 urlMatch 解构 owner 和 repo，同时保证 repo 不为 undefined
                        const [, owner, repoRaw] = urlMatch
                        if (!repoRaw) {
                            throw new Error('仓库名称解析失败')
                        }
                        // 清理 repo 名称，移除 .git 后缀、查询参数和锚点
                        let cleanRepo = repoRaw.replace(/\.git$/, '')
                        // 安全地移除查询参数
                        const queryIndex = cleanRepo.indexOf('?')
                        if (queryIndex !== -1) {
                            cleanRepo = cleanRepo.substring(0, queryIndex)
                        }
                        const anchorIndex = cleanRepo.indexOf('#')
                        if (anchorIndex !== -1) {
                            cleanRepo = cleanRepo.substring(0, anchorIndex)
                        }
                        cleanRepo = cleanRepo.trim()
                        
                        // 验证清理后的仓库名是否有效
                        if (!cleanRepo) {
                            throw new Error('清理后的仓库名称为空')
                        }
                        
                        const apiUrl = `https://api.github.com/repos/${owner}/${cleanRepo}`

                        logger.info(`正在获取仓库统计信息: ${apiUrl}`)

                        const response = await fetch(apiUrl, {
                            headers: {
                                'Accept': 'application/vnd.github.v3+json',
                            },
                            // 添加缓存控制
                            cache: 'no-cache'
                        })

                        if (!response.ok) {
                            if (response.status === 404) {
                                throw new Error('仓库不存在或为私有仓库')
                            }
                            if (response.status === 403) {
                                throw new Error('API 请求限制，请稍后再试')
                            }
                            throw new Error(`GitHub API 请求失败: ${response.status}`)
                        }

                        const data = await response.json()
                        
                        logger.info(`成功获取 ${cleanRepo} 的统计信息: stars=${data.stargazers_count}, forks=${data.forks_count}`)
                        
                        return {
                            url: repoUrl,
                            stats: {
                                stars: data.stargazers_count || 0,
                                forks: data.forks_count || 0,
                                isLoading: false,
                                error: null
                            }
                        }

                    } catch (error) {
                        logger.warn(`获取 ${repoUrl} 的 GitHub 统计信息失败:`, error)
                        return {
                            url: repoUrl,
                            stats: {
                                stars: 0,
                                forks: 0,
                                isLoading: false,
                                error: error instanceof Error ? error.message : '获取统计信息失败'
                            }
                        }
                    }
                })

                const results = await Promise.all(promises)
                
                // 将结果转换为映射表
                const newStatsMap: Record<string, GitHubStats> = {}
                results.forEach(result => {
                    newStatsMap[result.url] = result.stats
                })
                
                setStatsMap(newStatsMap)
                
            } catch (error) {
                logger.error('批量获取 GitHub 统计信息失败:', error)
            } finally {
                setIsLoading(false)
            }
        }

        fetchAllStats()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [repoUrls.join(',')]) // 使用 join 来避免数组引用变化导致的重复请求

    return { statsMap, isLoading }
}
