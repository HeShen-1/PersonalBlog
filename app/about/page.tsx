import type { Metadata } from 'next'
import { getAllPosts, getAllTags, getRecentPosts } from '../lib/posts'
import { PROJECT_CONFIGS } from '../data/constants'
import { getProjectStatus, getRepoStats } from '../lib/projectStats'
import AboutClient from './components/AboutClient'

export const metadata: Metadata = {
    title: '关于 | River',
    description: '我是 River。这里记下正在做的东西、学到的东西,和一些还没想明白的问题。',
    alternates: { canonical: `${process.env.SITE_URL ?? 'https://river911.pages.dev'}/about/` },
}

export default async function AboutPage() {
    const [posts, tags, recent] = await Promise.all([
        getAllPosts(),
        getAllTags(),
        getRecentPosts(3),
    ])

    // 每个分类的记录数
    const categoryMap = new Map<string, number>()
    for (const post of posts) {
        if (!post.category) continue
        categoryMap.set(post.category, (categoryMap.get(post.category) ?? 0) + 1)
    }
    const categories = [...categoryMap.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)

    // 主题分布:取出现次数最多的标签
    const topTags = [...tags].sort((a, b) => b.count - a.count).slice(0, 10)

    // 时间跨度
    const dates = posts.map((post) => post.date).sort()

    const projects = PROJECT_CONFIGS.map((project) => {
        const stats = getRepoStats(project.href)
        return { ...project, stats, status: getProjectStatus(stats) }
    })

    return (
        <AboutClient
            stats={{
                postCount: posts.length,
                tagCount: tags.length,
                categoryCount: categories.length,
                firstDate: dates[0] ?? '',
                lastDate: dates[dates.length - 1] ?? '',
            }}
            categories={categories}
            topTags={topTags}
            recent={recent.map((post) => ({ slug: post.slug, title: post.title, date: post.date }))}
            projects={projects}
        />
    )
}
