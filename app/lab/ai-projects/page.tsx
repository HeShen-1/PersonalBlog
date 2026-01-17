'use client'

import { motion } from 'framer-motion'
import { Cpu, Brain, Sparkles, Zap, ArrowLeft, TrendingUp } from 'lucide-react'
import PageWrapper from '../../components/PageWrapper'
import Link from 'next/link'

/**
 * AI 项目页面
 * 展示人工智能相关的创新应用
 */
export default function AIProjectsPage() {
    // AI 项目列表
    const aiProjects = [
        {
            id: 1,
            title: 'AI 聊天助手',
            description: '基于大语言模型的智能对话系统',
            icon: '💬',
            category: 'NLP',
            status: '运行中',
            features: ['多轮对话', '上下文理解', '知识问答'],
            tech: ['GPT-4', 'LangChain', 'Vector DB'],
            link: '/lab/ai-projects/chat-assistant'
        },
        {
            id: 2,
            title: '图像识别',
            description: '基于深度学习的图像分类和物体检测',
            icon: '🖼️',
            category: 'Computer Vision',
            status: '运行中',
            features: ['物体检测', '图像分类', '实时识别'],
            tech: ['YOLO', 'TensorFlow.js', 'CNN'],
            link: '/lab/ai-projects/image-recognition'
        },
        {
            id: 3,
            title: '文本生成',
            description: 'AI 驱动的创意文本生成工具',
            icon: '✍️',
            category: 'NLP',
            status: '运行中',
            features: ['文章生成', '诗歌创作', '代码生成'],
            tech: ['GPT-3.5', 'Prompt Engineering', 'API'],
            link: '/lab/ai-projects/text-generation'
        },
        {
            id: 4,
            title: '语音合成',
            description: '文本转语音的 TTS 系统',
            icon: '🔊',
            category: 'Speech',
            status: '开发中',
            features: ['多语言支持', '情感语音', '自定义音色'],
            tech: ['TTS', 'Web Speech API', 'Azure'],
            link: '/lab/ai-projects/text-to-speech'
        },
        {
            id: 5,
            title: '智能推荐',
            description: '基于协同过滤的个性化推荐系统',
            icon: '🎯',
            category: 'Recommendation',
            status: '运行中',
            features: ['协同过滤', '内容推荐', '实时更新'],
            tech: ['Machine Learning', 'Python', 'Redis'],
            link: '/lab/ai-projects/recommendation'
        },
        {
            id: 6,
            title: '情感分析',
            description: '文本情感倾向分析工具',
            icon: '😊',
            category: 'NLP',
            status: '运行中',
            features: ['情感分类', '情绪识别', '舆情分析'],
            tech: ['BERT', 'Sentiment Analysis', 'NLP'],
            link: '/lab/ai-projects/sentiment-analysis'
        },
        {
            id: 7,
            title: '智能问答',
            description: '基于知识图谱的问答系统',
            icon: '❓',
            category: 'Knowledge Graph',
            status: '开发中',
            features: ['知识检索', '语义理解', '推理问答'],
            tech: ['Knowledge Graph', 'Neo4j', 'RAG'],
            link: '/lab/ai-projects/qa-system'
        },
        {
            id: 8,
            title: 'AI 绘画',
            description: '文本到图像的 AI 生成工具',
            icon: '🎨',
            category: 'Image Generation',
            status: '运行中',
            features: ['文生图', '风格迁移', '图像编辑'],
            tech: ['Stable Diffusion', 'DALL-E', 'API'],
            link: '/lab/ai-projects/ai-painting'
        },
        {
            id: 9,
            title: '代码助手',
            description: 'AI 驱动的代码补全和优化工具',
            icon: '💻',
            category: 'Code AI',
            status: '运行中',
            features: ['代码补全', '错误检测', '代码优化'],
            tech: ['Codex', 'GitHub Copilot', 'AST'],
            link: '/lab/ai-projects/code-assistant'
        }
    ]

    const statusColors: Record<string, string> = {
        '运行中': 'bg-green-500/20 text-green-300 border-green-500/50',
        '开发中': 'bg-blue-500/20 text-blue-300 border-blue-500/50',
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
                            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center">
                                <Cpu className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-4xl md:text-5xl font-bold text-white">
                                    AI 项目
                                </h1>
                                <p className="text-lg text-gray-300 mt-2">
                                    人工智能相关的创新应用，探索 AI 的无限可能
                                </p>
                            </div>
                        </motion.div>

                        {/* 统计信息 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="grid grid-cols-3 gap-4 mt-8"
                        >
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                                <div className="flex items-center gap-2 text-indigo-400 mb-2">
                                    <Brain className="w-5 h-5" />
                                    <span className="text-sm">总项目</span>
                                </div>
                                <p className="text-2xl font-bold text-white">{aiProjects.length}</p>
                            </div>
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                                <div className="flex items-center gap-2 text-green-400 mb-2">
                                    <Zap className="w-5 h-5" />
                                    <span className="text-sm">运行中</span>
                                </div>
                                <p className="text-2xl font-bold text-white">
                                    {aiProjects.filter(p => p.status === '运行中').length}
                                </p>
                            </div>
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                                <div className="flex items-center gap-2 text-blue-400 mb-2">
                                    <TrendingUp className="w-5 h-5" />
                                    <span className="text-sm">开发中</span>
                                </div>
                                <p className="text-2xl font-bold text-white">
                                    {aiProjects.filter(p => p.status === '开发中').length}
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* AI 项目列表 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {aiProjects.map((project, index) => (
                            <motion.div
                                key={project.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.05 }}
                                className="group"
                            >
                                <Link href={project.link}>
                                    <div className="relative h-full bg-gray-800/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-700 hover:border-indigo-500 transition-all duration-300 hover:transform hover:scale-105">
                                        {/* 项目图标 */}
                                        <div className="relative h-32 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
                                            <span className="text-6xl">{project.icon}</span>
                                            <div className="absolute top-4 right-4">
                                                <span className={`text-xs px-3 py-1 rounded-full border ${statusColors[project.status]}`}>
                                                    {project.status}
                                                </span>
                                            </div>
                                        </div>

                                        {/* 项目信息 */}
                                        <div className="p-6">
                                            <div className="flex items-start justify-between mb-2">
                                                <h3 className="text-xl font-semibold text-white">
                                                    {project.title}
                                                </h3>
                                                <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded">
                                                    {project.category}
                                                </span>
                                            </div>
                                            <p className="text-gray-400 text-sm mb-4">
                                                {project.description}
                                            </p>

                                            {/* 功能特性 */}
                                            <div className="space-y-2 mb-4">
                                                {project.features.map((feature) => (
                                                    <div
                                                        key={feature}
                                                        className="flex items-center gap-2 text-sm text-gray-300"
                                                    >
                                                        <Sparkles className="w-3 h-3 text-indigo-400" />
                                                        <span>{feature}</span>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* 技术标签 */}
                                            <div className="flex flex-wrap gap-2">
                                                {project.tech.map((tech) => (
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

