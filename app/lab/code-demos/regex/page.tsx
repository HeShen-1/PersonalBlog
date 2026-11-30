'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Copy, Check } from 'lucide-react'
import Link from 'next/link'

/**
 * 正则表达式测试工具页面
 * 实时测试和可视化正则表达式匹配过程
 */
export default function RegexPage() {
    // 正则表达式
    const [pattern, setPattern] = useState('\\d{3}-\\d{4}')
    // 测试文本
    const [testText, setTestText] = useState('我的电话是 123-4567，朋友的电话是 987-6543')
    // 正则标志
    const [flags, setFlags] = useState({ g: true, i: false, m: false })
    // 匹配结果
    const [matches, setMatches] = useState<RegExpMatchArray[]>([])
    // 错误信息
    const [error, setError] = useState('')
    // 是否复制成功
    const [copied, setCopied] = useState(false)

    // 常用正则表达式示例
    const examples = [
        {
            name: '电话号码',
            pattern: '\\d{3}-\\d{4}',
            text: '我的电话是 123-4567',
            description: '匹配 XXX-XXXX 格式的电话号码'
        },
        {
            name: '邮箱地址',
            pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}',
            text: '联系邮箱：user@example.com 和 admin@test.org',
            description: '匹配标准邮箱地址格式'
        },
        {
            name: 'URL 链接',
            pattern: 'https?://[^\\s]+',
            text: '访问 https://www.example.com 或 http://test.com',
            description: '匹配 HTTP/HTTPS 链接'
        },
        {
            name: '中文字符',
            pattern: '[\\u4e00-\\u9fa5]+',
            text: 'Hello 你好 World 世界',
            description: '匹配中文字符'
        },
        {
            name: 'IP 地址',
            pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b',
            text: '服务器IP：192.168.1.1 和 10.0.0.1',
            description: '匹配 IPv4 地址'
        },
        {
            name: '日期格式',
            pattern: '\\d{4}-\\d{2}-\\d{2}',
            text: '今天是 2024-01-15，明天是 2024-01-16',
            description: '匹配 YYYY-MM-DD 格式日期'
        },
        {
            name: '十六进制颜色',
            pattern: '#[0-9a-fA-F]{6}',
            text: '主色调 #FF5733，辅色 #3498DB',
            description: '匹配十六进制颜色代码'
        },
        {
            name: 'HTML 标签',
            pattern: '<[^>]+>',
            text: '<div>内容</div> <span>文本</span>',
            description: '匹配 HTML 标签'
        }
    ]

    // 执行正则匹配
    const executeRegex = () => {
        try {
            setError('')
            const flagString = Object.entries(flags)
                .filter(([_, value]) => value)
                .map(([key]) => key)
                .join('')
            
            const regex = new RegExp(pattern, flagString)
            const results: RegExpMatchArray[] = []

            if (flags.g) {
                // 全局匹配
                let match
                const globalRegex = new RegExp(pattern, flagString)
                while ((match = globalRegex.exec(testText)) !== null) {
                    results.push(match)
                }
            } else {
                // 单次匹配
                const match = testText.match(regex)
                if (match) {
                    results.push(match)
                }
            }

            setMatches(results)
        } catch (err) {
            setError((err as Error).message)
            setMatches([])
        }
    }

    // 应用示例
    const applyExample = (example: typeof examples[0]) => {
        setPattern(example.pattern)
        setTestText(example.text)
        setFlags({ g: true, i: false, m: false })
    }

    // 高亮显示匹配结果
    const highlightMatches = () => {
        if (matches.length === 0) {
            return <span className="text-gray-300">{testText}</span>
        }

        const parts: JSX.Element[] = []
        let lastIndex = 0

        matches.forEach((match, idx) => {
            const matchIndex = match.index ?? 0
            const matchText = match[0]

            // 添加匹配前的文本
            if (matchIndex > lastIndex) {
                parts.push(
                    <span key={`text-${idx}`} className="text-gray-300">
                        {testText.slice(lastIndex, matchIndex)}
                    </span>
                )
            }

            // 添加匹配的文本（高亮）
            parts.push(
                <span
                    key={`match-${idx}`}
                    className="bg-yellow-500/30 text-yellow-300 px-1 rounded border border-yellow-500"
                >
                    {matchText}
                </span>
            )

            lastIndex = matchIndex + matchText.length
        })

        // 添加最后剩余的文本
        if (lastIndex < testText.length) {
            parts.push(
                <span key="text-end" className="text-gray-300">
                    {testText.slice(lastIndex)}
                </span>
            )
        }

        return <>{parts}</>
    }

    // 复制正则表达式
    const copyRegex = () => {
        const flagString = Object.entries(flags)
            .filter(([_, value]) => value)
            .map(([key]) => key)
            .join('')
        const regexString = `/${pattern}/${flagString}`
        navigator.clipboard.writeText(regexString)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            {/* 返回按钮 */}
            <div className="absolute top-24 left-8 z-20">
                <Link href="/lab/code-demos" prefetch={false}>
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm text-white rounded-lg border border-gray-700 hover:border-orange-500 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>返回</span>
                    </motion.button>
                </Link>
            </div>

            {/* 标题 */}
            <div className="pt-24 pb-8 text-center">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl font-bold text-white mb-2"
                >
                    正则表达式测试工具
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-gray-400"
                >
                    实时测试和可视化正则表达式匹配过程
                </motion.p>
            </div>

            <div className="max-w-7xl mx-auto px-4 pb-16">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* 左侧：示例列表 */}
                    <div className="lg:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <h3 className="text-lg font-semibold text-white mb-4">
                                常用示例
                            </h3>
                            <div className="space-y-2">
                                {examples.map((example, idx) => (
                                    <motion.button
                                        key={idx}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        onClick={() => applyExample(example)}
                                        className="w-full text-left p-3 bg-gray-700/50 hover:bg-gray-700 rounded-xl transition-colors group"
                                    >
                                        <div className="text-white font-semibold mb-1 group-hover:text-orange-400 transition-colors">
                                            {example.name}
                                        </div>
                                        <div className="text-xs text-gray-400 font-mono mb-1">
                                            {example.pattern}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {example.description}
                                        </div>
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* 右侧：测试区域 */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* 正则表达式输入 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-sm font-medium text-gray-300">
                                    正则表达式
                                </label>
                                <button
                                    onClick={copyRegex}
                                    className="flex items-center gap-2 px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm transition-colors"
                                >
                                    {copied ? (
                                        <>
                                            <Check className="w-4 h-4" />
                                            已复制
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-4 h-4" />
                                            复制
                                        </>
                                    )}
                                </button>
                            </div>

                            <div className="flex items-center gap-2 mb-4">
                                <span className="text-gray-400 text-xl">/</span>
                                <input
                                    type="text"
                                    value={pattern}
                                    onChange={(e) => setPattern(e.target.value)}
                                    placeholder="输入正则表达式"
                                    className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-xl border border-gray-600 focus:outline-none focus:border-orange-500 font-mono"
                                />
                                <span className="text-gray-400 text-xl">/</span>
                            </div>

                            {/* 标志选项 */}
                            <div className="flex gap-4 mb-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={flags.g}
                                        onChange={(e) => setFlags({ ...flags, g: e.target.checked })}
                                        className="w-4 h-4 accent-orange-500"
                                    />
                                    <span className="text-gray-300 text-sm">
                                        <span className="font-mono font-bold">g</span> - 全局匹配
                                    </span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={flags.i}
                                        onChange={(e) => setFlags({ ...flags, i: e.target.checked })}
                                        className="w-4 h-4 accent-orange-500"
                                    />
                                    <span className="text-gray-300 text-sm">
                                        <span className="font-mono font-bold">i</span> - 忽略大小写
                                    </span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={flags.m}
                                        onChange={(e) => setFlags({ ...flags, m: e.target.checked })}
                                        className="w-4 h-4 accent-orange-500"
                                    />
                                    <span className="text-gray-300 text-sm">
                                        <span className="font-mono font-bold">m</span> - 多行模式
                                    </span>
                                </label>
                            </div>

                            <button
                                onClick={executeRegex}
                                className="w-full px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold transition-colors"
                            >
                                测试匹配
                            </button>

                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-4 p-3 bg-red-500/20 border border-red-500 rounded-xl text-red-300 text-sm"
                                >
                                    错误: {error}
                                </motion.div>
                            )}
                        </motion.div>

                        {/* 测试文本输入 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <label className="block text-sm font-medium text-gray-300 mb-4">
                                测试文本
                            </label>
                            <textarea
                                value={testText}
                                onChange={(e) => setTestText(e.target.value)}
                                placeholder="输入要测试的文本"
                                rows={6}
                                className="w-full px-4 py-3 bg-gray-700 text-white rounded-xl border border-gray-600 focus:outline-none focus:border-orange-500 resize-none"
                            />
                        </motion.div>

                        {/* 匹配结果 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-white">
                                    匹配结果
                                </h3>
                                <span className="text-sm text-gray-400">
                                    找到 {matches.length} 个匹配
                                </span>
                            </div>

                            {/* 高亮显示 */}
                            <div className="bg-gray-900/50 rounded-xl p-4 mb-4 min-h-[100px] font-mono text-sm leading-relaxed">
                                {highlightMatches()}
                            </div>

                            {/* 匹配详情 */}
                            {matches.length > 0 && (
                                <div className="space-y-2">
                                    <h4 className="text-sm font-semibold text-gray-400 mb-2">
                                        匹配详情
                                    </h4>
                                    {matches.map((match, idx) => (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className="bg-gray-700/50 rounded-lg p-3"
                                        >
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className="text-orange-400 font-semibold">
                                                    匹配 #{idx + 1}
                                                </span>
                                                <span className="text-gray-500 text-sm">
                                                    位置: {match.index}
                                                </span>
                                            </div>
                                            <div className="text-white font-mono bg-gray-800 rounded px-3 py-2">
                                                {match[0]}
                                            </div>
                                            {match.length > 1 && (
                                                <div className="mt-2 space-y-1">
                                                    <p className="text-xs text-gray-400">捕获组:</p>
                                                    {match.slice(1).map((group, groupIdx) => (
                                                        <div key={groupIdx} className="text-sm text-gray-300 font-mono">
                                                            <span className="text-blue-400">组 {groupIdx + 1}:</span> {group}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </motion.div>
                                    ))}
                                </div>
                            )}

                            {matches.length === 0 && !error && (
                                <div className="text-center py-8 text-gray-500">
                                    没有找到匹配项
                                </div>
                            )}
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    )
}

