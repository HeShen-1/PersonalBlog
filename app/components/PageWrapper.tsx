'use client'

interface PageWrapperProps {
    children: React.ReactNode
    /** 自定义容器样式类名 */
    backgroundClassName?: string
}

/**
 * 页面内容容器
 * 全局画布层已上移至 LayoutWrapper 常驻渲染(切页不卸载、不闪壁纸),
 * 这里只负责承载独立的 #main-scroll-container 滚动视口。
 */
export default function PageWrapper({
    children,
    backgroundClassName = '',
}: PageWrapperProps) {
    return (
        <div className={`relative z-10 h-screen overflow-hidden ${backgroundClassName}`}>
            <div id="main-scroll-container" className="relative z-10 h-full overflow-y-auto scroll-pt-24">
                {children}
            </div>
        </div>
    )
}
