'use client'

import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, Tag, User, Eye, Heart, MessageCircle } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'
import Image from 'next/image'
import { BlogPost } from '@/app/types/blog'
import { loadMarkdownFile, extractTableOfContents, TocItem, createSlugger, normalizeMarkdown, normalizeHeadingText } from '@/app/utils/markdown'
import TableOfContents from './TableOfContents'
import CommentSection from './CommentSection'
import MermaidBlock from './MermaidBlock'
import { useViewCount, useLike } from '@/app/hooks/useBlogStats'
import { getCommentCount } from '@/app/utils/commentStorage'
import { logger } from '@/app/utils/logger'

interface BlogDetailProps {
    blog: BlogPost
    onBack: () => void
}

/**
 * 从 hast AST 节点递归提取原始文本内容
 * 这对于从包含内联格式（如 `code`）的标题中重建原始 Markdown 文本至关重要
 * @param node - AST 节点 (来自 ReactMarkdown 的 `node` prop)
 * @returns 重建的原始文本字符串
 */
const getRawTextFromAstNode = (node: any): string => {
    if (!node) return ''
    if (node.type === 'text') {
        return node.value || ''
    }
    if (node.tagName === 'code' && node.children) {
        // 重建带反引号的内联代码
        return `\`${node.children.map(getRawTextFromAstNode).join('')}\``
    }
    if (node.children && Array.isArray(node.children)) {
        return node.children.map(getRawTextFromAstNode).join('')
    }
    return ''
}

/**
 * 代码块组件 - 支持复制功能
 * 必须是独立组件才能使用 React Hooks
 */
const CodeBlock = ({ children }: { children: React.ReactNode }) => {
    const [copied, setCopied] = useState(false)
    const preEl = useRef<HTMLPreElement | null>(null)
    
    const doCopy = async () => {
        try {
            const text = preEl.current?.innerText || ''
            await navigator.clipboard.writeText(text)
            setCopied(true)
            setTimeout(() => setCopied(false), 1200)
        } catch (_e) {
            // 复制失败时静默处理
        }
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

    // 使用统计 Hooks
    const viewCount = useViewCount(blog.id, blog.viewCount)
    const { likeCount, isLiked, isAnimating, handleToggleLike } = useLike(blog.id, blog.likeCount || 0)
    
    // 评论数统计
    const [commentCount, setCommentCount] = useState(0)
    
    useEffect(() => {
        // 加载评论数
        const count = getCommentCount(blog.id)
        setCommentCount(count)
        
        // 监听评论变化（通过storage事件）
        const handleStorageChange = () => {
            const newCount = getCommentCount(blog.id)
            setCommentCount(newCount)
        }
        
        window.addEventListener('storage', handleStorageChange)
        
        // 定期检查评论数（用于同一标签页内的更新）
        const interval = setInterval(() => {
            const newCount = getCommentCount(blog.id)
            if (newCount !== commentCount) {
                setCommentCount(newCount)
            }
        }, 3000)
        
        return () => {
            window.removeEventListener('storage', handleStorageChange)
            clearInterval(interval)
        }
    }, [blog.id, commentCount])

    useEffect(() => {
        const loadContent = async () => {
            setLoading(true)
            
            if (blog.markdownFile) {
                logger.log('BlogDetail: Loading markdown file:', blog.markdownFile)
                // 从外部文件加载Markdown内容
                const raw = await loadMarkdownFile(blog.markdownFile)
                logger.log('BlogDetail: Raw content length:', raw.length)
                const content = normalizeMarkdown(raw)
                logger.log('BlogDetail: Normalized content length:', content.length)
                
                // 重置 slugger 和 ID 映射，确保每次加载新文章时 ID 生成从头开始
                sluggerRef.current = createSlugger()
                headingIdMapRef.current.clear()
                
                // 提取目录 - 使用相同的 slugger 实例确保ID一致性
                const tocItems = extractTableOfContents(content, sluggerRef.current)
                logger.log('BlogDetail: Extracted TOC items:', tocItems.length, tocItems)
                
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
                
                logger.log('BlogDetail: Heading ID map:', Array.from(headingIdMapRef.current.entries()))
                setToc(tocItems)
                
                // 设置内容，此时ID映射已经准备好
                setMarkdownContent(content)
            } else {
                logger.log('BlogDetail: No markdown file specified for blog:', blog.title)
                // 使用内联的Markdown内容（向后兼容）
                setMarkdownContent('# 内容加载中...\n\n暂无文章内容。')
                setToc([])
            }
            
            setLoading(false)
        }

        loadContent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        <div className="max-w-7xl mx-auto">
            <div className="flex gap-6 lg:gap-8 justify-center">
                {/* 左侧目录导航 - 仅在大屏幕显示 */}
                {toc.length > 0 && (
                    <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-24 h-fit">
                        <TableOfContents toc={toc} />
                    </aside>
                )}

                {/* 中间文章内容区域 */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex-1 max-w-4xl bg-gray-800/50 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 border border-gray-700"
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
                <div className="flex flex-col gap-4 mb-6 pb-6 border-b border-gray-700">
                    {/* 上方：基本信息和分类 */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        {/* 左侧信息 */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                            <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {blog.publishDate}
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

                    {/* 下方：统计信息和互动按钮 */}
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                        {/* 浏览量 */}
                        <div className="flex items-center gap-1.5 text-gray-400">
                            <Eye className="w-4 h-4" />
                            <span>{viewCount.toLocaleString()} 次浏览</span>
                        </div>

                        {/* 点赞按钮 */}
                        <motion.button
                            onClick={handleToggleLike}
                            whileTap={{ scale: 0.9 }}
                            className={`
                                flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-300
                                ${isLiked 
                                    ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                                    : 'bg-gray-700/30 text-gray-400 border border-gray-600/30 hover:bg-gray-700/50 hover:text-white'
                                }
                            `}
                        >
                            <motion.div
                                animate={isAnimating ? {
                                    scale: [1, 1.3, 1],
                                    rotate: [0, 10, -10, 0]
                                } : {}}
                                transition={{ duration: 0.6 }}
                            >
                                <Heart 
                                    className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} 
                                />
                            </motion.div>
                            <span className="font-medium">{likeCount.toLocaleString()}</span>
                        </motion.button>

                        {/* 评论数 */}
                        <div className="flex items-center gap-1.5 text-gray-400">
                            <MessageCircle className="w-4 h-4" />
                            <span>{commentCount} 条评论</span>
                        </div>
                    </div>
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
                                    h1: ({ children, node }) => {
                                        const text = getRawTextFromAstNode(node)
                                        const normalizedText = normalizeHeadingText(text)
                                        const id = headingIdMapRef.current.get(text) || headingIdMapRef.current.get(normalizedText) || `heading-h1-${Date.now()}`
                                        return (
                                            <h1 id={id} className="text-2xl sm:text-3xl font-bold text-white mt-8 mb-4 pb-2 border-b border-gray-700 scroll-mt-24 break-words">
                                                {children}
                                            </h1>
                                        )
                                    },
                                    h2: ({ children, node }) => {
                                        const text = getRawTextFromAstNode(node)
                                        const normalizedText = normalizeHeadingText(text)
                                        const id = headingIdMapRef.current.get(text) || headingIdMapRef.current.get(normalizedText) || `heading-h2-${Date.now()}`
                                        return (
                                            <h2 id={id} className="text-xl sm:text-2xl font-bold text-white mt-6 mb-3 scroll-mt-24 break-words">
                                                {children}
                                            </h2>
                                        )
                                    },
                                    h3: ({ children, node }) => {
                                        const text = getRawTextFromAstNode(node)
                                        const normalizedText = normalizeHeadingText(text)
                                        const id = headingIdMapRef.current.get(text) || headingIdMapRef.current.get(normalizedText) || `heading-h3-${Date.now()}`
                                        return (
                                            <h3 id={id} className="text-lg sm:text-xl font-semibold text-white mt-5 mb-2 scroll-mt-24 break-words">
                                                {children}
                                            </h3>
                                        )
                                    },
                                    h4: ({ children, node }) => {
                                        const text = getRawTextFromAstNode(node)
                                        const normalizedText = normalizeHeadingText(text)
                                        const id = headingIdMapRef.current.get(text) || headingIdMapRef.current.get(normalizedText) || `heading-h4-${Date.now()}`
                                        return (
                                            <h4 id={id} className="text-base sm:text-lg font-semibold text-white mt-4 mb-2 scroll-mt-24 break-words">
                                                {children}
                                            </h4>
                                        )
                                    },
                                    h5: ({ children, node }) => {
                                        const text = getRawTextFromAstNode(node)
                                        const normalizedText = normalizeHeadingText(text)
                                        const id = headingIdMapRef.current.get(text) || headingIdMapRef.current.get(normalizedText) || `heading-h5-${Date.now()}`
                                        return (
                                            <h5 id={id} className="text-sm sm:text-base font-semibold text-white mt-3 mb-2 scroll-mt-24 break-words">
                                                {children}
                                            </h5>
                                        )
                                    },
                                    h6: ({ children, node }) => {
                                        const text = getRawTextFromAstNode(node)
                                        const normalizedText = normalizeHeadingText(text)
                                        const id = headingIdMapRef.current.get(text) || headingIdMapRef.current.get(normalizedText) || `heading-h6-${Date.now()}`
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
                                        // 检查是否为 Mermaid 代码块
                                        const childElement = children as any
                                        if (childElement?.props?.className?.includes('language-mermaid')) {
                                            const codeContent = typeof childElement.props.children === 'string' 
                                                ? childElement.props.children 
                                                : Array.isArray(childElement.props.children) 
                                                    ? childElement.props.children.join('') 
                                                    : String(childElement.props.children || '')
                                            
                                            // 直接返回 MermaidBlock，不用 CodeBlock 包裹
                                            return <MermaidBlock code={codeContent.trim()} />
                                        }
                                        
                                        // 其他代码块用 CodeBlock 包裹
                                        return <CodeBlock>{children}</CodeBlock>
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
                                        <Image 
                                            src={src || ''} 
                                            alt={alt || ''} 
                                            width={800}
                                            height={600}
                                            className="rounded-lg my-4 max-w-full h-auto"
                                            unoptimized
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
                <div className="flex flex-wrap gap-2 mb-8">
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

                {/* 分享和导航区域 */}
                <div className="pt-6 pb-8 border-t border-gray-700 mb-8">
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

                {/* 评论区域 */}
                <div className="pt-8 border-t border-gray-700">
                    <CommentSection blogId={blog.id} />
                </div>
            </motion.div>
            </div>
        </div>
    )
}
