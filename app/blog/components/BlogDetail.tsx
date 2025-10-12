'use client'

import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, Clock, Tag, User } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'
import { BlogPost } from '../../types/blog'
import { loadMarkdownFile, extractTableOfContents, TocItem, createSlugger, normalizeMarkdown, normalizeHeadingText } from '../../utils/markdown'
import TableOfContents from './TableOfContents'

interface BlogDetailProps {
    blog: BlogPost
    onBack: () => void
}

/**
 * 博客详情组件
 * 展示单篇博客文章的详细内容，支持Markdown渲染和目录导航
 */
export default function BlogDetail({ blog, onBack }: BlogDetailProps) {
    const [markdownContent, setMarkdownContent] = useState<string>('')
    const [toc, setToc] = useState<TocItem[]>([])
    const [loading, setLoading] = useState(true)
    const contentRef = useRef<HTMLDivElement>(null)
    // 在组件挂载时创建 slugger，并在整个生命周期中保持不变
    const sluggerRef = useRef<ReturnType<typeof createSlugger>>(createSlugger())
    // 存储标题文本到ID的映射
    const headingIdMapRef = useRef<Map<string, string>>(new Map())

    useEffect(() => {
        const loadContent = async () => {
            setLoading(true)
            
            if (blog.markdownFile) {
                console.log('BlogDetail: Loading markdown file:', blog.markdownFile)
                // 从外部文件加载Markdown内容
                const raw = await loadMarkdownFile(blog.markdownFile)
                console.log('BlogDetail: Raw content length:', raw.length)
                const content = normalizeMarkdown(raw)
                console.log('BlogDetail: Normalized content length:', content.length)
                
                // 重置 slugger 和 ID 映射，确保每次加载新文章时 ID 生成从头开始
                sluggerRef.current = createSlugger()
                headingIdMapRef.current.clear()
                
                // 提取目录 - 使用相同的 slugger 实例确保ID一致性
                const tocItems = extractTableOfContents(content, sluggerRef.current)
                console.log('BlogDetail: Extracted TOC items:', tocItems.length, tocItems)
                
                // 构建标题文本到ID的映射
                const buildHeadingMap = (items: TocItem[]) => {
                    items.forEach(item => {
                        // 使用原始文本和标准化文本都作为映射键
                        headingIdMapRef.current.set(item.text, item.id)
                        // 同时添加标准化文本的映射，以防渲染时文本不同
                        const normalizedText = normalizeHeadingText(item.text)
                        headingIdMapRef.current.set(normalizedText, item.id)
                        if (item.children) {
                            buildHeadingMap(item.children)
                        }
                    })
                }
                buildHeadingMap(tocItems)
                
                console.log('BlogDetail: Heading ID map:', Array.from(headingIdMapRef.current.entries()))
                setToc(tocItems)
                
                // 设置内容，此时ID映射已经准备好
                setMarkdownContent(content)
            } else {
                console.log('BlogDetail: No markdown file specified for blog:', blog.title)
                // 使用内联的Markdown内容（向后兼容）
                setMarkdownContent('# 内容加载中...\n\n暂无文章内容。')
                setToc([])
            }
            
            setLoading(false)
        }

        loadContent()
    }, [blog.markdownFile])

    // 不再需要在useEffect中添加ID，因为已经在ReactMarkdown组件中直接添加了
    // useEffect(() => {
    //     if (contentRef.current && markdownContent) {
    //         const headings = contentRef.current.querySelectorAll('h1, h2, h3, h4, h5, h6')
    //         headings.forEach((heading, index) => {
    //             const text = heading.textContent || ''
    //             const id = generateHeadingId(text, index)
    //             heading.id = id
    //         })
    //     }
    // }, [markdownContent, loading])

    return (
        <div className="flex gap-6 lg:gap-8">
            {/* 左侧目录导航 - 仅在大屏幕显示 */}
            {toc.length > 0 && (
                <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-24 h-fit">
                    <TableOfContents toc={toc} />
                </aside>
            )}

            {/* 右侧文章内容 - 为固定定位的目录预留空间 */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className={`
                    flex-1 bg-gray-800/50 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 border border-gray-700
                    ${toc.length > 0 ? 'lg:ml-0' : ''}
                `}
            >
                {/* 返回按钮 */}
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="text-sm sm:text-base">返回文章列表</span>
                </button>

                {/* 文章标题 */}
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4 leading-tight">
                    {blog.title}
                </h1>

                {/* 文章元信息 */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mb-6 pb-6 border-b border-gray-700">
                    {/* 左侧信息 */}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                        <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {blog.publishDate}
                        </span>
                        <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {blog.readTime} 分钟阅读
                        </span>
                        <span className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            {blog.author.name}
                        </span>
                    </div>

                    {/* 分类标签 */}
                    {blog.category && (
                        <div className="flex items-center">
                            <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm">
                                {blog.category}
                            </span>
                        </div>
                    )}
                </div>

                {/* 文章摘要 */}
                <div className="mb-8">
                    <p className="text-lg text-gray-300 leading-relaxed">
                        {blog.excerpt}
                    </p>
                </div>

                {/* 文章内容 - Markdown渲染 */}
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                    </div>
                ) : (
                    <div ref={contentRef} className="prose prose-sm sm:prose-base lg:prose-lg prose-invert max-w-none mb-8 overflow-hidden">
                        <div className="markdown-content text-gray-300 leading-relaxed overflow-x-hidden">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                rehypePlugins={[rehypeHighlight]}
                                components={{
                                    // 自定义标题样式 - 使用预先计算好的ID映射
                                    h1: ({ children }) => {
                                        const text = typeof children === 'string' ? children : children?.toString() || ''
                                        const normalizedText = normalizeHeadingText(text)
                                        const id = headingIdMapRef.current.get(text) || headingIdMapRef.current.get(normalizedText) || `heading-${Date.now()}`
                                        console.log('BlogDetail: Rendering H1:', { text, normalizedText, id })
                                        return (
                                            <h1 id={id} className="text-2xl sm:text-3xl font-bold text-white mt-8 mb-4 pb-2 border-b border-gray-700 scroll-mt-24 break-words">
                                                {children}
                                            </h1>
                                        )
                                    },
                                    h2: ({ children }) => {
                                        const text = typeof children === 'string' ? children : children?.toString() || ''
                                        const normalizedText = normalizeHeadingText(text)
                                        const id = headingIdMapRef.current.get(text) || headingIdMapRef.current.get(normalizedText) || `heading-${Date.now()}`
                                        console.log('BlogDetail: Rendering H2:', { text, normalizedText, id })
                                        return (
                                            <h2 id={id} className="text-xl sm:text-2xl font-bold text-white mt-6 mb-3 scroll-mt-24 break-words">
                                                {children}
                                            </h2>
                                        )
                                    },
                                    h3: ({ children }) => {
                                        const text = typeof children === 'string' ? children : children?.toString() || ''
                                        const normalizedText = normalizeHeadingText(text)
                                        const id = headingIdMapRef.current.get(text) || headingIdMapRef.current.get(normalizedText) || `heading-${Date.now()}`
                                        console.log('BlogDetail: Rendering H3:', { text, normalizedText, id })
                                        return (
                                            <h3 id={id} className="text-lg sm:text-xl font-semibold text-white mt-5 mb-2 scroll-mt-24 break-words">
                                                {children}
                                            </h3>
                                        )
                                    },
                                    h4: ({ children }) => {
                                        const text = typeof children === 'string' ? children : children?.toString() || ''
                                        const normalizedText = normalizeHeadingText(text)
                                        const id = headingIdMapRef.current.get(text) || headingIdMapRef.current.get(normalizedText) || `heading-${Date.now()}`
                                        console.log('BlogDetail: Rendering H4:', { text, normalizedText, id })
                                        return (
                                            <h4 id={id} className="text-base sm:text-lg font-semibold text-white mt-4 mb-2 scroll-mt-24 break-words">
                                                {children}
                                            </h4>
                                        )
                                    },
                                    h5: ({ children }) => {
                                        const text = typeof children === 'string' ? children : children?.toString() || ''
                                        const normalizedText = normalizeHeadingText(text)
                                        const id = headingIdMapRef.current.get(text) || headingIdMapRef.current.get(normalizedText) || `heading-${Date.now()}`
                                        console.log('BlogDetail: Rendering H5:', { text, normalizedText, id })
                                        return (
                                            <h5 id={id} className="text-sm sm:text-base font-semibold text-white mt-3 mb-2 scroll-mt-24 break-words">
                                                {children}
                                            </h5>
                                        )
                                    },
                                    h6: ({ children }) => {
                                        const text = typeof children === 'string' ? children : children?.toString() || ''
                                        const normalizedText = normalizeHeadingText(text)
                                        const id = headingIdMapRef.current.get(text) || headingIdMapRef.current.get(normalizedText) || `heading-${Date.now()}`
                                        console.log('BlogDetail: Rendering H6:', { text, normalizedText, id })
                                        return (
                                            <h6 id={id} className="text-xs sm:text-sm font-semibold text-white mt-2 mb-1 scroll-mt-24 break-words">
                                                {children}
                                            </h6>
                                        )
                                    },
                                    // 自定义段落样式
                                    p: ({ children }) => (
                                        <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-4 break-words overflow-wrap-anywhere">
                                            {children}
                                        </p>
                                    ),
                                    // 自定义列表样式
                                    ul: ({ children }) => (
                                        <ul className="list-disc ml-4 sm:ml-6 space-y-2 mb-4 text-sm sm:text-base text-gray-300">
                                            {children}
                                        </ul>
                                    ),
                                    ol: ({ children }) => (
                                        <ol className="list-decimal ml-4 sm:ml-6 space-y-2 mb-4 text-sm sm:text-base text-gray-300">
                                            {children}
                                        </ol>
                                    ),
                                    li: ({ children }) => (
                                        <li className="break-words">
                                            {children}
                                        </li>
                                    ),
                                    // 自定义代码块样式
                                    code: ({ className, children, ...props }) => {
                                        const match = /language-(\w+)/.exec(className || '')
                                        const isInline = !match
                                        
                                        if (isInline) {
                                            // 处理内联代码内容，确保文本正确显示
                                            const codeContent = typeof children === 'string' 
                                                ? children 
                                                : Array.isArray(children) 
                                                    ? children.join('') 
                                                    : String(children || '')
                                            
                                            // 优化内联代码样式：更柔和的背景色和文字颜色，更好的融入正文
                                            return (
                                                <code className="px-1.5 py-0.5 bg-gray-800/60 text-blue-300 rounded text-xs sm:text-sm font-mono break-all" {...props}>
                                                    {codeContent}
                                                </code>
                                            )
                                        }
                                        
                                        return (
                                            <code className={className} {...props}>
                                                {children}
                                            </code>
                                        )
                                    },
                                    pre: ({ children }) => {
                                        const [copied, setCopied] = useState(false)
                                        const preEl = useRef<HTMLPreElement | null>(null)
                                        const doCopy = async () => {
                                            try {
                                                const text = preEl.current?.innerText || ''
                                                await navigator.clipboard.writeText(text)
                                                setCopied(true)
                                                setTimeout(() => setCopied(false), 1200)
                                            } catch (_e) {}
                                        }
                                        return (
                                            <div className="relative group my-4 -mx-2 sm:mx-0">
                                                <button
                                                    onClick={doCopy}
                                                    className="absolute right-2 top-2 z-10 px-2 py-1 text-xs rounded bg-gray-700/70 hover:bg-gray-600 text-gray-200 opacity-0 group-hover:opacity-100 transition"
                                                >
                                                    {copied ? '已复制' : '复制'}
                                                </button>
                                                <pre ref={preEl} className="bg-gray-900 rounded-lg p-3 sm:p-4 overflow-x-auto border border-gray-700 text-xs sm:text-sm">
                                                    {children}
                                                </pre>
                                            </div>
                                        )
                                    },
                                    // 自定义链接样式
                                    a: ({ href, children }) => (
                                        <a 
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-400 hover:text-blue-300 underline transition-colors"
                                        >
                                            {children}
                                        </a>
                                    ),
                                    // 自定义引用样式
                                    blockquote: ({ children }) => (
                                        <blockquote className="border-l-4 border-blue-500 pl-3 sm:pl-4 py-2 my-4 bg-gray-800/30 text-sm sm:text-base text-gray-300 italic break-words">
                                            {children}
                                        </blockquote>
                                    ),
                                    // 自定义表格样式
                                    table: ({ children }) => (
                                        <div className="overflow-x-auto mb-4 -mx-2 sm:mx-0">
                                            <table className="min-w-full border-collapse border border-gray-700">
                                                {children}
                                            </table>
                                        </div>
                                    ),
                                    thead: ({ children }) => (
                                        <thead className="bg-gray-800">
                                            {children}
                                        </thead>
                                    ),
                                    th: ({ children }) => (
                                        <th className="border border-gray-700 px-2 sm:px-4 py-2 text-left text-xs sm:text-sm text-white font-semibold whitespace-nowrap">
                                            {children}
                                        </th>
                                    ),
                                    td: ({ children }) => (
                                        <td className="border border-gray-700 px-2 sm:px-4 py-2 text-xs sm:text-sm text-gray-300 break-words">
                                            {children}
                                        </td>
                                    ),
                                    // 自定义图片样式
                                    img: ({ src, alt }) => (
                                        <img 
                                            src={src} 
                                            alt={alt} 
                                            className="rounded-lg my-4 max-w-full h-auto"
                                        />
                                    ),
                                    // 自定义分割线样式
                                    hr: () => (
                                        <hr className="my-8 border-gray-700" />
                                    ),
                                }}
                            >
                                {markdownContent}
                            </ReactMarkdown>
                        </div>
                    </div>
                )}

                {/* 文章标签 */}
                <div className="flex flex-wrap gap-2 mb-6">
                    {blog.tags.map(tag => (
                        <span
                            key={tag}
                            className="flex items-center gap-1 px-3 py-1 bg-gray-700/50 text-gray-300 rounded-full text-sm hover:bg-gray-600/50 transition-colors cursor-pointer"
                        >
                            <Tag className="w-3 h-3" />
                            {tag}
                        </span>
                    ))}
                </div>

                {/* 文章底部 */}
                <div className="pt-6 border-t border-gray-700">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="text-sm text-gray-400">
                            如果您觉得这篇文章有帮助，欢迎分享给更多人。
                        </div>
                        <button
                            onClick={onBack}
                            className="px-4 py-2 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg hover:bg-blue-500/30 transition-colors text-sm"
                        >
                            阅读更多文章
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
