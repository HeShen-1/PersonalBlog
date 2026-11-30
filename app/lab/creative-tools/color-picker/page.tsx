'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Copy, Check, Palette, Sparkles, Plus, Trash2, Edit2, Save } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'

/**
 * 颜色选择器工具页面
 * 提供取色器、调色板生成、渐变预览等功能
 */
export default function ColorPickerPage() {
    // 当前选中的颜色
    const [currentColor, setCurrentColor] = useState('#3b82f6')
    // 复制状态
    const [copied, setCopied] = useState<string | null>(null)
    // 调色板颜色数组
    const [palette, setPalette] = useState<string[]>([])
    // 用户自定义颜色数组
    const [customColors, setCustomColors] = useState<string[]>([
        '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e',
        '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
        '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#64748b'
    ])
    // 正在编辑的颜色索引
    const [editingIndex, setEditingIndex] = useState<number | null>(null)
    // 编辑中的颜色值
    const [editingColor, setEditingColor] = useState<string>('')
    // 用于生成和谐调色板的基础颜色（独立于当前显示颜色）
    const [paletteBaseColor, setPaletteBaseColor] = useState('#3b82f6')

    /**
     * 将HEX颜色转换为RGB格式
     */
    const hexToRgb = (hex: string) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
        if (!result || !result[1] || !result[2] || !result[3]) return null
        
        return {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        }
    }

    /**
     * 将HEX颜色转换为HSL格式
     */
    const hexToHsl = (hex: string) => {
        const rgb = hexToRgb(hex)
        if (!rgb) return null

        const r = rgb.r / 255
        const g = rgb.g / 255
        const b = rgb.b / 255

        const max = Math.max(r, g, b)
        const min = Math.min(r, g, b)
        let h = 0
        let s = 0
        const l = (max + min) / 2

        if (max !== min) {
            const d = max - min
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

            switch (max) {
                case r:
                    h = ((g - b) / d + (g < b ? 6 : 0)) / 6
                    break
                case g:
                    h = ((b - r) / d + 2) / 6
                    break
                case b:
                    h = ((r - g) / d + 4) / 6
                    break
            }
        }

        return {
            h: Math.round(h * 360),
            s: Math.round(s * 100),
            l: Math.round(l * 100)
        }
    }

    /**
     * 生成和谐的调色板
     * @param baseColor 基础颜色
     * @param randomize 是否随机生成（用于重新生成按钮）
     */
    const generatePalette = (baseColor: string, randomize: boolean = false) => {
        const hsl = hexToHsl(baseColor)
        if (!hsl) return

        const colors: string[] = []
        
        // 如果是随机生成，添加随机偏移量
        const randomOffset = randomize ? Math.floor(Math.random() * 360) : 0
        
        // 1. 类似色（相邻30度）- 左侧
        colors.push(hslToHex((hsl.h - 30 + randomOffset + 360) % 360, hsl.s, hsl.l))
        
        // 2. 基础颜色
        colors.push(hslToHex((hsl.h + randomOffset) % 360, hsl.s, hsl.l))
        
        // 3. 类似色（相邻30度）- 右侧
        colors.push(hslToHex((hsl.h + 30 + randomOffset + 360) % 360, hsl.s, hsl.l))
        
        // 4. 三角色（120度）
        colors.push(hslToHex((hsl.h + 120 + randomOffset) % 360, hsl.s, hsl.l))
        
        // 5. 互补色（相对180度）
        colors.push(hslToHex((hsl.h + 180 + randomOffset) % 360, hsl.s, hsl.l))
        
        // 6. 三角色（240度）
        colors.push(hslToHex((hsl.h + 240 + randomOffset) % 360, hsl.s, hsl.l))
        
        // 7. 明度变化（更亮）
        const lighterL = Math.min(90, hsl.l + 25)
        colors.push(hslToHex((hsl.h + randomOffset) % 360, hsl.s, lighterL))
        
        // 8. 明度变化（更暗）
        const darkerL = Math.max(15, hsl.l - 25)
        colors.push(hslToHex((hsl.h + randomOffset) % 360, hsl.s, darkerL))
        
        // 9. 饱和度变化（降低饱和度，增加明度）
        const lowerS = Math.max(15, hsl.s - 40)
        const adjustedL = Math.min(75, hsl.l + 10)
        colors.push(hslToHex((hsl.h + randomOffset) % 360, lowerS, adjustedL))

        setPalette(colors)
    }

    /**
     * 将HSL转换为HEX格式
     */
    const hslToHex = (h: number, s: number, l: number): string => {
        l /= 100
        const a = (s * Math.min(l, 1 - l)) / 100
        const f = (n: number): string => {
            const k = (n + h / 30) % 12
            const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
            return Math.round(255 * color)
                .toString(16)
                .padStart(2, '0')
        }
        return `#${f(0)}${f(8)}${f(4)}`
    }

    /**
     * 复制颜色值到剪贴板
     */
    const copyToClipboard = (text: string, type: string) => {
        navigator.clipboard.writeText(text)
        setCopied(type)
        setTimeout(() => setCopied(null), 2000)
    }

    /**
     * 添加新颜色到自定义调色板
     */
    const addCustomColor = () => {
        if (customColors.length < 24) {
            setCustomColors([...customColors, currentColor])
        }
    }

    /**
     * 删除自定义颜色
     */
    const deleteCustomColor = (index: number) => {
        const newColors = customColors.filter((_, i) => i !== index)
        setCustomColors(newColors)
    }

    /**
     * 开始编辑颜色
     */
    const startEditColor = (index: number) => {
        setEditingIndex(index)
        setEditingColor(customColors[index] ?? '#ffffff')
    }

    /**
     * 保存编辑的颜色
     */
    const saveEditColor = () => {
        if (editingIndex !== null) {
            const newColors = [...customColors]
            newColors[editingIndex] = editingColor
            setCustomColors(newColors)
            setEditingIndex(null)
        }
    }

    /**
     * 从本地存储加载自定义颜色
     */
    useEffect(() => {
        const saved = localStorage.getItem('customColors')
        if (saved) {
            try {
                setCustomColors(JSON.parse(saved))
            } catch (e) {
                // 加载自定义颜色失败，使用默认颜色
            }
        }
    }, [])

    /**
     * 保存自定义颜色到本地存储
     */
    useEffect(() => {
        localStorage.setItem('customColors', JSON.stringify(customColors))
    }, [customColors])

    // 初始化时生成调色板
    useEffect(() => {
        generatePalette(paletteBaseColor, false)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paletteBaseColor])

    const rgb = hexToRgb(currentColor)
    const hsl = hexToHsl(currentColor)

    return (
        <PageWrapper>
            <div className="navbar-safe-area min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/30 to-pink-900/20 relative overflow-hidden">
                {/* 背景装饰 */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                    <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
                </div>
                {/* 返回按钮 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                    <Link href="/lab/creative-tools" prefetch={false}>
                        <motion.button
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span>返回工具列表</span>
                        </motion.button>
                    </Link>
                </div>

                {/* 页面标题 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-4 mb-8"
                    >
                        <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-500 rounded-2xl flex items-center justify-center">
                            <Palette className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-white">颜色选择器</h1>
                            <p className="text-gray-300 mt-2">强大的颜色选择和调色板生成工具</p>
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* 左侧：颜色选择器 */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="space-y-6"
                        >
                            {/* 颜色预览 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-xl font-semibold text-white mb-4">颜色预览</h3>
                                <div
                                    className="w-full h-48 rounded-xl shadow-2xl transition-all duration-300"
                                    style={{ backgroundColor: currentColor }}
                                />
                                <div className="mt-4">
                                    <input
                                        type="color"
                                        value={currentColor}
                                        onChange={(e) => {
                                            setCurrentColor(e.target.value)
                                            setPaletteBaseColor(e.target.value)
                                        }}
                                        className="w-full h-16 rounded-xl cursor-pointer"
                                    />
                                </div>
                            </div>

                            {/* 颜色值 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-xl font-semibold text-white mb-4">颜色值</h3>
                                <div className="space-y-3">
                                    {/* HEX */}
                                    <div className="flex items-center justify-between bg-gray-900/50 rounded-lg p-3">
                                        <div>
                                            <div className="text-sm text-gray-400">HEX</div>
                                            <div className="text-white font-mono">{currentColor.toUpperCase()}</div>
                                        </div>
                                        <button
                                            onClick={() => copyToClipboard(currentColor, 'hex')}
                                            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                                        >
                                            {copied === 'hex' ? (
                                                <Check className="w-5 h-5 text-green-400" />
                                            ) : (
                                                <Copy className="w-5 h-5 text-gray-400" />
                                            )}
                                        </button>
                                    </div>

                                    {/* RGB */}
                                    {rgb && (
                                        <div className="flex items-center justify-between bg-gray-900/50 rounded-lg p-3">
                                            <div>
                                                <div className="text-sm text-gray-400">RGB</div>
                                                <div className="text-white font-mono">
                                                    rgb({rgb.r}, {rgb.g}, {rgb.b})
                                                </div>
                                            </div>
                                            <button
                                                onClick={() =>
                                                    copyToClipboard(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, 'rgb')
                                                }
                                                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                                            >
                                                {copied === 'rgb' ? (
                                                    <Check className="w-5 h-5 text-green-400" />
                                                ) : (
                                                    <Copy className="w-5 h-5 text-gray-400" />
                                                )}
                                            </button>
                                        </div>
                                    )}

                                    {/* HSL */}
                                    {hsl && (
                                        <div className="flex items-center justify-between bg-gray-900/50 rounded-lg p-3">
                                            <div>
                                                <div className="text-sm text-gray-400">HSL</div>
                                                <div className="text-white font-mono">
                                                    hsl({hsl.h}, {hsl.s}%, {hsl.l}%)
                                                </div>
                                            </div>
                                            <button
                                                onClick={() =>
                                                    copyToClipboard(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`, 'hsl')
                                                }
                                                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                                            >
                                                {copied === 'hsl' ? (
                                                    <Check className="w-5 h-5 text-green-400" />
                                                ) : (
                                                    <Copy className="w-5 h-5 text-gray-400" />
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>

                        {/* 右侧：调色板 */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            className="space-y-6"
                        >
                            {/* 和谐调色板 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-semibold text-white">和谐调色板</h3>
                                    <button
                                        onClick={() => generatePalette(paletteBaseColor, true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors"
                                    >
                                        <Sparkles className="w-4 h-4" />
                                        <span>重新生成</span>
                                    </button>
                                </div>
                                <div className="grid grid-cols-3 gap-3">
                                    {palette.map((color, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="group cursor-pointer"
                                            onClick={() => {
                                                setCurrentColor(color)
                                                setPaletteBaseColor(color)
                                            }}
                                        >
                                            <div
                                                className="w-full h-20 rounded-lg shadow-lg group-hover:scale-105 transition-transform"
                                                style={{ backgroundColor: color }}
                                            />
                                            <div className="text-center mt-2 text-xs text-gray-400 font-mono">
                                                {color.toUpperCase()}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>

                            {/* 自定义调色板 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-semibold text-white">我的调色板</h3>
                                    <button
                                        onClick={addCustomColor}
                                        disabled={customColors.length >= 24}
                                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Plus className="w-4 h-4" />
                                        <span>添加当前颜色</span>
                                    </button>
                                </div>
                                <div className="text-sm text-gray-400 mb-4">
                                    点击颜色使用，长按编辑或删除 ({customColors.length}/24)
                                </div>
                                <div className="grid grid-cols-6 gap-3">
                                    {customColors.map((color, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.8 }}
                                            className="relative group"
                                        >
                                            {editingIndex === index ? (
                                                // 编辑模式
                                                <div className="relative">
                                                    <input
                                                        type="color"
                                                        value={editingColor}
                                                        onChange={(e) => setEditingColor(e.target.value)}
                                                        className="w-full h-12 rounded-lg cursor-pointer"
                                                    />
                                                    <button
                                                        onClick={saveEditColor}
                                                        className="absolute -top-2 -right-2 p-1.5 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-lg transition-colors z-10"
                                                    >
                                                        <Save className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            ) : (
                                                // 显示模式
                                                <div className="relative">
                                                    <button
                                                        onClick={() => setCurrentColor(color)}
                                                        className="w-full h-12 rounded-lg shadow-lg hover:scale-105 transition-transform"
                                                        style={{ backgroundColor: color }}
                                                    />
                                                    {/* 悬停时显示操作按钮 */}
                                                    <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 pointer-events-none">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                startEditColor(index)
                                                            }}
                                                            className="p-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition-colors pointer-events-auto"
                                                        >
                                                            <Edit2 className="w-3 h-3" />
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                deleteCustomColor(index)
                                                            }}
                                                            className="p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg transition-colors pointer-events-auto"
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </motion.div>
                                    ))}
                                    {/* 空位占位符 */}
                                    {customColors.length < 24 && (
                                        <button
                                            onClick={addCustomColor}
                                            className="w-full h-12 rounded-lg border-2 border-dashed border-gray-600 hover:border-purple-500 hover:bg-purple-500/10 transition-all flex items-center justify-center"
                                        >
                                            <Plus className="w-5 h-5 text-gray-500" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
}

