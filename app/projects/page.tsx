'use client'

import { motion } from 'framer-motion'
import { ExternalLink, Github, Star, GitFork } from 'lucide-react'
import { PROJECT_CONFIGS } from '../data/constants'
import PageWrapper from '../components/PageWrapper'
import { useMultipleGitHubStats } from '../hooks/useGitHubStats'
import { useMemo } from 'react'

/**
 * 项目页面
 * 展示个人项目作品集
 */
export default function ProjectsPage() {
    // 使用 useMemo 缓存 repoUrls，避免每次渲染都重新创建数组
    const repoUrls = useMemo(() => 
        PROJECT_CONFIGS.map(project => project.href).filter(href => 
            href && href.includes('github.com')
        ), 
        []
    )
    
    // 获取 GitHub 统计信息（返回的是映射表）
    const { statsMap, isLoading: statsLoading } = useMultipleGitHubStats(repoUrls)
    
    // 调试日志
    console.log('repoUrls:', repoUrls)
    console.log('statsMap:', statsMap)
    console.log('statsLoading:', statsLoading)

    // 扩展项目数据，添加更多详细信息
    const projects = useMemo(() => 
        PROJECT_CONFIGS.map((project) => {
            // 根据项目的 href 从映射表中获取对应的统计信息
            const stats = statsMap[project.href]
            
            return {
                ...project,
                description: project.subtitle,
                technologies: [], // 后续可以添加技术栈
                stars: stats?.stars ?? 0,
                forks: stats?.forks ?? 0,
                statsLoading: stats?.isLoading ?? statsLoading,
                statsError: stats?.error ?? null
            }
        }),
        [statsMap, statsLoading]
    )

    return (
        <PageWrapper>
            <div className="navbar-safe-area">
                {/* 页面标题区域 */}
                <div className="relative overflow-hidden py-16">
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="text-4xl md:text-5xl font-bold text-white mb-4"
                        >
                            项目作品集
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="text-lg text-gray-300 max-w-2xl mx-auto"
                        >
                            探索我的开源项目和技术实践，每个项目都是一次学习与成长的旅程
                        </motion.p>
                    </div>
                </div>

                {/* 项目网格 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project, index) => (
                            <motion.div
                                key={project.title}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="group"
                            >
                                <div className="h-full bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 hover:border-gray-600 transition-all duration-300 hover:transform hover:scale-105 flex flex-col">
                                    {/* 项目图标和标题 */}
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center">
                                            <div className="text-4xl mr-3">{project.icon}</div>
                                            <div>
                                                <h3 className="text-xl font-semibold text-white">
                                                    {project.title}
                                                </h3>
                                                {/* 项目状态显示 */}
                                                <div className="mt-1">
                                                    {project.status === 'active' && (
                                                        <span className="px-2 py-1 text-xs bg-green-500/20 text-green-400 rounded">
                                                            活跃开发中
                                                        </span>
                                                    )}
                                                    {project.status === 'maintained' && (
                                                        <span className="px-2 py-1 text-xs bg-blue-500/20 text-blue-400 rounded">
                                                            维护中
                                                        </span>
                                                    )}
                                                    {project.status === 'completed' && (
                                                        <span className="px-2 py-1 text-xs bg-purple-500/20 text-purple-400 rounded">
                                                            已完成
                                                        </span>
                                                    )}
                                                    {project.status === 'archived' && (
                                                        <span className="px-2 py-1 text-xs bg-gray-500/20 text-gray-400 rounded">
                                                            已归档
                                                        </span>
                                                    )}
                                                    {project.status === 'experimental' && (
                                                        <span className="px-2 py-1 text-xs bg-yellow-500/20 text-yellow-400 rounded">
                                                            实验性
                                                        </span>
                                                    )}
                                                    {project.status === 'planning' && (
                                                        <span className="px-2 py-1 text-xs bg-orange-500/20 text-orange-400 rounded">
                                                            规划中
                                                        </span>
                                                    )}
                                                    {!project.status && (
                                                        <span className="px-2 py-1 text-xs bg-green-500/20 text-green-400 rounded">
                                                            活跃开发中
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 项目内容区域 - 使用 flex-grow 占据剩余空间 */}
                                    <div className="flex-grow">
                                        {/* 项目描述 */}
                                        <p className="text-gray-400 mb-4">
                                            {project.description}
                                        </p>

                                        {/* GitHub 统计 */}
                                        {project.href && project.href.includes('github.com') && (
                                            <div className="flex items-center space-x-4 mb-4 text-sm">
                                                <span className="flex items-center text-gray-400 hover:text-yellow-400 transition-colors">
                                                    <Star className="w-4 h-4 mr-1" />
                                                    {project.statsLoading ? (
                                                        <span className="animate-pulse">...</span>
                                                    ) : project.statsError ? (
                                                        <span className="text-red-400" title={project.statsError}>--</span>
                                                    ) : (
                                                        <span className="font-medium">{project.stars}</span>
                                                    )}
                                                </span>
                                                <span className="flex items-center text-gray-400 hover:text-blue-400 transition-colors">
                                                    <GitFork className="w-4 h-4 mr-1" />
                                                    {project.statsLoading ? (
                                                        <span className="animate-pulse">...</span>
                                                    ) : project.statsError ? (
                                                        <span className="text-red-400" title={project.statsError}>--</span>
                                                    ) : (
                                                        <span className="font-medium">{project.forks}</span>
                                                    )}
                                                </span>
                                            </div>
                                        )}

                                        {/* 技术栈（占位） */}
                                        {project.technologies.length > 0 && (
                                            <div className="flex flex-wrap gap-2 mb-4">
                                                {project.technologies.map(tech => (
                                                    <span
                                                        key={tech}
                                                        className="px-2 py-1 text-xs bg-gray-700 text-gray-300 rounded"
                                                    >
                                                        {tech}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* 操作按钮 - 固定在底部 */}
                                    <div className="flex items-center justify-between pt-4 border-t border-gray-700 min-h-[36px] mt-auto">
                                        <a
                                            href={project.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center text-sm text-gray-400 hover:text-white transition-colors h-[24px]"
                                        >
                                            <Github className="w-4 h-4 mr-1" />
                                            查看源码
                                        </a>
                                        {project.demoUrl ? (
                                            <a
                                                href={project.demoUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center text-sm text-blue-400 hover:text-blue-300 transition-colors h-[24px]"
                                            >
                                                <ExternalLink className="w-4 h-4 mr-1" />
                                                在线演示
                                            </a>
                                        ) : (
                                            <span className="flex items-center text-sm text-gray-500 h-[24px]">
                                                演示开发中
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* 更多项目提示 */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.6 }}
                        className="text-center mt-12"
                    >
                        <p className="text-gray-500 mb-4">
                            更多项目正在开发中...
                        </p>
                        <a
                            href={`https://github.com/HeShen-1`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
                        >
                            <Github className="w-5 h-5 mr-2" />
                            访问我的 GitHub
                        </a>
                    </motion.div>
                </div>
            </div>
        </PageWrapper>
    )
} 