'use client'

import { motion } from 'framer-motion'
import { Sparkles, Wand2, ArrowLeft } from 'lucide-react'
import PageWrapper from '../../components/PageWrapper'
import Link from 'next/link'

/**
 * 创意工具页面
 * 展示提高效率的实用工具
 */
export default function CreativeToolsPage() {
    // 工具列表
    const tools = [
        {
            id: 1,
            title: '颜色选择器',
            description: '强大的颜色选择和调色板生成工具',
            icon: '🎨',
            category: '设计',
            features: ['取色器', '调色板', '渐变生成'],
            link: '/lab/creative-tools/color-picker',
            bgGradient: 'from-pink-500/20 to-rose-500/20',
            hoverBorder: 'hover:border-pink-500'
        },
        {
            id: 2,
            title: 'JSON 格式化',
            description: '在线JSON格式化、压缩和验证工具',
            icon: '📋',
            category: '开发',
            features: ['格式化', '压缩', '验证'],
            link: '/lab/creative-tools/json-formatter',
            bgGradient: 'from-emerald-500/20 to-teal-500/20',
            hoverBorder: 'hover:border-emerald-500'
        },
        {
            id: 3,
            title: '图片压缩',
            description: '在线图片压缩，支持多种格式',
            icon: '🖼️',
            category: '图像',
            features: ['批量压缩', '格式转换', '尺寸调整'],
            link: '/lab/creative-tools/image-compressor',
            bgGradient: 'from-blue-500/20 to-cyan-500/20',
            hoverBorder: 'hover:border-blue-500'
        },
        {
            id: 4,
            title: '二维码生成器',
            description: '快速生成自定义二维码',
            icon: '📱',
            category: '工具',
            features: ['自定义样式', '添加Logo', '批量生成'],
            link: '/lab/creative-tools/qrcode-generator',
            bgGradient: 'from-purple-500/20 to-indigo-500/20',
            hoverBorder: 'hover:border-purple-500'
        },
        {
            id: 5,
            title: 'CSS 渐变生成器',
            description: '可视化CSS渐变代码生成',
            icon: '🌈',
            category: '设计',
            features: ['线性渐变', '径向渐变', '代码复制'],
            link: '/lab/creative-tools/gradient-generator',
            bgGradient: 'from-orange-500/20 to-amber-500/20',
            hoverBorder: 'hover:border-orange-500'
        },
        {
            id: 6,
            title: '时间戳转换',
            description: '时间戳与日期时间互转工具',
            icon: '⏰',
            category: '工具',
            features: ['多时区', '批量转换', '格式自定义'],
            link: '/lab/creative-tools/timestamp-converter',
            bgGradient: 'from-violet-500/20 to-fuchsia-500/20',
            hoverBorder: 'hover:border-violet-500'
        },
        {
            id: 7,
            title: 'Base64 编解码',
            description: '文本和图片的Base64编解码',
            icon: '🔐',
            category: '开发',
            features: ['文本编码', '图片编码', '批量处理'],
            link: '/lab/creative-tools/base64',
            bgGradient: 'from-lime-500/20 to-green-500/20',
            hoverBorder: 'hover:border-lime-500'
        }
    ]

    return (
        <PageWrapper>
            <div className="navbar-safe-area min-h-screen relative overflow-hidden">

                {/* 返回按钮 */}
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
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
                <div className="relative py-16">
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="flex items-center gap-4 mb-6"
                        >
                            <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center">
                                <Sparkles className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-4xl md:text-5xl font-bold text-white">
                                    创意工具
                                </h1>
                                <p className="text-lg text-gray-300 mt-2">
                                    提高效率的实用工具，让工作更轻松
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* 工具列表 */}
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tools.map((tool, index) => (
                            <motion.div
                                key={tool.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="group"
                            >
                                <Link href={tool.link} prefetch={false}>
                                    <div className={`relative h-full bg-gray-800/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-700 ${tool.hoverBorder} transition-all duration-300 hover:transform hover:scale-105`}>
                                        {/* 工具图标 */}
                                        <div className={`relative h-32 bg-gradient-to-br ${tool.bgGradient} flex items-center justify-center`}>
                                            <span className="text-6xl">{tool.icon}</span>
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                                <Wand2 className="w-12 h-12 text-white" />
                                            </div>
                                        </div>

                                        {/* 工具信息 */}
                                        <div className="p-6">
                                            <div className="flex items-start justify-between mb-2">
                                                <h3 className="text-xl font-semibold text-white">
                                                    {tool.title}
                                                </h3>
                                                <span className="text-xs bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded">
                                                    {tool.category}
                                                </span>
                                            </div>
                                            <p className="text-gray-400 text-sm mb-4">
                                                {tool.description}
                                            </p>

                                            {/* 功能特性 */}
                                            <div className="space-y-2">
                                                {tool.features.map((feature) => (
                                                    <div
                                                        key={feature}
                                                        className="flex items-center gap-2 text-sm text-gray-300"
                                                    >
                                                        <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full" />
                                                        <span>{feature}</span>
                                                    </div>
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

