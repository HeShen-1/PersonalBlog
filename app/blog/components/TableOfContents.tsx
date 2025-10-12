'use client'

import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { TocItem } from '@/app/utils/markdown'
import { logger } from '@/app/utils/logger'

interface TableOfContentsProps {
    /** 目录项列表 */
    toc: TocItem[]
}

/**
 * 文章目录导航组件
 * 
 * 特性：
 * 1. 完整显示所有目录项，无滚动条限制
 * 2. 智能 sticky 定位 - 跟随滚动，到达顶部时固定
 * 3. 适配新滚动容器 - 支持在自定义滚动容器中正常工作
 * 4. 支持点击跳转和自动高亮当前阅读章节
 * 5. 精确的位置计算 - 使用 getBoundingClientRect 进行精确定位
 */
export default function TableOfContents({ toc }: TableOfContentsProps) {
    const [activeId, setActiveId] = useState<string>('')
    const tocNavRef = useRef<HTMLElement>(null)
    // 移除isSticky状态，不再需要智能固定定位
    // const [isSticky, setIsSticky] = useState(false)
    // const tocRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const scrollContainer = document.getElementById('main-scroll-container');
        if (!scrollContainer) {
            logger.error('TableOfContents: main-scroll-container not found');
            return;
        }

        logger.log('TableOfContents: Found scroll container:', scrollContainer);

        // 监听滚动事件来高亮当前章节
        const handleScroll = () => {
            const headings = document.querySelectorAll('.markdown-content h1, .markdown-content h2, .markdown-content h3, .markdown-content h4, .markdown-content h5, .markdown-content h6');
            
            if (headings.length === 0) {
                logger.warn('TableOfContents: No headings found in .markdown-content');
                return;
            }

            logger.log('TableOfContents: Found headings:', headings.length);

            const scrollTop = scrollContainer.scrollTop;
            const containerRect = scrollContainer.getBoundingClientRect();

            // 高亮当前章节 - 从下往上查找第一个已经滚动过的标题
            let foundActiveId = '';
            for (let i = headings.length - 1; i >= 0; i--) {
                const heading = headings[i] as HTMLElement;
                const headingRect = heading.getBoundingClientRect();
                
                // 计算标题相对于滚动容器顶部的位置
                const headingTop = headingRect.top - containerRect.top + scrollTop;
                
                // 当标题进入视口顶部150px范围内时激活
                if (headingTop <= scrollTop + 150) {
                    foundActiveId = heading.id;
                    logger.log('TableOfContents: Active heading found:', foundActiveId);
                    break;
                }
            }

            // 如果找到了激活的标题，更新状态
            if (foundActiveId) {
                setActiveId(foundActiveId);
            } else if (headings.length > 0) {
                // 如果没有找到，说明在第一个标题之前，激活第一个标题
                const firstHeading = headings[0] as HTMLElement;
                setActiveId(firstHeading.id);
                logger.log('TableOfContents: Using first heading as active:', firstHeading.id);
            }
        };

        scrollContainer.addEventListener('scroll', handleScroll, { passive: true });
        
        // 延迟初始化，等待内容渲染完成
        const initTimer = setTimeout(() => {
            logger.log('TableOfContents: Initializing scroll handler');
            handleScroll();
        }, 500); // 增加延迟时间，确保内容完全渲染

        return () => {
            scrollContainer.removeEventListener('scroll', handleScroll);
            clearTimeout(initTimer);
        };
    }, [toc]); // 依赖toc，当目录更新时重新初始化

    /**
     * 自动滚动目录导航到当前活动项
     */
    const scrollToActiveItem = (activeItemId: string) => {
        if (!tocNavRef.current || !activeItemId) return

        // 查找当前活动的目录项元素
        const activeButton = tocNavRef.current.querySelector(`button[data-toc-id="${activeItemId}"]`) as HTMLElement
        if (!activeButton) return

        const navContainer = tocNavRef.current
        const containerRect = navContainer.getBoundingClientRect()
        const buttonRect = activeButton.getBoundingClientRect()

        // 计算按钮相对于容器的位置
        const buttonTop = buttonRect.top - containerRect.top + navContainer.scrollTop
        const buttonBottom = buttonTop + buttonRect.height

        // 容器的可视区域
        const containerHeight = containerRect.height
        const scrollTop = navContainer.scrollTop
        const scrollBottom = scrollTop + containerHeight

        // 检查按钮是否在可视区域内
        const isVisible = buttonTop >= scrollTop && buttonBottom <= scrollBottom

        if (!isVisible) {
            // 计算目标滚动位置，将按钮居中显示
            const targetScrollTop = buttonTop - containerHeight / 2 + buttonRect.height / 2
            
            navContainer.scrollTo({
                top: Math.max(0, targetScrollTop),
                behavior: 'smooth'
            })
        }
    }

    // 监听activeId变化，自动滚动到对应项
    useEffect(() => {
        if (activeId) {
            scrollToActiveItem(activeId)
        }
    }, [activeId])

    /**
     * 平滑滚动到指定章节
     */
    const scrollToHeading = (id: string) => {
        logger.log('TableOfContents: Attempting to scroll to heading:', id);
        
        const element = document.getElementById(id);
        const scrollContainer = document.getElementById('main-scroll-container');
        
        if (!element) {
            logger.error('TableOfContents: Element not found with id:', id);
            // 尝试查找所有可能的标题元素
            const allHeadings = document.querySelectorAll('.markdown-content h1, .markdown-content h2, .markdown-content h3, .markdown-content h4, .markdown-content h5, .markdown-content h6');
            logger.log('TableOfContents: Available heading IDs:', Array.from(allHeadings).map(h => ({ id: h.id, text: h.textContent })));
            logger.log('TableOfContents: Looking for ID:', id);
            return;
        }
        
        if (!scrollContainer) {
            logger.error('TableOfContents: Scroll container not found');
            return;
        }
        
        logger.log('TableOfContents: Found element:', element, 'in container:', scrollContainer);
        
        // 计算元素相对于滚动容器的位置
        const containerRect = scrollContainer.getBoundingClientRect();
        const elementRect = element.getBoundingClientRect();
        const currentScrollTop = scrollContainer.scrollTop;
        const targetScrollTop = currentScrollTop + elementRect.top - containerRect.top - 100; // 100px 偏移量，给标题留出更多空间
        
        logger.log('TableOfContents: Current scroll:', currentScrollTop, 'Target scroll:', targetScrollTop);
        
        // 平滑滚动到目标位置
        scrollContainer.scrollTo({
            top: Math.max(0, targetScrollTop), // 确保不会滚动到负数位置
            behavior: 'smooth'
        });
        
        // 立即更新激活状态
        setActiveId(id);
        logger.log('TableOfContents: Successfully scrolled to:', id);
    };

    /**
     * 渲染目录项
     */
    const renderTocItem = (item: TocItem, index: number) => {
        const isActive = activeId === item.id
        const hasChildren = item.children && item.children.length > 0

        return (
            <li key={`${item.id}-${index}`} className="relative">
                <button
                    onClick={() => scrollToHeading(item.id)}
                    data-toc-id={item.id}
                    className={`
                        block w-full text-left py-2 px-3 rounded-md transition-all duration-200
                        hover:bg-gray-700/50
                        ${isActive ? 'bg-blue-500/20 text-blue-400 font-medium' : 'text-gray-400'}
                        ${item.level === 1 ? 'text-base font-semibold' : ''}
                        ${item.level === 2 ? 'text-sm' : ''}
                        ${item.level >= 3 ? 'text-xs' : ''}
                    `}
                    style={{
                        paddingLeft: `${(item.level - 1) * 0.75 + 0.75}rem`
                    }}
                >
                    <span className="flex items-center gap-2">
                        {isActive && (
                            <motion.span
                                layoutId="activeToc"
                                className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r"
                                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                            />
                        )}
                        <span className="line-clamp-2">{item.text}</span>
                    </span>
                </button>

                {hasChildren && (
                    <ul className="space-y-1">
                        {item.children!.map((child: TocItem, childIndex: number) => 
                            renderTocItem(child, childIndex)
                        )}
                    </ul>
                )}
            </li>
        )
    }

    if (toc.length === 0) {
        return null
    }

    return (
        <div className="h-fit">
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4"
            >
                {/* 标题 */}
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <svg 
                        className="w-5 h-5" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                    >
                        <path 
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                            strokeWidth={2} 
                            d="M4 6h16M4 12h16M4 18h7" 
                        />
                    </svg>
                    目录
                </h2>

                {/* 目录列表 - 添加滚动功能，防止超出页面，为按钮预留空间 */}
                <nav 
                    ref={tocNavRef}
                    className="max-h-[calc(100vh-18rem)] overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-track-gray-800 scrollbar-thumb-gray-600 hover:scrollbar-thumb-gray-500"
                >
                    <ul className="space-y-1 pr-1">
                        {toc.map((item, index) => renderTocItem(item, index))}
                    </ul>
                </nav>

                {/* 滚动到顶部按钮 */}
                <button
                    onClick={() => {
                        const scrollContainer = document.getElementById('main-scroll-container');
                        if (scrollContainer) {
                            scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                    }}
                    className="mt-4 w-full px-4 py-2 bg-gray-700/50 hover:bg-gray-600/50 text-gray-400 hover:text-white rounded-lg border border-gray-700 transition-colors duration-200 flex items-center justify-center gap-2"
                >
                    <svg 
                        className="w-4 h-4" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                    >
                        <path 
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                            strokeWidth={2} 
                            d="M5 10l7-7m0 0l7 7m-7-7v18" 
                        />
                    </svg>
                    回到顶部
                </button>
            </motion.div>
        </div>
    )
}

