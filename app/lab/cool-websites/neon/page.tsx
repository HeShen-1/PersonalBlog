'use client'

import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

/**
 * 霓虹灯文字效果
 * 发光霓虹灯效果的文字动画
 */
export default function NeonPage() {
    // 用户输入的自定义文字
    const [customText, setCustomText] = useState('霓虹灯文字效果')
    // 选择的颜色
    const [selectedColor, setSelectedColor] = useState('purple')

    const neonTexts = [
        { text: 'NEON', color: 'text-pink-500', shadow: 'shadow-pink-500' },
        { text: 'GLOW', color: 'text-blue-500', shadow: 'shadow-blue-500' },
        { text: 'CYBER', color: 'text-purple-500', shadow: 'shadow-purple-500' },
        { text: 'FUTURE', color: 'text-cyan-500', shadow: 'shadow-cyan-500' },
    ]

    // 颜色选项
    const colorOptions = [
        { name: 'purple', color: '#a855f7', label: '紫色' },
        { name: 'pink', color: '#ec4899', label: '粉色' },
        { name: 'blue', color: '#3b82f6', label: '蓝色' },
        { name: 'cyan', color: '#06b6d4', label: '青色' },
        { name: 'green', color: '#10b981', label: '绿色' },
        { name: 'yellow', color: '#eab308', label: '黄色' },
        { name: 'red', color: '#ef4444', label: '红色' },
        { name: 'orange', color: '#f97316', label: '橙色' },
    ]

    // 获取当前选择的颜色值
    const getCurrentColor = () => {
        return colorOptions.find(c => c.name === selectedColor)?.color || '#a855f7'
    }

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
            <div className="absolute top-20 left-8 z-20">
                <Link href="/lab/cool-websites" prefetch={false}>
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

                {/* 用户自定义文字输入区域 */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1 }}
                    className="mt-16 flex flex-col items-center gap-6 w-full max-w-2xl px-4"
                >
                    {/* 自定义文字显示 */}
                    <motion.h2
                        key={customText + selectedColor}
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="text-4xl md:text-6xl font-bold text-center break-words"
                        style={{
                            color: getCurrentColor(),
                            textShadow: `
                                0 0 10px ${getCurrentColor()},
                                0 0 20px ${getCurrentColor()},
                                0 0 40px ${getCurrentColor()},
                                0 0 80px ${getCurrentColor()},
                                0 0 120px ${getCurrentColor()}
                            `,
                            animation: 'flicker 3s infinite alternate'
                        }}
                    >
                        {customText || '输入你的文字...'}
                    </motion.h2>

                    {/* 输入框 */}
                    <div className="w-full bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30">
                        <label className="block text-gray-300 text-sm font-medium mb-3">
                            输入你的霓虹灯文字
                        </label>
                        <input
                            type="text"
                            value={customText}
                            onChange={(e) => setCustomText(e.target.value)}
                            placeholder="在这里输入文字..."
                            maxLength={50}
                            className="w-full px-4 py-3 bg-black/50 border border-purple-500/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                        />
                        <p className="text-gray-500 text-xs mt-2">
                            {customText.length} / 50 字符
                        </p>
                    </div>

                    {/* 颜色选择器 */}
                    <div className="w-full bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30">
                        <label className="block text-gray-300 text-sm font-medium mb-3">
                            选择霓虹灯颜色
                        </label>
                        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
                            {colorOptions.map((colorOption) => (
                                <button
                                    key={colorOption.name}
                                    onClick={() => setSelectedColor(colorOption.name)}
                                    className={`relative w-12 h-12 rounded-lg transition-all ${
                                        selectedColor === colorOption.name
                                            ? 'ring-2 ring-white scale-110'
                                            : 'hover:scale-105'
                                    }`}
                                    style={{
                                        backgroundColor: colorOption.color,
                                        boxShadow: selectedColor === colorOption.name
                                            ? `0 0 20px ${colorOption.color}`
                                            : `0 0 10px ${colorOption.color}40`
                                    }}
                                    title={colorOption.label}
                                >
                                    {selectedColor === colorOption.name && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="absolute inset-0 flex items-center justify-center"
                                        >
                                            <div className="w-3 h-3 bg-white rounded-full" />
                                        </motion.div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 提示文字 */}
                    <p className="text-gray-500 text-sm text-center">
                        💡 试试输入不同的文字和颜色，创造你的专属霓虹灯效果
                    </p>
                </motion.div>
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

