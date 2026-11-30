'use client'

import { motion } from 'framer-motion'
import { Code, Play, BookOpen, ArrowLeft, Search } from 'lucide-react'
import PageWrapper from '../../components/PageWrapper'
import Link from 'next/link'
import { useState, useMemo } from 'react'

/**
 * 代码演示页面
 * 展示算法和技术的可视化展示
 */
export default function CodeDemosPage() {
    // 搜索关键词状态
    const [searchQuery, setSearchQuery] = useState('')
    // 选中的分类过滤
    const [selectedCategory, setSelectedCategory] = useState<string>('全部')
    // 选中的难度过滤
    const [selectedDifficulty, setSelectedDifficulty] = useState<string>('全部')

    // 代码演示列表
    const demos = [
        {
            id: 1,
            title: '排序算法可视化',
            description: '直观展示冒泡、快速、归并等排序算法的执行过程',
            category: '算法',
            difficulty: '中等',
            tech: ['JavaScript', 'Canvas', 'Animation'],
            link: '/lab/code-demos/sorting',
            preview: 'sorting'
        },
        {
            id: 2,
            title: '二叉树遍历',
            description: '可视化展示前序、中序、后序遍历过程',
            category: '数据结构',
            difficulty: '中等',
            tech: ['JavaScript', 'SVG', 'D3.js'],
            link: '/lab/code-demos/binary-tree',
            preview: 'tree'
        },
        {
            id: 3,
            title: '路径查找算法',
            description: 'A*、Dijkstra等路径查找算法的动态演示',
            category: '算法',
            difficulty: '困难',
            tech: ['JavaScript', 'Canvas', 'Algorithm'],
            link: '/lab/code-demos/pathfinding',
            preview: 'pathfinding'
        },
        {
            id: 4,
            title: 'React 生命周期',
            description: 'React 组件生命周期的可视化展示',
            category: '框架',
            difficulty: '简单',
            tech: ['React', 'Hooks', 'Visualization'],
            link: '/lab/code-demos/react-lifecycle',
            preview: 'react'
        },
        {
            id: 5,
            title: '正则表达式测试',
            description: '实时测试和可视化正则表达式匹配过程',
            category: '工具',
            difficulty: '简单',
            tech: ['JavaScript', 'RegExp', 'Highlight'],
            link: '/lab/code-demos/regex',
            preview: 'regex'
        },
        {
            id: 6,
            title: 'CSS 动画演示',
            description: '各种CSS动画效果的实时预览和代码展示',
            category: 'CSS',
            difficulty: '简单',
            tech: ['CSS3', 'Animation', 'Transform'],
            link: '/lab/code-demos/css-animations',
            preview: 'css'
        }
    ]

    // 预览组件
    const PreviewIcon = ({ type }: { type: string }) => {
        switch (type) {
            case 'sorting':
                return (
                    <div className="flex items-end justify-center gap-1 h-32 px-4">
                        {[60, 80, 40, 100, 30, 70, 50, 90].map((height, idx) => (
                            <div
                                key={idx}
                                className="w-6 bg-gradient-to-t from-blue-500 to-cyan-400 rounded-t transition-all duration-300 group-hover:from-blue-400 group-hover:to-cyan-300"
                                style={{ height: `${height}%` }}
                            />
                        ))}
                    </div>
                )
            case 'tree':
                return (
                    <svg className="w-full h-32" viewBox="0 0 200 120">
                        <line x1="100" y1="20" x2="60" y2="60" stroke="#3b82f6" strokeWidth="2" />
                        <line x1="100" y1="20" x2="140" y2="60" stroke="#3b82f6" strokeWidth="2" />
                        <line x1="60" y1="60" x2="40" y2="100" stroke="#3b82f6" strokeWidth="2" />
                        <line x1="60" y1="60" x2="80" y2="100" stroke="#3b82f6" strokeWidth="2" />
                        <line x1="140" y1="60" x2="120" y2="100" stroke="#3b82f6" strokeWidth="2" />
                        <line x1="140" y1="60" x2="160" y2="100" stroke="#3b82f6" strokeWidth="2" />
                        <circle cx="100" cy="20" r="12" fill="#3b82f6" />
                        <circle cx="60" cy="60" r="12" fill="#60a5fa" />
                        <circle cx="140" cy="60" r="12" fill="#60a5fa" />
                        <circle cx="40" cy="100" r="10" fill="#93c5fd" />
                        <circle cx="80" cy="100" r="10" fill="#93c5fd" />
                        <circle cx="120" cy="100" r="10" fill="#93c5fd" />
                        <circle cx="160" cy="100" r="10" fill="#93c5fd" />
                    </svg>
                )
            case 'pathfinding':
                return (
                    <div className="grid grid-cols-10 gap-[2px] p-6 w-full">
                        {Array.from({ length: 80 }).map((_, idx) => {
                            const isPath = [11, 12, 13, 23, 33, 43, 53, 63, 64, 65, 66, 67].includes(idx)
                            const isWall = [22, 32, 42, 52].includes(idx)
                            const isStart = idx === 11
                            const isEnd = idx === 67
                            return (
                                <div
                                    key={idx}
                                    className={`w-full aspect-square rounded-sm ${
                                        isStart ? 'bg-green-500' :
                                        isEnd ? 'bg-red-500' :
                                        isWall ? 'bg-gray-600' :
                                        isPath ? 'bg-yellow-400' :
                                        'bg-gray-700/30'
                                    }`}
                                />
                            )
                        })}
                    </div>
                )
            case 'react':
                return (
                    <div className="flex flex-col items-center justify-center h-32 gap-3">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
                            <div className="text-xs text-blue-400 font-mono">Mount</div>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }} />
                            <div className="text-xs text-purple-400 font-mono">Update</div>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-cyan-500 rounded-full animate-pulse" style={{ animationDelay: '0.6s' }} />
                            <div className="text-xs text-cyan-400 font-mono">Render</div>
                        </div>
                    </div>
                )
            case 'regex':
                return (
                    <div className="flex flex-col items-center justify-center h-32 gap-4 px-4">
                        <div className="text-orange-400 font-mono text-lg">/\d{3}-\d{4}/g</div>
                        <div className="text-sm text-gray-400">
                            <span className="text-gray-300">电话: </span>
                            <span className="bg-yellow-500/30 text-yellow-300 px-1 rounded">123-4567</span>
                        </div>
                    </div>
                )
            case 'css':
                return (
                    <div className="flex items-center justify-center h-32">
                        <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-500 rounded-2xl animate-bounce" />
                    </div>
                )
            default:
                return <Code className="w-16 h-16 text-green-400 opacity-50" />
        }
    }

    // 获取所有分类
    const categories = ['全部', ...Array.from(new Set(demos.map(demo => demo.category)))]
    // 获取所有难度
    const difficulties = ['全部', '简单', '中等', '困难']

    // 过滤后的演示列表
    const filteredDemos = useMemo(() => {
        return demos.filter(demo => {
            // 搜索过滤
            const matchesSearch = searchQuery === '' || 
                demo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                demo.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                demo.tech.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
            
            // 分类过滤
            const matchesCategory = selectedCategory === '全部' || demo.category === selectedCategory
            
            // 难度过滤
            const matchesDifficulty = selectedDifficulty === '全部' || demo.difficulty === selectedDifficulty
            
            return matchesSearch && matchesCategory && matchesDifficulty
        })
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchQuery, selectedCategory, selectedDifficulty])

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
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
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

                {/* 搜索和过滤区域 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
                    {/* 搜索框 */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative mb-6"
                    >
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="搜索演示项目、技术栈..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                    </motion.div>

                    {/* 过滤器 */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="flex flex-wrap gap-4"
                    >
                        {/* 分类过滤 */}
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-400">分类:</span>
                            <div className="flex gap-2">
                                {categories.map((category) => (
                                    <button
                                        key={category}
                                        onClick={() => setSelectedCategory(category)}
                                        className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                                            selectedCategory === category
                                                ? 'bg-blue-500 text-white'
                                                : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700'
                                        }`}
                                    >
                                        {category}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* 难度过滤 */}
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-400">难度:</span>
                            <div className="flex gap-2">
                                {difficulties.map((difficulty) => (
                                    <button
                                        key={difficulty}
                                        onClick={() => setSelectedDifficulty(difficulty)}
                                        className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                                            selectedDifficulty === difficulty
                                                ? 'bg-blue-500 text-white'
                                                : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700'
                                        }`}
                                    >
                                        {difficulty}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    {/* 搜索结果统计 */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="mt-4 text-sm text-gray-400"
                    >
                        找到 {filteredDemos.length} 个演示项目
                    </motion.div>
                </div>

                {/* 演示列表 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                    {filteredDemos.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-16"
                        >
                            <Code className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-400 text-lg">没有找到匹配的演示项目</p>
                            <p className="text-gray-500 text-sm mt-2">试试调整搜索条件或过滤器</p>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredDemos.map((demo, index) => (
                            <motion.div
                                key={demo.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="group"
                            >
                                <Link href={demo.link} prefetch={false}>
                                    <div className="relative h-full bg-gray-800/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-700 hover:border-blue-500 transition-all duration-300 hover:transform hover:scale-105">
                                        {/* 演示缩略图 */}
                                        <div className="relative h-48 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center overflow-hidden">
                                            <PreviewIcon type={demo.preview} />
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
                                                <BookOpen className="w-4 h-4 text-blue-400" />
                                                <span className="text-sm text-blue-300">{demo.category}</span>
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
                    )}
                </div>
            </div>
        </PageWrapper>
    )
}

