'use client'

import { motion } from 'framer-motion'
import { Code, Play, BookOpen, GitBranch, ArrowLeft } from 'lucide-react'
import PageWrapper from '../../components/PageWrapper'
import Link from 'next/link'

/**
 * 代码演示页面
 * 展示算法和技术的可视化展示
 */
export default function CodeDemosPage() {
    // 代码演示列表
    const demos = [
        {
            id: 1,
            title: '排序算法可视化',
            description: '直观展示冒泡、快速、归并等排序算法的执行过程',
            category: '算法',
            difficulty: '中等',
            tech: ['JavaScript', 'Canvas', 'Animation'],
            link: '/lab/code-demos/sorting'
        },
        {
            id: 2,
            title: '二叉树遍历',
            description: '可视化展示前序、中序、后序遍历过程',
            category: '数据结构',
            difficulty: '中等',
            tech: ['JavaScript', 'SVG', 'D3.js'],
            link: '/lab/code-demos/binary-tree'
        },
        {
            id: 3,
            title: '路径查找算法',
            description: 'A*、Dijkstra等路径查找算法的动态演示',
            category: '算法',
            difficulty: '困难',
            tech: ['JavaScript', 'Canvas', 'Algorithm'],
            link: '/lab/code-demos/pathfinding'
        },
        {
            id: 4,
            title: 'React 生命周期',
            description: 'React 组件生命周期的可视化展示',
            category: '框架',
            difficulty: '简单',
            tech: ['React', 'Hooks', 'Visualization'],
            link: '/lab/code-demos/react-lifecycle'
        },
        {
            id: 5,
            title: '正则表达式测试',
            description: '实时测试和可视化正则表达式匹配过程',
            category: '工具',
            difficulty: '简单',
            tech: ['JavaScript', 'RegExp', 'Highlight'],
            link: '/lab/code-demos/regex'
        },
        {
            id: 6,
            title: 'CSS 动画演示',
            description: '各种CSS动画效果的实时预览和代码展示',
            category: 'CSS',
            difficulty: '简单',
            tech: ['CSS3', 'Animation', 'Transform'],
            link: '/lab/code-demos/css-animations'
        }
    ]

    const difficultyColors: Record<string, string> = {
        '简单': 'bg-green-500/20 text-green-300',
        '中等': 'bg-yellow-500/20 text-yellow-300',
        '困难': 'bg-red-500/20 text-red-300'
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
                            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center">
                                <Code className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-4xl md:text-5xl font-bold text-white">
                                    代码演示
                                </h1>
                                <p className="text-lg text-gray-300 mt-2">
                                    算法和技术的可视化展示，让代码更易理解
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* 演示列表 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {demos.map((demo, index) => (
                            <motion.div
                                key={demo.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="group"
                            >
                                <Link href={demo.link}>
                                    <div className="relative h-full bg-gray-800/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-700 hover:border-green-500 transition-all duration-300 hover:transform hover:scale-105">
                                        {/* 演示缩略图 */}
                                        <div className="relative h-48 bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
                                            <Code className="w-16 h-16 text-green-400 opacity-50" />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                                <Play className="w-12 h-12 text-white" />
                                            </div>
                                        </div>

                                        {/* 演示信息 */}
                                        <div className="p-6">
                                            <div className="flex items-start justify-between mb-2">
                                                <h3 className="text-xl font-semibold text-white">
                                                    {demo.title}
                                                </h3>
                                                <span className={`text-xs px-2 py-1 rounded ${difficultyColors[demo.difficulty]}`}>
                                                    {demo.difficulty}
                                                </span>
                                            </div>
                                            <p className="text-gray-400 text-sm mb-4">
                                                {demo.description}
                                            </p>

                                            {/* 分类标签 */}
                                            <div className="flex items-center gap-2 mb-4">
                                                <BookOpen className="w-4 h-4 text-green-400" />
                                                <span className="text-sm text-green-300">{demo.category}</span>
                                            </div>

                                            {/* 技术标签 */}
                                            <div className="flex flex-wrap gap-2">
                                                {demo.tech.map((tech) => (
                                                    <span
                                                        key={tech}
                                                        className="px-2 py-1 text-xs bg-gray-700/50 text-gray-300 rounded"
                                                    >
                                                        {tech}
                                                    </span>
                                                ))}
                                            </div>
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

