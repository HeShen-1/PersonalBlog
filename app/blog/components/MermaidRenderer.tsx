'use client'

import { useEffect } from 'react'
import { logger } from '../../utils/logger'

/**
 * Mermaid 渲染器
 * 构建期产出的 HTML 里,mermaid 图仍是普通的 <pre><code class="language-mermaid">。
 * 只有包含 mermaid 的文章才会挂载这个组件,按需动态加载 mermaid 本体。
 */
export default function MermaidRenderer() {
    useEffect(() => {
        let disposed = false

        const render = async () => {
            const blocks = Array.from(document.querySelectorAll('pre > code.language-mermaid'))
            if (blocks.length === 0) return

            const mermaid = (await import('mermaid')).default
            if (disposed) return

            mermaid.initialize({
                startOnLoad: false,
                theme: 'dark',
                securityLevel: 'strict',
                fontFamily: 'inherit',
            })

            for (let index = 0; index < blocks.length; index += 1) {
                const code = blocks[index]
                if (!code) continue
                const pre = code.parentElement
                if (!pre) continue
                const source = code.textContent ?? ''
                try {
                    const { svg } = await mermaid.render(`mermaid-${index}-${Date.now()}`, source)
                    const figure = document.createElement('div')
                    figure.className = 'mermaid-figure'
                    figure.innerHTML = svg
                    pre.replaceWith(figure)
                } catch (error) {
                    logger.error('Mermaid 渲染失败:', error)
                }
            }
        }

        void render()
        return () => {
            disposed = true
        }
    }, [])

    return null
}
