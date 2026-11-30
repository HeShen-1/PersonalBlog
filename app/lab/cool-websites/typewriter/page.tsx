'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

/**
 * 打字机效果
 * 逐字显示的打字机动画效果
 */
export default function TypewriterPage() {
    const [currentTextIndex, setCurrentTextIndex] = useState(0)
    const [currentText, setCurrentText] = useState('')
    const [isDeleting, setIsDeleting] = useState(false)

    const texts = [
        '欢迎来到我的网站',
        'Welcome to my website',
        '这是一个打字机效果',
        'This is a typewriter effect',
        '让文字动起来',
        'Make text come alive'
    ]

    useEffect(() => {
        const fullText = texts[currentTextIndex]
        if (!fullText) return // 如果 fullText 为 undefined，直接返回
        
        const typingSpeed = isDeleting ? 50 : 150
        const pauseTime = 2000

        const timer = setTimeout(() => {
            if (!isDeleting) {
                if (currentText.length < fullText.length) {
                    setCurrentText(fullText.slice(0, currentText.length + 1))
                } else {
                    setTimeout(() => setIsDeleting(true), pauseTime)
                }
            } else {
                if (currentText.length > 0) {
                    setCurrentText(currentText.slice(0, -1))
                } else {
                    setIsDeleting(false)
                    setCurrentTextIndex((currentTextIndex + 1) % texts.length)
                }
            }
        }, typingSpeed)

        return () => clearTimeout(timer)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentText, isDeleting, currentTextIndex])

    return (
        <div className="relative w-full min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 overflow-hidden">
            {/* 返回按钮 */}
            <div className="absolute top-20 left-8 z-20">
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

            {/* 打字机效果 */}
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl md:text-6xl font-bold text-white mb-8"
                    >
                        打字机效果
                    </motion.h1>
                    <div className="text-2xl md:text-4xl text-purple-300 font-mono h-20 flex items-center justify-center">
                        <span>{currentText}</span>
                        <span className="animate-pulse ml-1">|</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

