'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Download, QrCode, AlertCircle } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'
import QRCodeLib from 'qrcode'

/**
 * 二维码生成器页面
 * 提供二维码生成、自定义样式功能
 */
export default function QRCodeGeneratorPage() {
    // 二维码内容
    const [text, setText] = useState('https://example.com')
    // 二维码大小
    const [size, setSize] = useState(256)
    // 前景色
    const [fgColor, setFgColor] = useState('#000000')
    // 背景色
    const [bgColor, setBgColor] = useState('#ffffff')
    // 容错级别
    const [errorCorrectionLevel, setErrorCorrectionLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M')
    // Canvas引用
    const canvasRef = useRef<HTMLCanvasElement>(null)
    // 生成状态
    const [isGenerating, setIsGenerating] = useState(false)
    // 错误信息
    const [error, setError] = useState<string>('')

    /**
     * 生成真正的二维码
     * 使用 qrcode 库生成可扫描的二维码
     */
    const generateQRCode = async () => {
        if (!canvasRef.current || !text.trim()) {
            setError('请输入二维码内容')
            return
        }

        setIsGenerating(true)
        setError('')

        try {
            const canvas = canvasRef.current
            
            // 使用 qrcode 库生成真正的二维码
            await QRCodeLib.toCanvas(canvas, text, {
                width: size,
                margin: 2,
                color: {
                    dark: fgColor,
                    light: bgColor,
                },
                errorCorrectionLevel: errorCorrectionLevel,
            })
        } catch (err) {
            // 二维码生成失败
            setError('二维码生成失败，请检查输入内容')
        } finally {
            setIsGenerating(false)
        }
    }

    /**
     * 下载二维码
     */
    const downloadQRCode = () => {
        if (!canvasRef.current) return

        const link = document.createElement('a')
        link.download = `qrcode-${Date.now()}.png`
        link.href = canvasRef.current.toDataURL()
        link.click()
    }

    // 当参数变化时重新生成二维码
    useEffect(() => {
        generateQRCode()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [text, size, fgColor, bgColor, errorCorrectionLevel])

    return (
        <PageWrapper>
            <div className="navbar-safe-area min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900/30 to-gray-900 relative overflow-hidden">
                {/* 背景装饰 - 二维码图案 */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-10 left-10 w-96 h-96 bg-indigo-500/10 blur-3xl" />
                    <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-500/10 blur-3xl" />
                    {/* 像素化装饰 */}
                    <div className="absolute top-1/4 right-1/4 w-32 h-32 opacity-5">
                        <div className="grid grid-cols-8 gap-1 h-full">
                            {[...Array(64)].map((_, i) => (
                                <div key={i} className={`${Math.random() > 0.5 ? 'bg-indigo-400' : 'bg-transparent'}`} />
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
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center">
                            <QrCode className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-white">二维码生成器</h1>
                            <p className="text-gray-300 mt-2">快速生成自定义二维码</p>
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* 左侧：设置面板 */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="space-y-6"
                        >
                            {/* 内容输入 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-xl font-semibold text-white mb-4">二维码内容</h3>
                                <textarea
                                    value={text}
                                    onChange={(e) => setText(e.target.value)}
                                    placeholder="输入文本、URL或其他内容..."
                                    className="w-full h-32 bg-gray-900/50 text-white rounded-lg p-4 border border-gray-700 focus:outline-none focus:border-indigo-500 resize-none"
                                />
                                {error && (
                                    <div className="mt-3 flex items-center gap-2 text-red-400 text-sm">
                                        <AlertCircle className="w-4 h-4" />
                                        <span>{error}</span>
                                    </div>
                                )}
                            </div>

                            {/* 样式设置 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-xl font-semibold text-white mb-4">样式设置</h3>
                                <div className="space-y-4">
                                    {/* 大小 */}
                                    <div>
                                        <label className="text-white font-medium mb-2 block">
                                            大小: {size}px
                                        </label>
                                        <input
                                            type="range"
                                            min="128"
                                            max="512"
                                            step="32"
                                            value={size}
                                            onChange={(e) => setSize(parseInt(e.target.value))}
                                            className="w-full"
                                        />
                                    </div>

                                    {/* 容错级别 */}
                                    <div>
                                        <label className="text-white font-medium mb-2 block">
                                            容错级别
                                            <span className="text-gray-400 text-sm ml-2">
                                                (级别越高，二维码越复杂但容错能力越强)
                                            </span>
                                        </label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {(['L', 'M', 'Q', 'H'] as const).map((level) => (
                                                <button
                                                    key={level}
                                                    onClick={() => setErrorCorrectionLevel(level)}
                                                    className={`px-4 py-2 rounded-lg transition-colors font-medium ${
                                                        errorCorrectionLevel === level
                                                            ? 'bg-indigo-500 text-white'
                                                            : 'bg-gray-900/50 text-gray-300 hover:bg-gray-700 border border-gray-700'
                                                    }`}
                                                >
                                                    {level}
                                                </button>
                                            ))}
                                        </div>
                                        <p className="text-gray-400 text-xs mt-2">
                                            L: 7% | M: 15% | Q: 25% | H: 30% 容错率
                                        </p>
                                    </div>

                                    {/* 前景色 */}
                                    <div>
                                        <label className="text-white font-medium mb-2 block">前景色</label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="color"
                                                value={fgColor}
                                                onChange={(e) => setFgColor(e.target.value)}
                                                className="w-16 h-12 rounded-lg cursor-pointer"
                                            />
                                            <input
                                                type="text"
                                                value={fgColor}
                                                onChange={(e) => setFgColor(e.target.value)}
                                                className="flex-1 bg-gray-900/50 text-white rounded-lg px-4 py-2 border border-gray-700 focus:outline-none focus:border-indigo-500 font-mono"
                                            />
                                        </div>
                                    </div>

                                    {/* 背景色 */}
                                    <div>
                                        <label className="text-white font-medium mb-2 block">背景色</label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="color"
                                                value={bgColor}
                                                onChange={(e) => setBgColor(e.target.value)}
                                                className="w-16 h-12 rounded-lg cursor-pointer"
                                            />
                                            <input
                                                type="text"
                                                value={bgColor}
                                                onChange={(e) => setBgColor(e.target.value)}
                                                className="flex-1 bg-gray-900/50 text-white rounded-lg px-4 py-2 border border-gray-700 focus:outline-none focus:border-indigo-500 font-mono"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* 预设样式 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-xl font-semibold text-white mb-4">预设样式</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => {
                                            setFgColor('#000000')
                                            setBgColor('#ffffff')
                                        }}
                                        className="px-4 py-3 bg-gray-900/50 hover:bg-gray-700 text-white rounded-lg transition-colors border border-gray-700"
                                    >
                                        经典黑白
                                    </button>
                                    <button
                                        onClick={() => {
                                            setFgColor('#3b82f6')
                                            setBgColor('#ffffff')
                                        }}
                                        className="px-4 py-3 bg-gray-900/50 hover:bg-gray-700 text-white rounded-lg transition-colors border border-gray-700"
                                    >
                                        蓝色主题
                                    </button>
                                    <button
                                        onClick={() => {
                                            setFgColor('#10b981')
                                            setBgColor('#ffffff')
                                        }}
                                        className="px-4 py-3 bg-gray-900/50 hover:bg-gray-700 text-white rounded-lg transition-colors border border-gray-700"
                                    >
                                        绿色主题
                                    </button>
                                    <button
                                        onClick={() => {
                                            setFgColor('#ffffff')
                                            setBgColor('#000000')
                                        }}
                                        className="px-4 py-3 bg-gray-900/50 hover:bg-gray-700 text-white rounded-lg transition-colors border border-gray-700"
                                    >
                                        反色模式
                                    </button>
                                </div>
                            </div>
                        </motion.div>

                        {/* 右侧：二维码预览 */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <h3 className="text-xl font-semibold text-white mb-4">二维码预览</h3>
                            <div className="flex flex-col items-center">
                                <div className="bg-white p-8 rounded-2xl shadow-2xl mb-6 relative">
                                    {isGenerating && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-2xl">
                                            <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
                                        </div>
                                    )}
                                    <canvas ref={canvasRef} className="max-w-full h-auto" />
                                </div>
                                <button
                                    onClick={downloadQRCode}
                                    disabled={isGenerating || !!error}
                                    className="flex items-center gap-2 px-8 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-colors font-medium text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Download className="w-6 h-6" />
                                    <span>下载二维码</span>
                                </button>
                                <p className="text-gray-400 text-sm mt-4 text-center">
                                    生成的二维码可被微信、支付宝等扫码工具识别
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
}

