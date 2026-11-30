'use client'

import { motion } from 'framer-motion'
import { Gamepad2, Globe, Code, Sparkles, FlaskConical, Cpu } from 'lucide-react'
import PageWrapper from '../components/PageWrapper'
import Link from 'next/link'

/**
 * 实验室页面
 * 展示各种实验性项目和作品
 */
export default function LabPage() {
    // 实验室分区配置
    const labSections = [
        {
            id: 'web-games',
            title: '网页游戏',
            description: '在浏览器中运行的趣味游戏',
            icon: Gamepad2,
            color: 'from-purple-500 to-pink-500',
            items: 6, // 游戏数量
            link: '/lab/web-games'
        },
        {
            id: 'cool-websites',
            title: '炫酷网页',
            description: '视觉效果出众的网页作品',
            icon: Globe,
            color: 'from-blue-500 to-cyan-500',
            items: 7, // 网页数量
            link: '/lab/cool-websites'
        },
        {
            id: 'code-demos',
            title: '代码演示',
            description: '算法和技术的可视化展示',
            icon: Code,
            color: 'from-green-500 to-emerald-500',
            items: 6, // 演示数量
            link: '/lab/code-demos'
        },
        {
            id: 'creative-tools',
            title: '创意工具',
            description: '提高效率的实用工具',
            icon: Sparkles,
            color: 'from-yellow-500 to-orange-500',
            items: 7, // 工具数量
            link: '/lab/creative-tools'
        },
        {
            id: 'experiments',
            title: '实验项目',
            description: '探索新技术的实验性项目',
            icon: FlaskConical,
            color: 'from-red-500 to-rose-500',
            items: 0, // 项目数量
            link: '/lab/experiments'
        },
        {
            id: 'ai-projects',
            title: 'AI 项目',
            description: '人工智能相关的创新应用',
            icon: Cpu,
            color: 'from-indigo-500 to-purple-500',
            items: 0, // AI项目数量(筹备中)
            link: '/lab/ai-projects'
        }
    ]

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
                            🔬 实验室
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="text-lg text-gray-300 max-w-2xl mx-auto"
                        >
                            探索创意与技术的无限可能，这里收集了各种有趣的实验性项目和作品
                        </motion.p>
                    </div>
                </div>

                {/* 分区网格 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {labSections.map((section, index) => (
                            <motion.div
                                key={section.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="group"
                            >
                                <Link href={section.link} prefetch={false}>
                                    <div className="relative h-full bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 hover:border-gray-600 transition-all duration-300 hover:transform hover:scale-105 cursor-pointer">
                                        {/* 背景渐变效果 */}
                                        <div className={`absolute inset-0 bg-gradient-to-br ${section.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-2xl`} />

                                        {/* 内容 */}
                                        <div className="relative z-10">
                                            {/* 图标 */}
                                            <div className={`w-12 h-12 bg-gradient-to-br ${section.color} rounded-xl flex items-center justify-center mb-4`}>
                                                <section.icon className="w-6 h-6 text-white" />
                                            </div>

                                            {/* 标题和描述 */}
                                            <h3 className="text-xl font-semibold text-white mb-2">
                                                {section.title}
                                            </h3>
                                            <p className="text-gray-400 mb-4">
                                                {section.description}
                                            </p>

                                            {/* 项目数量 */}
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-500">
                                                    {section.items > 0
                                                        ? `${section.items} 个项目`
                                                        : '即将推出'
                                                    }
                                                </span>
                                                <span className={`text-sm ${section.color} bg-gradient-to-r bg-clip-text text-transparent font-semibold`}>
                                                    探索 →
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* 底部说明 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
                    <p className="text-gray-500">
                        持续更新中，更多精彩内容即将上线...
                    </p>
                </div>
            </div>
        </PageWrapper>
    )
} 