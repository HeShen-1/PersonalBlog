'use client'

import { motion } from 'framer-motion'
import { Gamepad2, Play, ArrowLeft } from 'lucide-react'
import PageWrapper from '../../components/PageWrapper'
import Link from 'next/link'

/**
 * 网页游戏页面
 * 展示在浏览器中运行的趣味游戏
 */
export default function WebGamesPage() {
    // 游戏列表数据
    const games = [
        {
            id: 1,
            title: '贪吃蛇大作战',
            description: '经典贪吃蛇游戏，支持多人对战模式',
            tags: ['经典', '休闲', '多人'],
            link: '/lab/web-games/snake'
        },
        {
            id: 2,
            title: '俄罗斯方块',
            description: '永恒的经典，挑战你的反应速度',
            tags: ['经典', '益智', '挑战'],
            link: '/lab/web-games/tetris'
        },
        {
            id: 3,
            title: '打砖块',
            description: '控制挡板击碎所有砖块',
            tags: ['经典', '休闲', '街机'],
            link: '/lab/web-games/breakout'
        },
        {
            id: 4,
            title: '2048',
            description: '数字合并游戏，挑战你的策略思维',
            tags: ['益智', '策略', '休闲'],
            link: '/lab/web-games/2048'
        },
        {
            id: 5,
            title: '飞机大战',
            description: '经典射击游戏，消灭所有敌机',
            tags: ['射击', '动作', '街机'],
            link: '/lab/web-games/plane'
        },
        {
            id: 6,
            title: '扫雷',
            description: '经典扫雷游戏，考验你的逻辑推理',
            tags: ['益智', '逻辑', '经典'],
            link: '/lab/web-games/minesweeper'
        }
    ]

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

                {/* 页面标题区域 */}
                <div className="relative overflow-hidden py-16">
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="flex items-center gap-4 mb-6"
                        >
                            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
                                <Gamepad2 className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-4xl md:text-5xl font-bold text-white">
                                    网页游戏
                                </h1>
                                <p className="text-lg text-gray-300 mt-2">
                                    在浏览器中运行的趣味游戏，无需下载即可畅玩
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* 游戏列表 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {games.map((game, index) => (
                            <motion.div
                                key={game.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="group"
                            >
                                <Link href={game.link}>
                                    <div className="relative h-full bg-gray-800/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-700 hover:border-purple-500 transition-all duration-300 hover:transform hover:scale-105">
                                        {/* 游戏缩略图 */}
                                        <div className="relative h-48 bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                                            <Gamepad2 className="w-16 h-16 text-purple-400 opacity-50" />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                                <Play className="w-12 h-12 text-white" />
                                            </div>
                                        </div>

                                        {/* 游戏信息 */}
                                        <div className="p-6">
                                            <h3 className="text-xl font-semibold text-white mb-2">
                                                {game.title}
                                            </h3>
                                            <p className="text-gray-400 text-sm mb-4">
                                                {game.description}
                                            </p>

                                            {/* 游戏标签 */}
                                            <div className="flex flex-wrap gap-2">
                                                {game.tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="px-2 py-1 text-xs bg-purple-500/20 text-purple-300 rounded-lg"
                                                    >
                                                        {tag}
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

