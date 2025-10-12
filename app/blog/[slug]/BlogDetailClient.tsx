'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { BlogPost } from '../../types/blog'
import BlogDetail from '../components/BlogDetail'
import { logger } from '../../utils/logger'

/**
 * 博客详情客户端组件参数接口
 */
interface BlogDetailClientProps {
    /** 博客文章数据，可能为undefined（文章不存在） */
    blog: BlogPost | undefined
    /** URL中的slug参数 */
    slug: string
}

/**
 * 博客详情客户端组件
 * 处理客户端交互逻辑，包括404页面和路由导航
 */
export default function BlogDetailClient({ blog, slug }: BlogDetailClientProps) {
    const router = useRouter()

    // 如果文章不存在，在控制台输出错误信息
    useEffect(() => {
        if (!blog) {
            logger.error(`博客文章未找到: slug=${slug}`)
        }
    }, [blog, slug])

    // 返回博客列表的处理函数
    const handleBack = () => {
        router.push('/blog')
    }

    // 文章不存在时显示404页面
    if (!blog) {
        return (
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="text-6xl mb-6">📝</div>
                    <h1 className="text-3xl font-bold text-white mb-4">
                        文章未找到
                    </h1>
                    <p className="text-gray-400 mb-8">
                        抱歉，您访问的文章不存在或已被删除
                    </p>
                    <button
                        onClick={handleBack}
                        className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        返回博客列表
                    </button>
                </motion.div>
            </div>
        )
    }

    // 渲染博客详情
    return <BlogDetail blog={blog} onBack={handleBack} />
}

