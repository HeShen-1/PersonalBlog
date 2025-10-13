import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useState } from 'react'
import { SiteConfig } from '../../types/profile'

interface SitesSectionProps {
    sites: SiteConfig[]
}

/**
 * 站点展示组件
 * 显示个人站点卡片列表
 */
export default function SitesSection({ sites }: SitesSectionProps) {
    const [showDevTip, setShowDevTip] = useState(false)

    /**
     * 处理站点卡片点击事件
     * 如果链接为 '#'，则显示开发中提示
     */
    const handleSiteClick = (e: React.MouseEvent, href: string) => {
        if (href === '#') {
            e.preventDefault()
            setShowDevTip(true)
            // 3秒后自动隐藏提示
            setTimeout(() => setShowDevTip(false), 3000)
        }
    }

    return (
        <>
            <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
            >
                <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 flex items-center">
                    📋 site
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
                    {sites.map((site, index) => (
                        <div 
                            key={index} 
                            className="bg-black/20 backdrop-blur-md rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10 hover:bg-black/30 transition-all duration-300 cursor-pointer group"
                        >
                            <Link 
                                href={site.href}
                                prefetch={false}
                                className="block"
                                onClick={(e) => handleSiteClick(e, site.href)}
                            >
                                <div className="text-2xl sm:text-4xl mb-2 sm:mb-3">{site.icon}</div>
                                <h3 className="text-white font-semibold mb-1 text-sm sm:text-base">{site.title}</h3>
                                <p className="text-white/60 text-xs sm:text-sm">{site.subtitle}</p>
                            </Link>
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* 开发中提示弹窗 */}
            <AnimatePresence>
                {showDevTip && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 flex items-center justify-center z-50"
                        onClick={() => setShowDevTip(false)}
                    >
                        {/* 背景遮罩 */}
                        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
                        
                        {/* 提示卡片 */}
                        <motion.div
                            initial={{ scale: 0.8, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.8, y: 20 }}
                            className="relative bg-gradient-to-br from-blue-500/90 to-purple-600/90 backdrop-blur-md rounded-2xl p-8 border border-white/20 shadow-2xl max-w-sm mx-4"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* 图标 */}
                            <div className="text-6xl mb-4 text-center">
                                🚧
                            </div>
                            
                            {/* 标题 */}
                            <h3 className="text-2xl font-bold text-white text-center mb-2">
                                正在努力开发中
                            </h3>
                            
                            {/* 描述 */}
                            <p className="text-white/90 text-center text-sm mb-6">
                                该功能正在紧张开发中，敬请期待！
                            </p>
                            
                            {/* 关闭按钮 */}
                            <button
                                onClick={() => setShowDevTip(false)}
                                className="w-full bg-white/20 hover:bg-white/30 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200 backdrop-blur-sm border border-white/30"
                            >
                                知道了
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
} 