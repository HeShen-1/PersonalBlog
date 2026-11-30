'use client'

import { motion } from 'framer-motion'
import { ChevronDown, Github } from 'lucide-react'
import { useState } from 'react'
import type { ContributionData } from '../../types/github'

interface GitHubContributionsProps {
    contributions: ContributionData[]
    username: string
    totalContributions: number
    currentYear: number
    availableYears: number[]
    updatedAt: string
    onYearChange: (year: number) => void
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function levelColor(level: number): string {
    switch (level) {
        case 0:
            return 'bg-gray-700'
        case 1:
            return 'bg-green-600/60'
        case 2:
            return 'bg-green-600/80'
        case 3:
            return 'bg-green-500'
        case 4:
            return 'bg-green-400'
        default:
            return 'bg-transparent'
    }
}

function levelText(level: number, count: number, date: Date): string {
    if (level === -1) return ''
    const dateStr = date.toLocaleDateString('zh-CN')
    return level === 0 ? `${dateStr}: 无贡献` : `${dateStr}: ${count} 次贡献`
}

/** 月份标签:每个月的第一周位置 */
function monthLabels(year: number): { month: number; week: number }[] {
    const yearStart = new Date(year, 0, 1)
    const startDayOfWeek = yearStart.getDay()
    const positions: { month: number; week: number }[] = []
    const seen = new Set<number>()

    for (let week = 0; week < 53; week += 1) {
        const weekStart = new Date(
            yearStart.getFullYear(),
            yearStart.getMonth(),
            yearStart.getDate() + (week * 7 - startDayOfWeek)
        )
        if (weekStart.getFullYear() !== year) continue
        const month = weekStart.getMonth()
        if (seen.has(month)) continue
        seen.add(month)
        positions.push({ month, week })
    }

    return positions
}

/**
 * GitHub 贡献图
 * 数据来自构建期快照,组件本身不发请求。
 */
export default function GitHubContributions({
    contributions,
    username,
    totalContributions,
    currentYear,
    availableYears,
    updatedAt,
    onYearChange,
}: GitHubContributionsProps) {
    const [showYearDropdown, setShowYearDropdown] = useState(false)

    return (
        <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="w-fit"
        >
            <div className="relative w-fit rounded-2xl border border-white/10 bg-black/20 p-6 backdrop-blur-md">
                <div className="mb-4 flex items-start justify-between gap-4">
                    <div className="flex flex-col">
                        <h3 className="flex items-center font-semibold text-white">
                            <Github size={20} className="mr-2" />
                            {totalContributions} contributions in {currentYear}
                        </h3>
                        <span className="text-sm text-white/60">@{username}</span>
                    </div>

                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setShowYearDropdown((open) => !open)}
                            className="flex items-center space-x-1 rounded-lg bg-white/10 px-3 py-2 text-sm text-white/70 transition-all duration-300 hover:bg-white/20"
                            title="选择年份"
                        >
                            <span>{currentYear}</span>
                            <ChevronDown
                                size={14}
                                className={`transition-transform duration-200 ${showYearDropdown ? 'rotate-180' : ''}`}
                            />
                        </button>

                        {showYearDropdown && (
                            <div className="absolute right-0 z-10 mt-2 overflow-hidden rounded-lg border border-white/10 bg-black/90 shadow-xl backdrop-blur-md">
                                {availableYears.map((year) => (
                                    <button
                                        key={year}
                                        type="button"
                                        onClick={() => {
                                            onYearChange(year)
                                            setShowYearDropdown(false)
                                        }}
                                        className={`w-full px-4 py-2 text-left text-sm transition-all duration-200 ${
                                            currentYear === year
                                                ? 'bg-emerald-400/20 text-emerald-200'
                                                : 'text-white/70 hover:bg-white/10'
                                        }`}
                                    >
                                        {year}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="mb-1 flex">
                        <div className="w-8" />
                        <div className="relative h-4 flex-1">
                            {monthLabels(currentYear).map(({ month, week }) => (
                                <div
                                    key={month}
                                    className="absolute text-xs text-white/50"
                                    style={{ left: `calc(${week} * 12px)` }}
                                >
                                    {MONTH_NAMES[month]}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex">
                        <div className="flex w-8 flex-col space-y-0.5">
                            {DAY_NAMES.map((day) => (
                                <div key={day} className="flex h-2.5 items-center text-[10px] text-white/50">
                                    {day}
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-flow-col grid-rows-7 gap-0.5">
                            {contributions.map((contribution, index) => (
                                <div
                                    key={index}
                                    className={`h-2.5 w-2.5 rounded-sm ${levelColor(contribution.level)} cursor-pointer transition-all hover:ring-1 hover:ring-white/50`}
                                    title={levelText(contribution.level, contribution.count, contribution.date)}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                        <span className="text-xs text-white/40">快照更新于 {updatedAt}</span>
                        <div className="flex items-center space-x-2">
                            <span className="text-xs text-white/60">Less</span>
                            <div className="flex space-x-1">
                                <div className="h-2.5 w-2.5 rounded-sm bg-gray-700" />
                                <div className="h-2.5 w-2.5 rounded-sm bg-green-600/60" />
                                <div className="h-2.5 w-2.5 rounded-sm bg-green-600/80" />
                                <div className="h-2.5 w-2.5 rounded-sm bg-green-500" />
                                <div className="h-2.5 w-2.5 rounded-sm bg-green-400" />
                            </div>
                            <span className="text-xs text-white/60">More</span>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}
