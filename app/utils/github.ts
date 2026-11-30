import contributionsSnapshot from '../data/contributions.json'
import type { ContributionData, ContributionResult } from '../types/github'

interface YearSnapshot {
    total: number
    days: Record<string, number>
}

const snapshot = contributionsSnapshot as unknown as {
    username: string
    generatedAt: string
    years: Record<string, YearSnapshot>
}

export const CONTRIBUTION_USERNAME = snapshot.username
export const CONTRIBUTION_UPDATED_AT = snapshot.generatedAt

/** 快照里存在的年份,倒序 */
export const CONTRIBUTION_YEARS: number[] = Object.keys(snapshot.years)
    .map(Number)
    .sort((a, b) => b - a)

function dateKey(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day}`
}

function toLevel(count: number): number {
    if (count <= 0) return 0
    if (count <= 3) return 1
    if (count <= 6) return 2
    if (count <= 9) return 3
    return 4
}

/**
 * 把某年的贡献快照铺成 GitHub 风格的 53×7 网格。
 * 数据来自构建期快照,这里只做纯计算,不发任何请求、不生成任何假数据。
 */
export function getContributionsForYear(year: number): ContributionResult {
    const yearData: YearSnapshot = snapshot.years[String(year)] ?? { total: 0, days: {} }
    const contributions: ContributionData[] = []

    const yearStart = new Date(year, 0, 1)
    const startDayOfWeek = yearStart.getDay()

    for (let week = 0; week < 53; week += 1) {
        for (let day = 0; day < 7; day += 1) {
            const offsetDays = week * 7 + day - startDayOfWeek
            const date = new Date(yearStart.getFullYear(), yearStart.getMonth(), yearStart.getDate() + offsetDays)
            const inYear = date.getFullYear() === year
            const count = inYear ? (yearData.days[dateKey(date)] ?? 0) : 0

            contributions.push({
                week,
                day,
                level: inYear ? toLevel(count) : -1,
                date,
                count,
            })
        }
    }

    return { contributions, totalContributions: yearData.total, year }
}
