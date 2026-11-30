import { motion } from 'framer-motion'
import Link from 'next/link'
import { ProjectConfig } from '../../types/profile'
import { ArrowRight } from 'lucide-react'

interface ProjectsSectionProps {
    projects: ProjectConfig[]
}

/**
 * 项目展示区域组件
 * 在首页展示项目卡片，最多显示4个
 */
export default function ProjectsSection({ projects }: ProjectsSectionProps) {
    // 最多显示4个项目
    const displayedProjects = projects.slice(0, 4)
    const hasMoreProjects = projects.length > 4

    return (
        <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
        >
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 flex items-center">
                🚀 projects
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
                {displayedProjects.map((project, index) => {
                    return (
                        <div key={index} className="bg-black/20 backdrop-blur-md rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10 hover:bg-black/30 transition-all duration-300 group">
                            {/* 项目主要内容区域 - 可点击跳转到源码 */}
                            <Link 
                                href={project.href}
                                prefetch={false}
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="block cursor-pointer"
                            >
                                <div className="flex items-start mb-3 sm:mb-4">
                                    <div className="text-2xl sm:text-4xl mr-3 sm:mr-4">{project.icon}</div>
                                    <div className="flex-1">
                                        <h3 className="text-white font-semibold mb-1 sm:mb-2 text-sm sm:text-base group-hover:text-blue-400 transition-colors">{project.title}</h3>
                                        {/* 项目状态显示 */}
                                        <div className="mb-2">
                                            {project.status === 'active' && (
                                                <span className="inline-block px-2 py-1 text-xs rounded-full bg-green-500/20 text-green-400">
                                                    活跃开发中
                                                </span>
                                            )}
                                            {project.status === 'maintained' && (
                                                <span className="inline-block px-2 py-1 text-xs rounded-full bg-blue-500/20 text-blue-400">
                                                    维护中
                                                </span>
                                            )}
                                            {!project.status && (
                                                <span className="inline-block px-2 py-1 text-xs rounded-full bg-green-500/20 text-green-400">
                                                    活跃开发中
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-white/60 text-xs sm:text-sm leading-relaxed">{project.subtitle}</p>
                                    </div>
                                </div>
                            </Link>
                            
                            {/* 底部操作按钮区域 - 独立的链接 */}
                            <div className="flex items-center justify-between pt-2 border-t border-white/5">
                                <Link 
                                    href={project.href}
                                    prefetch={false}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-gray-400 hover:text-gray-300 transition-colors flex items-center"
                                >
                                    📦 源码
                                </Link>
                                {project.demoUrl && (
                                    <Link
                                        href={project.demoUrl}
                                        prefetch={false}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-green-400 hover:text-green-300 transition-colors flex items-center"
                                    >
                                        🚀 在线演示
                                    </Link>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* 查看更多按钮 - 当项目数量超过4个时显示 */}
            {hasMoreProjects && (
                <div className="flex justify-end">
                    <Link
                        href="/projects"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 hover:bg-white/20 hover:border-white/30 transition-all duration-300 group"
                     prefetch={false}>
                        <span className="text-white font-medium">查看更多项目</span>
                        <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform duration-300" />
                    </Link>
                </div>
            )}
        </motion.div>
    )
} 