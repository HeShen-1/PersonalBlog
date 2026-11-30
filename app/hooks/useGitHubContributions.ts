'use client'

import { useMemo, useState } from 'react'
import {
    CONTRIBUTION_UPDATED_AT,
    CONTRIBUTION_USERNAME,
    CONTRIBUTION_YEARS,
    getContributionsForYear,
} from '../utils/github'

/**
 * GitHub 贡献图数据
 *
 * 数据来自构建期快照(app/data/contributions.json),
 * 运行时零请求,因此没有 loading / error 状态,也不会出现"编造数据"的兜底。
 */
export const useGitHubContributions = () => {
    const initialYear = CONTRIBUTION_YEARS[0] ?? new Date().getFullYear()
    const [year, setYear] = useState(initialYear)

    const result = useMemo(() => getContributionsForYear(year), [year])

    return {
        contributions: result.contributions,
        totalContributions: result.totalContributions,
        contributionsYear: year,
        githubUsername: CONTRIBUTION_USERNAME,
        updatedAt: CONTRIBUTION_UPDATED_AT,
        availableYears: CONTRIBUTION_YEARS,
        updateContributionsYear: (nextYear: number) => setYear(nextYear),
    }
}
