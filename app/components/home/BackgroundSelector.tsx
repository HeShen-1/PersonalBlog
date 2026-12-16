'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'
import Image from 'next/image'
import { BackgroundImage } from '../../types/profile'
import { BLUR_LEVELS } from '../../data/constants'

interface BackgroundSelectorProps {
    backgroundImages: BackgroundImage[]
    currentBg: string
    setCurrentBg: (bg: string) => void
    backgroundBlur: number
    setBackgroundBlur: (blur: number) => void
    onClose: () => void
}

/**
 * 背景选择器组件
 * 支持选择风景壁纸、调节模糊等级,以及再次点击按钮 / 点击空白处 / 按 Esc 收起
 */
export default function BackgroundSelector({
    backgroundImages,
    currentBg,
    setCurrentBg,
    backgroundBlur,
    setBackgroundBlur,
    onClose
}: BackgroundSelectorProps) {
    const panelRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        const onPointerDown = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null
            if (!target) return
            // 点击顶部触发按钮时交给按钮自己的 toggle 逻辑处理,避免先关再开
            if (target.closest('[data-bg-toggle="true"]')) return
            if (panelRef.current && !panelRef.current.contains(target)) {
                onClose()
            }
        }
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose()
        }
        document.addEventListener('mousedown', onPointerDown)
        document.addEventListener('keydown', onKeyDown)
        return () => {
            document.removeEventListener('mousedown', onPointerDown)
            document.removeEventListener('keydown', onKeyDown)
        }
    }, [onClose])

    return (
        <motion.div
            ref={panelRef}
            initial={{ opacity: 0, scale: 0.92, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="glass-strong fixed top-20 right-4 z-50 p-4 sm:right-8 lg:right-12"
        >
            <div className="mb-4">
                <h4 className="mb-2 text-sm font-medium text-white">背景图片</h4>
                <div className="grid w-48 grid-cols-2 gap-2">
                    {backgroundImages.map((bg) => (
                        <button
                            key={bg.name}
                            type="button"
                            onClick={() => setCurrentBg(bg.name)}
                            className={`relative h-16 overflow-hidden rounded-lg border-2 transition-all duration-300 ${currentBg === bg.name
                                ? 'border-emerald-300/70 ring-2 ring-emerald-300/30'
                                : 'border-white/20 hover:border-white/40'
                                }`}
                        >
                            <Image
                                src={bg.name}
                                alt={bg.label}
                                width={192}
                                height={64}
                                className="h-full w-full object-cover"
                                unoptimized
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                <span className="text-xs font-medium text-white">{bg.label}</span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            <div className="border-t border-white/10 pt-4">
                <h4 className="mb-2 flex items-center text-sm font-medium text-white">
                    <Zap size={14} className="mr-2" />
                    模糊程度
                </h4>
                <div className="grid grid-cols-2 gap-2">
                    {BLUR_LEVELS.map((level) => (
                        <button
                            key={level.level}
                            type="button"
                            onClick={() => setBackgroundBlur(level.level)}
                            className={`rounded-lg px-3 py-2 text-xs font-medium transition-all duration-200 ${backgroundBlur === level.level
                                ? 'border border-emerald-400/35 bg-emerald-400/20 text-emerald-200'
                                : 'bg-white/10 text-white/70 hover:bg-white/20'
                                }`}
                        >
                            {level.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-4 border-t border-white/10 pt-4">
                <button
                    type="button"
                    onClick={onClose}
                    className="w-full rounded-lg bg-white/10 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20"
                >
                    完成
                </button>
            </div>
        </motion.div>
    )
}
