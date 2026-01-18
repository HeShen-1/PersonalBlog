'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Play, RotateCcw, Eraser } from 'lucide-react'
import Link from 'next/link'

/**
 * 网格节点类型
 */
type NodeType = 'empty' | 'wall' | 'start' | 'end' | 'visited' | 'path'

interface Node {
    row: number
    col: number
    type: NodeType
    g: number // 从起点到当前节点的实际距离
    h: number // 从当前节点到终点的估计距离
    f: number // f = g + h
    parent: Node | null
}

/**
 * 路径查找算法可视化页面
 * 展示A*、Dijkstra等路径查找算法
 */
export default function PathfindingPage() {
    const ROWS = 20
    const COLS = 40
    
    // 网格状态
    const [grid, setGrid] = useState<Node[][]>([])
    // 起点和终点
    const [start, setStart] = useState<{ row: number; col: number }>({ row: 10, col: 5 })
    const [end, setEnd] = useState<{ row: number; col: number }>({ row: 10, col: 35 })
    // 是否正在查找
    const [isSearching, setIsSearching] = useState(false)
    // 绘制模式
    const [drawMode, setDrawMode] = useState<'wall' | 'start' | 'end'>('wall')
    // 是否正在绘制
    const [isDrawing, setIsDrawing] = useState(false)
    // 算法类型
    const [algorithm, setAlgorithm] = useState<'astar' | 'dijkstra' | 'bfs'>('astar')
    // 搜索速度
    const [speed, setSpeed] = useState(10)
    
    const searchingRef = useRef(false)

    // 初始化网格
    useEffect(() => {
        initializeGrid()
    }, [])

    // 初始化网格
    const initializeGrid = () => {
        const newGrid: Node[][] = []
        for (let row = 0; row < ROWS; row++) {
            const currentRow: Node[] = []
            for (let col = 0; col < COLS; col++) {
                let type: NodeType = 'empty'
                if (row === start.row && col === start.col) type = 'start'
                if (row === end.row && col === end.col) type = 'end'
                
                currentRow.push({
                    row,
                    col,
                    type,
                    g: Infinity,
                    h: 0,
                    f: Infinity,
                    parent: null
                })
            }
            newGrid.push(currentRow)
        }
        setGrid(newGrid)
    }

    // 清除路径和访问标记
    const clearPath = () => {
        if (isSearching) return
        
        const newGrid = grid.map(row =>
            row.map(node => ({
                ...node,
                type: node.type === 'visited' || node.type === 'path' ? 'empty' : node.type,
                g: Infinity,
                h: 0,
                f: Infinity,
                parent: null
            }))
        )
        setGrid(newGrid)
    }

    // 清除所有
    const clearAll = () => {
        if (isSearching) return
        initializeGrid()
    }

    // 处理节点点击
    const handleNodeClick = (row: number, col: number) => {
        if (isSearching) return

        const newGrid = [...grid]
        const node = newGrid[row][col]

        if (drawMode === 'start') {
            // 清除旧起点
            newGrid[start.row][start.col].type = 'empty'
            node.type = 'start'
            setStart({ row, col })
        } else if (drawMode === 'end') {
            // 清除旧终点
            newGrid[end.row][end.col].type = 'empty'
            node.type = 'end'
            setEnd({ row, col })
        } else if (drawMode === 'wall') {
            if (node.type === 'empty' || node.type === 'visited' || node.type === 'path') {
                node.type = 'wall'
            } else if (node.type === 'wall') {
                node.type = 'empty'
            }
        }

        setGrid(newGrid)
    }

    // 处理鼠标拖动
    const handleNodeMouseEnter = (row: number, col: number) => {
        if (!isDrawing || isSearching || drawMode !== 'wall') return

        const newGrid = [...grid]
        const node = newGrid[row][col]

        if (node.type === 'empty' || node.type === 'visited' || node.type === 'path') {
            node.type = 'wall'
            setGrid(newGrid)
        }
    }

    // 计算曼哈顿距离
    const manhattanDistance = (node1: Node, node2: Node) => {
        return Math.abs(node1.row - node2.row) + Math.abs(node1.col - node2.col)
    }

    // 获取邻居节点
    const getNeighbors = (node: Node, grid: Node[][]) => {
        const neighbors: Node[] = []
        const { row, col } = node

        // 上下左右四个方向
        const directions = [
            [-1, 0], [1, 0], [0, -1], [0, 1]
        ]

        for (const [dr, dc] of directions) {
            const newRow = row + dr
            const newCol = col + dc

            if (
                newRow >= 0 && newRow < ROWS &&
                newCol >= 0 && newCol < COLS &&
                grid[newRow][newCol].type !== 'wall'
            ) {
                neighbors.push(grid[newRow][newCol])
            }
        }

        return neighbors
    }

    // 延迟函数
    const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

    // A* 算法
    const astar = async () => {
        const newGrid = grid.map(row => row.map(node => ({ ...node })))
        const startNode = newGrid[start.row][start.col]
        const endNode = newGrid[end.row][end.col]

        startNode.g = 0
        startNode.h = manhattanDistance(startNode, endNode)
        startNode.f = startNode.h

        const openSet: Node[] = [startNode]
        const closedSet: Set<string> = new Set()

        while (openSet.length > 0 && searchingRef.current) {
            // 找到 f 值最小的节点
            openSet.sort((a, b) => a.f - b.f)
            const current = openSet.shift()!

            if (current.row === end.row && current.col === end.col) {
                // 找到路径
                await reconstructPath(current, newGrid)
                return
            }

            closedSet.add(`${current.row}-${current.col}`)

            if (current.type !== 'start' && current.type !== 'end') {
                current.type = 'visited'
                setGrid([...newGrid])
                await sleep(speed)
            }

            const neighbors = getNeighbors(current, newGrid)

            for (const neighbor of neighbors) {
                if (closedSet.has(`${neighbor.row}-${neighbor.col}`)) continue

                const tentativeG = current.g + 1

                if (tentativeG < neighbor.g) {
                    neighbor.parent = current
                    neighbor.g = tentativeG
                    neighbor.h = manhattanDistance(neighbor, endNode)
                    neighbor.f = neighbor.g + neighbor.h

                    if (!openSet.includes(neighbor)) {
                        openSet.push(neighbor)
                    }
                }
            }
        }
    }

    // Dijkstra 算法
    const dijkstra = async () => {
        const newGrid = grid.map(row => row.map(node => ({ ...node })))
        const startNode = newGrid[start.row][start.col]

        startNode.g = 0
        startNode.f = 0

        const unvisited: Node[] = []
        for (const row of newGrid) {
            for (const node of row) {
                unvisited.push(node)
            }
        }

        while (unvisited.length > 0 && searchingRef.current) {
            unvisited.sort((a, b) => a.g - b.g)
            const current = unvisited.shift()!

            if (current.g === Infinity) break

            if (current.row === end.row && current.col === end.col) {
                await reconstructPath(current, newGrid)
                return
            }

            if (current.type !== 'start' && current.type !== 'end') {
                current.type = 'visited'
                setGrid([...newGrid])
                await sleep(speed)
            }

            const neighbors = getNeighbors(current, newGrid)

            for (const neighbor of neighbors) {
                const tentativeG = current.g + 1

                if (tentativeG < neighbor.g) {
                    neighbor.g = tentativeG
                    neighbor.parent = current
                }
            }
        }
    }

    // BFS 算法
    const bfs = async () => {
        const newGrid = grid.map(row => row.map(node => ({ ...node })))
        const startNode = newGrid[start.row][start.col]
        const endNode = newGrid[end.row][end.col]

        const queue: Node[] = [startNode]
        const visited: Set<string> = new Set([`${start.row}-${start.col}`])

        while (queue.length > 0 && searchingRef.current) {
            const current = queue.shift()!

            if (current.row === end.row && current.col === end.col) {
                await reconstructPath(current, newGrid)
                return
            }

            if (current.type !== 'start' && current.type !== 'end') {
                current.type = 'visited'
                setGrid([...newGrid])
                await sleep(speed)
            }

            const neighbors = getNeighbors(current, newGrid)

            for (const neighbor of neighbors) {
                const key = `${neighbor.row}-${neighbor.col}`
                if (!visited.has(key)) {
                    visited.add(key)
                    neighbor.parent = current
                    queue.push(neighbor)
                }
            }
        }
    }

    // 重建路径
    const reconstructPath = async (endNode: Node, grid: Node[][]) => {
        let current: Node | null = endNode
        const path: Node[] = []

        while (current !== null) {
            path.unshift(current)
            current = current.parent
        }

        for (const node of path) {
            if (node.type !== 'start' && node.type !== 'end') {
                node.type = 'path'
                setGrid([...grid])
                await sleep(speed * 2)
            }
        }
    }

    // 开始搜索
    const startSearch = async () => {
        if (isSearching) return

        clearPath()
        setIsSearching(true)
        searchingRef.current = true

        switch (algorithm) {
            case 'astar':
                await astar()
                break
            case 'dijkstra':
                await dijkstra()
                break
            case 'bfs':
                await bfs()
                break
        }

        setIsSearching(false)
        searchingRef.current = false
    }

    // 停止搜索
    const stopSearch = () => {
        searchingRef.current = false
        setIsSearching(false)
    }

    // 获取节点颜色
    const getNodeColor = (type: NodeType) => {
        switch (type) {
            case 'start':
                return 'bg-green-500'
            case 'end':
                return 'bg-red-500'
            case 'wall':
                return 'bg-gray-700'
            case 'visited':
                return 'bg-blue-400'
            case 'path':
                return 'bg-yellow-400'
            default:
                return 'bg-gray-800'
        }
    }

    // 算法信息
    const algorithmInfo = {
        astar: {
            name: 'A* 算法',
            description: '使用启发式函数，保证找到最短路径',
            complexity: 'O(b^d)'
        },
        dijkstra: {
            name: 'Dijkstra 算法',
            description: '保证找到最短路径，但不使用启发式',
            complexity: 'O(V²)'
        },
        bfs: {
            name: '广度优先搜索',
            description: '逐层搜索，保证找到最短路径',
            complexity: 'O(V + E)'
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            {/* 返回按钮 */}
            <div className="absolute top-24 left-8 z-20">
                <Link href="/lab/code-demos">
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm text-white rounded-lg border border-gray-700 hover:border-purple-500 transition-colors"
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
                    路径查找算法可视化
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-gray-400"
                >
                    A*、Dijkstra、BFS 算法的动态演示
                </motion.p>
            </div>

            {/* 控制面板 */}
            <div className="max-w-7xl mx-auto px-4 mb-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                >
                    {/* 算法选择 */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-300 mb-3">
                            选择算法
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {(Object.keys(algorithmInfo) as Array<keyof typeof algorithmInfo>).map((algo) => (
                                <button
                                    key={algo}
                                    onClick={() => !isSearching && setAlgorithm(algo)}
                                    disabled={isSearching}
                                    className={`p-4 rounded-xl border-2 transition-all ${
                                        algorithm === algo
                                            ? 'border-purple-500 bg-purple-500/20'
                                            : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                                    } ${isSearching ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <div className="text-white font-semibold mb-1">
                                        {algorithmInfo[algo].name}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        {algorithmInfo[algo].complexity}
                                    </div>
                                </button>
                            ))}
                        </div>
                        <p className="text-sm text-gray-400 mt-3">
                            {algorithmInfo[algorithm].description}
                        </p>
                    </div>

                    {/* 绘制模式 */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-300 mb-3">
                            绘制模式
                        </label>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setDrawMode('wall')}
                                className={`px-4 py-2 rounded-lg transition-colors ${
                                    drawMode === 'wall'
                                        ? 'bg-gray-700 text-white'
                                        : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700'
                                }`}
                            >
                                绘制墙壁
                            </button>
                            <button
                                onClick={() => setDrawMode('start')}
                                className={`px-4 py-2 rounded-lg transition-colors ${
                                    drawMode === 'start'
                                        ? 'bg-green-500 text-white'
                                        : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700'
                                }`}
                            >
                                设置起点
                            </button>
                            <button
                                onClick={() => setDrawMode('end')}
                                className={`px-4 py-2 rounded-lg transition-colors ${
                                    drawMode === 'end'
                                        ? 'bg-red-500 text-white'
                                        : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700'
                                }`}
                            >
                                设置终点
                            </button>
                        </div>
                    </div>

                    {/* 控制按钮 */}
                    <div className="flex flex-wrap gap-3 mb-6">
                        <button
                            onClick={startSearch}
                            disabled={isSearching}
                            className="flex items-center gap-2 px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Play className="w-5 h-5" />
                            开始搜索
                        </button>

                        <button
                            onClick={stopSearch}
                            disabled={!isSearching}
                            className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            停止
                        </button>

                        <button
                            onClick={clearPath}
                            disabled={isSearching}
                            className="flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <RotateCcw className="w-5 h-5" />
                            清除路径
                        </button>

                        <button
                            onClick={clearAll}
                            disabled={isSearching}
                            className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Eraser className="w-5 h-5" />
                            清除所有
                        </button>
                    </div>

                    {/* 速度调整 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            搜索速度: {speed}ms
                        </label>
                        <input
                            type="range"
                            min="1"
                            max="100"
                            value={speed}
                            onChange={(e) => setSpeed(Number(e.target.value))}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                    </div>
                </motion.div>
            </div>

            {/* 网格区域 */}
            <div className="max-w-7xl mx-auto px-4 pb-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                >
                    <div className="inline-block">
                        {grid.map((row, rowIdx) => (
                            <div key={rowIdx} className="flex">
                                {row.map((node, colIdx) => (
                                    <div
                                        key={`${rowIdx}-${colIdx}`}
                                        className={`w-5 h-5 border border-gray-700 cursor-pointer transition-colors duration-100 ${getNodeColor(node.type)}`}
                                        onClick={() => handleNodeClick(rowIdx, colIdx)}
                                        onMouseDown={() => setIsDrawing(true)}
                                        onMouseUp={() => setIsDrawing(false)}
                                        onMouseEnter={() => handleNodeMouseEnter(rowIdx, colIdx)}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>

                    {/* 图例 */}
                    <div className="flex flex-wrap justify-center gap-6 mt-6 text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-green-500 rounded" />
                            <span className="text-gray-300">起点</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-red-500 rounded" />
                            <span className="text-gray-300">终点</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-gray-700 rounded" />
                            <span className="text-gray-300">墙壁</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-blue-400 rounded" />
                            <span className="text-gray-300">已访问</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-yellow-400 rounded" />
                            <span className="text-gray-300">最短路径</span>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}

