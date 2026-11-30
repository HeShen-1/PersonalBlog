'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Play, Pause, RotateCcw, Trophy } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'

/**
 * 俄罗斯方块游戏
 * 经典的俄罗斯方块游戏，使用方向键控制方块
 */

// 游戏配置
const ROWS = 20
const COLS = 10
const CELL_SIZE = 30
const INITIAL_SPEED = 1000 // 初始速度（毫秒）
const MIN_SPEED = 100 // 最小速度（最快）
const SPEED_DECREASE_PER_LEVEL = 80 // 每级速度减少的毫秒数

// 方块形状定义
const SHAPES = {
    I: [[1, 1, 1, 1]],
    O: [[1, 1], [1, 1]],
    T: [[0, 1, 0], [1, 1, 1]],
    S: [[0, 1, 1], [1, 1, 0]],
    Z: [[1, 1, 0], [0, 1, 1]],
    J: [[1, 0, 0], [1, 1, 1]],
    L: [[0, 0, 1], [1, 1, 1]]
}

const COLORS = {
    I: '#00f0f0',
    O: '#f0f000',
    T: '#a000f0',
    S: '#00f000',
    Z: '#f00000',
    J: '#0000f0',
    L: '#f0a000'
}

type ShapeType = keyof typeof SHAPES

interface Piece {
    shape: number[][]
    type: ShapeType
    x: number
    y: number
}

export default function TetrisGame() {
    // 游戏状态
    const [board, setBoard] = useState<(ShapeType | null)[][]>(
        Array(ROWS).fill(null).map(() => Array(COLS).fill(null))
    )
    const [currentPiece, setCurrentPiece] = useState<Piece | null>(null)
    const [nextPiece, setNextPiece] = useState<Piece | null>(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [score, setScore] = useState(0)
    const [highScore, setHighScore] = useState(0)
    const [level, setLevel] = useState(1)
    const [lines, setLines] = useState(0)
    const [gameOver, setGameOver] = useState(false)
    const [speed, setSpeed] = useState(INITIAL_SPEED)

    const gameLoopRef = useRef<NodeJS.Timeout | null>(null)

    // 创建新方块
    const createPiece = useCallback((): Piece => {
        const types = Object.keys(SHAPES) as ShapeType[]
        const type = types[Math.floor(Math.random() * types.length)]
        if (!type) {
            // 默认返回 I 型方块
            return {
                shape: SHAPES.I,
                type: 'I',
                x: Math.floor(COLS / 2) - Math.floor(SHAPES.I[0]?.length ?? 0 / 2),
                y: 0
            }
        }
        const shape = SHAPES[type]
        const firstRow = shape[0]
        return {
            shape,
            type,
            x: Math.floor(COLS / 2) - Math.floor(firstRow?.length ?? 0 / 2),
            y: 0
        }
    }, [])

    // 检查碰撞
    const checkCollision = useCallback((piece: Piece, newX: number, newY: number, newShape?: number[][]) => {
        const shape = newShape || piece.shape
        for (let y = 0; y < shape.length; y++) {
            const row = shape[y]
            if (!row) continue
            for (let x = 0; x < row.length; x++) {
                if (row[x]) {
                    const boardX = newX + x
                    const boardY = newY + y
                    
                    if (boardX < 0 || boardX >= COLS || boardY >= ROWS) {
                        return true
                    }
                    if (boardY >= 0 && board[boardY]?.[boardX]) {
                        return true
                    }
                }
            }
        }
        return false
    }, [board])

    // 旋转方块
    const rotatePiece = useCallback((piece: Piece): number[][] => {
        const firstRow = piece.shape[0]
        if (!firstRow) return piece.shape
        
        const rotated = firstRow.map((_, i) =>
            piece.shape.map(row => row[i] ?? 0).reverse()
        )
        return rotated
    }, [])

    // 合并方块到棋盘
    const mergePiece = useCallback((piece: Piece) => {
        const newBoard = board.map(row => [...row])
        piece.shape.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (cell) {
                    const boardY = piece.y + y
                    const boardX = piece.x + x
                    const targetRow = newBoard[boardY]
                    if (boardY >= 0 && targetRow) {
                        targetRow[boardX] = piece.type
                    }
                }
            })
        })
        return newBoard
    }, [board])

    // 清除完整的行
    const clearLines = useCallback((currentBoard: (ShapeType | null)[][]) => {
        let linesCleared = 0
        const newBoard = currentBoard.filter(row => {
            if (row.every(cell => cell !== null)) {
                linesCleared++
                return false
            }
            return true
        })

        // 在顶部添加空行
        while (newBoard.length < ROWS) {
            newBoard.unshift(Array(COLS).fill(null))
        }

        if (linesCleared > 0) {
            // 根据消除行数计算得分：1行=100分，2行=300分，3行=500分，4行=800分
            const points = [0, 100, 300, 500, 800][linesCleared] ?? 0
            setScore(prev => prev + points * level)
            setLines(prev => {
                const newLines = prev + linesCleared
                // 每消除10行升一级
                const newLevel = Math.floor(newLines / 10) + 1
                if (newLevel > level) {
                    setLevel(newLevel)
                    // 计算新速度：每升一级，速度减少 SPEED_DECREASE_PER_LEVEL 毫秒（下落更快）
                    const newSpeed = Math.max(MIN_SPEED, INITIAL_SPEED - (newLevel - 1) * SPEED_DECREASE_PER_LEVEL)
                    setSpeed(newSpeed)
                }
                return newLines
            })
        }

        return newBoard
    }, [level])

    // 移动方块
    const movePiece = useCallback((dx: number, dy: number) => {
        if (!currentPiece || !isPlaying || gameOver) return

        const newX = currentPiece.x + dx
        const newY = currentPiece.y + dy

        if (!checkCollision(currentPiece, newX, newY)) {
            setCurrentPiece({ ...currentPiece, x: newX, y: newY })
        } else if (dy > 0) {
            // 方块到底了，合并到棋盘
            const mergedBoard = mergePiece(currentPiece)
            const clearedBoard = clearLines(mergedBoard)
            setBoard(clearedBoard)

            // 生成新方块
            if (nextPiece) {
                if (checkCollision(nextPiece, nextPiece.x, nextPiece.y)) {
                    setGameOver(true)
                    setIsPlaying(false)
                    if (score > highScore) {
                        setHighScore(score)
                        localStorage.setItem('tetrisHighScore', score.toString())
                    }
                } else {
                    setCurrentPiece(nextPiece)
                    setNextPiece(createPiece())
                }
            }
        }
    }, [currentPiece, isPlaying, gameOver, checkCollision, mergePiece, clearLines, nextPiece, createPiece, score, highScore])

    // 旋转
    const handleRotate = useCallback(() => {
        if (!currentPiece || !isPlaying || gameOver) return

        const rotated = rotatePiece(currentPiece)
        if (!checkCollision(currentPiece, currentPiece.x, currentPiece.y, rotated)) {
            setCurrentPiece({ ...currentPiece, shape: rotated })
        }
    }, [currentPiece, isPlaying, gameOver, rotatePiece, checkCollision])

    // 快速下落
    const hardDrop = useCallback(() => {
        if (!currentPiece || !isPlaying || gameOver) return

        let newY = currentPiece.y
        while (!checkCollision(currentPiece, currentPiece.x, newY + 1)) {
            newY++
        }
        setCurrentPiece({ ...currentPiece, y: newY })
        movePiece(0, 1)
    }, [currentPiece, isPlaying, gameOver, checkCollision, movePiece])

    // 键盘控制
    const handleKeyPress = useCallback((e: KeyboardEvent) => {
        if (!isPlaying || gameOver) return

        switch (e.key) {
            case 'ArrowLeft':
            case 'a':
            case 'A':
                movePiece(-1, 0)
                e.preventDefault()
                break
            case 'ArrowRight':
            case 'd':
            case 'D':
                movePiece(1, 0)
                e.preventDefault()
                break
            case 'ArrowDown':
            case 's':
            case 'S':
                movePiece(0, 1)
                e.preventDefault()
                break
            case 'ArrowUp':
            case 'w':
            case 'W':
                handleRotate()
                e.preventDefault()
                break
            case ' ':
                hardDrop()
                e.preventDefault()
                break
        }
    }, [isPlaying, gameOver, movePiece, handleRotate, hardDrop])

    // 重置游戏
    const resetGame = () => {
        setBoard(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)))
        setCurrentPiece(createPiece())
        setNextPiece(createPiece())
        setScore(0)
        setLevel(1)
        setLines(0)
        setGameOver(false)
        setSpeed(INITIAL_SPEED)
        setIsPlaying(false)
    }

    // 游戏循环
    useEffect(() => {
        if (isPlaying && !gameOver) {
            gameLoopRef.current = setInterval(() => {
                movePiece(0, 1)
            }, speed)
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
    }, [isPlaying, gameOver, speed, movePiece])

    // 键盘事件
    useEffect(() => {
        window.addEventListener('keydown', handleKeyPress)
        return () => {
            window.removeEventListener('keydown', handleKeyPress)
        }
    }, [handleKeyPress])

    // 初始化游戏
    useEffect(() => {
        setCurrentPiece(createPiece())
        setNextPiece(createPiece())
        const savedHighScore = localStorage.getItem('tetrisHighScore')
        if (savedHighScore) {
            setHighScore(parseInt(savedHighScore))
        }
    }, [createPiece])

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
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-8"
                    >
                        <h1 className="text-4xl font-bold text-white mb-4">🎮 俄罗斯方块</h1>
                        <p className="text-gray-400">使用方向键或 WASD 控制方块，空格键快速下落</p>
                    </motion.div>

                    <div className="flex flex-col lg:flex-row gap-6 justify-center">
                        {/* 游戏画布 */}
                        <div className="flex justify-center">
                            <div className="relative bg-gray-900 rounded-xl p-4 border-4 border-gray-700">
                                <div
                                    className="relative bg-black"
                                    style={{
                                        width: COLS * CELL_SIZE,
                                        height: ROWS * CELL_SIZE,
                                        display: 'grid',
                                        gridTemplateColumns: `repeat(${COLS}, ${CELL_SIZE}px)`,
                                        gridTemplateRows: `repeat(${ROWS}, ${CELL_SIZE}px)`,
                                    }}
                                >
                                    {/* 绘制棋盘 */}
                                    {board.map((row, y) =>
                                        row.map((cell, x) => (
                                            <div
                                                key={`${y}-${x}`}
                                                className="border border-gray-800"
                                                style={{
                                                    backgroundColor: cell ? COLORS[cell] : 'transparent',
                                                    width: CELL_SIZE,
                                                    height: CELL_SIZE,
                                                }}
                                            />
                                        ))
                                    )}

                                    {/* 绘制当前方块 */}
                                    {currentPiece && currentPiece.shape.map((row, y) =>
                                        row.map((cell, x) =>
                                            cell ? (
                                                <div
                                                    key={`piece-${y}-${x}`}
                                                    className="absolute border border-gray-900"
                                                    style={{
                                                        backgroundColor: COLORS[currentPiece.type],
                                                        left: (currentPiece.x + x) * CELL_SIZE,
                                                        top: (currentPiece.y + y) * CELL_SIZE,
                                                        width: CELL_SIZE,
                                                        height: CELL_SIZE,
                                                        boxShadow: `0 0 10px ${COLORS[currentPiece.type]}80`
                                                    }}
                                                />
                                            ) : null
                                        )
                                    )}

                                    {/* 游戏结束遮罩 */}
                                    {gameOver && (
                                        <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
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

                        {/* 侧边栏 */}
                        <div className="flex flex-col gap-4">
                            {/* 游戏信息 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                                <div className="space-y-3">
                                    <div>
                                        <div className="text-gray-400 text-sm mb-1">分数</div>
                                        <div className="text-2xl font-bold text-blue-400">{score}</div>
                                    </div>
                                    <div>
                                        <div className="text-gray-400 text-sm mb-1 flex items-center gap-1">
                                            <Trophy className="w-4 h-4" />
                                            最高分
                                        </div>
                                        <div className="text-2xl font-bold text-yellow-400">{highScore}</div>
                                    </div>
                                    <div>
                                        <div className="text-gray-400 text-sm mb-1">等级</div>
                                        <div className="text-2xl font-bold text-green-400 flex items-center gap-2">
                                            {level}
                                            {level > 1 && (
                                                <motion.span
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                    className="text-xs text-green-300"
                                                >
                                                    🔥
                                                </motion.span>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-gray-400 text-sm mb-1">消除行数</div>
                                        <div className="text-2xl font-bold text-purple-400">{lines}</div>
                                    </div>
                                    <div>
                                        <div className="text-gray-400 text-sm mb-1">速度</div>
                                        <div className="text-sm font-bold text-orange-400">
                                            {speed}ms
                                            <div className="mt-1 w-full bg-gray-700 rounded-full h-1.5">
                                                <motion.div
                                                    className="bg-gradient-to-r from-green-500 to-red-500 h-1.5 rounded-full"
                                                    initial={{ width: '0%' }}
                                                    animate={{ 
                                                        width: `${((INITIAL_SPEED - speed) / (INITIAL_SPEED - MIN_SPEED)) * 100}%` 
                                                    }}
                                                    transition={{ duration: 0.5 }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* 下一个方块 */}
                            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                                <div className="text-gray-400 text-sm mb-3">下一个</div>
                                <div className="flex justify-center">
                                    <div
                                        className="bg-black rounded-lg p-2"
                                        style={{
                                            width: 4 * CELL_SIZE,
                                            height: 4 * CELL_SIZE,
                                            display: 'grid',
                                            placeItems: 'center'
                                        }}
                                    >
                                        {nextPiece && nextPiece.shape && (
                                            <div
                                                /**
                                                 * 渲染下一个方块的容器样式，防止 nextPiece 或 shape 为空时报错
                                                 */
                                                style={{
                                                    display: 'grid',
                                                    gridTemplateColumns: `repeat(${
                                                        nextPiece && nextPiece.shape && nextPiece.shape[0]
                                                            ? nextPiece.shape[0].length
                                                            : 0
                                                    }, ${CELL_SIZE}px)`,
                                                    gap: '2px'
                                                }}
                                            >
                                                {nextPiece?.shape?.map((row, y) =>
                                                    row.map((cell, x) => (
                                                        <div
                                                            key={`next-${y}-${x}`}
                                                            style={{
                                                                backgroundColor: cell ? COLORS[nextPiece.type] : 'transparent',
                                                                width: CELL_SIZE,
                                                                height: CELL_SIZE,
                                                            }}
                                                        />
                                                    ))
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* 控制按钮 */}
                            <div className="flex flex-col gap-2">
                                <button
                                    onClick={() => setIsPlaying(!isPlaying)}
                                    disabled={gameOver}
                                    className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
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
                                    className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors"
                                >
                                    <RotateCcw className="w-5 h-5" />
                                    重新开始
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* 游戏说明 */}
                    <div className="mt-8 bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                        <h3 className="text-lg font-semibold text-white mb-3">游戏说明</h3>
                        <ul className="text-gray-400 space-y-2">
                            <li>• 使用 ← → 或 A/D 键左右移动方块</li>
                            <li>• 使用 ↑ 或 W 键旋转方块</li>
                            <li>• 使用 ↓ 或 S 键加速下落</li>
                            <li>• 按空格键快速下落到底部</li>
                            <li>• 消除一行得 100 分，多行同时消除得分更高</li>
                            <li>• 每消除 10 行升一级，方块下落速度会加快 {SPEED_DECREASE_PER_LEVEL}ms</li>
                            <li>• 等级越高难度越大，最快速度为 {MIN_SPEED}ms</li>
                        </ul>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
}

