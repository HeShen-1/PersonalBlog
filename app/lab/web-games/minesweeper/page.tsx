'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, RotateCcw, Trophy, Flag, Bomb } from 'lucide-react'
import PageWrapper from '../../../components/PageWrapper'
import Link from 'next/link'

/**
 * 扫雷游戏
 * 经典扫雷游戏，考验你的逻辑推理能力
 */

// 难度配置
const DIFFICULTIES = {
    easy: { rows: 9, cols: 9, mines: 10, name: '简单' },
    medium: { rows: 16, cols: 16, mines: 40, name: '中等' },
    hard: { rows: 16, cols: 30, mines: 99, name: '困难' }
}

type Difficulty = keyof typeof DIFFICULTIES

interface Cell {
    isMine: boolean
    isRevealed: boolean
    isFlagged: boolean
    neighborMines: number
}

type Grid = Cell[][]

export default function MinesweeperGame() {
    const [difficulty, setDifficulty] = useState<Difficulty>('easy')
    const [grid, setGrid] = useState<Grid>([])
    const [gameOver, setGameOver] = useState(false)
    const [gameWon, setGameWon] = useState(false)
    const [flagsLeft, setFlagsLeft] = useState(0)

    const [time, setTime] = useState(0)
    const [isPlaying, setIsPlaying] = useState(false)
    const [highScores, setHighScores] = useState<{ [key: string]: number }>({})

    const config = DIFFICULTIES[difficulty]

    // 初始化网格
    const initGrid = useCallback((rows: number, cols: number, mines: number): Grid => {
        // 创建空网格
        const newGrid: Grid = Array(rows).fill(null).map(() =>
            Array(cols).fill(null).map(() => ({
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                neighborMines: 0
            }))
        )

        // 随机放置地雷
        let minesPlaced = 0
        while (minesPlaced < mines) {
            const row = Math.floor(Math.random() * rows)
            const col = Math.floor(Math.random() * cols)
            const cell = newGrid[row]?.[col]
            if (cell && !cell.isMine) {
                cell.isMine = true
                minesPlaced++
            }
        }

        // 计算每个格子周围的地雷数
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const currentCell = newGrid[row]?.[col]
                if (currentCell && !currentCell.isMine) {
                    let count = 0
                    for (let dr = -1; dr <= 1; dr++) {
                        for (let dc = -1; dc <= 1; dc++) {
                            const newRow = row + dr
                            const newCol = col + dc
                            if (
                                newRow >= 0 && newRow < rows &&
                                newCol >= 0 && newCol < cols &&
                                newGrid[newRow]?.[newCol]?.isMine
                            ) {
                                count++
                            }
                        }
                    }
                    currentCell.neighborMines = count
                }
            }
        }

        return newGrid
    }, [])

    // 重置游戏
    const resetGame = useCallback(() => {
        const newGrid = initGrid(config.rows, config.cols, config.mines)
        setGrid(newGrid)
        setGameOver(false)
        setGameWon(false)
        setFlagsLeft(config.mines)
        setTime(0)
        setIsPlaying(false)
    }, [config, initGrid])

    // 揭示格子
    const revealCell = useCallback((row: number, col: number) => {
        if (gameOver || gameWon || !grid.length) return

        const cell = grid[row]?.[col]
        if (!cell || cell.isRevealed || cell.isFlagged) return

        // 第一次点击开始计时
        if (!isPlaying) {
            setIsPlaying(true)
        }

        const newGrid = grid.map(r => r.map(c => ({ ...c })))
        
        // 如果是地雷，游戏结束
        if (cell.isMine) {
            const targetCell = newGrid[row]?.[col]
            if (targetCell) {
                targetCell.isRevealed = true
            }
            setGrid(newGrid)
            setGameOver(true)
            setIsPlaying(false)
            // 揭示所有地雷
            setTimeout(() => {
                const allRevealed = newGrid.map(r => r.map(c => 
                    c.isMine ? { ...c, isRevealed: true } : c
                ))
                setGrid(allRevealed)
            }, 300)
            return
        }

        // 揭示格子
        const reveal = (r: number, c: number) => {
            const targetCell = newGrid[r]?.[c]
            if (
                r < 0 || r >= config.rows ||
                c < 0 || c >= config.cols ||
                !targetCell ||
                targetCell.isRevealed ||
                targetCell.isFlagged ||
                targetCell.isMine
            ) {
                return
            }

            targetCell.isRevealed = true

            // 如果周围没有地雷，递归揭示周围的格子
            if (targetCell.neighborMines === 0) {
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        if (dr !== 0 || dc !== 0) {
                            reveal(r + dr, c + dc)
                        }
                    }
                }
            }
        }

        reveal(row, col)
        setGrid(newGrid)

        // 检查是否获胜
        const totalCells = config.rows * config.cols
        const revealedCells = newGrid.flat().filter(c => c.isRevealed).length
        if (revealedCells === totalCells - config.mines) {
            setGameWon(true)
            setIsPlaying(false)
            // 保存最佳时间
            const key = `minesweeper_${difficulty}`
            if (!highScores[key] || time < highScores[key]) {
                const newHighScores = { ...highScores, [key]: time }
                setHighScores(newHighScores)
                localStorage.setItem('minesweeperHighScores', JSON.stringify(newHighScores))
            }
        }
    }, [grid, gameOver, gameWon, config, isPlaying, time, difficulty, highScores])

    // 标记/取消标记格子
    const toggleFlag = useCallback((row: number, col: number, e: React.MouseEvent) => {
        e.preventDefault()
        if (gameOver || gameWon || !grid.length) return

        const cell = grid[row]?.[col]
        if (!cell || cell.isRevealed) return

        const newGrid = grid.map(r => r.map(c => ({ ...c })))
        const targetCell = newGrid[row]?.[col]
        
        if (targetCell) {
            if (cell.isFlagged) {
                targetCell.isFlagged = false
                setFlagsLeft(prev => prev + 1)
            } else if (flagsLeft > 0) {
                targetCell.isFlagged = true
                setFlagsLeft(prev => prev - 1)
            }
        }

        setGrid(newGrid)
    }, [grid, gameOver, gameWon, flagsLeft])

    // 获取格子颜色
    const getNumberColor = (num: number) => {
        const colors = [
            '',
            'text-blue-500',
            'text-green-500',
            'text-red-500',
            'text-purple-500',
            'text-yellow-600',
            'text-pink-500',
            'text-gray-700',
            'text-gray-900'
        ]
        return colors[num] || ''
    }

    // 计时器
    useEffect(() => {
        let interval: NodeJS.Timeout
        if (isPlaying) {
            interval = setInterval(() => {
                setTime(prev => prev + 1)
            }, 1000)
        }
        return () => clearInterval(interval)
    }, [isPlaying])

    // 初始化
    useEffect(() => {
        resetGame()
        const saved = localStorage.getItem('minesweeperHighScores')
        if (saved) {
            setHighScores(JSON.parse(saved))
        }
    }, [difficulty, resetGame])

    // 格式化时间
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }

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
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-8"
                    >
                        <h1 className="text-4xl font-bold text-white mb-4">💣 扫雷</h1>
                        <p className="text-gray-400">左键揭示格子，右键标记地雷</p>
                    </motion.div>

                    {/* 难度选择 */}
                    <div className="flex justify-center gap-4 mb-6">
                        {(Object.keys(DIFFICULTIES) as Difficulty[]).map(diff => (
                            <button
                                key={diff}
                                onClick={() => setDifficulty(diff)}
                                className={`px-6 py-3 rounded-xl transition-colors ${
                                    difficulty === diff
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                }`}
                            >
                                {DIFFICULTIES[diff].name}
                            </button>
                        ))}
                    </div>

                    {/* 游戏信息面板 */}
                    <div className="max-w-2xl mx-auto grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                            <div className="text-gray-400 text-sm mb-1 flex items-center gap-1">
                                <Flag className="w-4 h-4" />
                                剩余旗帜
                            </div>
                            <div className="text-2xl font-bold text-red-400">{flagsLeft}</div>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                            <div className="text-gray-400 text-sm mb-1">时间</div>
                            <div className="text-2xl font-bold text-blue-400">{formatTime(time)}</div>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                            <div className="text-gray-400 text-sm mb-1 flex items-center gap-1">
                                <Trophy className="w-4 h-4" />
                                最佳时间
                            </div>
                            <div className="text-2xl font-bold text-yellow-400">
                                {highScores[`minesweeper_${difficulty}`] !== undefined
                                    ? formatTime(highScores[`minesweeper_${difficulty}`] ?? 0)
                                    : '--:--'
                                }
                            </div>
                        </div>
                    </div>

                    {/* 游戏画布 */}
                    <div className="flex justify-center mb-6 overflow-x-auto">
                        <div className="inline-block bg-gray-900 rounded-xl p-4 border-4 border-gray-700">
                            <div
                                className="relative"
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: `repeat(${config.cols}, 30px)`,
                                    gap: '2px',
                                    backgroundColor: '#374151'
                                }}
                            >
                                {grid.map((row, rowIndex) =>
                                    row.map((cell, colIndex) => (
                                        <button
                                            key={`${rowIndex}-${colIndex}`}
                                            onClick={() => revealCell(rowIndex, colIndex)}
                                            onContextMenu={(e) => toggleFlag(rowIndex, colIndex, e)}
                                            disabled={gameOver || gameWon}
                                            className={`w-[30px] h-[30px] flex items-center justify-center text-sm font-bold transition-all ${
                                                cell.isRevealed
                                                    ? cell.isMine
                                                        ? 'bg-red-500'
                                                        : 'bg-gray-700'
                                                    : 'bg-gray-600 hover:bg-gray-500 active:bg-gray-700'
                                            }`}
                                            style={{
                                                boxShadow: cell.isRevealed ? 'inset 0 2px 4px rgba(0,0,0,0.3)' : '0 2px 4px rgba(0,0,0,0.3)'
                                            }}
                                        >
                                            {cell.isRevealed ? (
                                                cell.isMine ? (
                                                    <Bomb className="w-4 h-4 text-white" />
                                                ) : cell.neighborMines > 0 ? (
                                                    <span className={getNumberColor(cell.neighborMines)}>
                                                        {cell.neighborMines}
                                                    </span>
                                                ) : null
                                            ) : cell.isFlagged ? (
                                                <Flag className="w-4 h-4 text-red-400" />
                                            ) : null}
                                        </button>
                                    ))
                                )}
                            </div>

                            {/* 游戏结束提示 */}
                            {gameOver && (
                                <motion.div 
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="absolute inset-0 flex items-center justify-center rounded-lg pointer-events-none"
                                >
                                    <div className="bg-gray-900/95 backdrop-blur-md rounded-2xl p-6 border-2 border-red-500/50 shadow-2xl max-w-xs">
                                        <div className="text-center">
                                            <div className="text-3xl font-bold text-red-400 mb-2">💥 游戏结束</div>
                                            <div className="text-base text-gray-300">踩到地雷了</div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* 胜利提示 */}
                            {gameWon && (
                                <motion.div 
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="absolute inset-0 flex items-center justify-center rounded-lg pointer-events-none"
                                >
                                    <div className="bg-gray-900/95 backdrop-blur-md rounded-2xl p-6 border-2 border-green-500/50 shadow-2xl max-w-xs">
                                        <div className="text-center">
                                            <div className="text-3xl font-bold text-green-400 mb-2">🎉 恭喜过关</div>
                                            <div className="text-base text-white mb-1">用时: {formatTime(time)}</div>
                                            {highScores[`minesweeper_${difficulty}`] === time && (
                                                <div className="text-yellow-400 text-sm mt-2">🏆 新纪录！</div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </div>

                    {/* 控制按钮 */}
                    <div className="flex justify-center gap-4">
                        <button
                            onClick={resetGame}
                            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors"
                        >
                            <RotateCcw className="w-5 h-5" />
                            重新开始
                        </button>
                    </div>

                    {/* 游戏说明 */}
                    <div className="mt-8 max-w-2xl mx-auto bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                        <h3 className="text-lg font-semibold text-white mb-3">游戏说明</h3>
                        <ul className="text-gray-400 space-y-2">
                            <li>• 左键点击格子揭示内容</li>
                            <li>• 右键点击格子标记/取消标记地雷</li>
                            <li>• 数字表示周围8个格子中地雷的数量</li>
                            <li>• 揭示所有非地雷格子即可获胜</li>
                            <li>• 踩到地雷游戏结束</li>
                            <li>• 挑战更快的通关时间！</li>
                        </ul>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
}

