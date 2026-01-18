'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Play, RotateCcw, Plus } from 'lucide-react'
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
    // 遍历速度
    const [speed, setSpeed] = useState(500)

    // 初始化示例树
    useEffect(() => {
        generateSampleTree()
    }, [])

    // 生成示例树
    const generateSampleTree = () => {
        const values = [50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45]
        const newRoot = new TreeNode(values[0])
        
        for (let i = 1; i < values.length; i++) {
            insertNode(newRoot, values[i])
        }
        
        calculatePositions(newRoot, 400, 50, 150)
        setRoot(newRoot)
        setTraversalResult([])
        setCurrentNode(null)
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

    // 计算节点位置
    const calculatePositions = (
        node: TreeNode | null,
        x: number,
        y: number,
        offset: number
    ) => {
        if (node === null) return

        node.x = x
        node.y = y

        if (node.left) {
            calculatePositions(node.left, x - offset, y + 80, offset * 0.6)
        }
        if (node.right) {
            calculatePositions(node.right, x + offset, y + 80, offset * 0.6)
        }
    }

    // 添加节点
    const addNode = () => {
        const value = parseInt(inputValue)
        if (isNaN(value)) return

        if (root === null) {
            const newRoot = new TreeNode(value)
            calculatePositions(newRoot, 400, 50, 150)
            setRoot(newRoot)
        } else {
            insertNode(root, value)
            calculatePositions(root, 400, 50, 150)
            setRoot({ ...root })
        }

        setInputValue('')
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

        // 绘制连接线
        if (node.left) {
            elements.push(
                <line
                    key={`line-left-${node.value}`}
                    x1={node.x}
                    y1={node.y}
                    x2={node.left.x}
                    y2={node.left.y}
                    stroke="#4b5563"
                    strokeWidth="2"
                />
            )
        }
        if (node.right) {
            elements.push(
                <line
                    key={`line-right-${node.value}`}
                    x1={node.x}
                    y1={node.y}
                    x2={node.right.x}
                    y2={node.right.y}
                    stroke="#4b5563"
                    strokeWidth="2"
                />
            )
        }

        // 递归渲染子节点
        if (node.left) {
            elements.push(...renderTree(node.left))
        }
        if (node.right) {
            elements.push(...renderTree(node.right))
        }

        // 绘制当前节点
        const isCurrentNode = currentNode === node.value
        const isInResult = traversalResult.includes(node.value)

        elements.push(
            <g key={`node-${node.value}`}>
                <circle
                    cx={node.x}
                    cy={node.y}
                    r="25"
                    fill={isCurrentNode ? '#ef4444' : isInResult ? '#10b981' : '#3b82f6'}
                    stroke="#fff"
                    strokeWidth="2"
                    className="transition-all duration-300"
                />
                <text
                    x={node.x}
                    y={node.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#fff"
                    fontSize="16"
                    fontWeight="bold"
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
                <Link href="/lab/code-demos">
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
                            onClick={generateSampleTree}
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
                                onKeyPress={(e) => e.key === 'Enter' && addNode()}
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

                    {/* 速度调整 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            遍历速度: {speed}ms
                        </label>
                        <input
                            type="range"
                            min="100"
                            max="2000"
                            step="100"
                            value={speed}
                            onChange={(e) => setSpeed(Number(e.target.value))}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        />
                    </div>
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
                    <svg width="800" height="500" className="mx-auto">
                        {root && renderTree(root)}
                    </svg>

                    {/* 图例 */}
                    <div className="flex justify-center gap-6 mt-6 text-sm">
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
                    </div>
                </motion.div>
            </div>

            {/* 遍历结果 */}
            {traversalResult.length > 0 && (
                <div className="max-w-6xl mx-auto px-4 pb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                    >
                        <h3 className="text-lg font-semibold text-white mb-4">
                            遍历结果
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
                    </motion.div>
                </div>
            )}
        </div>
    )
}

