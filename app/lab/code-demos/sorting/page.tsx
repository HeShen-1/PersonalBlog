'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Play, Pause, RotateCcw, Zap } from 'lucide-react'
import Link from 'next/link'

/**
 * 排序算法可视化页面
 * 展示冒泡排序、快速排序、归并排序等算法的执行过程
 */
export default function SortingPage() {
    // 数组大小
    const [arraySize, setArraySize] = useState(50)
    // 排序数组
    const [array, setArray] = useState<number[]>([])
    // 当前正在比较的索引
    const [comparing, setComparing] = useState<number[]>([])
    // 已排序的索引
    const [sorted, setSorted] = useState<number[]>([])
    // 是否正在排序
    const [isSorting, setIsSorting] = useState(false)
    // 是否暂停
    const [isPaused, setIsPaused] = useState(false)
    // 排序速度（ms）
    const [speed, setSpeed] = useState(50)
    // 选中的算法
    const [algorithm, setAlgorithm] = useState<'bubble' | 'quick' | 'merge' | 'insertion'>('bubble')
    
    const pauseRef = useRef(false)
    const sortingRef = useRef(false)

    // 生成随机数组
    const generateArray = () => {
        const newArray = Array.from({ length: arraySize }, () => 
            Math.floor(Math.random() * 400) + 10
        )
        setArray(newArray)
        setComparing([])
        setSorted([])
        setIsSorting(false)
        setIsPaused(false)
        pauseRef.current = false
        sortingRef.current = false
    }

    // 初始化数组
    useEffect(() => {
        generateArray()
    }, [arraySize])

    // 延迟函数
    const sleep = (ms: number) => {
        return new Promise(resolve => {
            const checkPause = () => {
                if (!pauseRef.current) {
                    resolve(true)
                } else {
                    setTimeout(checkPause, 100)
                }
            }
            setTimeout(checkPause, ms)
        })
    }

    // 冒泡排序
    const bubbleSort = async () => {
        const arr = [...array]
        const n = arr.length
        
        for (let i = 0; i < n - 1; i++) {
            if (!sortingRef.current) return
            
            for (let j = 0; j < n - i - 1; j++) {
                if (!sortingRef.current) return
                
                setComparing([j, j + 1])
                await sleep(speed)
                
                const current = arr[j]
                const next = arr[j + 1]
                if (current !== undefined && next !== undefined && current > next) {
                    [arr[j], arr[j + 1]] = [next, current]
                    setArray([...arr])
                }
            }
            setSorted(prev => [...prev, n - i - 1])
        }
        setSorted(prev => [...prev, 0])
        setComparing([])
        setIsSorting(false)
        sortingRef.current = false
    }

    // 快速排序
    const quickSort = async () => {
        const arr = [...array]
        
        const partition = async (low: number, high: number): Promise<number> => {
            const pivot = arr[high]
            if (pivot === undefined) return -1
            
            let i = low - 1
            
            for (let j = low; j < high; j++) {
                if (!sortingRef.current) return -1
                
                setComparing([j, high])
                await sleep(speed)
                
                const current = arr[j]
                if (current !== undefined && current < pivot) {
                    i++
                    const temp = arr[i]
                    if (temp !== undefined) {
                        [arr[i], arr[j]] = [current, temp]
                        setArray([...arr])
                    }
                }
            }
            
            const temp = arr[i + 1]
            if (temp !== undefined) {
                [arr[i + 1], arr[high]] = [pivot, temp]
                setArray([...arr])
            }
            setSorted(prev => [...prev, i + 1])
            
            return i + 1
        }
        
        const quickSortHelper = async (low: number, high: number) => {
            if (low < high && sortingRef.current) {
                const pi = await partition(low, high)
                if (pi === -1) return
                
                await quickSortHelper(low, pi - 1)
                await quickSortHelper(pi + 1, high)
            }
        }
        
        await quickSortHelper(0, arr.length - 1)
        setSorted(Array.from({ length: arr.length }, (_, i) => i))
        setComparing([])
        setIsSorting(false)
        sortingRef.current = false
    }

    // 归并排序
    const mergeSort = async () => {
        const arr = [...array]
        
        const merge = async (left: number, mid: number, right: number) => {
            const leftArr = arr.slice(left, mid + 1)
            const rightArr = arr.slice(mid + 1, right + 1)
            
            let i = 0, j = 0, k = left
            
            while (i < leftArr.length && j < rightArr.length) {
                if (!sortingRef.current) return
                
                setComparing([left + i, mid + 1 + j])
                await sleep(speed)
                
                const leftVal = leftArr[i]
                const rightVal = rightArr[j]
                
                if (leftVal !== undefined && rightVal !== undefined) {
                    if (leftVal <= rightVal) {
                        arr[k] = leftVal
                        i++
                    } else {
                        arr[k] = rightVal
                        j++
                    }
                    setArray([...arr])
                    k++
                }
            }
            
            while (i < leftArr.length) {
                const leftVal = leftArr[i]
                if (leftVal !== undefined) {
                    arr[k] = leftVal
                    setArray([...arr])
                }
                i++
                k++
            }
            
            while (j < rightArr.length) {
                const rightVal = rightArr[j]
                if (rightVal !== undefined) {
                    arr[k] = rightVal
                    setArray([...arr])
                }
                j++
                k++
            }
        }
        
        const mergeSortHelper = async (left: number, right: number) => {
            if (left < right && sortingRef.current) {
                const mid = Math.floor((left + right) / 2)
                await mergeSortHelper(left, mid)
                await mergeSortHelper(mid + 1, right)
                await merge(left, mid, right)
            }
        }
        
        await mergeSortHelper(0, arr.length - 1)
        setSorted(Array.from({ length: arr.length }, (_, i) => i))
        setComparing([])
        setIsSorting(false)
        sortingRef.current = false
    }

    // 插入排序
    const insertionSort = async () => {
        const arr = [...array]
        const n = arr.length
        
        for (let i = 1; i < n; i++) {
            if (!sortingRef.current) return
            
            const key = arr[i]
            if (key === undefined) continue
            
            let j = i - 1
            
            setComparing([i])
            await sleep(speed)
            
            while (j >= 0) {
                const current = arr[j]
                if (current === undefined || current <= key) break
                
                if (!sortingRef.current) return
                
                setComparing([j, j + 1])
                await sleep(speed)
                
                arr[j + 1] = current
                setArray([...arr])
                j--
            }
            
            arr[j + 1] = key
            setArray([...arr])
            setSorted(prev => [...prev, i])
        }
        
        setSorted(Array.from({ length: arr.length }, (_, i) => i))
        setComparing([])
        setIsSorting(false)
        sortingRef.current = false
    }

    // 开始排序
    const startSort = () => {
        if (isSorting) {
            pauseRef.current = !pauseRef.current
            setIsPaused(!isPaused)
            return
        }
        
        setIsSorting(true)
        sortingRef.current = true
        pauseRef.current = false
        setComparing([])
        setSorted([])
        
        switch (algorithm) {
            case 'bubble':
                bubbleSort()
                break
            case 'quick':
                quickSort()
                break
            case 'merge':
                mergeSort()
                break
            case 'insertion':
                insertionSort()
                break
        }
    }

    // 停止排序
    const stopSort = () => {
        sortingRef.current = false
        pauseRef.current = false
        setIsSorting(false)
        setIsPaused(false)
        setComparing([])
    }

    // 算法信息
    const algorithmInfo = {
        bubble: {
            name: '冒泡排序',
            time: 'O(n²)',
            space: 'O(1)',
            description: '重复遍历数组，比较相邻元素并交换位置'
        },
        quick: {
            name: '快速排序',
            time: 'O(n log n)',
            space: 'O(log n)',
            description: '选择基准元素，将数组分为两部分递归排序'
        },
        merge: {
            name: '归并排序',
            time: 'O(n log n)',
            space: 'O(n)',
            description: '将数组分成两半，递归排序后合并'
        },
        insertion: {
            name: '插入排序',
            time: 'O(n²)',
            space: 'O(1)',
            description: '构建有序序列，将未排序元素插入到已排序序列中'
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
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm text-white rounded-lg border border-gray-700 hover:border-green-500 transition-colors"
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
                    排序算法可视化
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-gray-400"
                >
                    直观展示各种排序算法的执行过程
                </motion.p>
            </div>

            {/* 控制面板 */}
            <div className="max-w-6xl mx-auto px-4 mb-8">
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
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {(Object.keys(algorithmInfo) as Array<keyof typeof algorithmInfo>).map((algo) => (
                                <button
                                    key={algo}
                                    onClick={() => !isSorting && setAlgorithm(algo)}
                                    disabled={isSorting}
                                    className={`p-4 rounded-xl border-2 transition-all ${
                                        algorithm === algo
                                            ? 'border-green-500 bg-green-500/20'
                                            : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                                    } ${isSorting ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <div className="text-white font-semibold mb-1">
                                        {algorithmInfo[algo].name}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        时间: {algorithmInfo[algo].time}
                                    </div>
                                </button>
                            ))}
                        </div>
                        <p className="text-sm text-gray-400 mt-3">
                            {algorithmInfo[algorithm].description}
                        </p>
                    </div>

                    {/* 控制按钮 */}
                    <div className="flex flex-wrap gap-3 mb-6">
                        <button
                            onClick={startSort}
                            className="flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold transition-colors"
                        >
                            {isSorting ? (
                                isPaused ? (
                                    <>
                                        <Play className="w-5 h-5" />
                                        继续
                                    </>
                                ) : (
                                    <>
                                        <Pause className="w-5 h-5" />
                                        暂停
                                    </>
                                )
                            ) : (
                                <>
                                    <Play className="w-5 h-5" />
                                    开始排序
                                </>
                            )}
                        </button>
                        
                        <button
                            onClick={stopSort}
                            disabled={!isSorting}
                            className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            停止
                        </button>
                        
                        <button
                            onClick={generateArray}
                            disabled={isSorting}
                            className="flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <RotateCcw className="w-5 h-5" />
                            重新生成
                        </button>
                    </div>

                    {/* 参数调整 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* 数组大小 */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                数组大小: {arraySize}
                            </label>
                            <input
                                type="range"
                                min="10"
                                max="100"
                                value={arraySize}
                                onChange={(e) => !isSorting && setArraySize(Number(e.target.value))}
                                disabled={isSorting}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                            />
                        </div>

                        {/* 排序速度 */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                                <Zap className="w-4 h-4" />
                                速度: {speed}ms
                            </label>
                            <input
                                type="range"
                                min="1"
                                max="200"
                                value={speed}
                                onChange={(e) => setSpeed(Number(e.target.value))}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                            />
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* 可视化区域 */}
            <div className="max-w-6xl mx-auto px-4 pb-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
                >
                    <div className="flex items-end justify-center gap-1 h-96">
                        {array.map((value, idx) => (
                            <div
                                key={idx}
                                className="flex-1 transition-all duration-100"
                                style={{
                                    height: `${(value / 410) * 100}%`,
                                    backgroundColor: sorted.includes(idx)
                                        ? '#10b981'
                                        : comparing.includes(idx)
                                        ? '#ef4444'
                                        : '#3b82f6',
                                    minWidth: '2px'
                                }}
                            />
                        ))}
                    </div>

                    {/* 图例 */}
                    <div className="flex justify-center gap-6 mt-6 text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-blue-500 rounded" />
                            <span className="text-gray-300">未排序</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-red-500 rounded" />
                            <span className="text-gray-300">正在比较</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-green-500 rounded" />
                            <span className="text-gray-300">已排序</span>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}

