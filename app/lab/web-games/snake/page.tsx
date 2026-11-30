'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Play, Pause, RotateCcw, Trophy } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'

/**
 * 贪吃蛇游戏
 * 经典的贪吃蛇游戏，使用方向键控制蛇的移动
 */

// 游戏配置
const GRID_SIZE = 20 // 网格大小
const CELL_SIZE = 20 // 每个格子的像素大小
const INITIAL_SPEED = 150 // 初始速度（毫秒）

// 方向枚举
enum Direction {
    UP = 'UP',
    DOWN = 'DOWN',
    LEFT = 'LEFT',
    RIGHT = 'RIGHT'
}

// 位置接口
interface Position {
    x: number
    y: number
}

export default function SnakeGame() {
    // 游戏状态
    const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }])
    const [food, setFood] = useState<Position>({ x: 15, y: 15 })
    const [direction, setDirection] = useState<Direction>(Direction.RIGHT)
    const [isPlaying, setIsPlaying] = useState(false)
    const [score, setScore] = useState(0)
    const [highScore, setHighScore] = useState(0)
    const [gameOver, setGameOver] = useState(false)
    const [speed, setSpeed] = useState(INITIAL_SPEED)

    const directionRef = useRef(direction)
    const gameLoopRef = useRef<NodeJS.Timeout | null>(null)

    // 生成随机食物位置
    const generateFood = useCallback((currentSnake: Position[]) => {
        let newFood: Position
        do {
            newFood = {
                x: Math.floor(Math.random() * GRID_SIZE),
                y: Math.floor(Math.random() * GRID_SIZE)
            }
        } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y))
        return newFood
    }, [])

    // 检查碰撞
    const checkCollision = useCallback((head: Position, body: Position[]) => {
        // 检查是否撞墙
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
            return true
        }
        // 检查是否撞到自己
        return body.some(segment => segment.x === head.x && segment.y === head.y)
    }, [])

    // 游戏主循环
    const gameLoop = useCallback(() => {
        setSnake(prevSnake => {
            const firstSegment = prevSnake[0]
            if (!firstSegment) return prevSnake
            
            const head: Position = { x: firstSegment.x, y: firstSegment.y }
            const currentDirection = directionRef.current

            // 根据方向移动蛇头
            switch (currentDirection) {
                case Direction.UP:
                    head.y -= 1
                    break
                case Direction.DOWN:
                    head.y += 1
                    break
                case Direction.LEFT:
                    head.x -= 1
                    break
                case Direction.RIGHT:
                    head.x += 1
                    break
            }

            // 检查碰撞
            if (checkCollision(head, prevSnake)) {
                setIsPlaying(false)
                setGameOver(true)
                if (score > highScore) {
                    setHighScore(score)
                    localStorage.setItem('snakeHighScore', score.toString())
                }
                return prevSnake
            }

            const newSnake: Position[] = [head, ...prevSnake]

            // 检查是否吃到食物
            if (head.x === food.x && head.y === food.y) {
                setScore(prev => prev + 10)
                setFood(generateFood(newSnake))
                // 加速游戏
                setSpeed(prev => Math.max(50, prev - 2))
            } else {
                newSnake.pop()
            }

            return newSnake
        })
    }, [food, score, highScore, checkCollision, generateFood])

    // 处理键盘输入
    const handleKeyPress = useCallback((e: KeyboardEvent) => {
        const key = e.key
        const currentDirection = directionRef.current

        switch (key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                if (currentDirection !== Direction.DOWN) {
                    directionRef.current = Direction.UP
                    setDirection(Direction.UP)
                }
                e.preventDefault()
                break
            case 'ArrowDown':
            case 's':
            case 'S':
                if (currentDirection !== Direction.UP) {
                    directionRef.current = Direction.DOWN
                    setDirection(Direction.DOWN)
                }
                e.preventDefault()
                break
            case 'ArrowLeft':
            case 'a':
            case 'A':
                if (currentDirection !== Direction.RIGHT) {
                    directionRef.current = Direction.LEFT
                    setDirection(Direction.LEFT)
                }
                e.preventDefault()
                break
            case 'ArrowRight':
            case 'd':
            case 'D':
                if (currentDirection !== Direction.LEFT) {
                    directionRef.current = Direction.RIGHT
                    setDirection(Direction.RIGHT)
                }
                e.preventDefault()
                break
            case ' ':
                setIsPlaying(prev => !prev)
                e.preventDefault()
                break
        }
    }, [])

    // 重置游戏
    const resetGame = () => {
        setSnake([{ x: 10, y: 10 }])
        setFood({ x: 15, y: 15 })
        setDirection(Direction.RIGHT)
        directionRef.current = Direction.RIGHT
        setScore(0)
        setGameOver(false)
        setSpeed(INITIAL_SPEED)
        setIsPlaying(false)
    }

    // 游戏循环效果
    useEffect(() => {
        if (isPlaying && !gameOver) {
            gameLoopRef.current = setInterval(gameLoop, speed)
        } else {
            if (gameLoopRef.current) {
                clearInterval(gameLoopRef.current)
            }
        }

        return () => {
            if (gameLoopRef.current) {
                clearInterval(gameLoopRef.current)
            }
        }
    }, [isPlaying, gameOver, gameLoop, speed])

    // 键盘事件监听
    useEffect(() => {
        window.addEventListener('keydown', handleKeyPress)
        return () => {
            window.removeEventListener('keydown', handleKeyPress)
        }
    }, [handleKeyPress])

    // 加载最高分
    useEffect(() => {
        const savedHighScore = localStorage.getItem('snakeHighScore')
        if (savedHighScore) {
            setHighScore(parseInt(savedHighScore))
        }
    }, [])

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
                        <h1 className="text-4xl font-bold text-white mb-4">🐍 贪吃蛇大作战</h1>
                        <p className="text-gray-400">使用方向键或 WASD 控制蛇的移动，空格键暂停</p>
                    </motion.div>

                    {/* 游戏信息面板 */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                            <div className="text-gray-400 text-sm mb-1">当前分数</div>
                            <div className="text-2xl font-bold text-green-400">{score}</div>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                            <div className="text-gray-400 text-sm mb-1 flex items-center gap-1">
                                <Trophy className="w-4 h-4" />
                                最高分
                            </div>
                            <div className="text-2xl font-bold text-yellow-400">{highScore}</div>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                            <div className="text-gray-400 text-sm mb-1">蛇的长度</div>
                            <div className="text-2xl font-bold text-blue-400">{snake.length}</div>
                        </div>
                    </div>

                    {/* 游戏画布 */}
                    <div className="flex justify-center mb-6">
                        <div className="relative bg-gray-900 rounded-xl p-4 border-4 border-gray-700">
                            <div
                                className="relative bg-gray-800"
                                style={{
                                    width: GRID_SIZE * CELL_SIZE,
                                    height: GRID_SIZE * CELL_SIZE,
                                    display: 'grid',
                                    gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
                                    gridTemplateRows: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
                                }}
                            >
                                {/* 绘制网格背景 */}
                                {Array(GRID_SIZE * GRID_SIZE).fill(0).map((_, index) => {
                                    const x = index % GRID_SIZE
                                    const y = Math.floor(index / GRID_SIZE)
                                    // 棋盘格效果：交替颜色
                                    const isEvenCell = (x + y) % 2 === 0
                                    return (
                                        <div
                                            key={`grid-${index}`}
                                            className={`border border-gray-700/30 ${
                                                isEvenCell ? 'bg-gray-800' : 'bg-gray-850'
                                            }`}
                                            style={{
                                                width: CELL_SIZE,
                                                height: CELL_SIZE,
                                            }}
                                        />
                                    )
                                })}

                                {/* 绘制蛇 */}
                                {snake.map((segment, index) => (
                                    <div
                                        key={index}
                                        className={`absolute transition-all duration-100 ${
                                            index === 0 ? 'bg-green-400' : 'bg-green-500'
                                        } rounded-sm`}
                                        style={{
                                            left: segment.x * CELL_SIZE,
                                            top: segment.y * CELL_SIZE,
                                            width: CELL_SIZE - 2,
                                            height: CELL_SIZE - 2,
                                            boxShadow: index === 0 ? '0 0 10px rgba(74, 222, 128, 0.5)' : 'none',
                                            zIndex: 10
                                        }}
                                    />
                                ))}

                                {/* 绘制食物 */}
                                <div
                                    className="absolute bg-red-500 rounded-full animate-pulse"
                                    style={{
                                        left: food.x * CELL_SIZE,
                                        top: food.y * CELL_SIZE,
                                        width: CELL_SIZE - 2,
                                        height: CELL_SIZE - 2,
                                        boxShadow: '0 0 15px rgba(239, 68, 68, 0.6)',
                                        zIndex: 10
                                    }}
                                />

                                {/* 游戏结束遮罩 */}
                                {gameOver && (
                                    <div className="absolute inset-0 bg-black/80 flex items-center justify-center" style={{ zIndex: 20 }}>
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
                            <li>• 使用方向键 ↑↓←→ 或 WASD 键控制蛇的移动方向</li>
                            <li>• 按空格键可以暂停/继续游戏</li>
                            <li>• 吃到红色食物可以增加分数和蛇的长度</li>
                            <li>• 撞到墙壁或自己的身体游戏结束</li>
                            <li>• 随着分数增加，游戏速度会逐渐加快</li>
                        </ul>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
}

