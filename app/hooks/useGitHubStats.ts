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
 * @returns 统计信息数组
 */
export const useMultipleGitHubStats = (repoUrls: string[]) => {
    const [allStats, setAllStats] = useState<GitHubStats[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const fetchAllStats = async () => {
            setIsLoading(true)
            
            try {
                const promises = repoUrls.map(async (repoUrl) => {
                    if (!repoUrl || !repoUrl.includes('github.com')) {
                        return {
                            stars: 0,
                            forks: 0,
                            isLoading: false,
                            error: '无效的 GitHub 仓库链接'
                        }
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
                        
                        return {
                            stars: data.stargazers_count || 0,
                            forks: data.forks_count || 0,
                            isLoading: false,
                            error: null
                        }

                    } catch (error) {
                        logger.warn(`获取 ${repoUrl} 的 GitHub 统计信息失败:`, error)
                        return {
                            stars: 0,
                            forks: 0,
                            isLoading: false,
                            error: error instanceof Error ? error.message : '获取统计信息失败'
                        }
                    }
                })

                const results = await Promise.all(promises)
                setAllStats(results)
                
            } catch (error) {
                logger.error('批量获取 GitHub 统计信息失败:', error)
            } finally {
                setIsLoading(false)
            }
        }

        fetchAllStats()
    }, [repoUrls])

    return { allStats, isLoading }
}
