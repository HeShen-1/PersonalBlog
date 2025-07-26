import { motion } from 'framer-motion'
import Link from 'next/link'
import { ProjectConfig } from '../../types/profile'

interface ProjectsSectionProps {
    projects: ProjectConfig[]
}

/**
 * 项目展示区域组件
 * 在首页展示项目卡片
 */
export default function ProjectsSection({ projects }: ProjectsSectionProps) {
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
                {projects.map((project, index) => {
                    return (
                        <Link key={index} href={project.href} target="_blank" rel="noopener noreferrer">
                            <div className="bg-black/20 backdrop-blur-md rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10 hover:bg-black/30 transition-all duration-300 cursor-pointer group">
                                <div className="flex items-start mb-3 sm:mb-4">
                                    <div className="text-2xl sm:text-4xl mr-3 sm:mr-4">{project.icon}</div>
                                    <div className="flex-1">
                                        <h3 className="text-white font-semibold mb-1 sm:mb-2 text-sm sm:text-base">{project.title}</h3>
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
                                {/* 底部操作按钮 */}
                                <div className="flex items-center justify-between pt-2">
                                    <span className="text-xs text-gray-500">
                                        源码
                                    </span>
                                    {project.demoUrl && (
                                        <a
                                            href={project.demoUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={(e) => e.stopPropagation()}
                                            className="text-xs text-green-400 hover:text-green-300 transition-colors flex items-center"
                                        >
                                            🚀 在线演示
                                        </a>
                                    )}
                                </div>
                            </div>
                        </Link>
                    )
                })}
            </div>
        </motion.div>
    )
} 