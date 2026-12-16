import { motion } from 'framer-motion'
import Link from 'next/link'
import { ProjectConfig } from '../../types/profile'
import { getProjectStatus, getRepoStats, STATUS_CLASS, STATUS_LABEL } from '../../lib/projectStats'
import { ArrowRight, ExternalLink, Github } from 'lucide-react'

interface ProjectsSectionProps {
    projects: ProjectConfig[]
}

/**
 * 首页精选项目(收口为前 4 个核心项目,完整列表引导至 /projects)
 */
export default function ProjectsSection({ projects }: ProjectsSectionProps) {
    const displayedProjects = projects.slice(0, 4)
    const hasMoreProjects = projects.length > 4

    return (
        <motion.section
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="space-y-4"
        >
            <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-medium uppercase tracking-widest text-white/40">
                    精选项目
                </h2>
                {hasMoreProjects && (
                    <Link
                        href="/projects"
                        prefetch={false}
                        className="inline-flex items-center gap-1 text-sm text-white/50 transition-colors hover:text-white"
                    >
                        <span>全部 {projects.length} 个</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {displayedProjects.map((project) => {
                    const stats = getRepoStats(project.href)
                    const status = getProjectStatus(stats)
                    return (
                        <div
                            key={project.title}
                            className="glass-soft group flex h-full flex-col p-5 transition-transform duration-200 hover:-translate-y-0.5"
                        >
                            <a
                                href={project.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block flex-1"
                            >
                                <div className="flex items-start gap-3.5">
                                    <span className="text-2xl leading-none sm:text-3xl" aria-hidden="true">
                                        {project.icon}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-sm font-semibold text-white transition-colors group-hover:text-emerald-300 sm:text-base">
                                                {project.title}
                                            </h3>
                                            <span className={`rounded-full px-2 py-0.5 text-[11px] ${STATUS_CLASS[status]}`}>
                                                {STATUS_LABEL[status]}
                                            </span>
                                        </div>
                                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/55 sm:text-sm">
                                            {project.subtitle}
                                        </p>
                                    </div>
                                </div>
                            </a>

                            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                                <a
                                    href={project.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-white/50 transition-colors hover:text-white"
                                >
                                    <Github className="h-3.5 w-3.5" />
                                    <span>源码</span>
                                </a>
                                {project.demoUrl && (
                                    <a
                                        href={project.demoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-emerald-300/90 transition-colors hover:text-emerald-200"
                                    >
                                        <ExternalLink className="h-3.5 w-3.5" />
                                        <span>在线演示</span>
                                    </a>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </motion.section>
    )
}
