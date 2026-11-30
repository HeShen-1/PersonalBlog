'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Play, Pause, RotateCcw, Trophy } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'

/**
 * 打砖块游戏
 * 经典的打砖块游戏，控制挡板击碎所有砖块
 */

// 游戏配置
const CANVAS_WIDTH = 600
const CANVAS_HEIGHT = 500
const PADDLE_WIDTH = 100
const PADDLE_HEIGHT = 15
const BALL_RADIUS = 8
const BRICK_ROWS = 6
const BRICK_COLS = 10
const BRICK_WIDTH = CANVAS_WIDTH / BRICK_COLS
const BRICK_HEIGHT = 25
const BRICK_PADDING = 2

// 砖块颜色
const BRICK_COLORS = [
    '#ef4444', // 红色
    '#f97316', // 橙色
    '#eab308', // 黄色
    '#22c55e', // 绿色
    '#3b82f6', // 蓝色
    '#a855f7', // 紫色
]

interface Paddle {
    x: number
    y: number
    width: number
    height: number
    speed: number
}

interface Ball {
    x: number
    y: number
    dx: number
    dy: number
    radius: number
}

interface Brick {
    x: number
    y: number
    width: number
    height: number
    visible: boolean
    color: string
}

export default function BreakoutGame() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [score, setScore] = useState(0)
    const [highScore, setHighScore] = useState(0)
    const [lives, setLives] = useState(3)
    const [level, setLevel] = useState(1)
    const [gameOver, setGameOver] = useState(false)
    const [gameWon, setGameWon] = useState(false)

    const paddleRef = useRef<Paddle>({
        x: CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2,
        y: CANVAS_HEIGHT - 40,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT,
        speed: 8
    })

    const ballRef = useRef<Ball>({
        x: CANVAS_WIDTH / 2,
        y: CANVAS_HEIGHT - 60,
        dx: 4,
        dy: -4,
        radius: BALL_RADIUS
    })

    const bricksRef = useRef<Brick[]>([])
    const keysRef = useRef<{ [key: string]: boolean }>({})
    const animationRef = useRef<number>()

    // 初始化砖块
    const initBricks = useCallback(() => {
        const bricks: Brick[] = []
        for (let row = 0; row < BRICK_ROWS; row++) {
            for (let col = 0; col < BRICK_COLS; col++) {
                bricks.push({
                    x: col * BRICK_WIDTH + BRICK_PADDING,
                    y: row * BRICK_HEIGHT + BRICK_PADDING + 50,
                    width: BRICK_WIDTH - BRICK_PADDING * 2,
                    height: BRICK_HEIGHT - BRICK_PADDING * 2,
                    visible: true,
                    color: BRICK_COLORS[row % BRICK_COLORS.length] || '#ef4444'
                })
            }
        }
        bricksRef.current = bricks
    }, [])

    // 重置球的位置
    const resetBall = useCallback(() => {
        ballRef.current = {
            x: CANVAS_WIDTH / 2,
            y: CANVAS_HEIGHT - 60,
            dx: 4 * (Math.random() > 0.5 ? 1 : -1),
            dy: -4,
            radius: BALL_RADIUS
        }
    }, [])

    // 碰撞检测
    const checkCollision = useCallback(() => {
        const ball = ballRef.current
        const paddle = paddleRef.current

        // 球与墙壁碰撞
        if (ball.x + ball.radius > CANVAS_WIDTH || ball.x - ball.radius < 0) {
            ball.dx = -ball.dx
        }
        if (ball.y - ball.radius < 0) {
            ball.dy = -ball.dy
        }

        // 球与挡板碰撞
        if (
            ball.y + ball.radius > paddle.y &&
            ball.x > paddle.x &&
            ball.x < paddle.x + paddle.width
        ) {
            // 根据击中挡板的位置改变球的角度
            const hitPos = (ball.x - paddle.x) / paddle.width
            ball.dx = (hitPos - 0.5) * 10
            ball.dy = -Math.abs(ball.dy)
        }

        // 球掉落
        if (ball.y + ball.radius > CANVAS_HEIGHT) {
            setLives(prev => {
                const newLives = prev - 1
                if (newLives <= 0) {
                    setGameOver(true)
                    setIsPlaying(false)
                    if (score > highScore) {
                        setHighScore(score)
                        localStorage.setItem('breakoutHighScore', score.toString())
                    }
                } else {
                    resetBall()
                }
                return newLives
            })
        }

        // 球与砖块碰撞
        bricksRef.current.forEach(brick => {
            if (!brick.visible) return

            if (
                ball.x + ball.radius > brick.x &&
                ball.x - ball.radius < brick.x + brick.width &&
                ball.y + ball.radius > brick.y &&
                ball.y - ball.radius < brick.y + brick.height
            ) {
                ball.dy = -ball.dy
                brick.visible = false
                setScore(prev => prev + 10)

                // 检查是否所有砖块都被击碎
                if (bricksRef.current.every(b => !b.visible)) {
                    setGameWon(true)
                    setIsPlaying(false)
                    setLevel(prev => prev + 1)
                }
            }
        })
    }, [score, highScore, resetBall])

    // 更新游戏状态
    const update = useCallback(() => {
        const paddle = paddleRef.current
        const ball = ballRef.current

        // 移动挡板
        if (keysRef.current['ArrowLeft'] || keysRef.current['a']) {
            paddle.x = Math.max(0, paddle.x - paddle.speed)
        }
        if (keysRef.current['ArrowRight'] || keysRef.current['d']) {
            paddle.x = Math.min(CANVAS_WIDTH - paddle.width, paddle.x + paddle.speed)
        }

        // 移动球
        ball.x += ball.dx
        ball.y += ball.dy

        // 检查碰撞
        checkCollision()
    }, [checkCollision])

    // 绘制游戏
    const draw = useCallback(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // 清空画布
        ctx.fillStyle = '#000000'
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

        // 绘制砖块
        bricksRef.current.forEach(brick => {
            if (brick.visible) {
                ctx.fillStyle = brick.color
                ctx.fillRect(brick.x, brick.y, brick.width, brick.height)
                ctx.strokeStyle = '#ffffff20'
                ctx.strokeRect(brick.x, brick.y, brick.width, brick.height)
            }
        })

        // 绘制挡板
        const paddle = paddleRef.current
        const gradient = ctx.createLinearGradient(paddle.x, 0, paddle.x + paddle.width, 0)
        gradient.addColorStop(0, '#3b82f6')
        gradient.addColorStop(1, '#8b5cf6')
        ctx.fillStyle = gradient
        ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height)
        ctx.shadowBlur = 15
        ctx.shadowColor = '#3b82f6'
        ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height)
        ctx.shadowBlur = 0

        // 绘制球
        const ball = ballRef.current
        ctx.beginPath()
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2)
        ctx.fillStyle = '#ffffff'
        ctx.fill()
        ctx.shadowBlur = 20
        ctx.shadowColor = '#ffffff'
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.closePath()
    }, [])

    // 游戏循环
    const gameLoop = useCallback(() => {
        if (!isPlaying || gameOver) return

        update()
        draw()
        animationRef.current = requestAnimationFrame(gameLoop)
    }, [isPlaying, gameOver, update, draw])

    // 键盘事件
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(e.key)) {
            keysRef.current[e.key.toLowerCase()] = true
            e.preventDefault()
        }
    }, [])

    const handleKeyUp = useCallback((e: KeyboardEvent) => {
        if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(e.key)) {
            keysRef.current[e.key.toLowerCase()] = false
            e.preventDefault()
        }
    }, [])

    // 鼠标移动控制
    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current
        if (!canvas || !isPlaying) return

        const rect = canvas.getBoundingClientRect()
        const mouseX = e.clientX - rect.left
        paddleRef.current.x = Math.max(
            0,
            Math.min(CANVAS_WIDTH - paddleRef.current.width, mouseX - paddleRef.current.width / 2)
        )
    }, [isPlaying])

    // 重置游戏
    const resetGame = () => {
        initBricks()
        resetBall()
        paddleRef.current.x = CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2
        setScore(0)
        setLives(3)
        setGameOver(false)
        setGameWon(false)
        setIsPlaying(false)
    }

    // 下一关
    const nextLevel = () => {
        initBricks()
        resetBall()
        paddleRef.current.x = CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2
        setLives(3)
        setGameWon(false)
        setIsPlaying(false)
        // 增加球速
        ballRef.current.dx *= 1.1
        ballRef.current.dy *= 1.1
    }

    // 初始化
    useEffect(() => {
        initBricks()
        const savedHighScore = localStorage.getItem('breakoutHighScore')
        if (savedHighScore) {
            setHighScore(parseInt(savedHighScore))
        }

        window.addEventListener('keydown', handleKeyDown)
        window.addEventListener('keyup', handleKeyUp)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            window.removeEventListener('keyup', handleKeyUp)
        }
    }, [initBricks, handleKeyDown, handleKeyUp])

    // 游戏循环
    useEffect(() => {
        if (isPlaying && !gameOver && !gameWon) {
            animationRef.current = requestAnimationFrame(gameLoop)
        }

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current)
            }
        }
    }, [isPlaying, gameOver, gameWon, gameLoop])

    // 绘制初始状态
    useEffect(() => {
        draw()
    }, [draw])

    return (
        <PageWrapper>
            <div className="navbar-safe-area min-h-screen">
                {/* 返回按钮 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                    <Link href="/lab/web-games" prefetch={false}>
                        <motion.button
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span>返回游戏列表</span>
                        </motion.button>
                    </Link>
                </div>

                {/* 游戏区域 */}
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-8"
                    >
                        <h1 className="text-4xl font-bold text-white mb-4">🧱 打砖块</h1>
                        <p className="text-gray-400">使用方向键或鼠标控制挡板，击碎所有砖块</p>
                    </motion.div>

                    {/* 游戏信息面板 */}
                    <div className="grid grid-cols-4 gap-4 mb-6">
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                            <div className="text-gray-400 text-sm mb-1">分数</div>
                            <div className="text-2xl font-bold text-blue-400">{score}</div>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                            <div className="text-gray-400 text-sm mb-1 flex items-center gap-1">
                                <Trophy className="w-4 h-4" />
                                最高分
                            </div>
                            <div className="text-2xl font-bold text-yellow-400">{highScore}</div>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                            <div className="text-gray-400 text-sm mb-1">生命</div>
                            <div className="text-2xl font-bold text-red-400">{'❤️'.repeat(lives)}</div>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                            <div className="text-gray-400 text-sm mb-1">关卡</div>
                            <div className="text-2xl font-bold text-green-400">{level}</div>
                        </div>
                    </div>

                    {/* 游戏画布 */}
                    <div className="flex justify-center mb-6">
                        <div className="relative bg-gray-900 rounded-xl p-4 border-4 border-gray-700">
                            <canvas
                                ref={canvasRef}
                                width={CANVAS_WIDTH}
                                height={CANVAS_HEIGHT}
                                onMouseMove={handleMouseMove}
                                className="rounded-lg cursor-none"
                            />

                            {/* 游戏结束遮罩 */}
                            {gameOver && (
                                <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
                                    <div className="text-center">
                                        <div className="text-4xl font-bold text-red-400 mb-4">游戏结束！</div>
                                        <div className="text-xl text-white mb-2">最终分数: {score}</div>
                                        {score === highScore && score > 0 && (
                                            <div className="text-yellow-400 mb-4">🎉 新纪录！</div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* 胜利遮罩 */}
                            {gameWon && (
                                <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
                                    <div className="text-center">
                                        <div className="text-4xl font-bold text-green-400 mb-4">🎉 恭喜过关！</div>
                                        <div className="text-xl text-white mb-4">第 {level} 关完成</div>
                                        <button
                                            onClick={nextLevel}
                                            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-colors"
                                        >
                                            下一关
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 控制按钮 */}
                    <div className="flex justify-center gap-4">
                        <button
                            onClick={() => setIsPlaying(!isPlaying)}
                            disabled={gameOver || gameWon}
                            className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
                        >
                            {isPlaying ? (
                                <>
                                    <Pause className="w-5 h-5" />
                                    暂停
                                </>
                            ) : (
                                <>
                                    <Play className="w-5 h-5" />
                                    {gameOver || gameWon ? '已结束' : '开始'}
                                </>
                            )}
                        </button>
                        <button
                            onClick={resetGame}
                            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors"
                        >
                            <RotateCcw className="w-5 h-5" />
                            重新开始
                        </button>
                    </div>

                    {/* 游戏说明 */}
                    <div className="mt-8 bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                        <h3 className="text-lg font-semibold text-white mb-3">游戏说明</h3>
                        <ul className="text-gray-400 space-y-2">
                            <li>• 使用方向键 ← → 或 A/D 键控制挡板左右移动</li>
                            <li>• 也可以使用鼠标移动控制挡板位置</li>
                            <li>• 用挡板接住球，让球击碎所有砖块</li>
                            <li>• 击碎每个砖块得 10 分</li>
                            <li>• 球掉落会失去一条生命，生命耗尽游戏结束</li>
                            <li>• 击碎所有砖块即可进入下一关，难度会逐渐增加</li>
                        </ul>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
}

