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
 * 展示A*、Dijkstra、BFS、DFS、D*等路径查找算法
 */
export default function PathfindingPage() {
    const ROWS = 30
    const COLS = 60
    const SPEED = 20 // 固定搜索速度为20ms
    
    // 网格状态
    const [grid, setGrid] = useState<Node[][]>([])
    // 起点和终点
    const [start, setStart] = useState<{ row: number; col: number }>({ row: 15, col: 8 })
    const [end, setEnd] = useState<{ row: number; col: number }>({ row: 15, col: 52 })
    // 是否正在查找
    const [isSearching, setIsSearching] = useState(false)
    // 绘制模式
    const [drawMode, setDrawMode] = useState<'wall' | 'start' | 'end'>('wall')
    // 是否正在绘制
    const [isDrawing, setIsDrawing] = useState(false)
    // 算法类型
    const [algorithm, setAlgorithm] = useState<'astar' | 'dijkstra' | 'bfs' | 'dfs' | 'dstar' | 'floyd'>('astar')
    // 显示随机障碍模态框
    const [showMazeModal, setShowMazeModal] = useState(false)
    
    const searchingRef = useRef(false)

    // 初始化网格
    useEffect(() => {
        initializeGrid()
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // 点击外部关闭模态框
    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && showMazeModal) {
                setShowMazeModal(false)
            }
        }

        document.addEventListener('keydown', handleEscape)
        return () => {
            document.removeEventListener('keydown', handleEscape)
        }
    }, [showMazeModal])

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
        const node = newGrid[row]?.[col]
        if (!node) return

        if (drawMode === 'start') {
            // 清除旧起点
            const oldStartNode = newGrid[start.row]?.[start.col]
            if (oldStartNode) oldStartNode.type = 'empty'
            node.type = 'start'
            setStart({ row, col })
        } else if (drawMode === 'end') {
            // 清除旧终点
            const oldEndNode = newGrid[end.row]?.[end.col]
            if (oldEndNode) oldEndNode.type = 'empty'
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
        const node = newGrid[row]?.[col]
        if (!node) return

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

        for (const direction of directions) {
            // 确保方向数组有效
            if (!direction || direction.length < 2) continue
            
            const [dr, dc] = direction
            const newRow = row + (dr ?? 0)
            const newCol = col + (dc ?? 0)

            if (
                newRow >= 0 && newRow < ROWS &&
                newCol >= 0 && newCol < COLS
            ) {
                const neighbor = grid[newRow]?.[newCol]
                if (neighbor && neighbor.type !== 'wall') {
                    neighbors.push(neighbor)
                }
            }
        }

        return neighbors
    }

    // 检查节点是否被完全包围
    const isNodeSurrounded = (row: number, col: number, grid: Node[][]) => {
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]
        let wallCount = 0
        
        for (const [dr, dc] of directions) {
            // 确保 dr 和 dc 存在
            if (dr === undefined || dc === undefined) continue
            
            const newRow = row + dr
            const newCol = col + dc
            
            // 边界或墙壁都算作阻挡
            if (newRow < 0 || newRow >= ROWS || 
                newCol < 0 || newCol >= COLS) {
                wallCount++
            } else {
                const neighbor = grid[newRow]?.[newCol]
                if (neighbor?.type === 'wall') {
                    wallCount++
                }
            }
        }
        
        return wallCount === 4
    }
    
    // 确保起点和终点至少有一个方向可通行
    const ensureAccessible = (grid: Node[][]) => {
        // 检查起点
        if (isNodeSurrounded(start.row, start.col, grid)) {
            // 随机打通一个方向
            const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]
            const randomDir = directions[Math.floor(Math.random() * directions.length)]
            if (!randomDir || randomDir.length < 2) return
            
            const [dr, dc] = randomDir
            
            const newRow = start.row + (dr ?? 0)
            const newCol = start.col + (dc ?? 0)
            
            if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS) {
                const node = grid[newRow]?.[newCol]
                if (node?.type === 'wall') {
                    node.type = 'empty'
                }
            }
        }
        
        // 检查终点
        if (isNodeSurrounded(end.row, end.col, grid)) {
            // 随机打通一个方向
            const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]
            const randomDir = directions[Math.floor(Math.random() * directions.length)]
            if (!randomDir || randomDir.length < 2) return
            
            const [dr, dc] = randomDir
            
            const newRow = end.row + (dr ?? 0)
            const newCol = end.col + (dc ?? 0)
            
            if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS) {
                const node = grid[newRow]?.[newCol]
                if (node?.type === 'wall') {
                    node.type = 'empty'
                }
            }
        }
    }

    // 延迟函数
    const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

    // 生成随机障碍
    const generateRandomMaze = (pathType: 'none' | 'single' | 'multiple') => {
        if (isSearching) return
        
        const newGrid = grid.map(row => row.map(node => ({ ...node })))
        
        // 清除现有墙壁和路径标记
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                const node = newGrid[row]?.[col]
                if (node && (node.type === 'wall' || 
                    node.type === 'visited' || 
                    node.type === 'path')) {
                    node.type = 'empty'
                }
            }
        }
        
        if (pathType === 'none') {
            // 没有通路：建立完全阻隔，确保起点和终点之间无法连通
            // 策略：在起点和终点之间建立多道墙，确保完全阻隔
            const minCol = Math.min(start.col, end.col)
            const maxCol = Math.max(start.col, end.col)
            const midCol = Math.floor((minCol + maxCol) / 2)
            
            // 建立一道完整的垂直墙
            for (let row = 0; row < ROWS; row++) {
                const node = newGrid[row]?.[midCol]
                if (node && node.type !== 'start' && node.type !== 'end') {
                    node.type = 'wall'
                }
            }
            
            // 额外添加随机障碍增加复杂度
            for (let i = 0; i < ROWS * COLS * 0.15; i++) {
                const row = Math.floor(Math.random() * ROWS)
                const col = Math.floor(Math.random() * COLS)
                const node = newGrid[row]?.[col]
                if (node?.type === 'empty') {
                    node.type = 'wall'
                }
            }
            
            // 确保起点和终点不被完全包围
            ensureAccessible(newGrid)
        } else if (pathType === 'single') {
            // 一条通路：使用随机Prim算法生成迷宫，保证有唯一路径
            generatePrimMaze(newGrid)
        } else {
            // 多条通路：随机生成障碍，密度适中，确保有多条可选路径
            for (let i = 0; i < ROWS * COLS * 0.25; i++) {
                const row = Math.floor(Math.random() * ROWS)
                const col = Math.floor(Math.random() * COLS)
                const node = newGrid[row]?.[col]
                if (node?.type === 'empty') {
                    node.type = 'wall'
                }
            }
            
            // 确保起点和终点不被完全包围
            ensureAccessible(newGrid)
        }
        
        setGrid(newGrid)
        setShowMazeModal(false)
    }
    
    // 使用Prim算法生成迷宫（保证有路径）
    const generatePrimMaze = (grid: Node[][]) => {
        // 首先将所有空格子设为墙
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                const node = grid[row]?.[col]
                if (node?.type === 'empty') {
                    node.type = 'wall'
                }
            }
        }
        
        // 标记起点和终点为通路（不设为墙）
        const startNode = grid[start.row]?.[start.col]
        const endNode = grid[end.row]?.[end.col]
        if (startNode) startNode.type = 'start'
        if (endNode) endNode.type = 'end'
        
        // 墙列表
        const walls: Array<{ row: number; col: number }> = []
        
        // 添加起点周围的墙
        addWalls(start.row, start.col, walls, grid)
        
        // 当还有墙时
        while (walls.length > 0) {
            // 随机选择一面墙
            const randomIndex = Math.floor(Math.random() * walls.length)
            const wall = walls[randomIndex]
            if (!wall) continue
            walls.splice(randomIndex, 1)
            
            // 检查墙的两侧
            const neighbors = getWallNeighbors(wall.row, wall.col, grid)
            
            if (neighbors.length === 1) {
                // 只有一侧是通路，打通这面墙
                const wallNode = grid[wall.row]?.[wall.col]
                if (wallNode) {
                    wallNode.type = 'empty'
                }
                
                // 添加新的墙
                addWalls(wall.row, wall.col, walls, grid)
            }
        }
        
        // 确保终点周围至少有一个通路
        ensureAccessible(grid)
    }
    
    // 添加周围的墙到列表
    const addWalls = (
        row: number, 
        col: number, 
        walls: Array<{ row: number; col: number }>, 
        grid: Node[][]
    ) => {
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]
        
        for (const direction of directions) {
            // 确保方向数组有效
            if (!direction || direction.length < 2) continue
            
            const [dr, dc] = direction
            const newRow = row + (dr ?? 0)
            const newCol = col + (dc ?? 0)
            
            if (newRow >= 0 && newRow < ROWS && 
                newCol >= 0 && newCol < COLS) {
                const node = grid[newRow]?.[newCol]
                if (node?.type === 'wall') {
                    // 检查是否已在列表中
                    const exists = walls.some(w => w.row === newRow && w.col === newCol)
                    if (!exists) {
                        walls.push({ row: newRow, col: newCol })
                    }
                }
            }
        }
    }
    
    // 获取墙两侧的通路邻居
    const getWallNeighbors = (row: number, col: number, grid: Node[][]) => {
        const neighbors: Array<{ row: number; col: number }> = []
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]
        
        for (const direction of directions) {
            // 确保方向数组有效
            if (!direction || direction.length < 2) continue
            
            const [dr, dc] = direction
            const newRow = row + (dr ?? 0)
            const newCol = col + (dc ?? 0)
            
            if (newRow >= 0 && newRow < ROWS && 
                newCol >= 0 && newCol < COLS) {
                const node = grid[newRow]?.[newCol]
                if (node && (node.type === 'empty' || 
                     node.type === 'start' ||
                     node.type === 'end')) {
                    neighbors.push({ row: newRow, col: newCol })
                }
            }
        }
        
        return neighbors
    }

    // A* 算法
    const astar = async () => {
        const newGrid = grid.map(row => row.map(node => ({ ...node })))
        const startNode = newGrid[start.row]?.[start.col]
        const endNode = newGrid[end.row]?.[end.col]
        if (!startNode || !endNode) return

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
                await sleep(SPEED)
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
        const startNode = newGrid[start.row]?.[start.col]
        if (!startNode) return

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
                await sleep(SPEED)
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
        const startNode = newGrid[start.row]?.[start.col]
        if (!startNode) return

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
                await sleep(SPEED)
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

    // DFS 算法（深度优先搜索）
    const dfs = async () => {
        const newGrid = grid.map(row => row.map(node => ({ ...node })))
        const startNode = newGrid[start.row]?.[start.col]
        if (!startNode) return

        const stack: Node[] = [startNode]
        const visited: Set<string> = new Set([`${start.row}-${start.col}`])

        while (stack.length > 0 && searchingRef.current) {
            const current = stack.pop()!

            if (current.row === end.row && current.col === end.col) {
                await reconstructPath(current, newGrid)
                return
            }

            if (current.type !== 'start' && current.type !== 'end') {
                current.type = 'visited'
                setGrid([...newGrid])
                await sleep(SPEED)
            }

            const neighbors = getNeighbors(current, newGrid)

            for (const neighbor of neighbors) {
                const key = `${neighbor.row}-${neighbor.col}`
                if (!visited.has(key)) {
                    visited.add(key)
                    neighbor.parent = current
                    stack.push(neighbor)
                }
            }
        }
    }

    // D* 算法（简化版本）
    const dstar = async () => {
        const newGrid = grid.map(row => row.map(node => ({ ...node })))
        const startNode = newGrid[start.row]?.[start.col]
        const endNode = newGrid[end.row]?.[end.col]
        if (!startNode || !endNode) return

        // 初始化
        for (const row of newGrid) {
            for (const node of row) {
                node.g = Infinity
                node.h = manhattanDistance(node, endNode)
            }
        }

        startNode.g = 0
        startNode.f = startNode.h

        const openList: Node[] = [startNode]
        const closedList: Set<string> = new Set()

        while (openList.length > 0 && searchingRef.current) {
            // 按 f 值排序
            openList.sort((a, b) => (a.g + a.h) - (b.g + b.h))
            const current = openList.shift()!

            if (current.row === end.row && current.col === end.col) {
                await reconstructPath(current, newGrid)
                return
            }

            const key = `${current.row}-${current.col}`
            closedList.add(key)

            if (current.type !== 'start' && current.type !== 'end') {
                current.type = 'visited'
                setGrid([...newGrid])
                await sleep(SPEED)
            }

            const neighbors = getNeighbors(current, newGrid)

            for (const neighbor of neighbors) {
                const neighborKey = `${neighbor.row}-${neighbor.col}`
                if (closedList.has(neighborKey)) continue

                const tentativeG = current.g + 1

                if (tentativeG < neighbor.g) {
                    neighbor.parent = current
                    neighbor.g = tentativeG
                    neighbor.h = manhattanDistance(neighbor, endNode)

                    if (!openList.includes(neighbor)) {
                        openList.push(neighbor)
                    }
                }
            }
        }
    }

    // Floyd-Warshall 算法（适配到网格路径查找）
    const floyd = async () => {
        const newGrid = grid.map(row => row.map(node => ({ ...node })))

        // 构建节点索引映射
        const nodeMap = new Map<string, number>()
        const indexToNode = new Map<number, Node>()
        let index = 0

        // 只考虑非墙壁节点
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                const node = newGrid[row]?.[col]
                if (node && node.type !== 'wall') {
                    const key = `${row}-${col}`
                    nodeMap.set(key, index)
                    indexToNode.set(index, node)
                    index++
                }
            }
        }

        const n = nodeMap.size
        if (n === 0) return

        // 初始化距离矩阵和路径矩阵
        const dist: number[][] = Array(n).fill(0).map(() => Array(n).fill(Infinity))
        const next: number[][] = Array(n).fill(0).map(() => Array(n).fill(-1))

        // 初始化：自己到自己距离为0
        for (let i = 0; i < n; i++) {
            dist[i]![i] = 0
        }

        // 初始化：相邻节点距离为1
        for (let i = 0; i < n; i++) {
            const node = indexToNode.get(i)
            if (!node) continue
            const neighbors = getNeighbors(node, newGrid)
            
            for (const neighbor of neighbors) {
                const j = nodeMap.get(`${neighbor.row}-${neighbor.col}`)
                if (j !== undefined) {
                    dist[i]![j] = 1
                    next[i]![j] = j
                }
            }
        }

        // Floyd-Warshall 核心算法
        for (let k = 0; k < n && searchingRef.current; k++) {
            for (let i = 0; i < n; i++) {
                for (let j = 0; j < n; j++) {
                    if (dist[i]![k]! + dist[k]![j]! < dist[i]![j]!) {
                        dist[i]![j] = dist[i]![k]! + dist[k]![j]!
                        next[i]![j] = next[i]![k]!
                    }
                }
            }
            
            // 可视化当前中间节点
            const kNode = indexToNode.get(k)
            if (kNode && kNode.type !== 'start' && kNode.type !== 'end') {
                kNode.type = 'visited'
                setGrid([...newGrid])
                await sleep(SPEED)
            }
        }

        // 重建路径
        const startIdx = nodeMap.get(`${start.row}-${start.col}`)
        const endIdx = nodeMap.get(`${end.row}-${end.col}`)

        if (startIdx === undefined || endIdx === undefined) {
            return // 无路径
        }
        
        if (next[startIdx]![endIdx] === -1) {
            return // 无路径
        }

        const path: Node[] = []
        let current: number | undefined = startIdx
        
        while (current !== undefined && current !== endIdx) {
            const node = indexToNode.get(current)
            if (!node) break
            path.push(node)
            
            const nextValue: number = next[current]![endIdx]!
            if (nextValue === -1) break
            
            current = nextValue
        }
        const endNode = indexToNode.get(endIdx)
        if (endNode) path.push(endNode)

        // 显示路径
        for (const node of path) {
            if (node.type !== 'start' && node.type !== 'end') {
                node.type = 'path'
                setGrid([...newGrid])
                await sleep(SPEED * 2)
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
                await sleep(SPEED * 2)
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
            case 'dfs':
                await dfs()
                break
            case 'dstar':
                await dstar()
                break
            case 'floyd':
                await floyd()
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
        },
        dfs: {
            name: '深度优先搜索',
            description: '沿着一条路径深入探索，不保证最短路径',
            complexity: 'O(V + E)'
        },
        dstar: {
            name: 'D* 算法',
            description: '动态路径规划算法，适用于动态环境',
            complexity: 'O(V log V)'
        },
        floyd: {
            name: 'Floyd 算法',
            description: '计算所有节点对之间的最短路径',
            complexity: 'O(V³)'
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            {/* 返回按钮 */}
            <div className="absolute top-24 left-8 z-20">
                <Link href="/lab/code-demos" prefetch={false}>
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
                    A*、Dijkstra、BFS、DFS、D*、Floyd 算法的动态演示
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
                        <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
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

                        <button
                            onClick={() => setShowMazeModal(true)}
                            disabled={isSearching}
                            className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            生成随机障碍
                        </button>
                    </div>
                </motion.div>
            </div>

            {/* 随机障碍模态框 */}
            {showMazeModal && (
                <div 
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
                    onClick={() => setShowMazeModal(false)}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-gray-800 rounded-2xl p-8 border border-gray-700 shadow-2xl max-w-md w-full mx-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-2xl font-bold text-white mb-2">
                            生成随机障碍
                        </h3>
                        <p className="text-gray-400 mb-6">
                            选择障碍生成模式
                        </p>

                        <div className="space-y-3">
                            <button
                                onClick={() => generateRandomMaze('none')}
                                className="w-full p-4 bg-gray-700/50 hover:bg-red-500/20 border-2 border-gray-600 hover:border-red-500 rounded-xl transition-all text-left group"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-red-500/30 transition-colors">
                                        <span className="text-2xl">🚫</span>
                                    </div>
                                    <div>
                                        <div className="text-white font-semibold mb-1">没有通路</div>
                                        <div className="text-sm text-gray-400">
                                            在起点和终点之间建立完全阻隔，确保无法找到路径
                                        </div>
                                    </div>
                                </div>
                            </button>

                            <button
                                onClick={() => generateRandomMaze('single')}
                                className="w-full p-4 bg-gray-700/50 hover:bg-yellow-500/20 border-2 border-gray-600 hover:border-yellow-500 rounded-xl transition-all text-left group"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-yellow-500/30 transition-colors">
                                        <span className="text-2xl">🎯</span>
                                    </div>
                                    <div>
                                        <div className="text-white font-semibold mb-1">一条通路</div>
                                        <div className="text-sm text-gray-400">
                                            使用迷宫算法生成复杂路径，只有唯一解
                                        </div>
                                    </div>
                                </div>
                            </button>

                            <button
                                onClick={() => generateRandomMaze('multiple')}
                                className="w-full p-4 bg-gray-700/50 hover:bg-green-500/20 border-2 border-gray-600 hover:border-green-500 rounded-xl transition-all text-left group"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-green-500/30 transition-colors">
                                        <span className="text-2xl">🌟</span>
                                    </div>
                                    <div>
                                        <div className="text-white font-semibold mb-1">多条通路</div>
                                        <div className="text-sm text-gray-400">
                                            随机生成障碍物，存在多条可选路径
                                        </div>
                                    </div>
                                </div>
                            </button>
                        </div>

                        <button
                            onClick={() => setShowMazeModal(false)}
                            className="w-full mt-6 px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-semibold transition-colors"
                        >
                            取消
                        </button>
                    </motion.div>
                </div>
            )}

            {/* 网格区域 */}
            <div className="max-w-7xl mx-auto px-4 pb-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                >
                    <div className="w-full aspect-[2/1]">
                        <div 
                            className="w-full h-full grid gap-0"
                            style={{
                                gridTemplateColumns: `repeat(${COLS}, 1fr)`,
                                gridTemplateRows: `repeat(${ROWS}, 1fr)`
                            }}
                        >
                            {grid.map((row, rowIdx) => (
                                row.map((node, colIdx) => (
                                    <div
                                        key={`${rowIdx}-${colIdx}`}
                                        className={`border border-gray-700/50 cursor-pointer transition-colors duration-100 ${getNodeColor(node.type)}`}
                                        onClick={() => handleNodeClick(rowIdx, colIdx)}
                                        onMouseDown={() => setIsDrawing(true)}
                                        onMouseUp={() => setIsDrawing(false)}
                                        onMouseEnter={() => handleNodeMouseEnter(rowIdx, colIdx)}
                                    />
                                ))
                            ))}
                        </div>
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


