'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, RotateCcw, Trophy } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'

/**
 * 2048游戏
 * 经典的数字合并游戏，挑战你的策略思维
 */

// 游戏配置
const GRID_SIZE = 4
const CELL_SIZE = 100
const CELL_GAP = 10

// 方向枚举
enum Direction {
    UP,
    DOWN,
    LEFT,
    RIGHT
}

// 瓦片颜色配置
const TILE_COLORS: { [key: number]: { bg: string; text: string } } = {
    2: { bg: '#eee4da', text: '#776e65' },
    4: { bg: '#ede0c8', text: '#776e65' },
    8: { bg: '#f2b179', text: '#f9f6f2' },
    16: { bg: '#f59563', text: '#f9f6f2' },
    32: { bg: '#f67c5f', text: '#f9f6f2' },
    64: { bg: '#f65e3b', text: '#f9f6f2' },
    128: { bg: '#edcf72', text: '#f9f6f2' },
    256: { bg: '#edcc61', text: '#f9f6f2' },
    512: { bg: '#edc850', text: '#f9f6f2' },
    1024: { bg: '#edc53f', text: '#f9f6f2' },
    2048: { bg: '#edc22e', text: '#f9f6f2' },
    4096: { bg: '#3c3a32', text: '#f9f6f2' },
    8192: { bg: '#3c3a32', text: '#f9f6f2' }
}

type Grid = (number | null)[][]

export default function Game2048() {
    const [grid, setGrid] = useState<Grid>([])
    const [score, setScore] = useState(0)
    const [highScore, setHighScore] = useState(0)
    const [gameOver, setGameOver] = useState(false)
    const [gameWon, setGameWon] = useState(false)
    const [bestTile, setBestTile] = useState(0)

    // 初始化空网格
    const initGrid = useCallback((): Grid => {
        return Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null))
    }, [])

    // 获取空单元格
    const getEmptyCells = useCallback((currentGrid: Grid) => {
        const emptyCells: [number, number][] = []
        for (let i = 0; i < GRID_SIZE; i++) {
            for (let j = 0; j < GRID_SIZE; j++) {
                if (currentGrid[i]?.[j] === null) {
                    emptyCells.push([i, j])
                }
            }
        }
        return emptyCells
    }, [])

    // 添加随机瓦片
    const addRandomTile = useCallback((currentGrid: Grid): Grid => {
        const emptyCells = getEmptyCells(currentGrid)
        if (emptyCells.length === 0) return currentGrid

        const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)]
        if (!randomCell) return currentGrid
        
        const [row, col] = randomCell
        const newGrid = currentGrid.map(row => [...row])
        if (newGrid[row]) {
            newGrid[row][col] = Math.random() < 0.9 ? 2 : 4
        }
        return newGrid
    }, [getEmptyCells])

    // 初始化游戏
    const initGame = useCallback(() => {
        let newGrid = initGrid()
        newGrid = addRandomTile(newGrid)
        newGrid = addRandomTile(newGrid)
        setGrid(newGrid)
        setScore(0)
        setGameOver(false)
        setGameWon(false)
        setBestTile(0)
    }, [initGrid, addRandomTile])

    // 移动和合并逻辑
    const moveAndMerge = useCallback((line: (number | null)[]): { line: (number | null)[]; scoreGained: number } => {
        // 移除空值并向左对齐
        const newLine = line.filter(cell => cell !== null) as number[]
        let scoreGained = 0

        // 合并相同的数字
        for (let i = 0; i < newLine.length - 1; i++) {
            if (newLine[i] === newLine[i + 1]) {
                const currentValue = newLine[i]
                if (currentValue !== undefined) {
                    newLine[i] = currentValue * 2
                    scoreGained += currentValue * 2
                    newLine.splice(i + 1, 1)
                }
            }
        }

        // 填充空值
        const result: (number | null)[] = [...newLine]
        while (result.length < GRID_SIZE) {
            result.push(null)
        }

        return { line: result, scoreGained }
    }, [])

    // 旋转网格
    const rotateGrid = useCallback((currentGrid: Grid, times: number): Grid => {
        let rotated = currentGrid.map(row => [...row])
        for (let t = 0; t < times; t++) {
            const firstRow = rotated[0]
            if (firstRow) {
                rotated = firstRow.map((_, i) =>
                    rotated.map(row => row[i] ?? null).reverse()
                )
            }
        }
        return rotated
    }, [])

    // 检查游戏是否结束
    const checkGameOver = useCallback((currentGrid: Grid): boolean => {
        // 检查是否有空格
        if (getEmptyCells(currentGrid).length > 0) return false

        // 检查是否可以合并
        for (let i = 0; i < GRID_SIZE; i++) {
            for (let j = 0; j < GRID_SIZE; j++) {
                const current = currentGrid[i]?.[j]
                // 检查右边
                if (j < GRID_SIZE - 1 && current === currentGrid[i]?.[j + 1]) return false
                // 检查下边
                if (i < GRID_SIZE - 1 && current === currentGrid[i + 1]?.[j]) return false
            }
        }

        return true
    }, [getEmptyCells])

    // 移动
    const move = useCallback((direction: Direction) => {
        if (gameOver || gameWon) return

        let newGrid = grid.map(row => [...row])
        let totalScoreGained = 0
        let moved = false

        // 根据方向旋转网格
        if (direction === Direction.UP) {
            newGrid = rotateGrid(newGrid, 3)
        } else if (direction === Direction.DOWN) {
            newGrid = rotateGrid(newGrid, 1)
        } else if (direction === Direction.RIGHT) {
            newGrid = rotateGrid(newGrid, 2)
        }

        // 对每一行进行移动和合并
        for (let i = 0; i < GRID_SIZE; i++) {
            const currentRow = newGrid[i]
            if (currentRow) {
                const { line, scoreGained } = moveAndMerge(currentRow)
                if (JSON.stringify(line) !== JSON.stringify(currentRow)) {
                    moved = true
                }
                newGrid[i] = line
                totalScoreGained += scoreGained
            }
        }

        // 旋转回原方向
        if (direction === Direction.UP) {
            newGrid = rotateGrid(newGrid, 1)
        } else if (direction === Direction.DOWN) {
            newGrid = rotateGrid(newGrid, 3)
        } else if (direction === Direction.RIGHT) {
            newGrid = rotateGrid(newGrid, 2)
        }

        // 如果有移动，添加新瓦片
        if (moved) {
            newGrid = addRandomTile(newGrid)
            setGrid(newGrid)
            setScore(prev => prev + totalScoreGained)

            // 检查最大瓦片
            const maxTile = Math.max(...newGrid.flat().filter(v => v !== null) as number[])
            setBestTile(maxTile)

            // 检查是否达到2048
            if (maxTile >= 2048 && !gameWon) {
                setGameWon(true)
            }

            // 检查游戏是否结束
            if (checkGameOver(newGrid)) {
                setGameOver(true)
                if (score + totalScoreGained > highScore) {
                    setHighScore(score + totalScoreGained)
                    localStorage.setItem('2048HighScore', (score + totalScoreGained).toString())
                }
            }
        }
    }, [grid, gameOver, gameWon, score, highScore, rotateGrid, moveAndMerge, addRandomTile, checkGameOver])

    // 键盘控制
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (gameOver && !gameWon) return

        switch (e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                move(Direction.UP)
                e.preventDefault()
                break
            case 'ArrowDown':
            case 's':
            case 'S':
                move(Direction.DOWN)
                e.preventDefault()
                break
            case 'ArrowLeft':
            case 'a':
            case 'A':
                move(Direction.LEFT)
                e.preventDefault()
                break
            case 'ArrowRight':
            case 'd':
            case 'D':
                move(Direction.RIGHT)
                e.preventDefault()
                break
        }
    }, [gameOver, gameWon, move])

    // 触摸控制
    const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null)

    const handleTouchStart = (e: React.TouchEvent) => {
        const touch = e.touches[0]
        if (touch) {
            setTouchStart({
                x: touch.clientX,
                y: touch.clientY
            })
        }
    }

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (!touchStart) return

        const touch = e.changedTouches[0]
        if (!touch) return

        const touchEnd = {
            x: touch.clientX,
            y: touch.clientY
        }

        const dx = touchEnd.x - touchStart.x
        const dy = touchEnd.y - touchStart.y

        if (Math.abs(dx) > Math.abs(dy)) {
            // 水平滑动
            if (dx > 30) move(Direction.RIGHT)
            else if (dx < -30) move(Direction.LEFT)
        } else {
            // 垂直滑动
            if (dy > 30) move(Direction.DOWN)
            else if (dy < -30) move(Direction.UP)
        }

        setTouchStart(null)
    }

    // 初始化
    useEffect(() => {
        initGame()
        const savedHighScore = localStorage.getItem('2048HighScore')
        if (savedHighScore) {
            setHighScore(parseInt(savedHighScore))
        }
    }, [initGame])

    // 键盘事件监听
    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown)
        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [handleKeyDown])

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
                        <h1 className="text-4xl font-bold text-white mb-4">🎯 2048</h1>
                        <p className="text-gray-400">使用方向键或 WASD 移动方块，合并相同数字</p>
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
                            <div className="text-gray-400 text-sm mb-1">最大方块</div>
                            <div className="text-2xl font-bold text-green-400">{bestTile}</div>
                        </div>
                    </div>

                    {/* 游戏画布 */}
                    <div className="flex justify-center mb-6">
                        <div
                            className="relative bg-[#bbada0] rounded-xl p-2"
                            style={{
                                width: GRID_SIZE * (CELL_SIZE + CELL_GAP) + CELL_GAP,
                                height: GRID_SIZE * (CELL_SIZE + CELL_GAP) + CELL_GAP
                            }}
                            onTouchStart={handleTouchStart}
                            onTouchEnd={handleTouchEnd}
                        >
                            {/* 背景网格 */}
                            <div
                                className="grid gap-2"
                                style={{
                                    gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
                                    gridTemplateRows: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`
                                }}
                            >
                                {Array(GRID_SIZE * GRID_SIZE).fill(0).map((_, i) => (
                                    <div
                                        key={i}
                                        className="bg-[#cdc1b4] rounded-lg"
                                        style={{ width: CELL_SIZE, height: CELL_SIZE }}
                                    />
                                ))}
                            </div>

                            {/* 瓦片 */}
                            <div className="absolute inset-0 p-2">
                                {grid.map((row, i) =>
                                    row.map((cell, j) =>
                                        cell !== null ? (
                                            <motion.div
                                                key={`${i}-${j}-${cell}`}
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                className="absolute rounded-lg flex items-center justify-center font-bold shadow-lg"
                                                style={{
                                                    width: CELL_SIZE,
                                                    height: CELL_SIZE,
                                                    left: j * (CELL_SIZE + CELL_GAP) + CELL_GAP,
                                                    top: i * (CELL_SIZE + CELL_GAP) + CELL_GAP,
                                                    backgroundColor: TILE_COLORS[cell]?.bg || '#3c3a32',
                                                    color: TILE_COLORS[cell]?.text || '#f9f6f2',
                                                    fontSize: cell >= 1000 ? '32px' : cell >= 100 ? '40px' : '48px'
                                                }}
                                            >
                                                {cell}
                                            </motion.div>
                                        ) : null
                                    )
                                )}
                            </div>

                            {/* 游戏结束遮罩 */}
                            {gameOver && (
                                <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-xl">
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
                                <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-xl">
                                    <div className="text-center">
                                        <div className="text-4xl font-bold text-green-400 mb-4">🎉 恭喜达到 2048！</div>
                                        <div className="text-xl text-white mb-4">继续挑战更高分数</div>
                                        <button
                                            onClick={() => setGameWon(false)}
                                            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-colors"
                                        >
                                            继续游戏
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 控制按钮 */}
                    <div className="flex justify-center gap-4 mb-6">
                        <button
                            onClick={initGame}
                            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors"
                        >
                            <RotateCcw className="w-5 h-5" />
                            重新开始
                        </button>
                    </div>

                    {/* 方向控制按钮（移动端） */}
                    <div className="flex justify-center mb-6 lg:hidden">
                        <div className="grid grid-cols-3 gap-2">
                            <div></div>
                            <button
                                onClick={() => move(Direction.UP)}
                                className="w-16 h-16 bg-gray-700 hover:bg-gray-600 rounded-xl flex items-center justify-center text-white text-2xl"
                            >
                                ↑
                            </button>
                            <div></div>
                            <button
                                onClick={() => move(Direction.LEFT)}
                                className="w-16 h-16 bg-gray-700 hover:bg-gray-600 rounded-xl flex items-center justify-center text-white text-2xl"
                            >
                                ←
                            </button>
                            <button
                                onClick={() => move(Direction.DOWN)}
                                className="w-16 h-16 bg-gray-700 hover:bg-gray-600 rounded-xl flex items-center justify-center text-white text-2xl"
                            >
                                ↓
                            </button>
                            <button
                                onClick={() => move(Direction.RIGHT)}
                                className="w-16 h-16 bg-gray-700 hover:bg-gray-600 rounded-xl flex items-center justify-center text-white text-2xl"
                            >
                                →
                            </button>
                        </div>
                    </div>

                    {/* 游戏说明 */}
                    <div className="mt-8 bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                        <h3 className="text-lg font-semibold text-white mb-3">游戏说明</h3>
                        <ul className="text-gray-400 space-y-2">
                            <li>• 使用方向键 ↑↓←→ 或 WASD 键移动所有方块</li>
                            <li>• 移动端可以使用滑动手势或屏幕按钮控制</li>
                            <li>• 相同数字的方块碰撞时会合并成一个更大的数字</li>
                            <li>• 每次移动后会随机生成一个新的 2 或 4</li>
                            <li>• 目标是创造出 2048 方块</li>
                            <li>• 当无法移动时游戏结束</li>
                        </ul>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
}

