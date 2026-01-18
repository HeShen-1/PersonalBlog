'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Play, Code } from 'lucide-react'
import Link from 'next/link'

/**
 * CSS 动画演示页面
 * 展示各种 CSS 动画效果的实时预览和代码
 */
export default function CSSAnimationsPage() {
    // 选中的动画
    const [selectedAnimation, setSelectedAnimation] = useState<string>('bounce')
    // 是否显示代码
    const [showCode, setShowCode] = useState(false)
    // 是否正在播放
    const [isPlaying, setIsPlaying] = useState(true)

    // CSS 动画示例
    const animations = [
        {
            id: 'bounce',
            name: '弹跳动画',
            description: '元素上下弹跳效果',
            css: `@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-30px);
  }
}

.bounce {
  animation: bounce 1s ease-in-out infinite;
}`,
            className: 'animate-bounce'
        },
        {
            id: 'pulse',
            name: '脉冲动画',
            description: '元素缩放脉冲效果',
            css: `@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.8;
  }
}

.pulse {
  animation: pulse 2s ease-in-out infinite;
}`,
            className: 'animate-pulse'
        },
        {
            id: 'spin',
            name: '旋转动画',
            description: '元素360度旋转',
            css: `@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.spin {
  animation: spin 2s linear infinite;
}`,
            className: 'animate-spin'
        },
        {
            id: 'ping',
            name: '雷达动画',
            description: '雷达扩散效果',
            css: `@keyframes ping {
  75%, 100% {
    transform: scale(2);
    opacity: 0;
  }
}

.ping {
  animation: ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;
}`,
            className: 'animate-ping'
        },
        {
            id: 'shake',
            name: '震动动画',
            description: '左右震动效果',
            css: `@keyframes shake {
  0%, 100% {
    transform: translateX(0);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(-10px);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(10px);
  }
}

.shake {
  animation: shake 0.5s ease-in-out;
}`,
            style: { animation: isPlaying ? 'shake 0.5s ease-in-out infinite' : 'none' }
        },
        {
            id: 'swing',
            name: '摇摆动画',
            description: '钟摆摇摆效果',
            css: `@keyframes swing {
  20% {
    transform: rotate(15deg);
  }
  40% {
    transform: rotate(-10deg);
  }
  60% {
    transform: rotate(5deg);
  }
  80% {
    transform: rotate(-5deg);
  }
  100% {
    transform: rotate(0deg);
  }
}

.swing {
  transform-origin: top center;
  animation: swing 1s ease-in-out infinite;
}`,
            style: { 
                transformOrigin: 'top center',
                animation: isPlaying ? 'swing 1s ease-in-out infinite' : 'none' 
            }
        },
        {
            id: 'flip',
            name: '翻转动画',
            description: 'Y轴翻转效果',
            css: `@keyframes flip {
  from {
    transform: rotateY(0deg);
  }
  to {
    transform: rotateY(360deg);
  }
}

.flip {
  animation: flip 2s ease-in-out infinite;
}`,
            style: { animation: isPlaying ? 'flip 2s ease-in-out infinite' : 'none' }
        },
        {
            id: 'fadeIn',
            name: '淡入动画',
            description: '透明度渐变显示',
            css: `@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.fadeIn {
  animation: fadeIn 2s ease-in-out infinite;
}`,
            style: { animation: isPlaying ? 'fadeIn 2s ease-in-out infinite' : 'none' }
        },
        {
            id: 'slideIn',
            name: '滑入动画',
            description: '从左侧滑入',
            css: `@keyframes slideIn {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.slideIn {
  animation: slideIn 1s ease-out infinite;
}`,
            style: { animation: isPlaying ? 'slideIn 1s ease-out infinite' : 'none' }
        },
        {
            id: 'zoomIn',
            name: '放大动画',
            description: '从小到大缩放',
            css: `@keyframes zoomIn {
  from {
    transform: scale(0);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.zoomIn {
  animation: zoomIn 1s ease-out infinite;
}`,
            style: { animation: isPlaying ? 'zoomIn 1s ease-out infinite' : 'none' }
        },
        {
            id: 'rotate3d',
            name: '3D旋转',
            description: '3D空间旋转效果',
            css: `@keyframes rotate3d {
  from {
    transform: rotate3d(1, 1, 0, 0deg);
  }
  to {
    transform: rotate3d(1, 1, 0, 360deg);
  }
}

.rotate3d {
  animation: rotate3d 3s linear infinite;
}`,
            style: { animation: isPlaying ? 'rotate3d 3s linear infinite' : 'none' }
        },
        {
            id: 'gradient',
            name: '渐变动画',
            description: '背景渐变流动',
            css: `@keyframes gradient {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.gradient {
  background: linear-gradient(270deg, #ff6b6b, #4ecdc4, #45b7d1);
  background-size: 600% 600%;
  animation: gradient 3s ease infinite;
}`,
            style: { 
                background: 'linear-gradient(270deg, #ff6b6b, #4ecdc4, #45b7d1)',
                backgroundSize: '600% 600%',
                animation: isPlaying ? 'gradient 3s ease infinite' : 'none'
            }
        }
    ]

    // 获取当前选中的动画
    const currentAnimation = animations.find(a => a.id === selectedAnimation) || animations[0]

    // 重新播放动画
    const replayAnimation = () => {
        setIsPlaying(false)
        setTimeout(() => setIsPlaying(true), 10)
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            {/* 返回按钮 */}
            <div className="absolute top-24 left-8 z-20">
                <Link href="/lab/code-demos">
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm text-white rounded-lg border border-gray-700 hover:border-pink-500 transition-colors"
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
                    CSS 动画演示
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-gray-400"
                >
                    各种 CSS 动画效果的实时预览和代码展示
                </motion.p>
            </div>

            <div className="max-w-7xl mx-auto px-4 pb-16">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* 左侧：动画列表 */}
                    <div className="lg:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <h3 className="text-lg font-semibold text-white mb-4">
                                动画列表
                            </h3>
                            <div className="space-y-2">
                                {animations.map((animation, idx) => (
                                    <motion.button
                                        key={animation.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.03 }}
                                        onClick={() => {
                                            setSelectedAnimation(animation.id)
                                            replayAnimation()
                                        }}
                                        className={`w-full text-left p-3 rounded-xl transition-all ${
                                            selectedAnimation === animation.id
                                                ? 'bg-pink-500/20 border-2 border-pink-500'
                                                : 'bg-gray-700/50 hover:bg-gray-700 border-2 border-transparent'
                                        }`}
                                    >
                                        <div className="text-white font-semibold mb-1">
                                            {animation.name}
                                        </div>
                                        <div className="text-xs text-gray-400">
                                            {animation.description}
                                        </div>
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* 右侧：预览和代码 */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* 动画预览 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-xl font-semibold text-white mb-1">
                                        {currentAnimation.name}
                                    </h3>
                                    <p className="text-sm text-gray-400">
                                        {currentAnimation.description}
                                    </p>
                                </div>
                                <button
                                    onClick={replayAnimation}
                                    className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-semibold transition-colors"
                                >
                                    <Play className="w-4 h-4" />
                                    重播
                                </button>
                            </div>

                            {/* 预览区域 */}
                            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-16 flex items-center justify-center min-h-[300px]">
                                <AnimatePresence mode="wait">
                                    {isPlaying && (
                                        <div
                                            key={selectedAnimation}
                                            className={`w-24 h-24 bg-gradient-to-br from-pink-500 to-purple-500 rounded-2xl shadow-2xl ${currentAnimation.className || ''}`}
                                            style={currentAnimation.style}
                                        />
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>

                        {/* CSS 代码 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <Code className="w-5 h-5 text-pink-400" />
                                    <h3 className="text-lg font-semibold text-white">
                                        CSS 代码
                                    </h3>
                                </div>
                                <button
                                    onClick={() => {
                                        navigator.clipboard.writeText(currentAnimation.css)
                                    }}
                                    className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm transition-colors"
                                >
                                    复制代码
                                </button>
                            </div>

                            <pre className="bg-gray-900/50 rounded-xl p-4 overflow-x-auto">
                                <code className="text-sm text-gray-300 font-mono">
                                    {currentAnimation.css}
                                </code>
                            </pre>
                        </motion.div>

                        {/* 使用说明 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                        >
                            <h3 className="text-lg font-semibold text-white mb-4">
                                使用说明
                            </h3>
                            <div className="space-y-3 text-gray-300 text-sm">
                                <div className="flex gap-3">
                                    <span className="text-pink-400 font-bold">1.</span>
                                    <p>将 CSS 代码复制到你的样式文件中</p>
                                </div>
                                <div className="flex gap-3">
                                    <span className="text-pink-400 font-bold">2.</span>
                                    <p>在 HTML 元素上添加对应的 class 名称</p>
                                </div>
                                <div className="flex gap-3">
                                    <span className="text-pink-400 font-bold">3.</span>
                                    <p>可以通过修改 animation 属性来调整动画时长、延迟等参数</p>
                                </div>
                                <div className="flex gap-3">
                                    <span className="text-pink-400 font-bold">4.</span>
                                    <p>使用 <code className="bg-gray-700 px-2 py-1 rounded">animation-iteration-count</code> 控制播放次数</p>
                                </div>
                            </div>

                            {/* 动画属性说明 */}
                            <div className="mt-6 bg-gray-900/50 rounded-xl p-4">
                                <h4 className="text-sm font-semibold text-gray-400 mb-3">
                                    常用动画属性
                                </h4>
                                <div className="space-y-2 text-xs text-gray-400 font-mono">
                                    <div><span className="text-pink-400">animation-duration:</span> 动画持续时间</div>
                                    <div><span className="text-pink-400">animation-timing-function:</span> 动画速度曲线</div>
                                    <div><span className="text-pink-400">animation-delay:</span> 动画延迟时间</div>
                                    <div><span className="text-pink-400">animation-iteration-count:</span> 播放次数 (infinite 为无限)</div>
                                    <div><span className="text-pink-400">animation-direction:</span> 动画方向 (normal, reverse, alternate)</div>
                                    <div><span className="text-pink-400">animation-fill-mode:</span> 动画结束后的状态</div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* 添加自定义动画样式 */}
            <style jsx>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
                    20%, 40%, 60%, 80% { transform: translateX(10px); }
                }
                @keyframes swing {
                    20% { transform: rotate(15deg); }
                    40% { transform: rotate(-10deg); }
                    60% { transform: rotate(5deg); }
                    80% { transform: rotate(-5deg); }
                    100% { transform: rotate(0deg); }
                }
                @keyframes flip {
                    from { transform: rotateY(0deg); }
                    to { transform: rotateY(360deg); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideIn {
                    from { transform: translateX(-100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes zoomIn {
                    from { transform: scale(0); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
                @keyframes rotate3d {
                    from { transform: rotate3d(1, 1, 0, 0deg); }
                    to { transform: rotate3d(1, 1, 0, 360deg); }
                }
                @keyframes gradient {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
            `}</style>
        </div>
    )
}

