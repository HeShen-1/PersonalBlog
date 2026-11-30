'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Info } from 'lucide-react'
import Link from 'next/link'

/**
 * React 生命周期可视化页面
 * 展示 React 组件的生命周期和 Hooks 执行顺序
 */
export default function ReactLifecyclePage() {
    // 选择的模式：class 或 hooks
    const [mode, setMode] = useState<'class' | 'hooks'>('hooks')
    // 生命周期日志
    const [logs, setLogs] = useState<{ time: string; phase: string; description: string }[]>([])
    // 组件是否挂载
    const [isMounted, setIsMounted] = useState(false)
    // 是否显示详细信息
    const [showDetails, setShowDetails] = useState(false)

    // 添加日志（使用 useCallback 避免在 DemoComponent 中引起依赖问题）
    const addLog = useCallback((phase: string, description: string) => {
        const time = new Date().toLocaleTimeString('zh-CN', { hour12: false })
        setLogs(prev => [...prev, { time, phase, description }])
    }, [])

    // 清除日志
    const clearLogs = () => {
        setLogs([])
    }

    // 挂载组件
    const mountComponent = () => {
        clearLogs()
        setIsMounted(true)
    }

    // 卸载组件
    const unmountComponent = () => {
        setIsMounted(false)
    }

    // Class 组件生命周期阶段
    const classLifecyclePhases = [
        {
            phase: 'Mounting',
            name: '挂载阶段',
            methods: [
                { name: 'constructor()', description: '初始化 state 和绑定方法', color: 'bg-blue-500' },
                { name: 'static getDerivedStateFromProps()', description: '根据 props 更新 state', color: 'bg-blue-400' },
                { name: 'render()', description: '渲染 UI', color: 'bg-green-500' },
                { name: 'componentDidMount()', description: '组件挂载后调用，可以进行 API 调用', color: 'bg-purple-500' }
            ]
        },
        {
            phase: 'Updating',
            name: '更新阶段',
            methods: [
                { name: 'static getDerivedStateFromProps()', description: '根据新 props 更新 state', color: 'bg-blue-400' },
                { name: 'shouldComponentUpdate()', description: '决定是否重新渲染', color: 'bg-yellow-500' },
                { name: 'render()', description: '重新渲染 UI', color: 'bg-green-500' },
                { name: 'getSnapshotBeforeUpdate()', description: '在 DOM 更新前获取快照', color: 'bg-orange-500' },
                { name: 'componentDidUpdate()', description: '组件更新后调用', color: 'bg-purple-500' }
            ]
        },
        {
            phase: 'Unmounting',
            name: '卸载阶段',
            methods: [
                { name: 'componentWillUnmount()', description: '组件卸载前调用，清理资源', color: 'bg-red-500' }
            ]
        }
    ]

    // Hooks 生命周期阶段
    const hooksLifecyclePhases = [
        {
            phase: 'Mounting',
            name: '挂载阶段',
            hooks: [
                { name: 'useState()', description: '初始化状态', color: 'bg-blue-500' },
                { name: 'useRef()', description: '创建引用', color: 'bg-blue-400' },
                { name: 'render', description: '渲染组件', color: 'bg-green-500' },
                { name: 'useEffect(() => {}, [])', description: '挂载后执行（相当于 componentDidMount）', color: 'bg-purple-500' }
            ]
        },
        {
            phase: 'Updating',
            name: '更新阶段',
            hooks: [
                { name: 'useState()', description: '状态更新触发重新渲染', color: 'bg-blue-500' },
                { name: 'render', description: '重新渲染组件', color: 'bg-green-500' },
                { name: 'useEffect(() => {})', description: '每次渲染后执行', color: 'bg-purple-500' },
                { name: 'useEffect(() => {}, [dep])', description: '依赖项变化时执行', color: 'bg-purple-400' }
            ]
        },
        {
            phase: 'Unmounting',
            name: '卸载阶段',
            hooks: [
                { name: 'useEffect cleanup', description: 'useEffect 返回的清理函数', color: 'bg-red-500' }
            ]
        }
    ]

    // 演示组件
    const DemoComponent = () => {
        const [localCount, setLocalCount] = useState(0)

        // 挂载阶段：只在组件首次挂载时执行
        useEffect(() => {
            // 记录渲染日志
            addLog('Render', '组件渲染')
            // 记录挂载日志
            addLog('Mount', mode === 'hooks' ? 'useEffect(() => {}, []) 执行' : 'componentDidMount() 执行')
            
            // 返回清理函数，在组件卸载时执行
            return () => {
                addLog('Unmount', mode === 'hooks' ? 'useEffect cleanup 执行' : 'componentWillUnmount() 执行')
            }
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [])

        // 更新阶段：依赖项变化时执行（排除首次渲染）
        useEffect(() => {
            if (localCount > 0) {
                addLog('Render', '组件重新渲染')
                addLog('Update', mode === 'hooks' ? 'useEffect(() => {}, [dep]) 执行' : 'componentDidUpdate() 执行')
            }
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [localCount])

        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl p-8 border-2 border-blue-500"
            >
                <h3 className="text-2xl font-bold text-white mb-4">
                    演示组件
                </h3>
                <p className="text-gray-300 mb-4">
                    这是一个 {mode === 'hooks' ? 'Hooks' : 'Class'} 组件
                </p>
                <div className="bg-gray-800/50 rounded-xl p-4 mb-4">
                    <p className="text-white text-lg">
                        计数器: <span className="text-blue-400 font-bold">{localCount}</span>
                    </p>
                </div>
                <button
                    onClick={() => setLocalCount(prev => prev + 1)}
                    className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors"
                >
                    增加计数
                </button>
            </motion.div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            {/* 返回按钮 */}
            <div className="absolute top-24 left-8 z-20">
                <Link href="/lab/code-demos" prefetch={false}>
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm text-white rounded-lg border border-gray-700 hover:border-blue-500 transition-colors"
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
                    React 生命周期可视化
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-gray-400"
                >
                    直观展示 React 组件的生命周期和 Hooks 执行顺序
                </motion.p>
            </div>

            <div className="max-w-7xl mx-auto px-4 pb-16">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* 左侧：控制面板和演示组件 */}
                    <div className="space-y-6">
                        {/* 模式选择 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <div className="flex items-center justify-between mb-3">
                                <label className="block text-sm font-medium text-gray-300">
                                    选择模式
                                </label>
                                {isMounted && (
                                    <span className="text-xs text-yellow-400">
                                        组件挂载后无法切换模式
                                    </span>
                                )}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => {
                                        setMode('hooks')
                                        setIsMounted(false)
                                        clearLogs()
                                    }}
                                    disabled={isMounted}
                                    className={`p-4 rounded-xl border-2 transition-all ${
                                        mode === 'hooks'
                                            ? 'border-blue-500 bg-blue-500/20'
                                            : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                                    } ${isMounted ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <div className="text-white font-semibold mb-1">
                                        Hooks
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        函数组件 + Hooks
                                    </div>
                                </button>
                                <button
                                    onClick={() => {
                                        setMode('class')
                                        setIsMounted(false)
                                        clearLogs()
                                    }}
                                    disabled={isMounted}
                                    className={`p-4 rounded-xl border-2 transition-all ${
                                        mode === 'class'
                                            ? 'border-blue-500 bg-blue-500/20'
                                            : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                                    } ${isMounted ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <div className="text-white font-semibold mb-1">
                                        Class
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        类组件生命周期
                                    </div>
                                </button>
                            </div>
                        </motion.div>

                        {/* 控制按钮 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <label className="block text-sm font-medium text-gray-300 mb-3">
                                组件操作
                            </label>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={mountComponent}
                                    disabled={isMounted}
                                    className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    挂载组件
                                </button>
                                <button
                                    onClick={unmountComponent}
                                    disabled={!isMounted}
                                    className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    卸载组件
                                </button>
                                <button
                                    onClick={clearLogs}
                                    className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-semibold transition-colors"
                                >
                                    清除日志
                                </button>
                            </div>
                        </motion.div>

                        {/* 演示组件区域 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="min-h-[300px]"
                        >
                            <AnimatePresence mode="wait">
                                {isMounted ? (
                                    <DemoComponent key={`demo-${mode}`} />
                                ) : (
                                    <motion.div
                                        key="placeholder"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="bg-gray-800/30 rounded-2xl p-8 border-2 border-dashed border-gray-700 text-center"
                                    >
                                        <p className="text-gray-500 text-lg">
                                            点击&ldquo;挂载组件&rdquo;开始演示
                                        </p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </div>

                    {/* 右侧：生命周期图和日志 */}
                    <div className="space-y-6">
                        {/* 生命周期流程图 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-white">
                                    {mode === 'hooks' ? 'Hooks 生命周期' : 'Class 生命周期'}
                                </h3>
                                <button
                                    onClick={() => setShowDetails(!showDetails)}
                                    className="flex items-center gap-2 px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm transition-colors"
                                >
                                    <Info className="w-4 h-4" />
                                    {showDetails ? '隐藏' : '显示'}详情
                                </button>
                            </div>

                            <div className="space-y-6">
                                {mode === 'hooks' ? (
                                    hooksLifecyclePhases.map((phase, idx) => (
                                        <div key={idx}>
                                            <h4 className="text-sm font-semibold text-gray-400 mb-3">
                                                {phase.name}
                                            </h4>
                                            <div className="space-y-2">
                                                {phase.hooks.map((hook, hookIdx) => (
                                                    <motion.div
                                                        key={hookIdx}
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: idx * 0.1 + hookIdx * 0.05 }}
                                                        className="flex items-start gap-3"
                                                    >
                                                        <div className={`w-3 h-3 ${hook.color} rounded-full mt-1 flex-shrink-0`} />
                                                        <div className="flex-1">
                                                            <p className="text-white font-mono text-sm">
                                                                {hook.name}
                                                            </p>
                                                            {showDetails && (
                                                                <p className="text-gray-400 text-xs mt-1">
                                                                    {hook.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    classLifecyclePhases.map((phase, idx) => (
                                        <div key={idx}>
                                            <h4 className="text-sm font-semibold text-gray-400 mb-3">
                                                {phase.name}
                                            </h4>
                                            <div className="space-y-2">
                                                {phase.methods.map((method, methodIdx) => (
                                                    <motion.div
                                                        key={methodIdx}
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: idx * 0.1 + methodIdx * 0.05 }}
                                                        className="flex items-start gap-3"
                                                    >
                                                        <div className={`w-3 h-3 ${method.color} rounded-full mt-1 flex-shrink-0`} />
                                                        <div className="flex-1">
                                                            <p className="text-white font-mono text-sm">
                                                                {method.name}
                                                            </p>
                                                            {showDetails && (
                                                                <p className="text-gray-400 text-xs mt-1">
                                                                    {method.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>

                        {/* 执行日志 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <h3 className="text-lg font-semibold text-white mb-4">
                                执行日志
                            </h3>
                            <div className="bg-gray-900/50 rounded-xl p-4 h-64 overflow-y-auto font-mono text-sm">
                                {logs.length === 0 ? (
                                    <p className="text-gray-500">暂无日志...</p>
                                ) : (
                                    <div className="space-y-2">
                                        {logs.map((log, idx) => (
                                            <motion.div
                                                key={idx}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="flex gap-3"
                                            >
                                                <span className="text-gray-500">{log.time}</span>
                                                <span className={`font-semibold ${
                                                    log.phase === 'Mount' ? 'text-green-400' :
                                                    log.phase === 'Update' ? 'text-blue-400' :
                                                    log.phase === 'Unmount' ? 'text-red-400' :
                                                    'text-gray-400'
                                                }`}>
                                                    [{log.phase}]
                                                </span>
                                                <span className="text-gray-300">{log.description}</span>
                                            </motion.div>
                                        ))}
                                        <div ref={(el) => { if (el) el.scrollIntoView({ behavior: 'smooth' }) }} />
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    )
}

