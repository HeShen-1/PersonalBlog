'use client'

import { useEffect } from 'react'

/**
 * 从 <code class="hljs language-typescript"> 中提取语言名
 */
function detectLanguage(code: HTMLElement): string | null {
    for (const cls of Array.from(code.classList)) {
        if (cls.startsWith('language-') && cls !== 'language-mermaid') {
            return cls.slice('language-'.length)
        }
    }
    return null
}

async function copyText(text: string): Promise<boolean> {
    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text)
            return true
        }
    } catch {
        // 降级到 execCommand
    }

    try {
        const textarea = document.createElement('textarea')
        textarea.value = text
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        const ok = document.execCommand('copy')
        document.body.removeChild(textarea)
        return ok
    } catch {
        return false
    }
}

/**
 * 文章代码块增强:顶栏展示语言名 + 一键复制按钮。
 * 放在独立容器 .code-block-wrap 中,横向滚动代码时按钮不会被滚走。
 */
export default function CodeBlockCopy() {
    useEffect(() => {
        const blocks = Array.from(document.querySelectorAll<HTMLPreElement>('.article-body pre'))

        for (const pre of blocks) {
            if (pre.dataset.codeEnhanced === '1') continue
            const code = pre.querySelector<HTMLElement>('code')
            if (!code || code.classList.contains('language-mermaid')) continue
            if (!pre.parentElement) continue

            pre.dataset.codeEnhanced = '1'

            const wrap = document.createElement('div')
            wrap.className = 'code-block-wrap'

            const header = document.createElement('div')
            header.className = 'code-block-header'

            const lang = document.createElement('span')
            lang.className = 'code-block-lang'
            lang.textContent = detectLanguage(code) ?? 'code'

            const button = document.createElement('button')
            button.type = 'button'
            button.className = 'code-block-copy'
            button.textContent = '复制'
            button.setAttribute('aria-label', '复制代码')

            let timer: number | undefined
            button.addEventListener('click', () => {
                const raw = code.textContent ?? ''
                void copyText(raw).then((ok) => {
                    if (!ok) {
                        button.textContent = '复制失败'
                        return
                    }
                    button.textContent = '已复制'
                    button.dataset.copied = 'true'
                    if (timer !== undefined) window.clearTimeout(timer)
                    timer = window.setTimeout(() => {
                        button.textContent = '复制'
                        delete button.dataset.copied
                    }, 1800)
                })
            })

            header.appendChild(lang)
            header.appendChild(button)

            pre.parentElement.insertBefore(wrap, pre)
            wrap.appendChild(header)
            wrap.appendChild(pre)
        }
    }, [])

    return null
}
