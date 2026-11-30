'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Play, RotateCcw, Plus, Trash2, Edit2, X } from 'lucide-react'
import Link from 'next/link'

/**
 * 二叉树节点类
 */
class TreeNode {
    value: number
    left: TreeNode | null = null
    right: TreeNode | null = null
    x: number = 0
    y: number = 0

    constructor(value: number) {
        this.value = value
    }
}

/**
 * 二叉树遍历可视化页面
 * 展示前序、中序、后序遍历过程
 */
export default function BinaryTreePage() {
    // 树的根节点
    const [root, setRoot] = useState<TreeNode | null>(null)
    // 当前访问的节点
    const [currentNode, setCurrentNode] = useState<number | null>(null)
    // 遍历结果
    const [traversalResult, setTraversalResult] = useState<number[]>([])
    // 是否正在遍历
    const [isTraversing, setIsTraversing] = useState(false)
    // 遍历类型
    const [traversalType, setTraversalType] = useState<'preorder' | 'inorder' | 'postorder'>('inorder')
    // 输入值
    const [inputValue, setInputValue] = useState('')
    // 遍历速度固定为1000ms
    const speed = 1000
    // 选中的节点（用于删除或编辑）
    const [selectedNode, setSelectedNode] = useState<number | null>(null)
    // 编辑节点对话框
    const [editingNode, setEditingNode] = useState<number | null>(null)
    const [editValue, setEditValue] = useState('')
    // 生成树配置对话框
    const [showGenerateDialog, setShowGenerateDialog] = useState(false)
    const [generateConfig, setGenerateConfig] = useState({
        type: 'random' as 'random' | 'balanced' | 'complete' | 'custom',
        nodeCount: 10,
        customValues: ''
    })
    // SVG容器尺寸（动态调整）
    const [svgSize, setSvgSize] = useState({ width: 1200, height: 600 })

    // 初始化示例树
    useEffect(() => {
        generateDefaultTree()
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // 生成默认示例树
    const generateDefaultTree = () => {
        const values = [50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45]
        const newRoot = new TreeNode(values[0]!)
        
        for (let i = 1; i < values.length; i++) {
            insertNode(newRoot, values[i]!)
        }
        
        updateTreeLayout(newRoot)
        setRoot(newRoot)
        setTraversalResult([])
        setCurrentNode(null)
        setSelectedNode(null)
    }

    // 生成随机树
    const generateRandomTree = (count: number) => {
        const values = new Set<number>()
        while (values.size < count) {
            values.add(Math.floor(Math.random() * 100) + 1)
        }
        const valuesArray = Array.from(values)
        // 确保数组不为空
        if (valuesArray.length === 0) return
        
        // Set 转换的数组第一个元素不会是 undefined
        const newRoot = new TreeNode(valuesArray[0]!)
        
        for (let i = 1; i < valuesArray.length; i++) {
            insertNode(newRoot, valuesArray[i]!)
        }
        
        updateTreeLayout(newRoot)
        setRoot(newRoot)
        setTraversalResult([])
        setCurrentNode(null)
        setSelectedNode(null)
    }

    // 生成平衡树
    const generateBalancedTree = (values: number[]) => {
        if (values.length === 0) return
        
        const sortedValues = [...values].sort((a, b) => a - b)
        
        const buildBalanced = (arr: number[], start: number, end: number): TreeNode | null => {
            if (start > end) return null
            
            const mid = Math.floor((start + end) / 2)
            const node = new TreeNode(arr[mid]!)
            node.left = buildBalanced(arr, start, mid - 1)
            node.right = buildBalanced(arr, mid + 1, end)
            return node
        }
        
        const newRoot = buildBalanced(sortedValues, 0, sortedValues.length - 1)
        if (newRoot) {
            updateTreeLayout(newRoot)
            setRoot(newRoot)
            setTraversalResult([])
            setCurrentNode(null)
            setSelectedNode(null)
        }
    }

    // 生成完全二叉树
    const generateCompleteTree = (count: number) => {
        if (count === 0) return
        
        const values = Array.from({ length: count }, (_, i) => (i + 1) * 10)
        const nodes: TreeNode[] = values.map(v => new TreeNode(v))
        
        for (let i = 0; i < count; i++) {
            const leftIndex = 2 * i + 1
            const rightIndex = 2 * i + 2
            const currentNode = nodes[i]
            
            // 类型检查：确保节点存在
            if (!currentNode) continue
            
            if (leftIndex < count) {
                const leftNode = nodes[leftIndex]
                if (leftNode) {
                    currentNode.left = leftNode
                }
            }
            if (rightIndex < count) {
                const rightNode = nodes[rightIndex]
                if (rightNode) {
                    currentNode.right = rightNode
                }
            }
        }
        
        const newRoot = nodes[0]
        if (newRoot) {
            updateTreeLayout(newRoot)
            setRoot(newRoot)
            setTraversalResult([])
            setCurrentNode(null)
            setSelectedNode(null)
        }
    }

    // 处理生成树的确认
    const handleGenerateConfirm = () => {
        switch (generateConfig.type) {
            case 'random':
                generateRandomTree(generateConfig.nodeCount)
                break
            case 'balanced':
                const randomValues = Array.from({ length: generateConfig.nodeCount }, () => 
                    Math.floor(Math.random() * 100) + 1
                )
                generateBalancedTree(randomValues)
                break
            case 'complete':
                generateCompleteTree(generateConfig.nodeCount)
                break
            case 'custom':
                const customValues = generateConfig.customValues
                    .split(',')
                    .map(v => parseInt(v.trim()))
                    .filter(v => !isNaN(v))
                if (customValues.length > 0) {
                    const firstValue = customValues[0]
                    if (firstValue !== undefined) {
                        const newRoot = new TreeNode(firstValue)
                        for (let i = 1; i < customValues.length; i++) {
                            const value = customValues[i]
                            if (value !== undefined) {
                                insertNode(newRoot, value)
                            }
                        }
                        updateTreeLayout(newRoot)
                        setRoot(newRoot)
                        setTraversalResult([])
                        setCurrentNode(null)
                        setSelectedNode(null)
                    }
                }
                break
        }
        setShowGenerateDialog(false)
    }

    // 插入节点
    const insertNode = (node: TreeNode, value: number) => {
        if (value < node.value) {
            if (node.left === null) {
                node.left = new TreeNode(value)
            } else {
                insertNode(node.left, value)
            }
        } else {
            if (node.right === null) {
                node.right = new TreeNode(value)
            } else {
                insertNode(node.right, value)
            }
        }
    }

    // 计算树的深度
    const getTreeDepth = (node: TreeNode | null): number => {
        if (node === null) return 0
        return 1 + Math.max(getTreeDepth(node.left), getTreeDepth(node.right))
    }

    // 更新树的布局（动态调整容器大小和节点位置）
    const updateTreeLayout = (node: TreeNode | null) => {
        if (!node) return
        
        const depth = getTreeDepth(node)
        const nodeRadius = 30 // 节点半径
        const minSpacing = nodeRadius * 3 // 最小间距为节点直径的1.5倍（30 * 3 = 90）
        const verticalSpacing = 100 // 垂直间距
        
        // 计算最底层需要的宽度
        // 最底层最多有 2^(depth-1) 个节点
        const bottomLevelNodes = Math.pow(2, depth - 1)
        const requiredWidth = bottomLevelNodes * minSpacing
        
        // 添加左右边距
        const horizontalPadding = 100
        const totalWidth = requiredWidth + horizontalPadding * 2
        
        // 计算高度
        const totalHeight = depth * verticalSpacing + 100
        
        // 设置SVG容器尺寸
        setSvgSize({ 
            width: Math.max(1152, totalWidth), // 至少保持原有宽度
            height: Math.max(600, totalHeight) 
        })
        
        // 计算根节点位置（居中）
        const centerX = Math.max(1152, totalWidth) / 2
        const startY = 60
        
        // 初始偏移量：确保最底层节点之间有足够间距
        // 使用 (bottomLevelNodes * minSpacing) / 2 作为初始偏移
        const initialOffset = requiredWidth / 2
        
        calculatePositions(node, centerX, startY, initialOffset, depth)
    }

    // 计算节点位置（改进的算法，确保节点不重叠）
    const calculatePositions = (
        node: TreeNode | null,
        x: number,
        y: number,
        offset: number,
        remainingDepth: number
    ) => {
        if (node === null) return

        node.x = x
        node.y = y

        // 动态计算缩减系数
        // 当剩余深度较大时，使用较大的缩减系数以保持间距
        // 确保每层的间距至少是上一层的 0.5 倍
        const reductionFactor = 0.5
        const nextOffset = offset * reductionFactor
        
        if (node.left) {
            calculatePositions(node.left, x - nextOffset, y + 100, nextOffset, remainingDepth - 1)
        }
        if (node.right) {
            calculatePositions(node.right, x + nextOffset, y + 100, nextOffset, remainingDepth - 1)
        }
    }

    // 添加节点
    const addNode = () => {
        const value = parseInt(inputValue)
        if (isNaN(value)) return

        if (root === null) {
            const newRoot = new TreeNode(value)
            updateTreeLayout(newRoot)
            setRoot(newRoot)
        } else {
            insertNode(root, value)
            updateTreeLayout(root)
            setRoot({ ...root })
        }

        setInputValue('')
    }

    // 删除节点
    const deleteNode = (value: number) => {
        if (!root || value === root.value) {
            // 根节点不可删除
            return
        }

        const deleteNodeRecursive = (node: TreeNode | null, val: number): TreeNode | null => {
            if (node === null) return null

            if (val < node.value) {
                node.left = deleteNodeRecursive(node.left, val)
            } else if (val > node.value) {
                node.right = deleteNodeRecursive(node.right, val)
            } else {
                // 找到要删除的节点
                if (node.left === null) return node.right
                if (node.right === null) return node.left

                // 节点有两个子节点，找到右子树的最小节点
                let minNode = node.right
                while (minNode.left !== null) {
                    minNode = minNode.left
                }
                node.value = minNode.value
                node.right = deleteNodeRecursive(node.right, minNode.value)
            }
            return node
        }

        const newRoot = deleteNodeRecursive(root, value)
        if (newRoot) {
            updateTreeLayout(newRoot)
            setRoot({ ...newRoot })
        }
        setSelectedNode(null)
    }

    // 修改节点值（直接修改，不改变树结构）
    const updateNodeValue = (oldValue: number, newValue: number) => {
        if (!root || isNaN(newValue)) return

        // 找到节点并直接修改其值，不改变树结构
        const findAndUpdate = (node: TreeNode | null, val: number): boolean => {
            if (node === null) return false
            if (node.value === val) {
                node.value = newValue
                return true
            }
            return findAndUpdate(node.left, val) || findAndUpdate(node.right, val)
        }

        if (findAndUpdate(root, oldValue)) {
            updateTreeLayout(root)
            setRoot({ ...root })
        }
        setEditingNode(null)
    }

    // 选择新的根节点（深拷贝整个子树）
    const selectNewRoot = (value: number) => {
        if (!root) return

        // 深拷贝节点及其所有子节点
        const deepCopyNode = (node: TreeNode | null): TreeNode | null => {
            if (node === null) return null
            const newNode = new TreeNode(node.value)
            newNode.left = deepCopyNode(node.left)
            newNode.right = deepCopyNode(node.right)
            return newNode
        }

        // 找到指定值的节点
        const findNode = (node: TreeNode | null, val: number): TreeNode | null => {
            if (node === null) return null
            if (node.value === val) return node
            const leftResult = findNode(node.left, val)
            if (leftResult) return leftResult
            return findNode(node.right, val)
        }

        const foundNode = findNode(root, value)
        if (foundNode) {
            // 深拷贝找到的节点及其子树
            const newRootNode = deepCopyNode(foundNode)
            
            if (newRootNode) {
                // 先清空状态
                setSelectedNode(null)
                setTraversalResult([])
                setCurrentNode(null)
                
                // 计算布局
                updateTreeLayout(newRootNode)
                
                // 设置新的根节点
                setRoot(newRootNode)
            }
        }
    }

    // 延迟函数
    const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

    // 前序遍历
    const preorderTraversal = async (node: TreeNode | null, result: number[]) => {
        if (node === null) return

        setCurrentNode(node.value)
        result.push(node.value)
        setTraversalResult([...result])
        await sleep(speed)

        await preorderTraversal(node.left, result)
        await preorderTraversal(node.right, result)
    }

    // 中序遍历
    const inorderTraversal = async (node: TreeNode | null, result: number[]) => {
        if (node === null) return

        await inorderTraversal(node.left, result)

        setCurrentNode(node.value)
        result.push(node.value)
        setTraversalResult([...result])
        await sleep(speed)

        await inorderTraversal(node.right, result)
    }

    // 后序遍历
    const postorderTraversal = async (node: TreeNode | null, result: number[]) => {
        if (node === null) return

        await postorderTraversal(node.left, result)
        await postorderTraversal(node.right, result)

        setCurrentNode(node.value)
        result.push(node.value)
        setTraversalResult([...result])
        await sleep(speed)
    }

    // 开始遍历
    const startTraversal = async () => {
        if (root === null || isTraversing) return

        setIsTraversing(true)
        setTraversalResult([])
        setCurrentNode(null)

        const result: number[] = []

        switch (traversalType) {
            case 'preorder':
                await preorderTraversal(root, result)
                break
            case 'inorder':
                await inorderTraversal(root, result)
                break
            case 'postorder':
                await postorderTraversal(root, result)
                break
        }

        setCurrentNode(null)
        setIsTraversing(false)
    }

    // 渲染树节点
    const renderTree = (node: TreeNode | null): JSX.Element[] => {
        if (node === null) return []

        const elements: JSX.Element[] = []
        const nodeRadius = 30 // 节点半径

        // 递归渲染子节点（先渲染子节点，这样连接线在节点下方）
        if (node.left) {
            elements.push(...renderTree(node.left))
        }
        if (node.right) {
            elements.push(...renderTree(node.right))
        }

        // 计算连接线的起点和终点（在圆周上）
        const calculateLinePoints = (x1: number, y1: number, x2: number, y2: number) => {
            // 计算两点之间的角度
            const angle = Math.atan2(y2 - y1, x2 - x1)
            
            // 起点：从父节点圆周出发
            const startX = x1 + nodeRadius * Math.cos(angle)
            const startY = y1 + nodeRadius * Math.sin(angle)
            
            // 终点：到子节点圆周
            const endX = x2 - nodeRadius * Math.cos(angle)
            const endY = y2 - nodeRadius * Math.sin(angle)
            
            return { startX, startY, endX, endY }
        }

        // 绘制连接线
        if (node.left) {
            const leftNode = node.left
            if (leftNode) {
                const { startX, startY, endX, endY } = calculateLinePoints(
                    node.x, node.y, leftNode.x, leftNode.y
                )
                elements.push(
                    <line
                        key={`line-left-${node.value}-${node.x}-${node.y}`}
                        x1={startX}
                        y1={startY}
                        x2={endX}
                        y2={endY}
                        stroke="#4b5563"
                        strokeWidth="2"
                    />
                )
            }
        }
        if (node.right) {
            const rightNode = node.right
            if (rightNode) {
                const { startX, startY, endX, endY } = calculateLinePoints(
                    node.x, node.y, rightNode.x, rightNode.y
                )
                elements.push(
                    <line
                        key={`line-right-${node.value}-${node.x}-${node.y}`}
                        x1={startX}
                        y1={startY}
                        x2={endX}
                        y2={endY}
                        stroke="#4b5563"
                        strokeWidth="2"
                    />
                )
            }
        }

        // 绘制当前节点
        const isCurrentNode = currentNode === node.value
        const isInResult = traversalResult.includes(node.value)
        const isSelected = selectedNode === node.value
        const isRoot = root?.value === node.value

        elements.push(
            <g key={`node-${node.value}-${node.x}-${node.y}`}>
                <circle
                    cx={node.x}
                    cy={node.y}
                    r={nodeRadius}
                    fill={isCurrentNode ? '#ef4444' : isInResult ? '#10b981' : isSelected ? '#f59e0b' : '#3b82f6'}
                    stroke={isRoot ? '#fbbf24' : '#fff'}
                    strokeWidth={isRoot ? '4' : '2'}
                    className="transition-all duration-300 cursor-pointer"
                    onClick={() => !isTraversing && setSelectedNode(node.value)}
                />
                <text
                    x={node.x}
                    y={node.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#fff"
                    fontSize="16"
                    fontWeight="bold"
                    className="pointer-events-none"
                >
                    {node.value}
                </text>
            </g>
        )

        return elements
    }

    // 遍历类型信息
    const traversalInfo = {
        preorder: {
            name: '前序遍历',
            description: '根节点 → 左子树 → 右子树',
            order: '根 - 左 - 右'
        },
        inorder: {
            name: '中序遍历',
            description: '左子树 → 根节点 → 右子树',
            order: '左 - 根 - 右'
        },
        postorder: {
            name: '后序遍历',
            description: '左子树 → 右子树 → 根节点',
            order: '左 - 右 - 根'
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
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm text-white rounded-lg border border-gray-700 hover:border-blue-500 transition-colors"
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
                    二叉树遍历可视化
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-gray-400"
                >
                    可视化展示前序、中序、后序遍历过程
                </motion.p>
            </div>

            {/* 控制面板 */}
            <div className="max-w-6xl mx-auto px-4 mb-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                >
                    {/* 遍历类型选择 */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-300 mb-3">
                            选择遍历方式
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {(Object.keys(traversalInfo) as Array<keyof typeof traversalInfo>).map((type) => (
                                <button
                                    key={type}
                                    onClick={() => !isTraversing && setTraversalType(type)}
                                    disabled={isTraversing}
                                    className={`p-4 rounded-xl border-2 transition-all ${
                                        traversalType === type
                                            ? 'border-blue-500 bg-blue-500/20'
                                            : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                                    } ${isTraversing ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <div className="text-white font-semibold mb-1">
                                        {traversalInfo[type].name}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        {traversalInfo[type].order}
                                    </div>
                                </button>
                            ))}
                        </div>
                        <p className="text-sm text-gray-400 mt-3">
                            {traversalInfo[traversalType].description}
                        </p>
                    </div>

                    {/* 控制按钮 */}
                    <div className="flex flex-wrap gap-3 mb-6">
                        <button
                            onClick={startTraversal}
                            disabled={isTraversing || root === null}
                            className="flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Play className="w-5 h-5" />
                            开始遍历
                        </button>

                        <button
                            onClick={() => !isTraversing && setShowGenerateDialog(true)}
                            disabled={isTraversing}
                            className="flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <RotateCcw className="w-5 h-5" />
                            重新生成
                        </button>

                        <div className="flex gap-2">
                            <input
                                type="number"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && !isTraversing && addNode()}
                                placeholder="输入数字"
                                disabled={isTraversing}
                                className="px-4 py-3 bg-gray-700 text-white rounded-xl border border-gray-600 focus:outline-none focus:border-blue-500 disabled:opacity-50"
                            />
                            <button
                                onClick={addNode}
                                disabled={isTraversing || !inputValue}
                                className="flex items-center gap-2 px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Plus className="w-5 h-5" />
                                添加节点
                            </button>
                        </div>
                    </div>

                    {/* 遍历结果显示 */}
                    {traversalResult.length > 0 && (
                        <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-700">
                            <h3 className="text-sm font-medium text-gray-300 mb-2">
                                遍历顺序
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {traversalResult.map((value, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, scale: 0 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold"
                                    >
                                        {value}
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* 可视化区域 */}
            <div className="max-w-6xl mx-auto px-4 pb-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                >
                    {/* 添加水平和垂直滚动，确保树完整显示 */}
                    <div className="w-full overflow-auto" style={{ maxHeight: '70vh' }}>
                        <svg width={svgSize.width} height={svgSize.height} className="mx-auto">
                            {root && renderTree(root)}
                        </svg>
                    </div>

                    {/* 图例和操作提示 */}
                    <div className="flex flex-col gap-4 mt-6">
                        <div className="flex justify-center gap-6 text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-blue-500 rounded-full" />
                                <span className="text-gray-300">未访问</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-red-500 rounded-full" />
                                <span className="text-gray-300">正在访问</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-green-500 rounded-full" />
                                <span className="text-gray-300">已访问</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-amber-500 rounded-full" />
                                <span className="text-gray-300">已选中</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-blue-500 rounded-full border-4 border-yellow-400" />
                                <span className="text-gray-300">根节点</span>
                            </div>
                        </div>
                        
                        {/* 节点操作按钮 */}
                        {selectedNode !== null && !isTraversing && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex justify-center gap-3"
                            >
                                <button
                                    onClick={() => {
                                        setEditingNode(selectedNode)
                                        setEditValue(selectedNode.toString())
                                    }}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors"
                                >
                                    <Edit2 className="w-4 h-4" />
                                    修改节点值
                                </button>
                                
                                {selectedNode !== root?.value && (
                                    <>
                                        <button
                                            onClick={() => deleteNode(selectedNode)}
                                            className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                            删除节点
                                        </button>
                                        
                                        <button
                                            onClick={() => selectNewRoot(selectedNode)}
                                            className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold transition-colors"
                                        >
                                            设为根节点
                                        </button>
                                    </>
                                )}
                                
                                <button
                                    onClick={() => setSelectedNode(null)}
                                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-semibold transition-colors"
                                >
                                    取消选择
                                </button>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* 编辑节点对话框 */}
            <AnimatePresence>
                {editingNode !== null && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
                        onClick={() => setEditingNode(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-gray-800 rounded-2xl p-6 border border-gray-700 max-w-md w-full mx-4"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h3 className="text-xl font-bold text-white mb-4">修改节点值</h3>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    当前值: {editingNode}
                                </label>
                                <input
                                    type="number"
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-700 text-white rounded-xl border border-gray-600 focus:outline-none focus:border-blue-500"
                                    placeholder="输入新的值"
                                    autoFocus
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => {
                                        const newValue = parseInt(editValue)
                                        if (!isNaN(newValue)) {
                                            updateNodeValue(editingNode, newValue)
                                        }
                                    }}
                                    className="flex-1 px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors"
                                >
                                    确认
                                </button>
                                <button
                                    onClick={() => setEditingNode(null)}
                                    className="flex-1 px-4 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-semibold transition-colors"
                                >
                                    取消
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 生成树配置对话框 */}
            <AnimatePresence>
                {showGenerateDialog && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
                        onClick={() => setShowGenerateDialog(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-gray-800 rounded-2xl p-6 border border-gray-700 max-w-lg w-full mx-4"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-bold text-white">生成二叉树</h3>
                                <button
                                    onClick={() => setShowGenerateDialog(false)}
                                    className="text-gray-400 hover:text-white transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                {/* 树类型选择 */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        树的类型
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => setGenerateConfig({ ...generateConfig, type: 'random' })}
                                            className={`p-3 rounded-lg border-2 transition-all ${
                                                generateConfig.type === 'random'
                                                    ? 'border-blue-500 bg-blue-500/20'
                                                    : 'border-gray-700 bg-gray-700/50'
                                            }`}
                                        >
                                            <div className="text-white font-semibold">随机树</div>
                                            <div className="text-xs text-gray-400">随机生成节点</div>
                                        </button>
                                        <button
                                            onClick={() => setGenerateConfig({ ...generateConfig, type: 'balanced' })}
                                            className={`p-3 rounded-lg border-2 transition-all ${
                                                generateConfig.type === 'balanced'
                                                    ? 'border-blue-500 bg-blue-500/20'
                                                    : 'border-gray-700 bg-gray-700/50'
                                            }`}
                                        >
                                            <div className="text-white font-semibold">平衡树</div>
                                            <div className="text-xs text-gray-400">左右子树高度平衡</div>
                                        </button>
                                        <button
                                            onClick={() => setGenerateConfig({ ...generateConfig, type: 'complete' })}
                                            className={`p-3 rounded-lg border-2 transition-all ${
                                                generateConfig.type === 'complete'
                                                    ? 'border-blue-500 bg-blue-500/20'
                                                    : 'border-gray-700 bg-gray-700/50'
                                            }`}
                                        >
                                            <div className="text-white font-semibold">完全二叉树</div>
                                            <div className="text-xs text-gray-400">按层级填充</div>
                                        </button>
                                        <button
                                            onClick={() => setGenerateConfig({ ...generateConfig, type: 'custom' })}
                                            className={`p-3 rounded-lg border-2 transition-all ${
                                                generateConfig.type === 'custom'
                                                    ? 'border-blue-500 bg-blue-500/20'
                                                    : 'border-gray-700 bg-gray-700/50'
                                            }`}
                                        >
                                            <div className="text-white font-semibold">自定义</div>
                                            <div className="text-xs text-gray-400">手动输入节点值</div>
                                        </button>
                                    </div>
                                </div>

                                {/* 节点数量 */}
                                {generateConfig.type !== 'custom' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            节点数量: {generateConfig.nodeCount}
                                        </label>
                                        <input
                                            type="range"
                                            min="3"
                                            max="20"
                                            value={generateConfig.nodeCount}
                                            onChange={(e) => setGenerateConfig({ ...generateConfig, nodeCount: Number(e.target.value) })}
                                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                        />
                                    </div>
                                )}

                                {/* 自定义节点值 */}
                                {generateConfig.type === 'custom' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            节点值（用逗号分隔）
                                        </label>
                                        <input
                                            type="text"
                                            value={generateConfig.customValues}
                                            onChange={(e) => setGenerateConfig({ ...generateConfig, customValues: e.target.value })}
                                            placeholder="例如: 50,30,70,20,40"
                                            className="w-full px-4 py-3 bg-gray-700 text-white rounded-xl border border-gray-600 focus:outline-none focus:border-blue-500"
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={handleGenerateConfirm}
                                    className="flex-1 px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold transition-colors"
                                >
                                    生成
                                </button>
                                <button
                                    onClick={() => setShowGenerateDialog(false)}
                                    className="flex-1 px-4 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-semibold transition-colors"
                                >
                                    取消
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
