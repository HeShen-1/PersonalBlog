'use client'

import { motion } from 'framer-motion'
import { Gamepad2, Play, ArrowLeft } from 'lucide-react'
import PageWrapper from '../../components/PageWrapper'
import Link from 'next/link'

/**
 * 游戏预览组件 - 打砖块
 */
const BreakoutPreview = () => {
    // 球的运动路径 - 符合物理规律的反弹轨迹
    // 从挡板左侧向右上反弹 -> 碰到砖块向右下反弹 -> 碰到挡板右侧向左上反弹 -> 碰到砖块向左下反弹 -> 回到起点
    return (
        <div className="relative w-full h-full bg-gradient-to-b from-black via-gray-900 to-black p-3 overflow-hidden">
            {/* 星空背景 */}
            {Array(20).fill(0).map((_, i) => (
                <motion.div
                    key={i}
                    animate={{ opacity: [0.2, 1, 0.2] }}
                    transition={{ 
                        duration: 2 + i * 0.2,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    className="absolute w-[2px] h-[2px] bg-white rounded-full"
                    style={{
                        left: `${(i * 23) % 100}%`,
                        top: `${(i * 17) % 100}%`,
                    }}
                />
            ))}
            {/* 砖块 - 6行 */}
            <div className="relative grid grid-cols-10 gap-[2px] mb-1">
                {[
                    { color: '#ef4444', shadow: 'rgba(239, 68, 68, 0.7)' },
                    { color: '#f97316', shadow: 'rgba(249, 115, 22, 0.7)' },
                    { color: '#eab308', shadow: 'rgba(234, 179, 8, 0.7)' },
                    { color: '#22c55e', shadow: 'rgba(34, 197, 94, 0.7)' },
                    { color: '#3b82f6', shadow: 'rgba(59, 130, 246, 0.7)' },
                    { color: '#a855f7', shadow: 'rgba(168, 85, 247, 0.7)' }
                ].map((rowData, row) => (
                    <div key={row} className="contents">
                        {Array(10).fill(0).map((_, col) => (
                            <motion.div
                                key={col}
                                initial={{ scale: 0, y: -20 }}
                                animate={{ scale: 1, y: 0 }}
                                transition={{ delay: (row * 10 + col) * 0.015 }}
                                className="h-2 rounded-[2px]"
                                style={{ 
                                    backgroundColor: rowData.color,
                                    boxShadow: `0 0 8px ${rowData.shadow}, inset 0 1px 1px rgba(255,255,255,0.4)`
                                }}
                            />
                        ))}
                    </div>
                ))}
            </div>
            {/* 球 - 符合物理规律的抛物线反弹 */}
            <motion.div 
                animate={{ 
                    x: [-30, 0, 30, 30, 0, -30, -30],
                    y: [0, -30, -60, -60, -30, 0, 0]
                }}
                transition={{ 
                    duration: 4,
                    repeat: Infinity,
                    ease: "linear",
                    times: [0, 0.15, 0.3, 0.5, 0.65, 0.85, 1]
                }}
                className="absolute left-1/2 bottom-8 w-2 h-2 bg-gradient-to-br from-white to-blue-200 rounded-full"
                style={{ boxShadow: '0 0 15px rgba(255, 255, 255, 1), 0 0 30px rgba(59, 130, 246, 0.6)' }} 
            />
            {/* 挡板 - 跟随球的水平位置移动 */}
            <motion.div 
                animate={{ 
                    x: [-30, 0, 30, 20, 0, -20, -30],
                    scaleX: [1, 1.05, 0.95, 1, 1.05, 0.95, 1]
                }}
                transition={{ 
                    x: {
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut",
                        times: [0, 0.15, 0.3, 0.5, 0.65, 0.85, 1]
                    },
                    scaleX: {
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut",
                        times: [0, 0.15, 0.3, 0.5, 0.65, 0.85, 1]
                    }
                }}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 w-20 h-2 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 rounded-full"
                style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.9), 0 2px 4px rgba(0,0,0,0.5)' }} 
            />
        </div>
    )
}

/**
 * 游戏预览组件 - 2048
 */
const Game2048Preview = () => {
    return (
        <div className="relative w-full h-full bg-gradient-to-br from-[#bbada0] to-[#a89888] p-3 overflow-hidden">
            {/* 装饰性光效 */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent" />
            <div className="relative grid grid-cols-4 grid-rows-4 gap-2 h-full p-1">
                {/* 数字方块 - 放在背景格子上方 */}
                {[
                    { row: 0, col: 0, num: 2, bg: '#eee4da', text: '#776e65' },
                    { row: 0, col: 1, num: 4, bg: '#ede0c8', text: '#776e65' },
                    { row: 0, col: 3, num: 8, bg: '#f2b179', text: '#f9f6f2' },
                    { row: 1, col: 0, num: 16, bg: '#f59563', text: '#f9f6f2' },
                    { row: 1, col: 2, num: 32, bg: '#f67c5f', text: '#f9f6f2' },
                    { row: 2, col: 1, num: 64, bg: '#f65e3b', text: '#f9f6f2' },
                    { row: 2, col: 3, num: 128, bg: '#edcf72', text: '#f9f6f2' },
                    { row: 3, col: 2, num: 256, bg: '#edcc61', text: '#f9f6f2' },
                    { row: 3, col: 3, num: 512, bg: '#edc850', text: '#f9f6f2' },
                ].map((tile, i) => {
                    const rowPos = tile.row ?? 0
                    const colPos = tile.col ?? 0
                    // 计算背景格子的位置和大小
                    const cellSize = 'calc((100% - 3 * 0.5rem) / 4)'
                    const leftPos = `calc(${colPos} * (${cellSize} + 0.5rem) + 0.25rem)`
                    const topPos = `calc(${rowPos} * (${cellSize} + 0.5rem) + 0.25rem)`
                    
                    return (
                        <div key={i} className="contents">
                            {/* 背景格子 */}
                            <motion.div
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: rowPos * 4 + colPos * 0.015 }}
                                className="absolute bg-[#cdc1b4] rounded-md"
                                style={{
                                    width: cellSize,
                                    height: cellSize,
                                    left: leftPos,
                                    top: topPos,
                                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.15)'
                                }}
                            />
                            {/* 数字方块 */}
                            <motion.div
                                initial={{ scale: 0, rotate: -180 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ 
                                    delay: 0.25 + i * 0.04,
                                    type: "spring",
                                    stiffness: 200
                                }}
                                className="absolute rounded-md flex items-center justify-center font-bold text-[10px]"
                                style={{
                                    backgroundColor: tile.bg,
                                    color: tile.text,
                                    width: cellSize,
                                    height: cellSize,
                                    left: leftPos,
                                    top: topPos,
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.25), inset 0 1px 2px rgba(255,255,255,0.4)'
                                }}
                            >
                                {tile.num}
                            </motion.div>
                        </div>
                    )
                })}
                {/* 空的背景格子 */}
                {Array(16).fill(0).map((_, i) => {
                    const row = Math.floor(i / 4)
                    const col = i % 4
                    const hasNumber = [
                        { row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 3 },
                        { row: 1, col: 0 }, { row: 1, col: 2 },
                        { row: 2, col: 1 }, { row: 2, col: 3 },
                        { row: 3, col: 2 }, { row: 3, col: 3 }
                    ].some(pos => pos.row === row && pos.col === col)
                    
                    if (hasNumber) return null
                    
                    const cellSize = 'calc((100% - 3 * 0.5rem) / 4)'
                    const leftPos = `calc(${col} * (${cellSize} + 0.5rem) + 0.25rem)`
                    const topPos = `calc(${row} * (${cellSize} + 0.5rem) + 0.25rem)`
                    
                    return (
                        <motion.div
                            key={`empty-${i}`}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: i * 0.015 }}
                            className="absolute bg-[#cdc1b4] rounded-md"
                            style={{
                                width: cellSize,
                                height: cellSize,
                                left: leftPos,
                                top: topPos,
                                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.15)'
                            }}
                        />
                    )
                })}
            </div>
        </div>
    )
}

/**
 * 游戏预览组件 - 飞机大战
 */
const PlanePreview = () => {
    return (
        <div className="relative w-full h-full bg-gradient-to-b from-[#0a0a1a] via-[#1a1a3e] to-[#0a0a1a] p-3 overflow-hidden">
            {/* 星星背景 */}
            {Array(30).fill(0).map((_, i) => (
                <motion.div
                    key={i}
                    animate={{ 
                        y: ['0%', '110%'],
                        opacity: [0, 1, 1, 0]
                    }}
                    transition={{
                        duration: 2.5 + (i % 5),
                        repeat: Infinity,
                        delay: i * 0.15,
                        ease: "linear"
                    }}
                    className="absolute w-[2px] h-[2px] bg-white rounded-full"
                    style={{
                        left: `${(i * 37) % 100}%`,
                        top: `-${(i * 7) % 20}%`,
                        boxShadow: '0 0 3px rgba(255,255,255,0.9)'
                    }}
                />
            ))}
            {/* 玩家飞机 - 固定位置，向下移动 */}
            <div 
                className="absolute left-1/2 -translate-x-1/2"
                style={{ 
                    bottom: '20px',
                    filter: 'drop-shadow(0 0 12px rgba(59, 130, 246, 0.9))' 
                }}
            >
                <svg width="32" height="32" viewBox="0 0 30 30">
                    <defs>
                        <linearGradient id="playerGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#60a5fa" />
                            <stop offset="100%" stopColor="#3b82f6" />
                        </linearGradient>
                    </defs>
                    <polygon points="15,5 10,25 15,22 20,25" fill="url(#playerGradient)" />
                    <polygon points="5,15 10,20 20,20 25,15" fill="#60a5fa" opacity="0.8" />
                </svg>
            </div>
            {/* 敌机 - 优化移动轨迹 */}
            <motion.div 
                animate={{ 
                    x: [-15, 15, -15],
                    y: [0, 20, 40, 60]
                }}
                transition={{ 
                    x: { duration: 2.5, repeat: Infinity, ease: "easeInOut" },
                    y: { duration: 4, repeat: Infinity, ease: "linear" }
                }}
                className="absolute top-0 left-1/4"
                style={{ filter: 'drop-shadow(0 0 10px rgba(239, 68, 68, 0.7))' }}
            >
                <svg width="24" height="24" viewBox="0 0 24 24">
                    <defs>
                        <linearGradient id="enemyGradient1" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#f87171" />
                            <stop offset="100%" stopColor="#ef4444" />
                        </linearGradient>
                    </defs>
                    <polygon points="12,18 8,2 12,5 16,2" fill="url(#enemyGradient1)" />
                    <polygon points="4,12 8,7 16,7 20,12" fill="#f87171" opacity="0.8" />
                </svg>
            </motion.div>
            <motion.div 
                animate={{ 
                    x: [20, -20, 20],
                    y: [0, 25, 50, 75]
                }}
                transition={{ 
                    x: { duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.5 },
                    y: { duration: 5, repeat: Infinity, ease: "linear", delay: 0.5 }
                }}
                className="absolute top-0 right-1/4"
                style={{ filter: 'drop-shadow(0 0 10px rgba(239, 68, 68, 0.7))' }}
            >
                <svg width="24" height="24" viewBox="0 0 24 24">
                    <polygon points="12,18 8,2 12,5 16,2" fill="url(#enemyGradient1)" />
                    <polygon points="4,12 8,7 16,7 20,12" fill="#f87171" opacity="0.8" />
                </svg>
            </motion.div>
            {/* 子弹 - 从飞机顶部发射 */}
            {[0, 0.4, 0.8, 1.2, 1.6, 2, 2.4].map((delay, i) => (
                <motion.div
                    key={i}
                    animate={{ 
                        y: [0, -120],
                        opacity: [0, 1, 1, 0]
                    }}
                    transition={{ 
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "linear",
                        delay: delay,
                        times: [0, 0.1, 0.8, 1]
                    }}
                    className="absolute left-1/2 -translate-x-1/2 w-[2px] h-4 bg-gradient-to-t from-yellow-300 to-yellow-500 rounded-full"
                    style={{ 
                        bottom: '48px',
                        boxShadow: '0 0 8px rgba(251, 191, 36, 1), 0 0 16px rgba(251, 191, 36, 0.6)' 
                    }} 
                />
            ))}
        </div>
    )
}

/**
 * 游戏预览组件 - 扫雷
 */
const MinesweeperPreview = () => {
    // 完整的扫雷布局 - 符合真实游戏场景
    const revealedCells = [
        { row: 0, col: 0, num: 0 }, { row: 0, col: 1, num: 0 }, { row: 0, col: 2, num: 1 }, { row: 0, col: 3, num: 1 },
        { row: 1, col: 0, num: 0 }, { row: 1, col: 1, num: 0 }, { row: 1, col: 2, num: 1 }, 
        { row: 2, col: 0, num: 1 }, { row: 2, col: 1, num: 1 }, { row: 2, col: 2, num: 2 }, { row: 2, col: 3, num: 2 },
        { row: 3, col: 0, num: 1 }, { row: 3, col: 2, num: 2 },
        { row: 4, col: 0, num: 1 }, { row: 4, col: 1, num: 1 }, { row: 4, col: 2, num: 2 },
        { row: 5, col: 6, num: 1 }, { row: 5, col: 7, num: 1 }, { row: 5, col: 8, num: 1 }, { row: 5, col: 9, num: 1 },
        { row: 6, col: 6, num: 1 }, { row: 6, col: 7, num: 0 }, { row: 6, col: 8, num: 0 }, { row: 6, col: 9, num: 0 },
        { row: 7, col: 5, num: 1 }, { row: 7, col: 6, num: 1 }, { row: 7, col: 7, num: 0 }, { row: 7, col: 8, num: 0 }, { row: 7, col: 9, num: 0 },
        { row: 8, col: 5, num: 1 }, { row: 8, col: 6, num: 1 }, { row: 8, col: 7, num: 0 }, { row: 8, col: 8, num: 0 }, { row: 8, col: 9, num: 0 },
        { row: 9, col: 5, num: 1 }, { row: 9, col: 6, num: 1 }, { row: 9, col: 7, num: 0 }, { row: 9, col: 8, num: 0 }, { row: 9, col: 9, num: 0 },
    ]
    
    const flags = [
        { row: 3, col: 1 }, { row: 3, col: 3 }, { row: 4, col: 3 }
    ]
    
    const getNumberColor = (num: number) => {
        const colors: { [key: number]: string } = {
            1: 'text-blue-400',
            2: 'text-green-400',
            3: 'text-red-400',
            4: 'text-purple-400',
            5: 'text-yellow-400',
            6: 'text-cyan-400',
            7: 'text-pink-400',
            8: 'text-gray-400'
        }
        return colors[num] || ''
    }
    
    return (
        <div className="relative w-full h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-3 overflow-hidden">
            {/* 背景装饰 */}
            <div className="absolute inset-3">
                <div className="grid grid-cols-10 grid-rows-10 gap-[1px] h-full">
                    {Array(100).fill(0).map((_, i) => (
                        <div key={i} className="border border-blue-500/5 bg-gray-900/20" />
                    ))}
                </div>
            </div>
            <div className="relative grid grid-cols-10 grid-rows-10 gap-[1px] h-full">
                {/* 已揭示的格子 */}
                {revealedCells.map((cell, i) => (
                    <motion.div
                        key={`revealed-${i}`}
                        initial={{ scale: 0, rotateY: 180 }}
                        animate={{ scale: 1, rotateY: 0 }}
                        transition={{ 
                            delay: i * 0.02,
                            type: "spring",
                            stiffness: 200
                        }}
                        className="bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-[7px] font-bold rounded-[1px]"
                        style={{
                            gridRow: cell.row + 1,
                            gridColumn: cell.col + 1,
                            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.4), 0 0.5px 1px rgba(255,255,255,0.1)'
                        }}
                    >
                        {cell.num > 0 && (
                            <span className={`${getNumberColor(cell.num)} drop-shadow-[0_0_2px_currentColor]`}>
                                {cell.num}
                            </span>
                        )}
                    </motion.div>
                ))}
                {/* 未揭示的格子 */}
                {Array(100).fill(0).map((_, i) => {
                    const row = Math.floor(i / 10)
                    const col = i % 10
                    const isRevealed = revealedCells.some(cell => cell.row === row && cell.col === col)
                    const hasFlag = flags.some(flag => flag.row === row && flag.col === col)
                    
                    if (isRevealed) return null
                    
                    return (
                        <motion.div
                            key={`unrevealed-${i}`}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.8 + i * 0.005 }}
                            className="bg-gradient-to-br from-gray-600 to-gray-700 rounded-[1px] flex items-center justify-center"
                            style={{
                                gridRow: row + 1,
                                gridColumn: col + 1,
                                boxShadow: '0 1px 2px rgba(0,0,0,0.3), inset 0 0.5px 1px rgba(255,255,255,0.15)'
                            }}
                        >
                            {hasFlag && (
                                <motion.svg
                                    initial={{ scale: 0, rotate: -180 }}
                                    animate={{ 
                                        scale: 1, 
                                        rotate: 0,
                                        y: [0, -1, 0]
                                    }}
                                    transition={{ 
                                        scale: { delay: 1.2, type: "spring" },
                                        rotate: { delay: 1.2, type: "spring" },
                                        y: { 
                                            delay: 1.5,
                                            duration: 1,
                                            repeat: Infinity,
                                            ease: "easeInOut"
                                        }
                                    }}
                                    width="6" 
                                    height="6" 
                                    viewBox="0 0 24 24" 
                                    fill="none" 
                                    stroke="currentColor" 
                                    strokeWidth="3" 
                                    strokeLinecap="round" 
                                    strokeLinejoin="round" 
                                    className="text-red-400" 
                                    style={{ filter: 'drop-shadow(0 0 3px rgba(248,113,113,0.7))' }}
                                >
                                    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
                                    <line x1="4" y1="22" x2="4" y2="15"></line>
                                </motion.svg>
                            )}
                        </motion.div>
                    )
                })}
            </div>
        </div>
    )
}

/**
 * 游戏预览组件 - 贪吃蛇大作战
 */
const SnakePreview = () => {
    // 蛇的运动路径关键帧 - 使用百分比坐标
    const snakeSegments = [
        // 蛇头
        { 
            delay: 0, 
            keyframes: [
                { x: '20%', y: '80%' },  // 起点：左下
                { x: '20%', y: '40%' },  // 向上
                { x: '60%', y: '40%' },  // 向右
                { x: '60%', y: '70%' },  // 向下
                { x: '80%', y: '70%' },  // 向右
                { x: '80%', y: '20%' },  // 向上到终点
            ]
        },
        // 蛇身各段 - 跟随蛇头的路径，但有延迟
        { delay: 0.15, keyframes: [{ x: '20%', y: '80%' }, { x: '20%', y: '40%' }, { x: '60%', y: '40%' }, { x: '60%', y: '70%' }, { x: '80%', y: '70%' }, { x: '80%', y: '25%' }] },
        { delay: 0.3, keyframes: [{ x: '20%', y: '80%' }, { x: '20%', y: '40%' }, { x: '60%', y: '40%' }, { x: '60%', y: '70%' }, { x: '80%', y: '70%' }, { x: '80%', y: '30%' }] },
        { delay: 0.45, keyframes: [{ x: '20%', y: '80%' }, { x: '20%', y: '40%' }, { x: '60%', y: '40%' }, { x: '60%', y: '70%' }, { x: '75%', y: '70%' }, { x: '75%', y: '70%' }] },
        { delay: 0.6, keyframes: [{ x: '20%', y: '80%' }, { x: '20%', y: '40%' }, { x: '60%', y: '40%' }, { x: '60%', y: '70%' }, { x: '70%', y: '70%' }, { x: '70%', y: '70%' }] },
        { delay: 0.75, keyframes: [{ x: '20%', y: '80%' }, { x: '20%', y: '40%' }, { x: '60%', y: '40%' }, { x: '60%', y: '65%' }, { x: '60%', y: '65%' }, { x: '60%', y: '65%' }] },
        { delay: 0.9, keyframes: [{ x: '20%', y: '80%' }, { x: '20%', y: '40%' }, { x: '60%', y: '40%' }, { x: '60%', y: '60%' }, { x: '60%', y: '60%' }, { x: '60%', y: '60%' }] },
        { delay: 1.05, keyframes: [{ x: '20%', y: '80%' }, { x: '20%', y: '40%' }, { x: '55%', y: '40%' }, { x: '55%', y: '40%' }, { x: '55%', y: '40%' }, { x: '55%', y: '40%' }] },
    ]
    
    return (
        <div className="relative w-full h-full bg-gradient-to-br from-gray-900 via-green-900/20 to-gray-900 p-3 overflow-hidden">
            {/* 网格背景 */}
            <div className="absolute inset-3 opacity-20">
                <div className="grid grid-cols-10 grid-rows-10 gap-[1px] h-full">
                    {Array(100).fill(0).map((_, i) => (
                        <div key={i} className="border border-green-500/30" />
                    ))}
                </div>
            </div>
            
            {/* 蛇身 - 使用绝对定位的圆点 */}
            {snakeSegments.map((segment, i) => (
                <motion.div
                    key={i}
                    className="absolute w-3 h-3 rounded-full"
                    style={{
                        backgroundColor: i === 0 ? '#4ade80' : '#22c55e',
                        boxShadow: i === 0 ? '0 0 12px rgba(74, 222, 128, 0.9)' : '0 0 6px rgba(34, 197, 94, 0.6)',
                    }}
                    animate={{
                        left: segment.keyframes.map(kf => kf.x),
                        top: segment.keyframes.map(kf => kf.y),
                        opacity: [0, 1, 1, 1, 1, 1, 0]
                    }}
                    transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: "linear",
                        delay: segment.delay,
                        times: [0, 0.05, 0.25, 0.45, 0.65, 0.85, 1]
                    }}
                />
            ))}
            
            {/* 食物 - 在蛇的路径上闪烁 */}
            <motion.div
                animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.8, 1, 0.8]
                }}
                transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                className="absolute w-3 h-3 bg-red-500 rounded-full"
                style={{
                    left: '78%',
                    top: '18%',
                    boxShadow: '0 0 15px rgba(239, 68, 68, 0.9)'
                }}
            />
            
            {/* 分数显示 */}
            <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-bold text-green-400"
            >
                Score: 850
            </motion.div>
        </div>
    )
}

/**
 * 游戏预览组件 - 俄罗斯方块
 */
const TetrisPreview = () => {
    return (
        <div className="relative w-full h-full bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900 p-3 overflow-hidden">
            {/* 游戏区域网格背景 */}
            <div className="absolute inset-3 opacity-10">
                <div className="grid grid-cols-10 grid-rows-20 gap-[0.5px] h-full">
                    {Array(200).fill(0).map((_, i) => (
                        <div key={i} className="border border-purple-500/50" />
                    ))}
                </div>
            </div>
            
            {/* 已堆叠的方块 - 底部几行 */}
            <div className="absolute bottom-3 left-3 right-3 grid grid-cols-10 gap-[1px]">
                {/* 最底层 - 完整行（即将消除） */}
                <motion.div
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                    className="col-span-10 grid grid-cols-10 gap-[1px] mb-[1px]"
                >
                    {Array(10).fill(0).map((_, i) => (
                        <motion.div
                            key={i}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                            className="h-2 rounded-[1px]"
                            style={{
                                backgroundColor: ['#00f0f0', '#f0f000', '#a000f0', '#00f000', '#f00000'][i % 5],
                                boxShadow: `0 0 6px ${['#00f0f0', '#f0f000', '#a000f0', '#00f000', '#f00000'][i % 5]}80`
                            }}
                        />
                    ))}
                </motion.div>
                
                {/* 第二层 - 部分填充 */}
                <div className="col-span-10 grid grid-cols-10 gap-[1px] mb-[1px]">
                    {[0, 1, 2, 3, 4, 5, 6, 8].map((col, idx) => (
                        <motion.div
                            key={col}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.5 + idx * 0.05 }}
                            className="h-2 rounded-[1px]"
                            style={{
                                gridColumn: col + 1,
                                backgroundColor: ['#f0a000', '#0000f0', '#00f0f0', '#f0f000'][col % 4],
                                boxShadow: `0 0 6px ${['#f0a000', '#0000f0', '#00f0f0', '#f0f000'][col % 4]}80`
                            }}
                        />
                    ))}
                </div>
                
                {/* 第三层 - 部分填充 */}
                <div className="col-span-10 grid grid-cols-10 gap-[1px]">
                    {[1, 2, 4, 5, 7, 8, 9].map((col, idx) => (
                        <motion.div
                            key={col}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.9 + idx * 0.05 }}
                            className="h-2 rounded-[1px]"
                            style={{
                                gridColumn: col + 1,
                                backgroundColor: ['#a000f0', '#00f000', '#f00000', '#00f0f0'][col % 4],
                                boxShadow: `0 0 6px ${['#a000f0', '#00f000', '#f00000', '#00f0f0'][col % 4]}80`
                            }}
                        />
                    ))}
                </div>
            </div>
            
            {/* 下落的方块 - I型方块（长条）下落 */}
            <motion.div
                animate={{
                    y: ['0%', '55%'],
                    rotate: [0, 0, 90, 90, 0]
                }}
                transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "linear",
                    times: [0, 0.4, 0.5, 0.9, 1]
                }}
                className="absolute left-1/2 -translate-x-1/2 top-0"
            >
                {/* I型方块 - 4个方块横排 */}
                <div className="flex gap-[1px]">
                    {[0, 1, 2, 3].map((i) => (
                        <motion.div
                            key={i}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 1.2 + i * 0.1 }}
                            className="w-3 h-3 bg-cyan-400 rounded-[1px]"
                            style={{ boxShadow: '0 0 10px rgba(34, 211, 238, 0.8)' }}
                        />
                    ))}
                </div>
            </motion.div>
            
            {/* 下一个方块预览 - 右上角 */}
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm p-1.5 rounded"
            >
                <div className="text-[8px] text-gray-400 mb-1">NEXT</div>
                <div className="grid grid-cols-2 gap-[1px]">
                    {[0, 1, 2, 3].map((i) => (
                        <motion.div
                            key={i}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.7 + i * 0.05 }}
                            className="w-2 h-2 bg-yellow-500 rounded-[1px]"
                            style={{ boxShadow: '0 0 4px rgba(234, 179, 8, 0.6)' }}
                        />
                    ))}
                </div>
            </motion.div>
            
            {/* 分数显示 */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="absolute top-2 left-2 bg-black/50 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-bold text-purple-400"
            >
                Score: 1250
            </motion.div>
        </div>
    )
}

/**
 * 游戏预览组件选择器
 */
const GamePreview = ({ gameId }: { gameId: number }) => {
    switch (gameId) {
        case 1:
            return <SnakePreview />
        case 2:
            return <TetrisPreview />
        case 3:
            return <BreakoutPreview />
        case 4:
            return <Game2048Preview />
        case 5:
            return <PlanePreview />
        case 6:
            return <MinesweeperPreview />
        default:
            return null
    }
}


/**
 * 网页游戏页面
 * 展示在浏览器中运行的趣味游戏
 */
export default function WebGamesPage() {
    // 游戏列表数据
    const games = [
        {
            id: 1,
            title: '贪吃蛇大作战',
            description: '经典贪吃蛇游戏，吃食物变长',
            tags: ['经典', '休闲', '街机'],
            link: '/lab/web-games/snake',
            gradient: 'from-green-500 to-emerald-600'
        },
        {
            id: 2,
            title: '俄罗斯方块',
            description: '永恒的经典，挑战你的反应速度',
            tags: ['经典', '益智', '挑战'],
            link: '/lab/web-games/tetris',
            gradient: 'from-purple-500 to-pink-600'
        },
        {
            id: 3,
            title: '打砖块',
            description: '控制挡板击碎所有砖块',
            tags: ['经典', '休闲', '街机'],
            link: '/lab/web-games/breakout',
            gradient: 'from-blue-500 to-cyan-600'
        },
        {
            id: 4,
            title: '2048',
            description: '数字合并游戏，挑战你的策略思维',
            tags: ['益智', '策略', '休闲'],
            link: '/lab/web-games/2048',
            gradient: 'from-yellow-500 to-orange-600'
        },
        {
            id: 5,
            title: '飞机大战',
            description: '经典射击游戏，消灭所有敌机',
            tags: ['射击', '动作', '街机'],
            link: '/lab/web-games/plane',
            gradient: 'from-indigo-500 to-blue-600'
        },
        {
            id: 6,
            title: '扫雷',
            description: '经典扫雷游戏，考验你的逻辑推理',
            tags: ['益智', '逻辑', '经典'],
            link: '/lab/web-games/minesweeper',
            gradient: 'from-red-500 to-rose-600'
        }
    ]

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
                            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
                                <Gamepad2 className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-4xl md:text-5xl font-bold text-white">
                                    网页游戏
                                </h1>
                                <p className="text-lg text-gray-300 mt-2">
                                    在浏览器中运行的趣味游戏，无需下载即可畅玩
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* 游戏列表 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {games.map((game, index) => (
                            <motion.div
                                key={game.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="group"
                            >
                                <Link href={game.link} prefetch={false}>
                                    <div className="relative h-full bg-gray-800/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-700 hover:border-gray-600 transition-all duration-300 hover:transform hover:scale-[1.02]">
                                        {/* 游戏预览 */}
                                        <div className="relative h-48 overflow-hidden">
                                            <GamePreview gameId={game.id} />
                                            {/* 渐变遮罩 */}
                                            <div className={`absolute inset-0 bg-gradient-to-br ${game.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-300`} />
                                            {/* 播放按钮 */}
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                                                    <Play className="w-8 h-8 text-white ml-1" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* 游戏信息 */}
                                        <div className="p-6">
                                            <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:bg-clip-text group-hover:from-purple-400 group-hover:to-pink-400 transition-all">
                                                {game.title}
                                            </h3>
                                            <p className="text-gray-400 text-sm mb-4">
                                                {game.description}
                                            </p>

                                            {/* 游戏标签 */}
                                            <div className="flex flex-wrap gap-2">
                                                {game.tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="px-2 py-1 text-xs bg-purple-500/20 text-purple-300 rounded-lg"
                                                    >
                                                        {tag}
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
