/**
 * Markdown 工具函数
 * 用于加载和处理 Markdown 文件
 */

/**
 * 从public目录加载Markdown文件
 * @param filePath 文件路径（相对于public目录）
 * @returns Markdown内容
 */
export async function loadMarkdownFile(filePath: string): Promise<string> {
    try {
        const response = await fetch(filePath)
        if (!response.ok) {
            throw new Error(`加载文件失败: ${response.statusText}`)
        }
        return await response.text()
    } catch (error) {
        console.error('加载Markdown文件出错:', error)
        return '# 文章内容加载失败\n\n抱歉，无法加载文章内容。请稍后再试。'
    }
}

/**
 * 目录项接口
 */
export interface TocItem {
    /** 标题文本 */
    text: string
    /** 标题级别 (1-6) */
    level: number
    /** 锚点ID */
    id: string
    /** 子标题列表 */
    children?: TocItem[]
}

/**
 * 创建一个带去重能力的 slug 生成器
 * 保证同一篇文档内相同标题会生成唯一 ID（如 heading, heading-1, heading-2 ...）
 */
export function createSlugger() {
    const seen = new Map<string, number>()

    const baseSlug = (text: string): string => {
        return text
            .toLowerCase()
            .replace(/[^\u4e00-\u9fa5a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '')
    }

    return {
        slug(text: string): string {
            const base = baseSlug(text)
            const count = seen.get(base) || 0
            seen.set(base, count + 1)
            return count === 0 ? base : `${base}-${count}`
        }
    }
}

/**
 * 生成标题ID的统一函数
 * 确保目录和文章内容中的ID生成逻辑一致
 * @param text 标题文本（可以是字符串或React元素）
 * @param index 标题索引（作为备用ID）
 * @returns 生成的ID
 */
export function generateHeadingId(text: any, index?: number): string {
    // 处理不同类型的输入
    let textContent = ''
    
    if (typeof text === 'string') {
        textContent = text
    } else if (text && typeof text === 'object') {
        // 处理React元素或数组
        if (Array.isArray(text)) {
            textContent = text.map(item => 
                typeof item === 'string' ? item : item?.toString() || ''
            ).join('')
        } else {
            textContent = text.toString() || ''
        }
    } else {
        textContent = String(text || '')
    }
    
    // 生成ID：保留中文、英文、数字和连字符
    const id = textContent
        .toLowerCase()
        .replace(/[^\u4e00-\u9fa5a-z0-9\s-]/g, '') // 移除特殊字符
        .replace(/\s+/g, '-') // 空格替换为连字符
        .replace(/-+/g, '-') // 多个连字符合并为一个
        .replace(/^-|-$/g, '') // 移除开头和结尾的连字符
    
    return id || `heading-${index || Date.now()}`
}

/**
 * 从Markdown内容提取目录结构
 * @param markdown Markdown内容
 * @param slugger 可选的外部slugger实例，用于保持ID生成一致性
 * @returns 目录项列表
 */
export function extractTableOfContents(markdown: string, slugger?: ReturnType<typeof createSlugger>): TocItem[] {
    const toc: TocItem[] = []
    const stack: TocItem[] = []
    let headingIndex = 0
    // 使用传入的slugger或创建新的
    const idGenerator = slugger || createSlugger()
    
    // 先移除代码块内容，避免代码块中的 # 被误识别为标题
    const lines = markdown.split('\n')
    const filteredLines: string[] = []
    let inCodeBlock = false
    let codeBlockDelimiter = ''
    
    for (const line of lines) {
        // 检测代码块开始/结束
        const codeBlockMatch = /^(\s*)(```|~~~)/.exec(line)
        if (codeBlockMatch) {
            const delimiter = codeBlockMatch[2] || ''
            if (!inCodeBlock) {
                // 开始代码块
                inCodeBlock = true
                codeBlockDelimiter = delimiter
            } else if (delimiter === codeBlockDelimiter) {
                // 结束代码块
                inCodeBlock = false
                codeBlockDelimiter = ''
            }
            // 跳过代码块标记行
            continue
        }
        
        // 如果不在代码块中，保留该行用于标题提取
        if (!inCodeBlock) {
            filteredLines.push(line)
        }
    }
    
    // 从过滤后的内容中提取标题
    const filteredContent = filteredLines.join('\n')
    const headingRegex = /^(#{1,6})\s+(.+)$/gm
    
    let match
    while ((match = headingRegex.exec(filteredContent)) !== null) {
        const level = match[1]?.length || 1
        const rawText = match[2]?.trim() || ''
        
        // 跳过空标题
        if (!rawText) continue
        
        // 标准化标题文本，移除markdown格式标记
        const normalizedText = normalizeHeadingText(rawText)
        
        // 使用标准化后的文本生成ID
        const id = idGenerator.slug(normalizedText)
        
        console.log('TOC: Found heading:', { level, rawText, normalizedText, id })
        
        const item: TocItem = {
            text: rawText, // 保留原始文本用于显示
            level,
            id,
            children: []
        }
        
        // 查找合适的父级
        while (stack.length > 0) {
            const lastItem = stack[stack.length - 1]
            if (lastItem && lastItem.level >= level) {
                stack.pop()
            } else {
                break
            }
        }
        
        if (stack.length === 0) {
            toc.push(item)
        } else {
            const parent = stack[stack.length - 1]
            if (parent) {
                if (!parent.children) {
                    parent.children = []
                }
                parent.children.push(item)
            } else {
                // 如果没有父级，直接添加到根级
                toc.push(item)
            }
        }
        
        stack.push(item)
        headingIndex++
    }
    
    return toc
}

/**
 * 为Markdown内容添加标题ID
 * 用于锚点跳转
 * @param markdown Markdown内容
 * @returns 添加ID后的Markdown内容
 */
export function addHeadingIds(markdown: string): string {
    return markdown.replace(/^(#{1,6})\s+(.+)$/gm, (_match, hashes, text) => {
        const id = text
            .toLowerCase()
            .replace(/[^\u4e00-\u9fa5a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '')
        
        return `${hashes} ${text} {#${id || `heading-${Date.now()}`}}`
    })
}

/**
 * 规范化 Markdown 文本，尽量避免渲染产生多余换行与异常排版
 * - 统一换行到 \n
 * - 去除 BOM 和零宽字符
 * - 折叠非代码块中的多余空行（多空行压缩为单空行）
 * - 去除非代码块行尾多余空白
 * - 处理内联代码，防止双重渲染
 */
export function normalizeMarkdown(markdown: string): string {
    if (!markdown) return ''
    // 去 BOM，统一为 \n，并清理零宽字符
    let text = markdown
        .replace(/^\uFEFF/, '') // 去除 BOM
        .replace(/\r\n?/g, '\n') // 统一换行符
        .replace(/[\u200B-\u200D\uFEFF]/g, '') // 去除零宽字符（零宽空格、零宽非断字符、零宽连字符等）

    const lines = text.split('\n')
    const result: string[] = []
    let inFence = false
    let fenceToken = ''
    let lastWasEmpty = false

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i]

        // 处理代码围栏开始/结束（支持 ``` 与 ~~~）
        const fenceMatch = /^(\s*)(```|~~~)/.exec(line || '')
        if (fenceMatch) {
            const token = fenceMatch[2] || ''
            if (!inFence) {
                inFence = true
                fenceToken = token
            } else if (token === fenceToken) {
                inFence = false
                fenceToken = ''
            }
            result.push(line || '')
            lastWasEmpty = false
            continue
        }

        if (!inFence) {
            // 去除行尾空白
            line = (line || '').replace(/\s+$/g, '')
            
            // 处理内联代码，防止双重渲染
            // 将已经被渲染的内联代码标记进行转义，避免ReactMarkdown再次处理
            line = processInlineCode(line)
            
            const isEmpty = line.trim() === ''
            if (isEmpty) {
                // 折叠连续空行为单空行
                if (!lastWasEmpty) {
                    result.push('')
                    lastWasEmpty = true
                }
                continue
            }
            lastWasEmpty = false
            result.push(line)
        } else {
            // 代码块内保持原样
            result.push(line || '')
            lastWasEmpty = false
        }
    }

    // 去除首尾多余空行
    while (result.length > 0 && result[0] === '') result.shift()
    while (result.length > 0 && result[result.length - 1] === '') result.pop()

    return result.join('\n')
}

/**
 * 处理内联代码，防止双重渲染
 * 检测并规范化内联代码标记
 * @param line 文本行
 * @returns 处理后的文本行
 */
function processInlineCode(line: string): string {
    // 匹配内联代码：`code` 或 ``code``
    // 使用正则表达式匹配反引号包围的内容，但要避免匹配代码块
    return line.replace(/`([^`\n]+)`/g, (match, code) => {
        // 确保代码内容不为空且不包含换行符
        if (code && code.trim()) {
            // 保持原有的内联代码格式，但确保格式正确
            return `\`${code}\``
        }
        return match
    })
}

/**
 * 标准化标题文本，移除markdown格式标记
 * 用于生成一致的ID，无论文本来源于原始markdown还是ReactMarkdown渲染
 * @param text 标题文本
 * @returns 标准化后的文本
 */
export function normalizeHeadingText(text: string): string {
    if (!text) return ''
    
    // 移除行内代码的反引号，只保留内容
    // 例如：`<script setup>` 语法糖 -> <script setup> 语法糖
    let normalized = text.replace(/`([^`\n]+)`/g, '$1')
    
    // 移除其他markdown格式标记
    normalized = normalized
        .replace(/\*\*(.*?)\*\*/g, '$1') // 粗体 **text** -> text
        .replace(/\*(.*?)\*/g, '$1')     // 斜体 *text* -> text
        .replace(/~~(.*?)~~/g, '$1')     // 删除线 ~~text~~ -> text
        .replace(/\[(.*?)\]\(.*?\)/g, '$1') // 链接 [text](url) -> text
    
    // 清理多余的空白字符
    normalized = normalized.replace(/\s+/g, ' ').trim()
    
    return normalized
}

