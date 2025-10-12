'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { getPostBySlug } from '../../data/blogData'
import BlogDetail from '../components/BlogDetail'
import PageWrapper from '../../components/PageWrapper'

/**
 * 博客详情页面参数接口
 */
interface BlogDetailPageProps {
    params: {
        slug: string
    }
}

/**
 * 博客详情页面组件
 * 通过slug参数加载并展示对应的博客文章详情
 */
export default function BlogDetailPage({ params }: BlogDetailPageProps) {
    const router = useRouter()
    const { slug } = params

    // 根据slug获取博客文章数据
    const blog = getPostBySlug(slug)

    // 如果文章不存在，显示404提示
    useEffect(() => {
        if (!blog) {
            console.error(`博客文章未找到: slug=${slug}`)
        }
    }, [blog, slug])

    // 返回博客列表
    const handleBack = () => {
        router.push('/blog')
    }

    // 文章不存在时显示404页面
    if (!blog) {
        return (
            <PageWrapper>
                <div className="navbar-safe-area">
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
                </div>
            </PageWrapper>
        )
    }

    // 渲染博客详情
    return (
        <PageWrapper>
            <div className="navbar-safe-area">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <BlogDetail blog={blog} onBack={handleBack} />
                </div>
            </div>
        </PageWrapper>
    )
}

