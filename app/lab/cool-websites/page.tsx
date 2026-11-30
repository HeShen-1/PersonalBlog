'use client'

import { motion } from 'framer-motion'
import { Globe, ExternalLink, ArrowLeft, Sparkles } from 'lucide-react'
import PageWrapper from '../../components/PageWrapper'
import Link from 'next/link'
import { useEffect, useRef } from 'react'

/**
 * 预览组件 - 为每个网页生成动态预览
 */
const WebsitePreview = ({ id, title }: { id: number; title: string }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        canvas.width = 400
        canvas.height = 300

        // 根据不同的网页ID生成不同的预览效果
        switch (id) {
            case 1: // 粒子星空
                animateParticles(ctx, canvas)
                break
            case 2: // 3D卡片翻转
                animateCardFlip(ctx, canvas)
                break
            case 3: // 流体背景
                animateFluid(ctx, canvas)
                break
            case 4: // 霓虹灯文字
                animateNeon(ctx, canvas)
                break
            case 7: // 打字机效果
                animateTypewriter(ctx, canvas, title)
                break
            case 8: // 视差滚动
                animateParallax(ctx, canvas)
                break
            case 9: // 音频可视化
                animateAudioViz(ctx, canvas)
                break
        }
    }, [id, title])

    return <canvas ref={canvasRef} className="w-full h-full object-cover" />
}

// 粒子星空预览
const animateParticles = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    const particles: Array<{ x: number; y: number; vx: number; vy: number; size: number }> = []
    for (let i = 0; i < 50; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            size: Math.random() * 2 + 1
        })
    }

    const animate = () => {
        ctx.fillStyle = 'rgba(22, 0, 22, 0.1)'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        particles.forEach(p => {
            p.x += p.vx
            p.y += p.vy
            if (p.x < 0 || p.x > canvas.width) p.vx *= -1
            if (p.y < 0 || p.y > canvas.height) p.vy *= -1

            const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size)
            gradient.addColorStop(0, 'rgba(227, 155, 0, 1)')
            gradient.addColorStop(1, 'rgba(100, 50, 255, 0)')
            ctx.fillStyle = gradient
            ctx.beginPath()
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
            ctx.fill()
        })

        requestAnimationFrame(animate)
    }
    animate()
}

// 3D卡片翻转预览
const animateCardFlip = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    let angle = 0
    const animate = () => {
        ctx.fillStyle = '#1a1a2e'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        const centerX = canvas.width / 2
        const centerY = canvas.height / 2
        const width = 120
        const height = 160

        angle += 0.02
        const scale = Math.abs(Math.cos(angle))

        ctx.save()
        ctx.translate(centerX, centerY)
        ctx.scale(scale, 1)

        const gradient = ctx.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2)
        gradient.addColorStop(0, '#3b82f6')
        gradient.addColorStop(1, '#06b6d4')
        ctx.fillStyle = gradient
        ctx.fillRect(-width / 2, -height / 2, width, height)

        ctx.restore()
        requestAnimationFrame(animate)
    }
    animate()
}

// 流体背景预览
const animateFluid = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    let time = 0
    const animate = () => {
        time += 0.01
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        for (let i = 0; i < 5; i++) {
            const x = canvas.width / 2 + Math.sin(time + i) * 100
            const y = canvas.height / 2 + Math.cos(time + i * 0.5) * 80
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, 80)
            gradient.addColorStop(0, `hsla(${200 + i * 20}, 70%, 60%, 0.3)`)
            gradient.addColorStop(1, 'transparent')
            ctx.fillStyle = gradient
            ctx.beginPath()
            ctx.arc(x, y, 80, 0, Math.PI * 2)
            ctx.fill()
        }

        requestAnimationFrame(animate)
    }
    animate()
}

// 霓虹灯文字预览
const animateNeon = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    let opacity = 1
    let direction = -0.02
    const animate = () => {
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        opacity += direction
        if (opacity <= 0.3 || opacity >= 1) direction *= -1

        ctx.font = 'bold 48px Arial'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.shadowBlur = 20
        ctx.shadowColor = '#ec4899'
        ctx.fillStyle = `rgba(236, 72, 153, ${opacity})`
        ctx.fillText('NEON', canvas.width / 2, canvas.height / 2)

        requestAnimationFrame(animate)
    }
    animate()
}

// 打字机效果预览
const animateTypewriter = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, text: string) => {
    let index = 0
    let forward = true
    const animate = () => {
        ctx.fillStyle = '#1a1a2e'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        if (forward) {
            index += 0.1
            if (index >= text.length) {
                forward = false
                setTimeout(() => {}, 1000)
            }
        } else {
            index -= 0.1
            if (index <= 0) {
                forward = true
            }
        }

        ctx.font = '24px monospace'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = '#a78bfa'
        ctx.fillText(text.slice(0, Math.floor(index)) + '|', canvas.width / 2, canvas.height / 2)

        requestAnimationFrame(animate)
    }
    animate()
}

// 视差滚动预览
const animateParallax = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    let offset = 0
    const animate = () => {
        offset += 0.5
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        // 背景层
        ctx.fillStyle = 'rgba(139, 92, 246, 0.2)'
        ctx.fillRect(0, (offset * 0.3) % canvas.height - canvas.height, canvas.width, canvas.height)

        // 中间层
        ctx.fillStyle = 'rgba(59, 130, 246, 0.3)'
        ctx.fillRect(0, (offset * 0.6) % canvas.height - canvas.height, canvas.width, canvas.height / 2)

        // 前景层
        ctx.fillStyle = 'rgba(236, 72, 153, 0.4)'
        ctx.fillRect(0, offset % canvas.height - canvas.height, canvas.width, canvas.height / 3)

        requestAnimationFrame(animate)
    }
    animate()
}

// 音频可视化预览
const animateAudioViz = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    const bars = 32
    const barHeights = Array(bars).fill(0).map(() => Math.random())
    const animate = () => {
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        const barWidth = canvas.width / bars
        barHeights.forEach((height, i) => {
            barHeights[i] = height * 0.9 + Math.random() * 0.1
            const h = barHeights[i] * canvas.height * 0.8
            const gradient = ctx.createLinearGradient(0, canvas.height - h, 0, canvas.height)
            gradient.addColorStop(0, '#a855f7')
            gradient.addColorStop(1, '#ec4899')
            ctx.fillStyle = gradient
            ctx.fillRect(i * barWidth, canvas.height - h, barWidth - 2, h)
        })

        requestAnimationFrame(animate)
    }
    animate()
}

/**
 * 炫酷网页页面
 * 展示视觉效果出众的网页作品
 */
export default function CoolWebsitesPage() {
    // 网页作品列表
    const websites = [
        {
            id: 1,
            title: '粒子星空',
            description: '交互式粒子动画，鼠标移动产生炫酷效果',
            category: '动画效果',
            tech: ['Three.js', 'WebGL', 'Shader'],
            link: '/lab/cool-websites/particles',
            featured: true
        },
        {
            id: 2,
            title: '3D 卡片翻转',
            description: '基于 CSS 3D 变换的卡片翻转效果',
            category: 'CSS 特效',
            tech: ['CSS3', 'Transform', 'Animation'],
            link: '/lab/cool-websites/card-flip',
            featured: false
        },
        {
            id: 3,
            title: '流体背景',
            description: '基于 Canvas 的流体模拟动画',
            category: 'Canvas',
            tech: ['Canvas', 'JavaScript', 'Animation'],
            link: '/lab/cool-websites/fluid',
            featured: false
        },
        {
            id: 4,
            title: '霓虹灯文字',
            description: '发光霓虹灯效果的文字动画',
            category: 'CSS 特效',
            tech: ['CSS3', 'Text-Shadow', 'Animation'],
            link: '/lab/cool-websites/neon',
            featured: false
        },
        {
            id: 7,
            title: '打字机效果',
            description: '逐字显示的打字机动画效果',
            category: 'JavaScript',
            tech: ['JavaScript', 'Animation', 'DOM'],
            link: '/lab/cool-websites/typewriter',
            featured: false
        },
        {
            id: 8,
            title: '视差滚动',
            description: '多层视差滚动效果展示',
            category: '滚动效果',
            tech: ['JavaScript', 'Scroll', 'Transform'],
            link: '/lab/cool-websites/parallax',
            featured: false
        },
        {
            id: 9,
            title: '音频可视化',
            description: '实时音频频谱可视化',
            category: 'Web Audio',
            tech: ['Web Audio API', 'Canvas', 'FFT'],
            link: '/lab/cool-websites/audio-viz',
            featured: false
        }
    ]

    // 分类列表
    const categories = ['全部', ...Array.from(new Set(websites.map(w => w.category)))]

    return (
        <PageWrapper>
            <div className="navbar-safe-area min-h-screen">
                {/* 返回按钮 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                    <Link href="/lab" prefetch={false}>
                        <motion.button
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span>返回实验室</span>
                        </motion.button>
                    </Link>
                </div>

                {/* 页面标题区域 */}
                <div className="relative overflow-hidden py-16">
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="flex items-center gap-4 mb-6"
                        >
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
                                <Globe className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-4xl md:text-5xl font-bold text-white">
                                    炫酷网页
                                </h1>
                                <p className="text-lg text-gray-300 mt-2">
                                    视觉效果出众的网页作品，探索前端技术的无限可能
                                </p>
                            </div>
                        </motion.div>

                        {/* 分类筛选 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="flex flex-wrap gap-3 mt-8"
                        >
                            {categories.map((category) => (
                                <button
                                    key={category}
                                    className="px-4 py-2 bg-gray-800/50 backdrop-blur-sm text-gray-300 rounded-lg border border-gray-700 hover:border-blue-500 hover:text-white transition-all"
                                >
                                    {category}
                                </button>
                            ))}
                        </motion.div>
                    </div>
                </div>

                {/* 网页作品列表 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {websites.map((website, index) => (
                            <motion.div
                                key={website.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.05 }}
                                className="group relative"
                            >
                                {/* 精选标记 */}
                                {website.featured && (
                                    <div className="absolute -top-2 -right-2 z-20 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
                                        <Sparkles className="w-3 h-3" />
                                        <span>精选</span>
                                    </div>
                                )}

                                <Link href={website.link} prefetch={false}>
                                    <div className="relative h-full bg-gray-800/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-700 hover:border-blue-500 transition-all duration-300 hover:transform hover:scale-105">
                                        {/* 作品预览 */}
                                        <div className="relative h-48 bg-black overflow-hidden">
                                            <WebsitePreview id={website.id} title={website.title} />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                                <ExternalLink className="w-12 h-12 text-white" />
                                            </div>
                                        </div>

                                        {/* 作品信息 */}
                                        <div className="p-6">
                                            <div className="flex items-start justify-between mb-2">
                                                <h3 className="text-xl font-semibold text-white">
                                                    {website.title}
                                                </h3>
                                                <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded">
                                                    {website.category}
                                                </span>
                                            </div>
                                            <p className="text-gray-400 text-sm mb-4">
                                                {website.description}
                                            </p>

                                            {/* 技术标签 */}
                                            <div className="flex flex-wrap gap-2">
                                                {website.tech.map((tech) => (
                                                    <span
                                                        key={tech}
                                                        className="px-2 py-1 text-xs bg-gray-700/50 text-gray-300 rounded"
                                                    >
                                                        {tech}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
}

