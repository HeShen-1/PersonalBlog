import snapshot from '../data/projects.json'

/**
 * 项目仓库统计(构建期快照)
 *
 * 数据来自 scripts/fetch-projects.mjs 写入的 app/data/projects.json,
 * 线上不发任何请求,也不再受 GitHub 匿名 API 60 次/小时的配额影响。
 * 刷新方式:npm run content:projects
 */

export interface RepoStats {
    stars: number
    forks: number
    /** YYYY-MM-DD */
    pushedAt: string
    language: string | null
    isFork: boolean
}

export type ProjectStatus = 'active' | 'maintained' | 'completed'

const REPOS: Record<string, RepoStats> = snapshot.repos

export const PROJECTS_UPDATED_AT: string = snapshot.updatedAt

/** 从仓库名(或完整 URL)取快照;取不到返回 undefined,由调用方决定怎么显示 */
export function getRepoStats(repoOrUrl: string): RepoStats | undefined {
    const name = repoOrUrl.includes('/')
        ? repoOrUrl.replace(/\/+$/, '').split('/').pop()
        : repoOrUrl
    return name ? REPOS[name] : undefined
}

/** 从未公开发布的时间推断状态,不再手写维护 */
export function getProjectStatus(stats?: RepoStats): ProjectStatus {
    if (!stats?.pushedAt) return 'completed'
    const pushed = new Date(`${stats.pushedAt}T00:00:00Z`).getTime()
    if (Number.isNaN(pushed)) return 'completed'
    const days = (Date.now() - pushed) / 86_400_000
    if (days <= 45) return 'active'
    if (days <= 240) return 'maintained'
    return 'completed'
}

export const STATUS_LABEL: Record<ProjectStatus, string> = {
    active: '活跃开发中',
    maintained: '维护中',
    completed: '已完成',
}

export const STATUS_CLASS: Record<ProjectStatus, string> = {
    active: 'bg-green-500/20 text-green-300',
    maintained: 'bg-sky-500/20 text-sky-300',
    completed: 'bg-white/10 text-white/60',
}
