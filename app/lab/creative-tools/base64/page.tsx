'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Copy, Check, Upload, Download, Lock, Unlock } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'

/**
 * Base64编解码工具页面
 * 提供文本和图片的Base64编解码功能
 */
export default function Base64Page() {
    // 当前模式：encode 或 decode
    const [mode, setMode] = useState<'encode' | 'decode'>('encode')
    // 当前类型：text 或 image
    const [type, setType] = useState<'text' | 'image'>('text')
    // 文本输入
    const [textInput, setTextInput] = useState('')
    // 文本输出
    const [textOutput, setTextOutput] = useState('')
    // 图片预览
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    // 复制状态
    const [copied, setCopied] = useState(false)
    // 文件输入引用
    const fileInputRef = useRef<HTMLInputElement>(null)
    // 图片信息
    const [imageInfo, setImageInfo] = useState<{
        size: string
        type: string
        dimensions?: string
    } | null>(null)

    /**
     * 编码文本
     */
    const encodeText = () => {
        try {
            const encoded = btoa(unescape(encodeURIComponent(textInput)))
            setTextOutput(encoded)
        } catch (e) {
            setTextOutput('编码失败：' + (e instanceof Error ? e.message : '未知错误'))
        }
    }

    /**
     * 解码文本
     */
    const decodeText = () => {
        try {
            const decoded = decodeURIComponent(escape(atob(textInput)))
            setTextOutput(decoded)
        } catch (e) {
            setTextOutput('解码失败：' + (e instanceof Error ? e.message : '未知错误'))
        }
    }

    /**
     * 处理文本转换
     */
    const handleTextConvert = () => {
        if (mode === 'encode') {
            encodeText()
        } else {
            decodeText()
        }
    }

    /**
     * 处理图片上传
     */
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = (event) => {
            const base64 = event.target?.result as string
            setImagePreview(base64)
            setTextOutput(base64)
            
            // 获取图片信息
            const img = new Image()
            img.onload = () => {
                // 从文件类型中提取图片格式（如 image/png -> png）
                const imageType = file.type.replace('image/', '')
                setImageInfo({
                    size: formatFileSize(base64.length),
                    type: imageType,
                    dimensions: `${img.width} × ${img.height}`
                })
            }
            img.src = base64
        }
        reader.readAsDataURL(file)
    }

    /**
     * 从Base64解码图片
     */
    const decodeImage = () => {
        try {
            let base64Data = textInput.trim()
            
            if (base64Data.startsWith('data:image')) {
                setImagePreview(base64Data)
            } else {
                // 尝试自动检测图片类型
                const imageType = detectImageType(base64Data)
                base64Data = `data:image/${imageType};base64,${base64Data}`
                setImagePreview(base64Data)
            }
            
            // 获取图片信息
            const img = new Image()
            img.onload = () => {
                // 提取图片类型，支持 svg+xml 等复杂格式
                const typeMatch = base64Data.match(/data:image\/([^;]+);/)
                const imageType = typeMatch?.[1] ?? 'unknown'
                
                setImageInfo({
                    size: formatFileSize(base64Data.length),
                    type: imageType,
                    dimensions: `${img.width} × ${img.height}`
                })
                setTextOutput('图片解码成功')
            }
            img.onerror = () => {
                setTextOutput('解码失败：无效的图片数据')
                setImageInfo(null)
            }
            img.src = base64Data
        } catch (e) {
            setTextOutput('解码失败：' + (e instanceof Error ? e.message : '未知错误'))
            setImageInfo(null)
        }
    }

    /**
     * 检测图片类型
     */
    const detectImageType = (base64: string): string => {
        const signatures: { [key: string]: string } = {
            '/9j/': 'jpeg',
            'iVBORw0KGgo': 'png',
            'R0lGOD': 'gif',
            'UklGR': 'webp',
            'Qk': 'bmp'
        }
        
        for (const [signature, type] of Object.entries(signatures)) {
            if (base64.startsWith(signature)) {
                return type
            }
        }
        
        return 'png' // 默认返回png
    }

    /**
     * 格式化文件大小
     */
    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return bytes + ' B'
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
    }

    /**
     * 下载图片
     */
    const downloadImage = () => {
        if (!imagePreview) return

        const link = document.createElement('a')
        link.href = imagePreview
        link.download = `image-${Date.now()}.png`
        link.click()
    }

    /**
     * 复制到剪贴板
     */
    const copyToClipboard = () => {
        navigator.clipboard.writeText(textOutput)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    /**
     * 清空所有内容
     */
    const clearAll = () => {
        setTextInput('')
        setTextOutput('')
        setImagePreview(null)
        setImageInfo(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    /**
     * 切换模式时交换输入输出
     */
    const handleModeChange = (newMode: 'encode' | 'decode') => {
        if (newMode === mode) return
        
        setMode(newMode)
        
        // 交换输入输出内容
        if (type === 'text') {
            const temp = textInput
            setTextInput(textOutput)
            setTextOutput(temp)
        } else if (type === 'image') {
            // 图片模式下的处理
            if (newMode === 'decode' && textOutput) {
                // 从编码切换到解码：将Base64编码放到输入框
                setTextInput(textOutput)
                setTextOutput('')
            } else if (newMode === 'encode' && imagePreview) {
                // 从解码切换到编码：保持图片预览，清空输入
                setTextInput('')
                setTextOutput(imagePreview)
            }
        }
    }

    /**
     * 切换类型时清空内容
     */
    const handleTypeChange = (newType: 'text' | 'image') => {
        if (newType === type) return
        
        setType(newType)
        
        // 切换类型时清空所有内容
        setTextInput('')
        setTextOutput('')
        setImagePreview(null)
        setImageInfo(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    /**
     * 示例文本
     */
    const loadExample = () => {
        if (type === 'text') {
            if (mode === 'encode') {
                setTextInput('Hello, 世界！这是一个Base64编码示例。')
                setTextOutput('')
            } else {
                setTextInput('SGVsbG8sIOS4lueVjO+8gei/meaYr+S4gOS4qkJhc2U2NOe8lueggeekuuS+i+OAgg==')
                setTextOutput('')
            }
        } else {
            // 图片模式示例
            if (mode === 'decode') {
                // 一个清晰可见的示例图片Base64（64x64的笑脸图标）
                const exampleBase64 = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIzMCIgZmlsbD0iI0ZGRDcwMCIgc3Ryb2tlPSIjRkY5ODAwIiBzdHJva2Utd2lkdGg9IjIiLz4KICA8Y2lyY2xlIGN4PSIyMiIgY3k9IjI2IiByPSIzIiBmaWxsPSIjMzMzMzMzIi8+CiAgPGNpcmNsZSBjeD0iNDIiIGN5PSIyNiIgcj0iMyIgZmlsbD0iIzMzMzMzMyIvPgogIDxwYXRoIGQ9Ik0gMjAgNDAgUSAzMiA1MCA0NCA0MCIgc3Ryb2tlPSIjMzMzMzMzIiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgZmlsbD0ibm9uZSIvPgo8L3N2Zz4='
                setTextInput(exampleBase64)
                setTextOutput('')
                setImagePreview(null)
                setImageInfo(null)
            }
        }
    }

    return (
        <PageWrapper>
            <div className="navbar-safe-area min-h-screen bg-gradient-to-br from-slate-900 via-cyan-900/30 to-blue-900/20 relative overflow-hidden">
                {/* 背景装饰 - 加密效果 */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-10 left-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-10 right-10 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />
                    {/* 二进制代码装饰 */}
                    <div className="absolute top-20 right-20 text-cyan-500/5 text-6xl font-mono leading-tight">
                        01010101<br/>
                        10101010<br/>
                        01100110<br/>
                        11001100
                    </div>
                    <div className="absolute bottom-20 left-20 text-blue-500/5 text-6xl font-mono leading-tight">
                        11110000<br/>
                        00001111<br/>
                        10011001<br/>
                        01100110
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
                        <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl flex items-center justify-center">
                            <Lock className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-white">Base64 编解码</h1>
                            <p className="text-gray-300 mt-2">文本和图片的Base64编解码</p>
                        </div>
                    </motion.div>

                    {/* 控制面板 */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 mb-6"
                    >
                        <div className="flex flex-wrap items-center gap-4">
                            {/* 模式选择 */}
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleModeChange('encode')}
                                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                                        mode === 'encode'
                                            ? 'bg-cyan-500 text-white'
                                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                    }`}
                                >
                                    <Lock className="w-4 h-4" />
                                    <span>编码</span>
                                </button>
                                <button
                                    onClick={() => handleModeChange('decode')}
                                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                                        mode === 'decode'
                                            ? 'bg-cyan-500 text-white'
                                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                    }`}
                                >
                                    <Unlock className="w-4 h-4" />
                                    <span>解码</span>
                                </button>
                            </div>

                            {/* 类型选择 */}
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleTypeChange('text')}
                                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                                        type === 'text'
                                            ? 'bg-blue-500 text-white'
                                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                    }`}
                                >
                                    文本
                                </button>
                                <button
                                    onClick={() => handleTypeChange('image')}
                                    className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                                        type === 'image'
                                            ? 'bg-blue-500 text-white'
                                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                    }`}
                                >
                                    图片
                                </button>
                            </div>

                            <div className="flex gap-2 ml-auto">
                                <button
                                    onClick={loadExample}
                                    className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium"
                                >
                                    示例
                                </button>
                                <button
                                    onClick={clearAll}
                                    className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium"
                                >
                                    清空
                                </button>
                            </div>
                        </div>
                    </motion.div>

                    {/* 文本模式 */}
                    {type === 'text' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* 输入区 */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                                className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                            >
                                <h3 className="text-xl font-semibold text-white mb-4">
                                    {mode === 'encode' ? '原始文本' : 'Base64 编码'}
                                </h3>
                                <textarea
                                    value={textInput}
                                    onChange={(e) => setTextInput(e.target.value)}
                                    placeholder={mode === 'encode' ? '输入要编码的文本...' : '输入要解码的Base64字符串...'}
                                    className="w-full h-[400px] bg-gray-900/50 text-white rounded-lg p-4 font-mono text-sm border border-gray-700 focus:outline-none focus:border-cyan-500 resize-none"
                                />
                                <button
                                    onClick={handleTextConvert}
                                    className="w-full mt-4 px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors font-medium"
                                >
                                    {mode === 'encode' ? '编码' : '解码'}
                                </button>
                            </motion.div>

                            {/* 输出区 */}
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 }}
                                className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-semibold text-white">
                                        {mode === 'encode' ? 'Base64 编码' : '解码结果'}
                                    </h3>
                                    {textOutput && (
                                        <button
                                            onClick={copyToClipboard}
                                            className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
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
                                    )}
                                </div>
                                <textarea
                                    value={textOutput}
                                    readOnly
                                    placeholder="结果将显示在这里..."
                                    className="w-full h-[400px] bg-gray-900/50 text-white rounded-lg p-4 font-mono text-sm border border-gray-700 resize-none"
                                />
                            </motion.div>
                        </div>
                    )}

                    {/* 图片模式 */}
                    {type === 'image' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* 左侧：上传/输入 */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                                className="space-y-6"
                            >
                                {mode === 'encode' ? (
                                    <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                        <h3 className="text-xl font-semibold text-white mb-4">上传图片</h3>
                                        <div className="border-2 border-dashed border-gray-600 rounded-xl p-12 text-center hover:border-cyan-500 transition-colors">
                                            <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                            <p className="text-gray-300 mb-4">点击上传图片</p>
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageUpload}
                                                className="hidden"
                                                id="image-upload"
                                            />
                                            <label
                                                htmlFor="image-upload"
                                                className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg cursor-pointer transition-colors font-medium"
                                            >
                                                <Upload className="w-5 h-5" />
                                                <span>选择图片</span>
                                            </label>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
                                        <h3 className="text-xl font-semibold text-white mb-4">Base64 字符串</h3>
                                        <textarea
                                            value={textInput}
                                            onChange={(e) => setTextInput(e.target.value)}
                                            placeholder="粘贴Base64编码的图片数据..."
                                            className="w-full h-[300px] bg-gray-900/50 text-white rounded-lg p-4 font-mono text-sm border border-gray-700 focus:outline-none focus:border-cyan-500 resize-none"
                                        />
                                        <button
                                            onClick={decodeImage}
                                            className="w-full mt-4 px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors font-medium"
                                        >
                                            解码图片
                                        </button>
                                    </div>
                                )}
                            </motion.div>

                            {/* 右侧：预览/结果 */}
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 }}
                                className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-semibold text-white">
                                        {mode === 'encode' ? 'Base64 编码' : '图片预览'}
                                    </h3>
                                    {textOutput && mode === 'encode' && (
                                        <button
                                            onClick={copyToClipboard}
                                            className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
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
                                    )}
                                    {imagePreview && mode === 'decode' && (
                                        <button
                                            onClick={downloadImage}
                                            className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
                                        >
                                            <Download className="w-4 h-4" />
                                            <span>下载</span>
                                        </button>
                                    )}
                                </div>

                                {mode === 'encode' ? (
                                    <textarea
                                        value={textOutput}
                                        readOnly
                                        placeholder="Base64编码结果将显示在这里..."
                                        className="w-full h-[400px] bg-gray-900/50 text-white rounded-lg p-4 font-mono text-xs border border-gray-700 resize-none"
                                    />
                                ) : (
                                    <div className="space-y-4">
                                        {/* 图片预览区域 */}
                                        <div className="bg-gray-900/50 rounded-lg p-4 min-h-[300px] flex items-center justify-center border border-gray-700">
                                            {imagePreview ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img src={imagePreview} alt="Preview" className="max-w-full max-h-[300px] rounded-lg shadow-lg" />
                                            ) : (
                                                <p className="text-gray-400">图片预览将显示在这里...</p>
                                            )}
                                        </div>
                                        
                                        {/* 图片信息卡片 */}
                                        {imageInfo && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="bg-gray-900/50 rounded-lg p-4 border border-gray-700"
                                            >
                                                <h4 className="text-sm font-semibold text-cyan-400 mb-3">图片信息</h4>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="bg-gray-800/50 rounded-lg p-3">
                                                        <p className="text-xs text-gray-400 mb-1">文件大小</p>
                                                        <p className="text-sm font-medium text-white">{imageInfo.size}</p>
                                                    </div>
                                                    <div className="bg-gray-800/50 rounded-lg p-3">
                                                        <p className="text-xs text-gray-400 mb-1">图片类型</p>
                                                        <p className="text-sm font-medium text-white uppercase">{imageInfo.type}</p>
                                                    </div>
                                                    {imageInfo.dimensions && (
                                                        <div className="bg-gray-800/50 rounded-lg p-3 col-span-2">
                                                            <p className="text-xs text-gray-400 mb-1">图片尺寸</p>
                                                            <p className="text-sm font-medium text-white">{imageInfo.dimensions} 像素</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}
                                    </div>
                                )}
                            </motion.div>
                        </div>
                    )}
                </div>
            </div>
        </PageWrapper>
    )
}

