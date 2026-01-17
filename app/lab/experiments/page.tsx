'use client'

import { motion } from 'framer-motion'
import { FlaskConical, Zap, TrendingUp, Clock, ArrowLeft } from 'lucide-react'
import PageWrapper from '../../components/PageWrapper'
import Link from 'next/link'

/**
 * 实验项目页面
 * 展示探索新技术的实验性项目
 */
export default function ExperimentsPage() {
    // 实验项目列表
    const experiments = [
        {
            id: 1,
            title: 'WebAssembly 性能测试',
            description: '对比JavaScript和WebAssembly的性能差异',
            status: '进行中',
            progress: 75,
            tech: ['WebAssembly', 'Rust', 'JavaScript'],
            startDate: '2024-01',
            link: '/lab/experiments/wasm-performance'
        },
        {
            id: 2,
            title: 'Web Workers 多线程',
            description: '探索Web Workers在前端的应用场景',
            status: '已完成',
            progress: 100,
            tech: ['Web Workers', 'JavaScript', 'Threading'],
            startDate: '2023-12',
            link: '/lab/experiments/web-workers'
        },
        {
            id: 3,
            title: 'WebRTC 实时通信',
            description: '基于WebRTC的点对点视频通话实验',
            status: '进行中',
            progress: 60,
            tech: ['WebRTC', 'P2P', 'Media Stream'],
            startDate: '2024-02',
            link: '/lab/experiments/webrtc'
        },
        {
            id: 4,
            title: 'Service Worker 离线应用',
            description: '实现PWA离线功能和缓存策略',
            status: '已完成',
            progress: 100,
            tech: ['Service Worker', 'PWA', 'Cache API'],
            startDate: '2023-11',
            link: '/lab/experiments/service-worker'
        },
        {
            id: 5,
            title: 'WebGL 3D 渲染',
            description: '使用WebGL实现复杂3D场景渲染',
            status: '进行中',
            progress: 45,
            tech: ['WebGL', 'Three.js', 'Shader'],
            startDate: '2024-01',
            link: '/lab/experiments/webgl-3d'
        },
        {
            id: 6,
            title: 'IndexedDB 本地存储',
            description: '探索IndexedDB在大数据量场景的应用',
            status: '计划中',
            progress: 20,
            tech: ['IndexedDB', 'Storage', 'Database'],
            startDate: '2024-03',
            link: '/lab/experiments/indexeddb'
        }
    ]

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
                    <Link href="/lab">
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
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {experiments.map((experiment, index) => (
                            <motion.div
                                key={experiment.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="group"
                            >
                                <Link href={experiment.link}>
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
                </div>
            </div>
        </PageWrapper>
    )
}

