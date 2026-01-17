'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Code, Palette, Zap, Globe, Heart, Star } from 'lucide-react'
import Link from 'next/link'

/**
 * 3D 卡片翻转效果
 * 基于 CSS 3D 变换的卡片翻转效果
 */
export default function CardFlipPage() {
    const [flipped, setFlipped] = useState<number[]>([])

    const cards = [
        {
            id: 1,
            icon: Code,
            title: '前端开发',
            front: 'Frontend',
            back: 'HTML, CSS, JavaScript, React, Vue',
            color: 'from-blue-500 to-cyan-500'
        },
        {
            id: 2,
            icon: Palette,
            title: 'UI 设计',
            front: 'Design',
            back: 'Figma, Sketch, Adobe XD, Photoshop',
            color: 'from-purple-500 to-pink-500'
        },
        {
            id: 3,
            icon: Zap,
            title: '性能优化',
            front: 'Performance',
            back: 'Webpack, Vite, Lazy Loading, CDN',
            color: 'from-yellow-500 to-orange-500'
        },
        {
            id: 4,
            icon: Globe,
            title: '全栈开发',
            front: 'Full Stack',
            back: 'Node.js, Express, MongoDB, MySQL',
            color: 'from-green-500 to-emerald-500'
        },
        {
            id: 5,
            icon: Heart,
            title: '用户体验',
            front: 'UX',
            back: 'User Research, Wireframe, Prototype',
            color: 'from-red-500 to-rose-500'
        },
        {
            id: 6,
            icon: Star,
            title: '最佳实践',
            front: 'Best Practice',
            back: 'Clean Code, Testing, Documentation',
            color: 'from-indigo-500 to-purple-500'
        }
    ]

    const toggleFlip = (id: number) => {
        setFlipped(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        )
    }

    return (
        <div className="relative w-full min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black overflow-hidden">
            {/* 背景装饰 */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
            </div>

            {/* 返回按钮 */}
            <div className="absolute top-8 left-8 z-20">
                <Link href="/lab/cool-websites">
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm text-white rounded-lg border border-gray-700 hover:border-blue-500 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>返回</span>
                    </motion.button>
                </Link>
            </div>

            {/* 内容 */}
            <div className="relative z-10 container mx-auto px-4 py-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                        3D 卡片翻转
                    </h1>
                    <p className="text-gray-400 text-lg">
                        点击卡片查看翻转效果
                    </p>
                </motion.div>

                {/* 卡片网格 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {cards.map((card, index) => (
                        <motion.div
                            key={card.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="perspective-1000"
                            style={{ perspective: '1000px' }}
                        >
                            <div
                                className="relative w-full h-64 cursor-pointer transition-transform duration-700 preserve-3d"
                                style={{
                                    transformStyle: 'preserve-3d',
                                    transform: flipped.includes(card.id) ? 'rotateY(180deg)' : 'rotateY(0deg)'
                                }}
                                onClick={() => toggleFlip(card.id)}
                            >
                                {/* 正面 */}
                                <div
                                    className="absolute inset-0 w-full h-full backface-hidden rounded-2xl overflow-hidden"
                                    style={{ backfaceVisibility: 'hidden' }}
                                >
                                    <div className={`w-full h-full bg-gradient-to-br ${card.color} p-8 flex flex-col items-center justify-center`}>
                                        <card.icon className="w-16 h-16 text-white mb-4" />
                                        <h3 className="text-2xl font-bold text-white mb-2">{card.front}</h3>
                                        <p className="text-white/80">{card.title}</p>
                                    </div>
                                </div>

                                {/* 背面 */}
                                <div
                                    className="absolute inset-0 w-full h-full backface-hidden rounded-2xl overflow-hidden"
                                    style={{
                                        backfaceVisibility: 'hidden',
                                        transform: 'rotateY(180deg)'
                                    }}
                                >
                                    <div className="w-full h-full bg-gray-800 border-2 border-gray-700 p-8 flex flex-col items-center justify-center">
                                        <h3 className="text-xl font-bold text-white mb-4">{card.title}</h3>
                                        <p className="text-gray-300 text-center">{card.back}</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    )
}

