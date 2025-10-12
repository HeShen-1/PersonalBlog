'use client'

import { motion } from 'framer-motion'
import { User, Heart, Target, Coffee } from 'lucide-react'
import PageWrapper from '../components/PageWrapper'

/**
 * 关于页面
 * 展示个人信息和经历
 */
export default function AboutPage() {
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
                            关于我
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="text-lg text-gray-300 max-w-2xl mx-auto"
                        >
                            了解更多关于我的故事、经历和追求
                        </motion.p>
                    </div>
                </div>

                {/* 内容区域 */}
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    {/* 2x2 网格布局 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* 个人简介卡片 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            whileHover={{ 
                                scale: 1.02, 
                                y: -5,
                                transition: { duration: 0.2 }
                            }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700 hover:border-blue-400/50 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300 cursor-pointer group"
                        >
                            <div className="flex items-center mb-6">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                                    <User className="w-6 h-6 text-white" />
                                </div>
                                <h2 className="text-2xl font-semibold text-white ml-4 group-hover:text-blue-300 transition-colors duration-300">个人简介</h2>
                            </div>
                            <p className="text-gray-300 leading-relaxed">
                                {/* 这里可以添加您的个人简介内容 */}
                                欢迎来到我的个人空间。我是一名充满热情的开发者，热爱探索新技术，追求代码的优雅与实用性的平衡。
                            </p>
                        </motion.div>

                        {/* 兴趣爱好 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            whileHover={{ 
                                scale: 1.02, 
                                y: -5,
                                transition: { duration: 0.2 }
                            }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700 hover:border-pink-400/50 hover:shadow-lg hover:shadow-pink-500/10 transition-all duration-300 cursor-pointer group"
                        >
                            <div className="flex items-center mb-6">
                                <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                                    <Heart className="w-6 h-6 text-white" />
                                </div>
                                <h2 className="text-2xl font-semibold text-white ml-4 group-hover:text-pink-300 transition-colors duration-300">兴趣爱好</h2>
                            </div>
                            <p className="text-gray-300 leading-relaxed">
                                {/* 这里可以添加您的兴趣爱好内容 */}
                                除了编程，我还喜欢音乐、摄影和探索大自然。这些爱好让我保持创造力和灵感。
                            </p>
                        </motion.div>

                        {/* 目标与愿景 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.4 }}
                            whileHover={{ 
                                scale: 1.02, 
                                y: -5,
                                transition: { duration: 0.2 }
                            }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700 hover:border-green-400/50 hover:shadow-lg hover:shadow-green-500/10 transition-all duration-300 cursor-pointer group"
                        >
                            <div className="flex items-center mb-6">
                                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                                    <Target className="w-6 h-6 text-white" />
                                </div>
                                <h2 className="text-2xl font-semibold text-white ml-4 group-hover:text-green-300 transition-colors duration-300">目标与愿景</h2>
                            </div>
                            <p className="text-gray-300 leading-relaxed">
                                {/* 这里可以添加您的目标与愿景内容 */}
                                致力于创造有价值的产品，通过技术让生活变得更美好。持续学习，不断成长。
                            </p>
                        </motion.div>

                        {/* 联系方式 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.5 }}
                            whileHover={{ 
                                scale: 1.02, 
                                y: -5,
                                transition: { duration: 0.2 }
                            }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700 hover:border-orange-400/50 hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-300 cursor-pointer group"
                        >
                            <div className="flex items-center mb-6">
                                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                                    <Coffee className="w-6 h-6 text-white" />
                                </div>
                                <h2 className="text-2xl font-semibold text-white ml-4 group-hover:text-orange-300 transition-colors duration-300">一起喝咖啡</h2>
                            </div>
                            <p className="text-gray-300 leading-relaxed">
                                {/* 这里可以添加联系方式内容 */}
                                如果你对技术、创意或任何有趣的话题感兴趣，欢迎与我交流。让我们一起探讨，共同成长。
                            </p>
                        </motion.div>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
} 