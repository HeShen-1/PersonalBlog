import { motion } from 'framer-motion'
import Link from 'next/link'
import { ProjectConfig } from '../../types/profile'
import ProjectStatusBadge from '../ProjectStatusBadge'

interface ProjectsSectionProps {
    projects: ProjectConfig[]
}

/**
 * 项目展示组件
 * 显示个人项目卡片列表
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
                {projects.map((project, index) => (
                    <Link key={index} href={project.href} target="_blank" rel="noopener noreferrer">
                        <div className="bg-black/20 backdrop-blur-md rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10 hover:bg-black/30 transition-all duration-300 cursor-pointer group">
                            <div className="flex items-start mb-3 sm:mb-4">
                                <div className="text-2xl sm:text-4xl mr-3 sm:mr-4">{project.icon}</div>
                                <div className="flex-1">
                                    <h3 className="text-white font-semibold mb-1 sm:mb-2 text-sm sm:text-base">{project.title}</h3>
                                    {/* 添加状态组件 */}
                                    <div className="mb-2">
                                        <ProjectStatusBadge
                                            statusId={project.status || 'active'}
                                            showDescription={false}
                                            className="mb-1"
                                        />
                                    </div>
                                    <p className="text-white/60 text-xs sm:text-sm leading-relaxed">{project.subtitle}</p>
                                </div>
                            </div>
                            <div className="flex items-center justify-end">
                                <span className="text-xs sm:text-sm text-blue-400 group-hover:text-blue-300 transition-colors">
                                    查看项目 →
                                </span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </motion.div>
    )
} 