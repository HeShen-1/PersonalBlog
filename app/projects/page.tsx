'use client'

import { motion } from 'framer-motion'
import { ExternalLink, Github, Star, GitFork } from 'lucide-react'
import { PROJECT_CONFIGS } from '../data/constants'
import PageWrapper from '../components/PageWrapper'
import { getProjectStatus, getRepoStats, PROJECTS_UPDATED_AT, STATUS_CLASS, STATUS_LABEL } from '../lib/projectStats'

/**
 * 项目页面
 * star / fork / 最近推送全部来自构建期快照(app/data/projects.json),
 * 页面本身不发任何网络请求。
 */
export default function ProjectsPage() {
    const projects = PROJECT_CONFIGS.map((project) => {
        const stats = getRepoStats(project.href)
        return {
            ...project,
            stats,
            status: getProjectStatus(stats),
        }
    })

    return (
        <PageWrapper>
            <div className="navbar-safe-area">
                <div className="relative overflow-hidden py-16">
                    <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="mb-4 text-4xl font-bold text-white md:text-5xl"
                        >
                            项目作品集
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="mx-auto max-w-2xl text-lg text-white/60"
                        >
                            正在做和做过的东西。star / 最近推送是构建时抓的快照,更新于 {PROJECTS_UPDATED_AT}。
                        </motion.p>
                    </div>
                </div>

                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {projects.map((project, index) => (
                            <motion.div
                                key={project.title}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.06 }}
                                className="group"
                            >
                                <div className="glass flex h-full flex-col p-6 transition-transform duration-300 hover:-translate-y-1">
                                    <div className="mb-4 flex items-start justify-between gap-3">
                                        <div className="flex items-start gap-3">
                                            <div className="text-4xl leading-none">{project.icon}</div>
                                            <div className="min-w-0">
                                                <h3 className="text-xl font-semibold text-white">{project.title}</h3>
                                                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                                    <span className={`rounded px-2 py-0.5 text-xs ${STATUS_CLASS[project.status]}`}>
                                                        {STATUS_LABEL[project.status]}
                                                    </span>
                                                    {project.stats?.language && (
                                                        <span className="rounded bg-white/10 px-2 py-0.5 text-xs text-white/60">
                                                            {project.stats.language}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grow">
                                        <p className="mb-4 text-white/60">{project.subtitle}</p>

                                        {project.stats && (
                                            <div className="mb-4 flex items-center space-x-4 text-sm text-white/50">
                                                <span className="flex items-center transition-colors hover:text-yellow-300">
                                                    <Star className="mr-1 h-4 w-4" />
                                                    {project.stats.stars}
                                                </span>
                                                <span className="flex items-center transition-colors hover:text-blue-300">
                                                    <GitFork className="mr-1 h-4 w-4" />
                                                    {project.stats.forks}
                                                </span>
                                                <span className="text-xs text-white/35">
                                                    最近推送 {project.stats.pushedAt}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-auto flex min-h-[36px] items-center justify-between border-t border-white/10 pt-4">
                                        <a
                                            href={project.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex h-[24px] items-center text-sm text-white/60 transition-colors hover:text-white"
                                        >
                                            <Github className="mr-1 h-4 w-4" />
                                            查看源码
                                        </a>
                                        {project.demoUrl ? (
                                            <a
                                                href={project.demoUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex h-[24px] items-center text-sm text-emerald-300 transition-colors hover:text-emerald-200"
                                            >
                                                <ExternalLink className="mr-1 h-4 w-4" />
                                                在线演示
                                            </a>
                                        ) : (
                                            <span className="flex h-[24px] items-center text-sm text-white/35">
                                                暂无演示
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.6 }}
                        className="mt-12 text-center"
                    >
                        <p className="mb-4 text-white/40">还有别的仓库在 GitHub 上。</p>
                        <a
                            href="https://github.com/HeShen-1"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glass-soft inline-flex items-center px-6 py-3 text-white transition-transform duration-200 hover:scale-[1.02]"
                        >
                            <Github className="mr-2 h-5 w-5" />
                            访问我的 GitHub
                        </a>
                    </motion.div>
                </div>
            </div>
        </PageWrapper>
    )
}
