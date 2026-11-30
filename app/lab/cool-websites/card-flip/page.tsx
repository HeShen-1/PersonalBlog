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
            frontColor: 'from-blue-500 to-cyan-500',
            backColor: 'from-cyan-600 to-blue-700',
            glowColor: 'shadow-blue-500/50'
        },
        {
            id: 2,
            icon: Palette,
            title: 'UI 设计',
            front: 'Design',
            back: 'Figma, Sketch, Adobe XD, Photoshop',
            frontColor: 'from-purple-500 to-pink-500',
            backColor: 'from-pink-600 to-purple-700',
            glowColor: 'shadow-purple-500/50'
        },
        {
            id: 3,
            icon: Zap,
            title: '性能优化',
            front: 'Performance',
            back: 'Webpack, Vite, Lazy Loading, CDN',
            frontColor: 'from-yellow-500 to-orange-500',
            backColor: 'from-orange-600 to-yellow-700',
            glowColor: 'shadow-orange-500/50'
        },
        {
            id: 4,
            icon: Globe,
            title: '全栈开发',
            front: 'Full Stack',
            back: 'Node.js, Express, MongoDB, MySQL',
            frontColor: 'from-green-500 to-emerald-500',
            backColor: 'from-emerald-600 to-green-700',
            glowColor: 'shadow-green-500/50'
        },
        {
            id: 5,
            icon: Heart,
            title: '用户体验',
            front: 'UX',
            back: 'User Research, Wireframe, Prototype',
            frontColor: 'from-red-500 to-rose-500',
            backColor: 'from-rose-600 to-red-700',
            glowColor: 'shadow-red-500/50'
        },
        {
            id: 6,
            icon: Star,
            title: '最佳实践',
            front: 'Best Practice',
            back: 'Clean Code, Testing, Documentation',
            frontColor: 'from-indigo-500 to-purple-500',
            backColor: 'from-purple-600 to-indigo-700',
            glowColor: 'shadow-indigo-500/50'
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
            <div className="absolute top-20 left-8 z-20">
                <Link href="/lab/cool-websites" prefetch={false}>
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
                            <motion.div
                                className="relative w-full h-64 cursor-pointer preserve-3d"
                                style={{
                                    transformStyle: 'preserve-3d',
                                }}
                                animate={{
                                    rotateY: flipped.includes(card.id) ? 180 : 0
                                }}
                                transition={{
                                    duration: 0.6,
                                    ease: [0.4, 0.0, 0.2, 1]
                                }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => toggleFlip(card.id)}
                            >
                                {/* 正面 */}
                                <div
                                    className={`absolute inset-0 w-full h-full backface-hidden rounded-2xl overflow-hidden shadow-2xl ${card.glowColor}`}
                                    style={{ backfaceVisibility: 'hidden' }}
                                >
                                    <div className={`w-full h-full bg-gradient-to-br ${card.frontColor} p-8 flex flex-col items-center justify-center relative`}>
                                        {/* 装饰性光效 */}
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl" />
                                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
                                        
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ delay: index * 0.1 + 0.2, type: 'spring' }}
                                        >
                                            <card.icon className="w-16 h-16 text-white mb-4 drop-shadow-lg" />
                                        </motion.div>
                                        <h3 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">{card.front}</h3>
                                        <p className="text-white/90 font-medium">{card.title}</p>
                                        
                                        {/* 点击提示 */}
                                        <div className="absolute bottom-4 text-white/60 text-sm">
                                            点击翻转 →
                                        </div>
                                    </div>
                                </div>

                                {/* 背面 */}
                                <div
                                    className={`absolute inset-0 w-full h-full backface-hidden rounded-2xl overflow-hidden shadow-2xl ${card.glowColor}`}
                                    style={{
                                        backfaceVisibility: 'hidden',
                                        transform: 'rotateY(180deg)'
                                    }}
                                >
                                    <div className={`w-full h-full bg-gradient-to-br ${card.backColor} p-8 flex flex-col items-center justify-center relative`}>
                                        {/* 装饰性光效 */}
                                        <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full blur-3xl" />
                                        <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
                                        
                                        {/* 装饰性图案 */}
                                        <div className="absolute inset-0 opacity-10">
                                            <div className="absolute top-4 right-4">
                                                <card.icon className="w-32 h-32 text-white" />
                                            </div>
                                        </div>
                                        
                                        <div className="relative z-10">
                                            <div className="w-12 h-1 bg-white/50 rounded-full mb-6 mx-auto" />
                                            <h3 className="text-2xl font-bold text-white mb-6 text-center drop-shadow-lg">
                                                {card.title}
                                            </h3>
                                            <p className="text-white/90 text-center leading-relaxed font-medium">
                                                {card.back}
                                            </p>
                                            <div className="w-12 h-1 bg-white/50 rounded-full mt-6 mx-auto" />
                                        </div>
                                        
                                        {/* 点击提示 */}
                                        <div className="absolute bottom-4 text-white/60 text-sm">
                                            ← 点击返回
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    )
}

