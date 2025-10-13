'use client'

import { useEffect, useRef, useState } from 'react'
import mermaid from 'mermaid'
import { logger } from '@/app/utils/logger'

/**
 * Mermaid 图表渲染组件
 * 支持在渲染图表和原始代码之间切换
 */
interface MermaidBlockProps {
    /** Mermaid 代码内容 */
    code: string
}

export default function MermaidBlock({ code }: MermaidBlockProps) {
    const [showCode, setShowCode] = useState(false)
    const [copied, setCopied] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)
    const [svgContent, setSvgContent] = useState<string>('')
    const [error, setError] = useState<string>('')

    useEffect(() => {
        // 初始化 Mermaid 配置
        mermaid.initialize({
            startOnLoad: false,
            theme: 'dark',
            themeVariables: {
                primaryColor: '#3b82f6',
                primaryTextColor: '#fff',
                primaryBorderColor: '#60a5fa',
                lineColor: '#94a3b8',
                secondaryColor: '#1e293b',
                tertiaryColor: '#0f172a',
                background: '#1e293b',
                mainBkg: '#1e293b',
                secondBkg: '#0f172a',
                labelBackground: '#334155',
                nodeBorder: '#475569',
                clusterBkg: '#334155',
                clusterBorder: '#64748b',
                defaultLinkColor: '#94a3b8',
                titleColor: '#f1f5f9',
                edgeLabelBackground: '#334155',
                actorBorder: '#60a5fa',
                actorBkg: '#1e293b',
                actorTextColor: '#e2e8f0',
                actorLineColor: '#94a3b8',
                signalColor: '#e2e8f0',
                signalTextColor: '#f1f5f9',
                labelBoxBkgColor: '#334155',
                labelBoxBorderColor: '#64748b',
                labelTextColor: '#f1f5f9',
                loopTextColor: '#f1f5f9',
                noteBorderColor: '#64748b',
                noteBkgColor: '#1e3a5f',
                noteTextColor: '#e2e8f0',
                activationBorderColor: '#60a5fa',
                activationBkgColor: '#1e3a5f',
                sequenceNumberColor: '#1e293b',
                sectionBkgColor: '#1e3a5f',
                altSectionBkgColor: '#334155',
                sectionBkgColor2: '#0f172a',
                taskBorderColor: '#64748b',
                taskBkgColor: '#1e293b',
                taskTextLightColor: '#e2e8f0',
                taskTextColor: '#e2e8f0',
                taskTextDarkColor: '#1e293b',
                taskTextOutsideColor: '#e2e8f0',
                taskTextClickableColor: '#3b82f6',
                activeTaskBorderColor: '#60a5fa',
                activeTaskBkgColor: '#1e3a5f',
                gridColor: '#475569',
                doneTaskBkgColor: '#166534',
                doneTaskBorderColor: '#22c55e',
                critBorderColor: '#dc2626',
                critBkgColor: '#7f1d1d',
                todayLineColor: '#f59e0b',
                git0: '#3b82f6',
                git1: '#10b981',
                git2: '#f59e0b',
                git3: '#ef4444',
                git4: '#8b5cf6',
                git5: '#ec4899',
                git6: '#06b6d4',
                git7: '#84cc16',
            },
            flowchart: {
                useMaxWidth: true,
                htmlLabels: true,
                curve: 'basis'
            },
            sequence: {
                useMaxWidth: true,
                mirrorActors: true,
                bottomMarginAdj: 1
            },
            gantt: {
                useMaxWidth: true,
                leftPadding: 75
            }
        })

        // 渲染 Mermaid 图表
        const renderDiagram = async () => {
            if (!code.trim()) {
                setError('Mermaid 代码不能为空')
                return
            }

            try {
                // 生成唯一ID
                const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`
                
                // 渲染图表
                const { svg } = await mermaid.render(id, code.trim())
                setSvgContent(svg)
                setError('')
            } catch (err) {
                logger.error('Mermaid 渲染错误:', err)
                setError(`图表渲染失败: ${err instanceof Error ? err.message : '未知错误'}`)
            }
        }

        renderDiagram()
    }, [code])

    // 复制代码到剪贴板
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code)
            setCopied(true)
            setTimeout(() => setCopied(false), 1200)
        } catch (err) {
            logger.error('复制失败:', err)
        }
    }

    // 切换显示模式
    const toggleView = () => {
        setShowCode(!showCode)
    }

    return (
        <div className="relative group my-4 -mx-2 sm:mx-0">
            {/* 控制按钮组 */}
            <div className="absolute right-2 top-2 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                    onClick={toggleView}
                    className="px-2 py-1 text-xs rounded bg-gray-700/70 hover:bg-gray-600 text-gray-200 transition"
                >
                    {showCode ? '查看图表' : '查看代码'}
                </button>
                <button
                    onClick={handleCopy}
                    className="px-2 py-1 text-xs rounded bg-gray-700/70 hover:bg-gray-600 text-gray-200 transition"
                >
                    {copied ? '已复制' : '复制代码'}
                </button>
            </div>

            {/* 内容区域 */}
            {showCode ? (
                /* 显示原始代码 */
                <pre className="bg-gray-900 rounded-lg p-3 sm:p-4 overflow-x-auto border border-gray-700 text-xs sm:text-sm">
                    <code className="language-mermaid text-gray-300">
                        {code}
                    </code>
                </pre>
            ) : (
                /* 显示渲染的图表 */
                <div 
                    ref={containerRef}
                    className="bg-gray-900 rounded-lg p-4 sm:p-6 overflow-x-auto border border-gray-700"
                >
                    {error ? (
                        <div className="text-red-400 text-sm">
                            <p className="font-semibold mb-2">渲染错误</p>
                            <p>{error}</p>
                            <p className="mt-2 text-gray-400">请点击&ldquo;查看代码&rdquo;检查 Mermaid 语法</p>
                        </div>
                    ) : (
                        <div 
                            className="mermaid-diagram flex justify-center items-center"
                            dangerouslySetInnerHTML={{ __html: svgContent }}
                        />
                    )}
                </div>
            )}
        </div>
    )
}

