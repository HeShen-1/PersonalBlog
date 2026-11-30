'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

/**
 * 视差滚动效果
 * 多层视差滚动效果展示
 */
export default function ParallaxPage() {
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleScroll = () => {
            const scrolled = window.scrollY
            const layers = document.querySelectorAll('.parallax-layer')

            layers.forEach((layer, index) => {
                const speed = (index + 1) * 0.2
                const yPos = -(scrolled * speed)
                ;(layer as HTMLElement).style.transform = `translateY(${yPos}px)`
            })
        }

        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    return (
        <div ref={containerRef} className="relative w-full min-h-[300vh] bg-black overflow-x-hidden">
            {/* 返回按钮 */}
            <div className="fixed top-20 left-8 z-50">
                <Link href="/lab/cool-websites" prefetch={false}>
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm text-white rounded-lg border border-gray-700 hover:border-purple-500 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>返回</span>
                    </motion.button>
                </Link>
            </div>

            {/* 视差层 */}
            <div className="fixed inset-0 overflow-hidden">
                {/* 背景层 - 最慢 */}
                <div className="parallax-layer absolute inset-0 flex items-center justify-center">
                    <div className="w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
                </div>

                {/* 中间层 */}
                <div className="parallax-layer absolute inset-0 flex items-center justify-center">
                    <div className="w-64 h-64 bg-blue-500/30 rounded-full blur-2xl translate-x-32 translate-y-32" />
                </div>

                {/* 前景层 - 最快 */}
                <div className="parallax-layer absolute inset-0 flex items-center justify-center">
                    <div className="w-48 h-48 bg-pink-500/40 rounded-full blur-xl -translate-x-32 -translate-y-32" />
                </div>
            </div>

            {/* 内容 */}
            <div className="relative z-10">
                <div className="min-h-screen flex items-center justify-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center"
                    >
                        <h1 className="text-6xl md:text-8xl font-bold text-white mb-4">
                            视差滚动
                        </h1>
                        <p className="text-xl text-gray-400">
                            向下滚动查看效果
                        </p>
                    </motion.div>
                </div>

                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center max-w-2xl px-4">
                        <h2 className="text-4xl font-bold text-white mb-4">
                            多层视差
                        </h2>
                        <p className="text-lg text-gray-300">
                            不同的层以不同的速度移动，创造出深度感
                        </p>
                    </div>
                </div>

                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center max-w-2xl px-4">
                        <h2 className="text-4xl font-bold text-white mb-4">
                            沉浸式体验
                        </h2>
                        <p className="text-lg text-gray-300">
                            视差滚动为网页增添了动态和深度
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

