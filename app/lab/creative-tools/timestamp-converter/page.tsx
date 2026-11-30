'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Clock, Copy, Check, RefreshCw } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'

/**
 * 时间戳转换工具页面
 * 提供时间戳与日期时间互转功能
 */
export default function TimestampConverterPage() {
    // 当前时间戳
    const [timestamp, setTimestamp] = useState(Date.now())
    // 日期时间字符串
    const [dateTime, setDateTime] = useState('')
    // 复制状态
    const [copied, setCopied] = useState<string | null>(null)

    /**
     * 格式化日期时间
     */
    const formatDateTime = (ts: number) => {
        const date = new Date(ts)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        const hours = String(date.getHours()).padStart(2, '0')
        const minutes = String(date.getMinutes()).padStart(2, '0')
        const seconds = String(date.getSeconds()).padStart(2, '0')
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    }

    /**
     * 更新时间戳
     */
    const updateTimestamp = (ts: number) => {
        setTimestamp(ts)
        setDateTime(formatDateTime(ts))
    }

    /**
     * 从日期时间字符串更新时间戳
     */
    const updateFromDateTime = (dt: string) => {
        setDateTime(dt)
        const date = new Date(dt)
        if (!isNaN(date.getTime())) {
            setTimestamp(date.getTime())
        }
    }

    /**
     * 获取当前时间
     */
    const setCurrentTime = () => {
        updateTimestamp(Date.now())
    }

    /**
     * 复制到剪贴板
     */
    const copyToClipboard = (text: string, type: string) => {
        navigator.clipboard.writeText(text)
        setCopied(type)
        setTimeout(() => setCopied(null), 2000)
    }

    // 初始化
    useEffect(() => {
        updateTimestamp(Date.now())
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // 常用时间格式
    const date = new Date(timestamp)
    const formats = [
        { label: 'ISO 8601', value: date.toISOString() },
        { label: 'UTC', value: date.toUTCString() },
        { label: '本地时间', value: date.toLocaleString('zh-CN') },
        { label: '日期', value: date.toLocaleDateString('zh-CN') },
        { label: '时间', value: date.toLocaleTimeString('zh-CN') }
    ]

    return (
        <PageWrapper>
            <div className="navbar-safe-area min-h-screen bg-gradient-to-br from-gray-900 via-orange-900/30 to-red-900/20 relative overflow-hidden">
                {/* 背景装饰 - 时钟效果 */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-20 right-20 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-20 left-20 w-80 h-80 bg-red-500/10 rounded-full blur-3xl" />
                    {/* 时钟刻度装饰 */}
                    <div className="absolute top-1/4 left-1/4 w-64 h-64 opacity-5">
                        <div className="relative w-full h-full">
                            {[...Array(12)].map((_, i) => (
                                <div
                                    key={i}
                                    className="absolute w-1 h-8 bg-orange-400 left-1/2 top-0 origin-bottom"
                                    style={{
                                        transform: `translateX(-50%) rotate(${i * 30}deg) translateY(128px)`
                                    }}
                                />
                            ))}
                        </div>
                    </div>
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
                        <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center">
                            <Clock className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-white">时间戳转换</h1>
                            <p className="text-gray-300 mt-2">时间戳与日期时间互转工具</p>
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* 左侧：时间戳输入 */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="space-y-6"
                        >
                            {/* 当前时间戳 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-semibold text-white">时间戳</h3>
                                    <button
                                        onClick={setCurrentTime}
                                        className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors"
                                    >
                                        <RefreshCw className="w-4 h-4" />
                                        <span>当前时间</span>
                                    </button>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-gray-400 text-sm mb-2 block">毫秒时间戳</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="number"
                                                value={timestamp}
                                                onChange={(e) => updateTimestamp(parseInt(e.target.value) || 0)}
                                                className="flex-1 bg-gray-900/50 text-white rounded-lg px-4 py-3 border border-gray-700 focus:outline-none focus:border-orange-500 font-mono text-lg"
                                            />
                                            <button
                                                onClick={() => copyToClipboard(timestamp.toString(), 'ms')}
                                                className="p-3 hover:bg-gray-700 rounded-lg transition-colors"
                                            >
                                                {copied === 'ms' ? (
                                                    <Check className="w-5 h-5 text-green-400" />
                                                ) : (
                                                    <Copy className="w-5 h-5 text-gray-400" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-gray-400 text-sm mb-2 block">秒时间戳</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="number"
                                                value={Math.floor(timestamp / 1000)}
                                                onChange={(e) => updateTimestamp((parseInt(e.target.value) || 0) * 1000)}
                                                className="flex-1 bg-gray-900/50 text-white rounded-lg px-4 py-3 border border-gray-700 focus:outline-none focus:border-orange-500 font-mono text-lg"
                                            />
                                            <button
                                                onClick={() => copyToClipboard(Math.floor(timestamp / 1000).toString(), 's')}
                                                className="p-3 hover:bg-gray-700 rounded-lg transition-colors"
                                            >
                                                {copied === 's' ? (
                                                    <Check className="w-5 h-5 text-green-400" />
                                                ) : (
                                                    <Copy className="w-5 h-5 text-gray-400" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* 日期时间输入 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-xl font-semibold text-white mb-4">日期时间</h3>
                                <input
                                    type="datetime-local"
                                    value={dateTime.replace(' ', 'T')}
                                    onChange={(e) => updateFromDateTime(e.target.value)}
                                    className="w-full bg-gray-900/50 text-white rounded-lg px-4 py-3 border border-gray-700 focus:outline-none focus:border-orange-500"
                                />
                            </div>

                            {/* 快捷时间 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-xl font-semibold text-white mb-4">快捷时间</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => updateTimestamp(Date.now())}
                                        className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                                    >
                                        现在
                                    </button>
                                    <button
                                        onClick={() => updateTimestamp(Date.now() - 3600000)}
                                        className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                                    >
                                        1小时前
                                    </button>
                                    <button
                                        onClick={() => updateTimestamp(Date.now() - 86400000)}
                                        className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                                    >
                                        1天前
                                    </button>
                                    <button
                                        onClick={() => updateTimestamp(Date.now() - 604800000)}
                                        className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                                    >
                                        1周前
                                    </button>
                                    <button
                                        onClick={() => updateTimestamp(Date.now() + 3600000)}
                                        className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                                    >
                                        1小时后
                                    </button>
                                    <button
                                        onClick={() => updateTimestamp(Date.now() + 86400000)}
                                        className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                                    >
                                        1天后
                                    </button>
                                </div>
                            </div>
                        </motion.div>

                        {/* 右侧：格式化结果 */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            className="space-y-6"
                        >
                            {/* 格式化输出 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-xl font-semibold text-white mb-4">格式化输出</h3>
                                <div className="space-y-3">
                                    {formats.map((format, index) => (
                                        <div key={index} className="flex items-center justify-between bg-gray-900/50 rounded-lg p-4">
                                            <div className="flex-1">
                                                <div className="text-sm text-gray-400 mb-1">{format.label}</div>
                                                <div className="text-white font-mono text-sm break-all">{format.value}</div>
                                            </div>
                                            <button
                                                onClick={() => copyToClipboard(format.value, format.label)}
                                                className="ml-4 p-2 hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
                                            >
                                                {copied === format.label ? (
                                                    <Check className="w-5 h-5 text-green-400" />
                                                ) : (
                                                    <Copy className="w-5 h-5 text-gray-400" />
                                                )}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* 时间信息 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-xl font-semibold text-white mb-4">时间信息</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-gray-900/50 rounded-lg p-4">
                                        <div className="text-sm text-gray-400 mb-1">年份</div>
                                        <div className="text-xl font-bold text-white">{date.getFullYear()}</div>
                                    </div>
                                    <div className="bg-gray-900/50 rounded-lg p-4">
                                        <div className="text-sm text-gray-400 mb-1">月份</div>
                                        <div className="text-xl font-bold text-white">{date.getMonth() + 1}</div>
                                    </div>
                                    <div className="bg-gray-900/50 rounded-lg p-4">
                                        <div className="text-sm text-gray-400 mb-1">日期</div>
                                        <div className="text-xl font-bold text-white">{date.getDate()}</div>
                                    </div>
                                    <div className="bg-gray-900/50 rounded-lg p-4">
                                        <div className="text-sm text-gray-400 mb-1">星期</div>
                                        <div className="text-xl font-bold text-white">
                                            {['日', '一', '二', '三', '四', '五', '六'][date.getDay()]}
                                        </div>
                                    </div>
                                    <div className="bg-gray-900/50 rounded-lg p-4">
                                        <div className="text-sm text-gray-400 mb-1">小时</div>
                                        <div className="text-xl font-bold text-white">{date.getHours()}</div>
                                    </div>
                                    <div className="bg-gray-900/50 rounded-lg p-4">
                                        <div className="text-sm text-gray-400 mb-1">分钟</div>
                                        <div className="text-xl font-bold text-white">{date.getMinutes()}</div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
}

