'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

/**
 * 流体背景效果
 * 基于 Canvas 的流体模拟动画，使用元球（Metaball）算法
 */
export default function FluidPage() {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) return

        canvas.width = window.innerWidth
        canvas.height = window.innerHeight

        // 流体球类
        class FluidBall {
            x: number
            y: number
            vx: number
            vy: number
            radius: number
            hue: number
            canvasWidth: number
            canvasHeight: number

            constructor(canvasWidth: number, canvasHeight: number) {
                this.canvasWidth = canvasWidth
                this.canvasHeight = canvasHeight
                this.x = Math.random() * this.canvasWidth
                this.y = Math.random() * this.canvasHeight
                this.vx = (Math.random() - 0.5) * 1.5
                this.vy = (Math.random() - 0.5) * 1.5
                this.radius = Math.random() * 80 + 60
                this.hue = Math.random() * 60 + 200 // 蓝色到紫色
            }

            update() {
                this.x += this.vx
                this.y += this.vy

                // 边界反弹
                if (this.x - this.radius < 0 || this.x + this.radius > this.canvasWidth) {
                    this.vx *= -1
                }
                if (this.y - this.radius < 0 || this.y + this.radius > this.canvasHeight) {
                    this.vy *= -1
                }

                // 限制位置
                this.x = Math.max(this.radius, Math.min(this.canvasWidth - this.radius, this.x))
                this.y = Math.max(this.radius, Math.min(this.canvasHeight - this.radius, this.y))
            }

            draw(context: CanvasRenderingContext2D) {
                const gradient = context.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius)
                gradient.addColorStop(0, `hsla(${this.hue}, 80%, 60%, 0.8)`)
                gradient.addColorStop(0.5, `hsla(${this.hue}, 70%, 50%, 0.4)`)
                gradient.addColorStop(1, `hsla(${this.hue}, 60%, 40%, 0)`)
                
                context.fillStyle = gradient
                context.beginPath()
                context.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
                context.fill()
            }
        }

        // 创建流体球
        const balls: FluidBall[] = []
        const ballCount = 8
        for (let i = 0; i < ballCount; i++) {
            balls.push(new FluidBall(canvas.width, canvas.height))
        }

        let mouseX = canvas.width / 2
        let mouseY = canvas.height / 2
        const mouseRadius = 100

        const handleMouseMove = (e: MouseEvent) => {
            mouseX = e.clientX
            mouseY = e.clientY
        }

        canvas.addEventListener('mousemove', handleMouseMove)

        // 动画循环
        const animate = () => {
            // 使用半透明黑色覆盖，产生拖尾效果
            ctx.fillStyle = 'rgba(0, 0, 0, 0.15)'
            ctx.fillRect(0, 0, canvas.width, canvas.height)

            // 绘制鼠标影响区域
            const mouseGradient = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, mouseRadius)
            mouseGradient.addColorStop(0, 'rgba(255, 100, 200, 0.3)')
            mouseGradient.addColorStop(1, 'rgba(255, 100, 200, 0)')
            ctx.fillStyle = mouseGradient
            ctx.beginPath()
            ctx.arc(mouseX, mouseY, mouseRadius, 0, Math.PI * 2)
            ctx.fill()

            // 更新和绘制流体球
            balls.forEach(ball => {
                ball.update()

                // 鼠标吸引效果
                const dx = mouseX - ball.x
                const dy = mouseY - ball.y
                const distance = Math.sqrt(dx * dx + dy * dy)

                if (distance < 300) {
                    const force = (300 - distance) / 300
                    ball.vx += (dx / distance) * force * 0.3
                    ball.vy += (dy / distance) * force * 0.3
                }

                // 限制速度
                const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy)
                if (speed > 3) {
                    ball.vx = (ball.vx / speed) * 3
                    ball.vy = (ball.vy / speed) * 3
                }

                // 球之间的相互作用
                balls.forEach(otherBall => {
                    if (ball !== otherBall) {
                        const dx = otherBall.x - ball.x
                        const dy = otherBall.y - ball.y
                        const distance = Math.sqrt(dx * dx + dy * dy)
                        const minDist = ball.radius + otherBall.radius

                        if (distance < minDist) {
                            const force = (minDist - distance) / minDist
                            ball.vx -= (dx / distance) * force * 0.1
                            ball.vy -= (dy / distance) * force * 0.1
                        }
                    }
                })

                ball.draw(ctx)
            })

            // 绘制连接线
            ctx.globalCompositeOperation = 'lighter'
            balls.forEach((ball, i) => {
                balls.slice(i + 1).forEach(otherBall => {
                    const dx = ball.x - otherBall.x
                    const dy = ball.y - otherBall.y
                    const distance = Math.sqrt(dx * dx + dy * dy)

                    if (distance < 250) {
                        const opacity = 1 - distance / 250
                        ctx.strokeStyle = `rgba(100, 150, 255, ${opacity * 0.3})`
                        ctx.lineWidth = 2
                        ctx.beginPath()
                        ctx.moveTo(ball.x, ball.y)
                        ctx.lineTo(otherBall.x, otherBall.y)
                        ctx.stroke()
                    }
                })
            })
            ctx.globalCompositeOperation = 'source-over'

            requestAnimationFrame(animate)
        }

        animate()

        const handleResize = () => {
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
        }

        window.addEventListener('resize', handleResize)

        return () => {
            canvas.removeEventListener('mousemove', handleMouseMove)
            window.removeEventListener('resize', handleResize)
        }
    }, [])

    return (
        <div className="relative w-full h-screen bg-black overflow-hidden">
            {/* 返回按钮 */}
            <div className="absolute top-20 left-8 z-20">
                <Link href="/lab/cool-websites" prefetch={false}>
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
            <div className="absolute top-8 left-1/2 transform -translate-x-1/2 z-20">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center"
                >
                    <h1 className="text-3xl font-bold text-white">流体背景</h1>
                    <p className="text-gray-400 mt-2">移动鼠标与流体互动</p>
                </motion.div>
            </div>

            {/* Canvas */}
            <canvas ref={canvasRef} className="w-full h-full" />
        </div>
    )
}

