import { useState, useEffect } from 'react'
import { logger } from '../utils/logger'
import { ContributionData } from '../types/github'
import {
    fetchGitHubContributions,
    transformContributionsData,
    generateRealisticContributions
} from '../utils/github'
import { GITHUB_USERNAME } from '../data/constants'

/**
 * GitHub贡献图管理Hook
 * 提供GitHub贡献图数据的获取和状态管理功能
 */
export const useGitHubContributions = () => {
    // GitHub贡献图相关状态
    const [contributions, setContributions] = useState<ContributionData[]>([])
    const [isLoadingContributions, setIsLoadingContributions] = useState(true)
    const [contributionsError, setContributionsError] = useState<string | null>(null)
    const [githubUsername, setGithubUsername] = useState(GITHUB_USERNAME)
    const [totalContributions, setTotalContributions] = useState(0)
    const [contributionsYear, setContributionsYear] = useState(new Date().getFullYear())

    /**
     * 手动刷新GitHub贡献数据
     * 重新获取指定用户的GitHub贡献数据
     * @param username 可选的GitHub用户名，默认使用当前设置的用户名
     */
    const refreshContributions = async (username?: string) => {
        // 确保用户名是字符串类型，并且有效
        let targetUsername = username || githubUsername
        
        // 防御性检查：确保 targetUsername 是字符串且不为空
        if (typeof targetUsername !== 'string' || !targetUsername || targetUsername === '[object Object]') {
            logger.error('无效的GitHub用户名:', targetUsername)
            targetUsername = GITHUB_USERNAME // 回退到配置文件中的默认值
        }
        
        try {
            setIsLoadingContributions(true)
            setContributionsError(null)

            // 尝试获取真实的GitHub贡献数据，传递年份参数
            const data = await fetchGitHubContributions(targetUsername, contributionsYear)
            const transformedData = transformContributionsData(data, contributionsYear)

            // 设置贡献数据
            setContributions(transformedData.contributions)
            setTotalContributions(transformedData.totalContributions)

            logger.log(`成功获取 ${targetUsername} 在 ${contributionsYear} 年的GitHub贡献数据，总计：${transformedData.totalContributions} 次`)

        } catch (error) {
            logger.warn('获取GitHub贡献数据失败，使用模拟数据:', error)
            setContributionsError('无法获取真实数据，显示模拟贡献图')
            // 使用更真实的模拟数据作为备用方案，传入当前选中的年份
            const fallbackData = generateRealisticContributions(contributionsYear)
            setContributions(fallbackData.contributions)
            setTotalContributions(fallbackData.totalContributions)
        } finally {
            setIsLoadingContributions(false)
        }
    }

    /**
     * 更新贡献年份
     * @param year 新的年份
     */
    const updateContributionsYear = (year: number) => {
        setContributionsYear(year)
    }

    /**
     * 更新GitHub用户名
     * @param username 新的用户名
     */
    const updateGithubUsername = (username: string) => {
        setGithubUsername(username)
    }

    /**
     * 加载GitHub贡献数据副作用
     * 在组件挂载时或年份变化时获取GitHub贡献数据
     */
    useEffect(() => {
        refreshContributions()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [contributionsYear]) // 只监听年份变化，初始化时会自动触发一次

    return {
        // 状态
        contributions,
        isLoadingContributions,
        contributionsError,
        githubUsername,
        totalContributions,
        contributionsYear,

        // 操作函数
        refreshContributions,
        updateContributionsYear,
        updateGithubUsername
    }
} 