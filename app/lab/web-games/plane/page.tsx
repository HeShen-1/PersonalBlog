'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Play, Pause, RotateCcw, Trophy } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'

/**
 * 飞机大战游戏
 * 经典射击游戏，消灭所有敌机
 */

// 游戏配置
const CANVAS_WIDTH = 400
const CANVAS_HEIGHT = 600
const PLAYER_WIDTH = 50
const PLAYER_HEIGHT = 50
const ENEMY_WIDTH = 40
const ENEMY_HEIGHT = 40
const BULLET_WIDTH = 4
const BULLET_HEIGHT = 15

interface GameObject {
    x: number
    y: number
    width: number
    height: number
}

interface Bullet extends GameObject {
    speed: number
}

interface Enemy extends GameObject {
    speed: number
    hp: number
}

interface Player extends GameObject {
    speed: number
}

export default function PlaneGame() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [score, setScore] = useState(0)
    const [highScore, setHighScore] = useState(0)
    const [lives, setLives] = useState(3)
    const [gameOver, setGameOver] = useState(false)

    const playerRef = useRef<Player>({
        x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2,
        y: CANVAS_HEIGHT - 100,
        width: PLAYER_WIDTH,
        height: PLAYER_HEIGHT,
        speed: 5
    })

    const bulletsRef = useRef<Bullet[]>([])
    const enemiesRef = useRef<Enemy[]>([])
    const keysRef = useRef<{ [key: string]: boolean }>({})
    const animationRef = useRef<number>()
    const lastEnemySpawnRef = useRef<number>(0)
    const lastShootRef = useRef<number>(0)

    // 创建敌机
    const createEnemy = useCallback(() => {
        const enemy: Enemy = {
            x: Math.random() * (CANVAS_WIDTH - ENEMY_WIDTH),
            y: -ENEMY_HEIGHT,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2 + Math.random() * 2,
            hp: 1
        }
        enemiesRef.current.push(enemy)
    }, [])

    // 创建子弹
    const createBullet = useCallback(() => {
        const player = playerRef.current
        const bullet: Bullet = {
            x: player.x + player.width / 2 - BULLET_WIDTH / 2,
            y: player.y,
            width: BULLET_WIDTH,
            height: BULLET_HEIGHT,
            speed: 8
        }
        bulletsRef.current.push(bullet)
    }, [])

    // 碰撞检测
    const checkCollision = useCallback((obj1: GameObject, obj2: GameObject) => {
        return (
            obj1.x < obj2.x + obj2.width &&
            obj1.x + obj1.width > obj2.x &&
            obj1.y < obj2.y + obj2.height &&
            obj1.y + obj1.height > obj2.y
        )
    }, [])

    // 更新游戏状态
    const update = useCallback((timestamp: number) => {
        const player = playerRef.current

        // 移动玩家
        if (keysRef.current['ArrowLeft'] || keysRef.current['a']) {
            player.x = Math.max(0, player.x - player.speed)
        }
        if (keysRef.current['ArrowRight'] || keysRef.current['d']) {
            player.x = Math.min(CANVAS_WIDTH - player.width, player.x + player.speed)
        }
        if (keysRef.current['ArrowUp'] || keysRef.current['w']) {
            player.y = Math.max(0, player.y - player.speed)
        }
        if (keysRef.current['ArrowDown'] || keysRef.current['s']) {
            player.y = Math.min(CANVAS_HEIGHT - player.height, player.y + player.speed)
        }

        // 自动射击
        if (timestamp - lastShootRef.current > 200) {
            createBullet()
            lastShootRef.current = timestamp
        }

        // 更新子弹
        bulletsRef.current = bulletsRef.current.filter(bullet => {
            bullet.y -= bullet.speed
            return bullet.y > -bullet.height
        })

        // 生成敌机
        if (timestamp - lastEnemySpawnRef.current > 1000) {
            createEnemy()
            lastEnemySpawnRef.current = timestamp
        }

        // 更新敌机
        enemiesRef.current = enemiesRef.current.filter(enemy => {
            enemy.y += enemy.speed

            // 检查与玩家碰撞
            if (checkCollision(enemy, player)) {
                setLives(prev => {
                    const newLives = prev - 1
                    if (newLives <= 0) {
                        setGameOver(true)
                        setIsPlaying(false)
                        if (score > highScore) {
                            setHighScore(score)
                            localStorage.setItem('planeHighScore', score.toString())
                        }
                    }
                    return newLives
                })
                return false
            }

            // 检查与子弹碰撞
            for (let i = bulletsRef.current.length - 1; i >= 0; i--) {
                const bullet = bulletsRef.current[i]
                if (bullet && checkCollision(bullet, enemy)) {
                    bulletsRef.current.splice(i, 1)
                    enemy.hp--
                    if (enemy.hp <= 0) {
                        setScore(prev => prev + 10)
                        return false
                    }
                }
            }

            return enemy.y < CANVAS_HEIGHT
        })
    }, [score, highScore, createBullet, createEnemy, checkCollision])

    // 绘制游戏
    const draw = useCallback(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // 清空画布
        ctx.fillStyle = '#0a0a1a'
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

        // 绘制星空背景
        ctx.fillStyle = '#ffffff'
        for (let i = 0; i < 50; i++) {
            const x = (i * 37) % CANVAS_WIDTH
            const y = (i * 73 + Date.now() * 0.05) % CANVAS_HEIGHT
            ctx.fillRect(x, y, 2, 2)
        }

        // 绘制玩家
        const player = playerRef.current
        ctx.save()
        ctx.translate(player.x + player.width / 2, player.y + player.height / 2)
        
        // 飞机主体
        ctx.fillStyle = '#3b82f6'
        ctx.beginPath()
        ctx.moveTo(0, -player.height / 2)
        ctx.lineTo(-player.width / 3, player.height / 2)
        ctx.lineTo(player.width / 3, player.height / 2)
        ctx.closePath()
        ctx.fill()

        // 飞机机翼
        ctx.fillStyle = '#60a5fa'
        ctx.beginPath()
        ctx.moveTo(-player.width / 2, 0)
        ctx.lineTo(-player.width / 3, player.height / 4)
        ctx.lineTo(player.width / 3, player.height / 4)
        ctx.lineTo(player.width / 2, 0)
        ctx.closePath()
        ctx.fill()

        // 发光效果
        ctx.shadowBlur = 20
        ctx.shadowColor = '#3b82f6'
        ctx.fill()
        ctx.shadowBlur = 0

        ctx.restore()

        // 绘制子弹
        ctx.fillStyle = '#fbbf24'
        bulletsRef.current.forEach(bullet => {
            ctx.shadowBlur = 10
            ctx.shadowColor = '#fbbf24'
            ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height)
            ctx.shadowBlur = 0
        })

        // 绘制敌机
        enemiesRef.current.forEach(enemy => {
            ctx.save()
            ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2)
            
            // 敌机主体
            ctx.fillStyle = '#ef4444'
            ctx.beginPath()
            ctx.moveTo(0, enemy.height / 2)
            ctx.lineTo(-enemy.width / 3, -enemy.height / 2)
            ctx.lineTo(enemy.width / 3, -enemy.height / 2)
            ctx.closePath()
            ctx.fill()

            // 敌机机翼
            ctx.fillStyle = '#f87171'
            ctx.beginPath()
            ctx.moveTo(-enemy.width / 2, 0)
            ctx.lineTo(-enemy.width / 3, -enemy.height / 4)
            ctx.lineTo(enemy.width / 3, -enemy.height / 4)
            ctx.lineTo(enemy.width / 2, 0)
            ctx.closePath()
            ctx.fill()

            ctx.restore()
        })
    }, [])

    // 游戏循环
    const gameLoop = useCallback((timestamp: number) => {
        if (!isPlaying || gameOver) return

        update(timestamp)
        draw()
        animationRef.current = requestAnimationFrame(gameLoop)
    }, [isPlaying, gameOver, update, draw])

    // 键盘事件
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's', 'A', 'D', 'W', 'S'].includes(e.key)) {
            keysRef.current[e.key.toLowerCase()] = true
            e.preventDefault()
        }
    }, [])

    const handleKeyUp = useCallback((e: KeyboardEvent) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's', 'A', 'D', 'W', 'S'].includes(e.key)) {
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
        const mouseY = e.clientY - rect.top

        playerRef.current.x = Math.max(
            0,
            Math.min(CANVAS_WIDTH - playerRef.current.width, mouseX - playerRef.current.width / 2)
        )
        playerRef.current.y = Math.max(
            0,
            Math.min(CANVAS_HEIGHT - playerRef.current.height, mouseY - playerRef.current.height / 2)
        )
    }, [isPlaying])

    // 重置游戏
    const resetGame = () => {
        playerRef.current = {
            x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2,
            y: CANVAS_HEIGHT - 100,
            width: PLAYER_WIDTH,
            height: PLAYER_HEIGHT,
            speed: 5
        }
        bulletsRef.current = []
        enemiesRef.current = []
        setScore(0)
        setLives(3)
        setGameOver(false)
        setIsPlaying(false)
        lastEnemySpawnRef.current = 0
        lastShootRef.current = 0
    }

    // 初始化
    useEffect(() => {
        const savedHighScore = localStorage.getItem('planeHighScore')
        if (savedHighScore) {
            setHighScore(parseInt(savedHighScore))
        }

        window.addEventListener('keydown', handleKeyDown)
        window.addEventListener('keyup', handleKeyUp)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            window.removeEventListener('keyup', handleKeyUp)
        }
    }, [handleKeyDown, handleKeyUp])

    // 游戏循环
    useEffect(() => {
        if (isPlaying && !gameOver) {
            animationRef.current = requestAnimationFrame(gameLoop)
        }

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current)
            }
        }
    }, [isPlaying, gameOver, gameLoop])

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
                        <h1 className="text-4xl font-bold text-white mb-4">✈️ 飞机大战</h1>
                        <p className="text-gray-400">使用方向键、WASD 或鼠标控制飞机，消灭所有敌机</p>
                    </motion.div>

                    {/* 游戏信息面板 */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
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
                        </div>
                    </div>

                    {/* 控制按钮 */}
                    <div className="flex justify-center gap-4">
                        <button
                            onClick={() => setIsPlaying(!isPlaying)}
                            disabled={gameOver}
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
                                    {gameOver ? '已结束' : '开始'}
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
                            <li>• 使用方向键 ↑↓←→ 或 WASD 键控制飞机移动</li>
                            <li>• 也可以使用鼠标移动控制飞机位置</li>
                            <li>• 飞机会自动发射子弹</li>
                            <li>• 击落每架敌机得 10 分</li>
                            <li>• 被敌机撞到会失去一条生命</li>
                            <li>• 生命耗尽游戏结束</li>
                        </ul>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
}

