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
    // 排序是否完成
    const [isCompleted, setIsCompleted] = useState(false)
    // 排序速度（ms）
    const [speed, setSpeed] = useState(50)
    // 选中的算法
    const [algorithm, setAlgorithm] = useState<'bubble' | 'quick' | 'merge' | 'insertion' | 'selection' | 'heap' | 'radix' | 'shell'>('bubble')
    // 数组大小输入值
    const [arraySizeInput, setArraySizeInput] = useState('50')
    // 速度输入值
    const [speedInput, setSpeedInput] = useState('50')
    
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
        setIsCompleted(false)
        pauseRef.current = false
        sortingRef.current = false
    }

    // 初始化数组
    useEffect(() => {
        generateArray()
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        setIsCompleted(true)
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
        setIsCompleted(true)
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
        setIsCompleted(true)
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
        setIsCompleted(true)
        sortingRef.current = false
    }

    // 选择排序
    const selectionSort = async () => {
        const arr = [...array]
        const n = arr.length
        
        for (let i = 0; i < n - 1; i++) {
            if (!sortingRef.current) return
            
            let minIdx = i
            
            for (let j = i + 1; j < n; j++) {
                if (!sortingRef.current) return
                
                setComparing([minIdx, j])
                await sleep(speed)
                
                const minVal = arr[minIdx]
                const currentVal = arr[j]
                
                if (minVal !== undefined && currentVal !== undefined && currentVal < minVal) {
                    minIdx = j
                }
            }
            
            if (minIdx !== i) {
                const temp = arr[i]
                const minVal = arr[minIdx]
                if (temp !== undefined && minVal !== undefined) {
                    [arr[i], arr[minIdx]] = [minVal, temp]
                    setArray([...arr])
                }
            }
            
            setSorted(prev => [...prev, i])
        }
        
        setSorted(prev => [...prev, n - 1])
        setComparing([])
        setIsSorting(false)
        setIsCompleted(true)
        sortingRef.current = false
    }

    // 堆排序
    const heapSort = async () => {
        const arr = [...array]
        const n = arr.length
        
        // 堆化函数
        const heapify = async (size: number, rootIdx: number) => {
            let largest = rootIdx
            const left = 2 * rootIdx + 1
            const right = 2 * rootIdx + 2
            
            if (left < size) {
                const leftVal = arr[left]
                const largestVal = arr[largest]
                if (leftVal !== undefined && largestVal !== undefined && leftVal > largestVal) {
                    largest = left
                }
            }
            
            if (right < size) {
                const rightVal = arr[right]
                const largestVal = arr[largest]
                if (rightVal !== undefined && largestVal !== undefined && rightVal > largestVal) {
                    largest = right
                }
            }
            
            if (largest !== rootIdx) {
                if (!sortingRef.current) return
                
                setComparing([rootIdx, largest])
                await sleep(speed)
                
                const temp = arr[rootIdx]
                const largestVal = arr[largest]
                if (temp !== undefined && largestVal !== undefined) {
                    [arr[rootIdx], arr[largest]] = [largestVal, temp]
                    setArray([...arr])
                }
                
                await heapify(size, largest)
            }
        }
        
        // 构建最大堆
        for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
            if (!sortingRef.current) return
            await heapify(n, i)
        }
        
        // 逐个提取元素
        for (let i = n - 1; i > 0; i--) {
            if (!sortingRef.current) return
            
            setComparing([0, i])
            await sleep(speed)
            
            const temp = arr[0]
            const lastVal = arr[i]
            if (temp !== undefined && lastVal !== undefined) {
                [arr[0], arr[i]] = [lastVal, temp]
                setArray([...arr])
            }
            
            setSorted(prev => [...prev, i])
            await heapify(i, 0)
        }
        
        setSorted(prev => [...prev, 0])
        setComparing([])
        setIsSorting(false)
        setIsCompleted(true)
        sortingRef.current = false
    }

    // 基数排序
    const radixSort = async () => {
        const arr = [...array]
        const n = arr.length
        
        // 获取最大值
        const max = Math.max(...arr)
        
        // 按位排序
        for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
            if (!sortingRef.current) return
            
            const output = new Array(n).fill(0)
            const count = new Array(10).fill(0)
            
            // 统计每个桶的元素个数
            for (let i = 0; i < n; i++) {
                const val = arr[i]
                if (val !== undefined) {
                    const digit = Math.floor(val / exp) % 10
                    count[digit]++
                }
            }
            
            // 累加计数
            for (let i = 1; i < 10; i++) {
                count[i] += count[i - 1]
            }
            
            // 构建输出数组
            for (let i = n - 1; i >= 0; i--) {
                if (!sortingRef.current) return
                
                const val = arr[i]
                if (val !== undefined) {
                    const digit = Math.floor(val / exp) % 10
                    const pos = count[digit] - 1
                    output[pos] = val
                    count[digit]--
                    
                    setComparing([i])
                    await sleep(speed)
                }
            }
            
            // 复制回原数组
            for (let i = 0; i < n; i++) {
                arr[i] = output[i]
                setArray([...arr])
                await sleep(speed / 2)
            }
        }
        
        setSorted(Array.from({ length: arr.length }, (_, i) => i))
        setComparing([])
        setIsSorting(false)
        setIsCompleted(true)
        sortingRef.current = false
    }

    // 希尔排序
    const shellSort = async () => {
        const arr = [...array]
        const n = arr.length
        
        // 初始间隔为数组长度的一半，每次减半
        for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
            if (!sortingRef.current) return
            
            // 对每个间隔进行插入排序
            for (let i = gap; i < n; i++) {
                if (!sortingRef.current) return
                
                const temp = arr[i]
                if (temp === undefined) continue
                
                let j = i
                
                setComparing([j])
                await sleep(speed)
                
                while (j >= gap) {
                    const gapVal = arr[j - gap]
                    if (gapVal === undefined || gapVal <= temp) break
                    
                    if (!sortingRef.current) return
                    
                    setComparing([j, j - gap])
                    await sleep(speed)
                    
                    arr[j] = gapVal
                    setArray([...arr])
                    j -= gap
                }
                
                arr[j] = temp
                setArray([...arr])
            }
        }
        
        setSorted(Array.from({ length: arr.length }, (_, i) => i))
        setComparing([])
        setIsSorting(false)
        setIsCompleted(true)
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
            case 'selection':
                selectionSort()
                break
            case 'heap':
                heapSort()
                break
            case 'radix':
                radixSort()
                break
            case 'shell':
                shellSort()
                break
        }
    }

    // 停止排序
    const stopSort = () => {
        sortingRef.current = false
        pauseRef.current = false
        setIsSorting(false)
        setIsPaused(false)
        setIsCompleted(true)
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
        },
        selection: {
            name: '选择排序',
            time: 'O(n²)',
            space: 'O(1)',
            description: '每次选择未排序部分的最小元素放到已排序部分末尾'
        },
        heap: {
            name: '堆排序',
            time: 'O(n log n)',
            space: 'O(1)',
            description: '构建最大堆，逐个提取堆顶元素完成排序'
        },
        radix: {
            name: '基数排序',
            time: 'O(d·n)',
            space: 'O(n+k)',
            description: '按位数进行排序，从低位到高位依次排序'
        },
        shell: {
            name: '希尔排序',
            time: 'O(n log n)',
            space: 'O(1)',
            description: '改进的插入排序，通过间隔序列进行多次插入排序'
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
                                    <div className="text-white font-semibold mb-1 text-sm">
                                        {algorithmInfo[algo].name}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        {algorithmInfo[algo].time}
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
                            disabled={isCompleted}
                            className="flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                            <div className="flex gap-3 items-center">
                                <input
                                    type="range"
                                    min="10"
                                    max="200"
                                    value={arraySize}
                                    onChange={(e) => {
                                        if (!isSorting && !isCompleted) {
                                            const value = Number(e.target.value)
                                            setArraySize(value)
                                            setArraySizeInput(String(value))
                                        }
                                    }}
                                    disabled={isSorting || isCompleted}
                                    className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                                <input
                                    type="number"
                                    min="10"
                                    max="200"
                                    value={arraySizeInput}
                                    onChange={(e) => {
                                        if (!isSorting && !isCompleted) {
                                            setArraySizeInput(e.target.value)
                                            const value = Number(e.target.value)
                                            if (value >= 10 && value <= 200) {
                                                setArraySize(value)
                                            }
                                        }
                                    }}
                                    disabled={isSorting || isCompleted}
                                    className="w-20 px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-green-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                            </div>
                        </div>

                        {/* 排序速度 */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                                <Zap className="w-4 h-4" />
                                速度: {speed}ms
                            </label>
                            <div className="flex gap-3 items-center">
                                <input
                                    type="range"
                                    min="1"
                                    max="200"
                                    value={speed}
                                    onChange={(e) => {
                                        if (!isSorting && !isCompleted) {
                                            const value = Number(e.target.value)
                                            setSpeed(value)
                                            setSpeedInput(String(value))
                                        }
                                    }}
                                    disabled={isSorting || isCompleted}
                                    className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                                <input
                                    type="number"
                                    min="1"
                                    max="200"
                                    value={speedInput}
                                    onChange={(e) => {
                                        if (!isSorting && !isCompleted) {
                                            setSpeedInput(e.target.value)
                                            const value = Number(e.target.value)
                                            if (value >= 1 && value <= 200) {
                                                setSpeed(value)
                                            }
                                        }
                                    }}
                                    disabled={isSorting || isCompleted}
                                    className="w-20 px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-green-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                            </div>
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
                    <div className="flex items-end justify-center h-96" style={{ gap: arraySize > 150 ? '0px' : '1px' }}>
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
                                    minWidth: '1px'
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

