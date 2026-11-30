'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Copy, Check, Plus, Trash2 } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'

/**
 * CSS渐变生成器页面
 * 提供线性渐变、径向渐变的可视化生成
 */
export default function GradientGeneratorPage() {
    // 渐变类型
    const [gradientType, setGradientType] = useState<'linear' | 'radial'>('linear')
    // 渐变角度（线性渐变）
    const [angle, setAngle] = useState(90)
    // 颜色停止点
    const [colorStops, setColorStops] = useState([
        { color: '#667eea', position: 0 },
        { color: '#764ba2', position: 100 }
    ])
    // 复制状态
    const [copied, setCopied] = useState(false)

    /**
     * 添加颜色停止点
     */
    const addColorStop = () => {
        const lastStop = colorStops[colorStops.length - 1]
        const newPosition = colorStops.length > 0 && lastStop
            ? Math.min(100, lastStop.position + 20)
            : 50
        setColorStops([...colorStops, { color: '#ffffff', position: newPosition }])
    }

    /**
     * 删除颜色停止点
     */
    const removeColorStop = (index: number) => {
        if (colorStops.length > 2) {
            setColorStops(colorStops.filter((_, i) => i !== index))
        }
    }

    /**
     * 更新颜色停止点
     */
    const updateColorStop = (index: number, field: 'color' | 'position', value: string | number) => {
        const newStops = [...colorStops]
        const currentStop = newStops[index]
        if (currentStop) {
            newStops[index] = { 
                color: field === 'color' ? value as string : currentStop.color,
                position: field === 'position' ? value as number : currentStop.position
            }
            setColorStops(newStops)
        }
    }

    /**
     * 生成CSS代码
     */
    const generateCSS = () => {
        const sortedStops = [...colorStops].sort((a, b) => a.position - b.position)
        const stopsString = sortedStops.map(stop => `${stop.color} ${stop.position}%`).join(', ')
        
        if (gradientType === 'linear') {
            return `background: linear-gradient(${angle}deg, ${stopsString});`
        } else {
            return `background: radial-gradient(circle, ${stopsString});`
        }
    }

    /**
     * 生成内联样式
     */
    const generateStyle = () => {
        const sortedStops = [...colorStops].sort((a, b) => a.position - b.position)
        const stopsString = sortedStops.map(stop => `${stop.color} ${stop.position}%`).join(', ')
        
        if (gradientType === 'linear') {
            return { background: `linear-gradient(${angle}deg, ${stopsString})` }
        } else {
            return { background: `radial-gradient(circle, ${stopsString})` }
        }
    }

    /**
     * 复制CSS代码
     */
    const copyCSS = () => {
        navigator.clipboard.writeText(generateCSS())
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    /**
     * 预设渐变
     */
    const presets: Array<{
        name: string
        type: 'linear' | 'radial'
        angle: number
        stops: Array<{ color: string; position: number }>
    }> = [
        {
            name: '紫色梦幻',
            type: 'linear',
            angle: 135,
            stops: [
                { color: '#667eea', position: 0 },
                { color: '#764ba2', position: 100 }
            ]
        },
        {
            name: '日落橙',
            type: 'linear',
            angle: 90,
            stops: [
                { color: '#ff6b6b', position: 0 },
                { color: '#feca57', position: 100 }
            ]
        },
        {
            name: '海洋蓝',
            type: 'linear',
            angle: 180,
            stops: [
                { color: '#4facfe', position: 0 },
                { color: '#00f2fe', position: 100 }
            ]
        },
        {
            name: '森林绿',
            type: 'linear',
            angle: 45,
            stops: [
                { color: '#56ab2f', position: 0 },
                { color: '#a8e063', position: 100 }
            ]
        },
        {
            name: '彩虹',
            type: 'linear',
            angle: 90,
            stops: [
                { color: '#ff0000', position: 0 },
                { color: '#ff7f00', position: 20 },
                { color: '#ffff00', position: 40 },
                { color: '#00ff00', position: 60 },
                { color: '#0000ff', position: 80 },
                { color: '#8b00ff', position: 100 }
            ]
        },
        {
            name: '径向爆炸',
            type: 'radial',
            angle: 0,
            stops: [
                { color: '#f093fb', position: 0 },
                { color: '#f5576c', position: 100 }
            ]
        }
    ]

    /**
     * 应用预设
     */
    const applyPreset = (preset: typeof presets[0]) => {
        setGradientType(preset.type)
        setAngle(preset.angle)
        setColorStops(preset.stops)
    }

    return (
        <PageWrapper>
            <div className="navbar-safe-area min-h-screen bg-gradient-to-br from-gray-900 via-orange-900/30 to-pink-900/20 relative overflow-hidden">
                {/* 背景装饰 */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-20 left-10 w-72 h-72 bg-orange-500/10 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                    <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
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
                        <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-orange-500 rounded-2xl flex items-center justify-center text-3xl">
                            🌈
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-white">CSS 渐变生成器</h1>
                            <p className="text-gray-300 mt-2">可视化CSS渐变代码生成</p>
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* 左侧：渐变预览 */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="space-y-6"
                        >
                            {/* 渐变预览 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-xl font-semibold text-white mb-4">渐变预览</h3>
                                <div
                                    className="w-full h-80 rounded-xl shadow-2xl"
                                    style={generateStyle()}
                                />
                            </div>

                            {/* CSS代码 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-semibold text-white">CSS 代码</h3>
                                    <button
                                        onClick={copyCSS}
                                        className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors"
                                    >
                                        {copied ? (
                                            <>
                                                <Check className="w-4 h-4" />
                                                <span>已复制</span>
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="w-4 h-4" />
                                                <span>复制</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                                <div className="bg-gray-900/50 rounded-lg p-4 font-mono text-sm text-green-400">
                                    {generateCSS()}
                                </div>
                            </div>

                            {/* 预设渐变 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-xl font-semibold text-white mb-4">预设渐变</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {presets.map((preset, index) => (
                                        <button
                                            key={index}
                                            onClick={() => applyPreset(preset)}
                                            className="group relative h-24 rounded-lg overflow-hidden border-2 border-gray-700 hover:border-pink-500 transition-colors"
                                            style={{
                                                background: preset.type === 'linear'
                                                    ? `linear-gradient(${preset.angle}deg, ${preset.stops.map(s => `${s.color} ${s.position}%`).join(', ')})`
                                                    : `radial-gradient(circle, ${preset.stops.map(s => `${s.color} ${s.position}%`).join(', ')})`
                                            }}
                                        >
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <span className="text-white font-medium">{preset.name}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>

                        {/* 右侧：控制面板 */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            className="space-y-6"
                        >
                            {/* 渐变类型 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-xl font-semibold text-white mb-4">渐变类型</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => setGradientType('linear')}
                                        className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                                            gradientType === 'linear'
                                                ? 'bg-pink-500 text-white'
                                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                        }`}
                                    >
                                        线性渐变
                                    </button>
                                    <button
                                        onClick={() => setGradientType('radial')}
                                        className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                                            gradientType === 'radial'
                                                ? 'bg-pink-500 text-white'
                                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                        }`}
                                    >
                                        径向渐变
                                    </button>
                                </div>
                            </div>

                            {/* 角度控制（仅线性渐变） */}
                            {gradientType === 'linear' && (
                                <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                    <h3 className="text-xl font-semibold text-white mb-4">
                                        角度: {angle}°
                                    </h3>
                                    <input
                                        type="range"
                                        min="0"
                                        max="360"
                                        value={angle}
                                        onChange={(e) => setAngle(parseInt(e.target.value))}
                                        className="w-full"
                                    />
                                    <div className="flex justify-between text-sm text-gray-400 mt-2">
                                        <span>0°</span>
                                        <span>90°</span>
                                        <span>180°</span>
                                        <span>270°</span>
                                        <span>360°</span>
                                    </div>
                                </div>
                            )}

                            {/* 颜色停止点 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-semibold text-white">颜色停止点</h3>
                                    <button
                                        onClick={addColorStop}
                                        className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors"
                                    >
                                        <Plus className="w-4 h-4" />
                                        <span>添加</span>
                                    </button>
                                </div>
                                <div className="space-y-4">
                                    {colorStops.map((stop, index) => (
                                        <div key={index} className="flex items-center gap-3">
                                            <input
                                                type="color"
                                                value={stop.color}
                                                onChange={(e) => updateColorStop(index, 'color', e.target.value)}
                                                className="w-16 h-12 rounded-lg cursor-pointer"
                                            />
                                            <input
                                                type="text"
                                                value={stop.color}
                                                onChange={(e) => updateColorStop(index, 'color', e.target.value)}
                                                className="flex-1 bg-gray-900/50 text-white rounded-lg px-4 py-2 border border-gray-700 focus:outline-none focus:border-pink-500 font-mono"
                                            />
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                value={stop.position}
                                                onChange={(e) => updateColorStop(index, 'position', parseInt(e.target.value))}
                                                className="w-20 bg-gray-900/50 text-white rounded-lg px-3 py-2 border border-gray-700 focus:outline-none focus:border-pink-500"
                                            />
                                            <span className="text-gray-400">%</span>
                                            {colorStops.length > 2 && (
                                                <button
                                                    onClick={() => removeColorStop(index)}
                                                    className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
}

