'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Upload, Download, Image as ImageIcon, Trash2 } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'

// 添加自定义滑块样式
const sliderStyles = `
  .slider::-webkit-slider-thumb {
    appearance: none;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #10b981;
    cursor: pointer;
    box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
    transition: all 0.2s;
  }
  
  .slider::-webkit-slider-thumb:hover {
    transform: scale(1.2);
    box-shadow: 0 0 15px rgba(16, 185, 129, 0.8);
  }
  
  .slider::-moz-range-thumb {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #10b981;
    cursor: pointer;
    border: none;
    box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
    transition: all 0.2s;
  }
  
  .slider::-moz-range-thumb:hover {
    transform: scale(1.2);
    box-shadow: 0 0 15px rgba(16, 185, 129, 0.8);
  }
`

/**
 * 图片压缩工具页面
 * 提供图片压缩、格式转换、尺寸调整功能
 */
export default function ImageCompressorPage() {
    // 原始图片
    const [originalImage, setOriginalImage] = useState<string | null>(null)
    // 压缩后的图片
    const [compressedImage, setCompressedImage] = useState<string | null>(null)
    // 原始文件大小
    const [originalSize, setOriginalSize] = useState(0)
    // 压缩后文件大小
    const [compressedSize, setCompressedSize] = useState(0)
    // 压缩质量
    const [quality, setQuality] = useState(0.8)
    // 文件输入引用
    const fileInputRef = useRef<HTMLInputElement>(null)

    /**
     * 处理文件上传
     */
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setOriginalSize(file.size)

        const reader = new FileReader()
        reader.onload = (event) => {
            const img = event.target?.result as string
            setOriginalImage(img)
            compressImage(img, quality)
        }
        reader.readAsDataURL(file)
    }

    /**
     * 压缩图片
     */
    const compressImage = (imageSrc: string, quality: number) => {
        const img = new Image()
        img.onload = () => {
            const canvas = document.createElement('canvas')
            canvas.width = img.width
            canvas.height = img.height

            const ctx = canvas.getContext('2d')
            if (!ctx) return

            ctx.drawImage(img, 0, 0)

            canvas.toBlob(
                (blob) => {
                    if (!blob) return
                    setCompressedSize(blob.size)
                    const url = URL.createObjectURL(blob)
                    setCompressedImage(url)
                },
                'image/jpeg',
                quality
            )
        }
        img.src = imageSrc
    }

    /**
     * 更新压缩质量
     */
    const handleQualityChange = (newQuality: number) => {
        setQuality(newQuality)
        if (originalImage) {
            compressImage(originalImage, newQuality)
        }
    }

    /**
     * 下载压缩后的图片
     */
    const downloadImage = () => {
        if (!compressedImage) return

        const link = document.createElement('a')
        link.href = compressedImage
        link.download = `compressed-${Date.now()}.jpg`
        link.click()
    }

    /**
     * 清空图片
     */
    const clearImages = () => {
        setOriginalImage(null)
        setCompressedImage(null)
        setOriginalSize(0)
        setCompressedSize(0)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    /**
     * 格式化文件大小
     */
    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes'
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
    }

    /**
     * 计算压缩率
     */
    const compressionRate = originalSize > 0 ? ((1 - compressedSize / originalSize) * 100).toFixed(1) : 0

    return (
        <PageWrapper>
            <style>{sliderStyles}</style>
            <div className="navbar-safe-area min-h-screen bg-gradient-to-br from-gray-900 via-emerald-900/30 to-teal-900/20 relative overflow-hidden">
                {/* 背景装饰 - 图片网格 */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-20 right-10 w-72 h-72 bg-green-500/10 rounded-2xl blur-3xl rotate-12" />
                    <div className="absolute bottom-20 left-10 w-80 h-80 bg-emerald-500/10 rounded-2xl blur-3xl -rotate-12" />
                    <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-teal-500/10 rounded-2xl blur-3xl rotate-45" />
                    {/* 网格图案 */}
                    <div className="absolute inset-0 opacity-5" style={{
                        backgroundImage: 'linear-gradient(rgba(16, 185, 129, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.1) 1px, transparent 1px)',
                        backgroundSize: '50px 50px'
                    }} />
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
                        <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center">
                            <ImageIcon className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-white">图片压缩</h1>
                            <p className="text-gray-300 mt-2">在线图片压缩，支持多种格式</p>
                        </div>
                    </motion.div>

                    {/* 上传区域 */}
                    {!originalImage && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-12 border-2 border-dashed border-gray-600 hover:border-green-500 transition-colors"
                        >
                            <div className="text-center">
                                <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-white mb-2">上传图片</h3>
                                <p className="text-gray-400 mb-6">支持 JPG、PNG、WebP 等格式</p>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                    id="file-upload"
                                />
                                <label
                                    htmlFor="file-upload"
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg cursor-pointer transition-colors font-medium"
                                >
                                    <Upload className="w-5 h-5" />
                                    <span>选择图片</span>
                                </label>
                            </div>
                        </motion.div>
                    )}

                    {/* 压缩控制和结果 */}
                    {originalImage && (
                        <div className="space-y-6">
                            {/* 控制面板 */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                            >
                                <div className="space-y-6">
                                    {/* 压缩质量控制 */}
                                    <div>
                                        <div className="flex items-center justify-between mb-3">
                                            <label className="text-white font-medium">
                                                压缩质量
                                            </label>
                                            <div className="flex items-center gap-2">
                                                <span className="text-2xl font-bold text-green-400">
                                                    {Math.round(quality * 100)}%
                                                </span>
                                                <span className="text-sm text-gray-400">
                                                    {quality >= 0.9 ? '(极高)' : 
                                                     quality >= 0.7 ? '(高)' : 
                                                     quality >= 0.5 ? '(中等)' : 
                                                     quality >= 0.3 ? '(低)' : '(极低)'}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        {/* 自定义滑块 */}
                                        <div className="relative">
                                            <input
                                                type="range"
                                                min="0.1"
                                                max="1"
                                                step="0.01"
                                                value={quality}
                                                onChange={(e) => handleQualityChange(parseFloat(e.target.value))}
                                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                                                style={{
                                                    background: `linear-gradient(to right, #10b981 0%, #10b981 ${quality * 100}%, #374151 ${quality * 100}%, #374151 100%)`
                                                }}
                                            />
                                        </div>

                                        {/* 快速选择按钮 */}
                                        <div className="flex gap-2 mt-4">
                                            <button
                                                onClick={() => handleQualityChange(0.95)}
                                                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
                                                    quality === 0.95 
                                                        ? 'bg-green-500 text-white shadow-lg shadow-green-500/50' 
                                                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                                }`}
                                            >
                                                极高 (95%)
                                            </button>
                                            <button
                                                onClick={() => handleQualityChange(0.8)}
                                                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
                                                    quality === 0.8 
                                                        ? 'bg-green-500 text-white shadow-lg shadow-green-500/50' 
                                                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                                }`}
                                            >
                                                高 (80%)
                                            </button>
                                            <button
                                                onClick={() => handleQualityChange(0.6)}
                                                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
                                                    quality === 0.6 
                                                        ? 'bg-green-500 text-white shadow-lg shadow-green-500/50' 
                                                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                                }`}
                                            >
                                                中等 (60%)
                                            </button>
                                            <button
                                                onClick={() => handleQualityChange(0.4)}
                                                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
                                                    quality === 0.4 
                                                        ? 'bg-green-500 text-white shadow-lg shadow-green-500/50' 
                                                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                                }`}
                                            >
                                                低 (40%)
                                            </button>
                                        </div>

                                        {/* 质量说明 */}
                                        <div className="mt-4 p-3 bg-gray-900/50 rounded-lg border border-gray-700">
                                            <p className="text-sm text-gray-400">
                                                💡 <span className="text-gray-300">提示：</span>
                                                {quality >= 0.9 ? '极高质量，适合专业用途，文件较大' : 
                                                 quality >= 0.7 ? '高质量，适合网页展示，平衡质量与大小' : 
                                                 quality >= 0.5 ? '中等质量，适合社交媒体分享' : 
                                                 quality >= 0.3 ? '低质量，文件很小，可能有明显压缩痕迹' : 
                                                 '极低质量，仅适合缩略图或预览'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* 操作按钮 */}
                                    <div className="flex gap-3 pt-2">
                                        <button
                                            onClick={downloadImage}
                                            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors font-medium shadow-lg shadow-green-500/30"
                                        >
                                            <Download className="w-5 h-5" />
                                            <span>下载压缩图片</span>
                                        </button>
                                        <button
                                            onClick={clearImages}
                                            className="flex items-center justify-center gap-2 px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium shadow-lg shadow-red-500/30"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                            <span>清空</span>
                                        </button>
                                    </div>
                                </div>
                            </motion.div>

                            {/* 统计信息 */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="grid grid-cols-1 md:grid-cols-3 gap-4"
                            >
                                <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                                    <div className="text-gray-400 text-sm mb-1">原始大小</div>
                                    <div className="text-2xl font-bold text-white">{formatFileSize(originalSize)}</div>
                                </div>
                                <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                                    <div className="text-gray-400 text-sm mb-1">压缩后大小</div>
                                    <div className="text-2xl font-bold text-green-400">{formatFileSize(compressedSize)}</div>
                                </div>
                                <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                                    <div className="text-gray-400 text-sm mb-1">压缩率</div>
                                    <div className="text-2xl font-bold text-blue-400">{compressionRate}%</div>
                                </div>
                            </motion.div>

                            {/* 图片对比 */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* 原始图片 */}
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                                >
                                    <h3 className="text-xl font-semibold text-white mb-4">原始图片</h3>
                                    <div className="bg-gray-900/50 rounded-lg overflow-hidden">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={originalImage} alt="Original" className="w-full h-auto" />
                                    </div>
                                </motion.div>

                                {/* 压缩后图片 */}
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4 }}
                                    className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                                >
                                    <h3 className="text-xl font-semibold text-white mb-4">压缩后图片</h3>
                                    <div className="bg-gray-900/50 rounded-lg overflow-hidden">
                                        {compressedImage && (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={compressedImage} alt="Compressed" className="w-full h-auto" />
                                        )}
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </PageWrapper>
    )
}

