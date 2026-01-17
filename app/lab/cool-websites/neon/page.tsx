'use client'

import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

/**
 * 霓虹灯文字效果
 * 发光霓虹灯效果的文字动画
 */
export default function NeonPage() {
    const neonTexts = [
        { text: 'NEON', color: 'text-pink-500', shadow: 'shadow-pink-500' },
        { text: 'GLOW', color: 'text-blue-500', shadow: 'shadow-blue-500' },
        { text: 'CYBER', color: 'text-purple-500', shadow: 'shadow-purple-500' },
        { text: 'FUTURE', color: 'text-cyan-500', shadow: 'shadow-cyan-500' },
    ]

    return (
        <div className="relative w-full min-h-screen bg-black overflow-hidden">
            {/* 网格背景 */}
            <div className="absolute inset-0" style={{
                backgroundImage: `
                    linear-gradient(rgba(139, 92, 246, 0.1) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(139, 92, 246, 0.1) 1px, transparent 1px)
                `,
                backgroundSize: '50px 50px'
            }} />

            {/* 返回按钮 */}
            <div className="absolute top-8 left-8 z-20">
                <Link href="/lab/cool-websites">
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-900/80 backdrop-blur-sm text-white rounded-lg border border-purple-500/50 hover:border-purple-500 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>返回</span>
                    </motion.button>
                </Link>
            </div>

            {/* 霓虹灯文字 */}
            <div className="relative z-10 flex flex-col items-center justify-center min-h-screen gap-12">
                {neonTexts.map((item, index) => (
                    <motion.div
                        key={item.text}
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.2, duration: 0.5 }}
                    >
                        <h1
                            className={`text-6xl md:text-8xl font-bold ${item.color} neon-text`}
                            style={{
                                textShadow: `
                                    0 0 10px currentColor,
                                    0 0 20px currentColor,
                                    0 0 40px currentColor,
                                    0 0 80px currentColor,
                                    0 0 120px currentColor
                                `,
                                animation: `flicker ${2 + index * 0.5}s infinite alternate`
                            }}
                        >
                            {item.text}
                        </h1>
                    </motion.div>
                ))}

                {/* 副标题 */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1 }}
                    className="text-gray-400 text-xl mt-8"
                    style={{
                        textShadow: '0 0 10px rgba(139, 92, 246, 0.5)'
                    }}
                >
                    霓虹灯文字效果
                </motion.p>
            </div>

            {/* 添加闪烁动画 */}
            <style jsx>{`
                @keyframes flicker {
                    0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% {
                        opacity: 1;
                    }
                    20%, 24%, 55% {
                        opacity: 0.4;
                    }
                }
            `}</style>
        </div>
    )
}

