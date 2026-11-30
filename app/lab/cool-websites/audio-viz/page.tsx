'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Play, Pause, Upload } from 'lucide-react'
import Link from 'next/link'

/**
 * 音频可视化
 * 实时音频频谱可视化
 */
export default function AudioVisualizerPage() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const audioContextRef = useRef<AudioContext | null>(null)
    const analyserRef = useRef<AnalyserNode | null>(null)
    const sourceRef = useRef<MediaElementAudioSourceNode | null>(null)
    const audioRef = useRef<HTMLAudioElement | null>(null)
    const animationRef = useRef<number | null>(null)

    const [isPlaying, setIsPlaying] = useState(false)
    const [hasAudio, setHasAudio] = useState(false)

    useEffect(() => {
        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current)
            }
        }
    }, [])

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const url = URL.createObjectURL(file)
        if (audioRef.current) {
            audioRef.current.src = url
            setHasAudio(true)
            setupAudio()
        }
    }

    const setupAudio = () => {
        if (!audioRef.current || !canvasRef.current) return

        const audioContext = new AudioContext()
        const analyser = audioContext.createAnalyser()
        analyser.fftSize = 256

        const source = audioContext.createMediaElementSource(audioRef.current)
        source.connect(analyser)
        analyser.connect(audioContext.destination)

        audioContextRef.current = audioContext
        analyserRef.current = analyser
        sourceRef.current = source
    }

    const togglePlay = () => {
        if (!audioRef.current) return

        if (isPlaying) {
            audioRef.current.pause()
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current)
            }
        } else {
            audioRef.current.play()
            visualize()
        }
        setIsPlaying(!isPlaying)
    }

    const visualize = () => {
        if (!analyserRef.current || !canvasRef.current) return

        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const analyser = analyserRef.current
        const bufferLength = analyser.frequencyBinCount
        const dataArray = new Uint8Array(bufferLength)

        const draw = () => {
            animationRef.current = requestAnimationFrame(draw)

            analyser.getByteFrequencyData(dataArray)

            ctx.fillStyle = 'rgb(0, 0, 0)'
            ctx.fillRect(0, 0, canvas.width, canvas.height)

            const barWidth = (canvas.width / bufferLength) * 2.5
            let barHeight
            let x = 0

            for (let i = 0; i < bufferLength; i++) {
                const dataValue = dataArray[i]
                if (dataValue !== undefined) {
                    barHeight = (dataValue / 255) * canvas.height

                    const r = barHeight + 25 * (i / bufferLength)
                    const g = 250 * (i / bufferLength)
                    const b = 50

                    ctx.fillStyle = `rgb(${r},${g},${b})`
                    ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight)
                }

                x += barWidth + 1
            }
        }

        draw()
    }

    return (
        <div className="relative w-full min-h-screen bg-black overflow-hidden">
            {/* 返回按钮 */}
            <div className="absolute top-20 left-8 z-20">
                <Link href="/lab/cool-websites" prefetch={false}>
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

            {/* 内容 */}
            <div className="flex flex-col items-center justify-center min-h-screen p-8">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl font-bold text-white mb-8"
                >
                    音频可视化
                </motion.h1>

                {/* Canvas */}
                <canvas
                    ref={canvasRef}
                    width={800}
                    height={400}
                    className="border-2 border-purple-500 rounded-lg mb-8 max-w-full"
                />

                {/* 控制面板 */}
                <div className="flex flex-col items-center gap-4">
                    {!hasAudio ? (
                        <label className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg cursor-pointer transition-colors">
                            <Upload className="w-5 h-5" />
                            <span>上传音频文件</span>
                            <input
                                type="file"
                                accept="audio/*"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                        </label>
                    ) : (
                        <button
                            onClick={togglePlay}
                            className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                        >
                            {isPlaying ? (
                                <>
                                    <Pause className="w-5 h-5" />
                                    <span>暂停</span>
                                </>
                            ) : (
                                <>
                                    <Play className="w-5 h-5" />
                                    <span>播放</span>
                                </>
                            )}
                        </button>
                    )}

                    <p className="text-gray-400 text-sm">
                        {hasAudio ? '点击播放按钮开始可视化' : '上传音频文件开始'}
                    </p>
                </div>

                {/* 隐藏的音频元素 */}
                <audio ref={audioRef} className="hidden" />
            </div>
        </div>
    )
}

