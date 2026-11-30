'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Copy, Check, FileJson, Minimize2, Maximize2, AlertCircle } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'

/**
 * JSON格式化工具页面
 * 提供JSON格式化、压缩、验证功能
 */
export default function JsonFormatterPage() {
    // JSON输入内容
    const [input, setInput] = useState('')
    // 格式化后的JSON
    const [output, setOutput] = useState('')
    // 错误信息
    const [error, setError] = useState('')
    // 复制状态
    const [copied, setCopied] = useState(false)
    // 缩进空格数
    const [indentSize, setIndentSize] = useState(2)

    /**
     * 格式化JSON
     */
    const formatJson = () => {
        try {
            const parsed = JSON.parse(input)
            const formatted = JSON.stringify(parsed, null, indentSize)
            setOutput(formatted)
            setError('')
        } catch (e) {
            setError(e instanceof Error ? e.message : '无效的JSON格式')
            setOutput('')
        }
    }

    /**
     * 压缩JSON
     */
    const compressJson = () => {
        try {
            const parsed = JSON.parse(input)
            const compressed = JSON.stringify(parsed)
            setOutput(compressed)
            setError('')
        } catch (e) {
            setError(e instanceof Error ? e.message : '无效的JSON格式')
            setOutput('')
        }
    }

    /**
     * 验证JSON
     */
    const validateJson = () => {
        try {
            JSON.parse(input)
            setError('')
            setOutput('✅ JSON格式正确！')
        } catch (e) {
            setError(e instanceof Error ? e.message : '无效的JSON格式')
            setOutput('')
        }
    }

    /**
     * 清空内容
     */
    const clearAll = () => {
        setInput('')
        setOutput('')
        setError('')
    }

    /**
     * 复制到剪贴板
     */
    const copyToClipboard = () => {
        navigator.clipboard.writeText(output)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    /**
     * 示例JSON
     */
    const loadExample = () => {
        const example = {
            name: '张三',
            age: 28,
            email: 'zhangsan@example.com',
            address: {
                city: '北京',
                district: '朝阳区',
                street: '建国路88号'
            },
            hobbies: ['阅读', '旅游', '摄影'],
            isActive: true
        }
        setInput(JSON.stringify(example))
    }

    return (
        <PageWrapper>
            <div className="navbar-safe-area min-h-screen bg-gradient-to-br from-slate-900 via-blue-900/30 to-cyan-900/20 relative overflow-hidden">
                {/* 背景装饰 - 代码风格 */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-10 right-20 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-10 left-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
                    {/* 代码符号装饰 */}
                    <div className="absolute top-40 left-10 text-blue-500/5 text-9xl font-mono">{'{ }'}</div>
                    <div className="absolute bottom-40 right-10 text-cyan-500/5 text-9xl font-mono">[ ]</div>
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
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
                            <FileJson className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold text-white">JSON 格式化</h1>
                            <p className="text-gray-300 mt-2">在线JSON格式化、压缩和验证工具</p>
                        </div>
                    </motion.div>

                    {/* 工具栏 */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 mb-6"
                    >
                        <div className="flex flex-wrap items-center gap-4">
                            <button
                                onClick={formatJson}
                                className="flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
                            >
                                <Maximize2 className="w-4 h-4" />
                                <span>格式化</span>
                            </button>
                            <button
                                onClick={compressJson}
                                className="flex items-center gap-2 px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors font-medium"
                            >
                                <Minimize2 className="w-4 h-4" />
                                <span>压缩</span>
                            </button>
                            <button
                                onClick={validateJson}
                                className="flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors font-medium"
                            >
                                <Check className="w-4 h-4" />
                                <span>验证</span>
                            </button>
                            <button
                                onClick={clearAll}
                                className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium"
                            >
                                清空
                            </button>
                            <button
                                onClick={loadExample}
                                className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium"
                            >
                                加载示例
                            </button>

                            <div className="flex items-center gap-2 ml-auto">
                                <label className="text-gray-300 text-sm">缩进空格:</label>
                                <select
                                    value={indentSize}
                                    onChange={(e) => setIndentSize(Number(e.target.value))}
                                    className="px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
                                >
                                    <option value={2}>2</option>
                                    <option value={4}>4</option>
                                    <option value={8}>8</option>
                                </select>
                            </div>
                        </div>
                    </motion.div>

                    {/* 输入输出区域 */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* 输入区 */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <h3 className="text-xl font-semibold text-white mb-4">输入 JSON</h3>
                            <textarea
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="在此粘贴或输入JSON数据..."
                                className="w-full h-[500px] bg-gray-900/50 text-white rounded-lg p-4 font-mono text-sm border border-gray-700 focus:outline-none focus:border-blue-500 resize-none"
                            />
                        </motion.div>

                        {/* 输出区 */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-semibold text-white">输出结果</h3>
                                {output && (
                                    <button
                                        onClick={copyToClipboard}
                                        className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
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

                            {/* 错误提示 */}
                            {error && (
                                <div className="mb-4 p-4 bg-red-500/20 border border-red-500 rounded-lg flex items-start gap-3">
                                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <div className="text-red-400 font-semibold mb-1">JSON 格式错误</div>
                                        <div className="text-red-300 text-sm">{error}</div>
                                    </div>
                                </div>
                            )}

                            <textarea
                                value={output}
                                readOnly
                                placeholder="格式化后的JSON将显示在这里..."
                                className="w-full h-[500px] bg-gray-900/50 text-white rounded-lg p-4 font-mono text-sm border border-gray-700 resize-none"
                            />
                        </motion.div>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
}

