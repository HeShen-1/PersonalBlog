'use client'

import { motion } from 'framer-motion'
import { FlaskConical, Clock, ArrowLeft } from 'lucide-react'
import PageWrapper from '../../components/PageWrapper'
import Link from 'next/link'

/**
 * 实验项目页面
 * 展示探索新技术的实验性项目
 */
export default function ExperimentsPage() {
    // 实验项目列表 - 待添加实际项目
    const experiments: Array<{
        id: number
        title: string
        description: string
        status: '已完成' | '进行中' | '计划中'
        progress: number
        tech: string[]
        startDate: string
        link: string
    }> = []

    const statusColors: Record<string, string> = {
        '已完成': 'bg-green-500/20 text-green-300 border-green-500/50',
        '进行中': 'bg-blue-500/20 text-blue-300 border-blue-500/50',
        '计划中': 'bg-gray-500/20 text-gray-300 border-gray-500/50'
    }

    return (
        <PageWrapper>
            <div className="navbar-safe-area min-h-screen">
                {/* 返回按钮 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                    <Link href="/lab" prefetch={false}>
                        <motion.button
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span>返回实验室</span>
                        </motion.button>
                    </Link>
                </div>

                {/* 页面标题 */}
                <div className="relative overflow-hidden py-16">
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="flex items-center gap-4 mb-6"
                        >
                            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-rose-500 rounded-2xl flex items-center justify-center">
                                <FlaskConical className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-4xl md:text-5xl font-bold text-white">
                                    实验项目
                                </h1>
                                <p className="text-lg text-gray-300 mt-2">
                                    探索新技术的实验性项目，记录技术探索之旅
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* 实验项目列表 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                    {experiments.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center py-20"
                        >
                            <FlaskConical className="w-20 h-20 text-gray-600 mx-auto mb-6" />
                            <h3 className="text-2xl font-semibold text-gray-400 mb-2">
                                暂无实验项目
                            </h3>
                            <p className="text-gray-500">
                                敬请期待更多有趣的技术实验
                            </p>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {experiments.map((experiment, index) => (
                                <motion.div
                                    key={experiment.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    className="group"
                                >
                                    <Link href={experiment.link} prefetch={false}>
                                        <div className="relative h-full bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 hover:border-red-500 transition-all duration-300 hover:transform hover:scale-105">
                                            {/* 状态标签 */}
                                            <div className="flex items-center justify-between mb-4">
                                                <span className={`text-xs px-3 py-1 rounded-full border ${statusColors[experiment.status]}`}>
                                                    {experiment.status}
                                                </span>
                                                <div className="flex items-center gap-1 text-sm text-gray-400">
                                                    <Clock className="w-4 h-4" />
                                                    <span>{experiment.startDate}</span>
                                                </div>
                                            </div>

                                            {/* 项目信息 */}
                                            <h3 className="text-xl font-semibold text-white mb-2">
                                                {experiment.title}
                                            </h3>
                                            <p className="text-gray-400 text-sm mb-4">
                                                {experiment.description}
                                            </p>

                                            {/* 进度条 */}
                                            <div className="mb-4">
                                                <div className="flex items-center justify-between text-sm mb-2">
                                                    <span className="text-gray-400">进度</span>
                                                    <span className="text-white font-semibold">{experiment.progress}%</span>
                                                </div>
                                                <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${experiment.progress}%` }}
                                                        transition={{ duration: 1, delay: index * 0.1 }}
                                                        className="h-full bg-gradient-to-r from-red-500 to-rose-500"
                                                    />
                                                </div>
                                            </div>

                                            {/* 技术标签 */}
                                            <div className="flex flex-wrap gap-2">
                                                {experiment.tech.map((tech) => (
                                                    <span
                                                        key={tech}
                                                        className="px-2 py-1 text-xs bg-gray-700/50 text-gray-300 rounded"
                                                    >
                                                        {tech}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </PageWrapper>
    )
}

