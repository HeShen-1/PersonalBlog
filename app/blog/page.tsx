'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import BlogList from './components/BlogList'
import BlogDetail from './components/BlogDetail'
import BlogNavigation from './components/BlogNavigation'
import { mockBlogPosts, getAllCategories, getAllTags } from '../data/blogData'
import PageWrapper from '../components/PageWrapper'

/**
 * 博客页面组件
 * 包含博客列表、详情和导航功能
 */
export default function BlogPage() {
    const [selectedBlogId, setSelectedBlogId] = useState<string | null>(null)

    // 使用静态数据
    const blogs = mockBlogPosts
    const categories = getAllCategories()
    const tags = getAllTags()

    // 当前选中的博客
    const selectedBlog = selectedBlogId ? blogs.find(blog => blog.id === selectedBlogId) : null

    return (
        <PageWrapper>
            <div className="navbar-safe-area">
                {/* 页面标题区域 */}
                <div className="relative overflow-hidden py-12 sm:py-16">
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4"
                        >
                            📝 技术博客
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="text-base sm:text-lg text-gray-300 max-w-2xl mx-auto"
                        >
                            记录技术学习的点点滴滴，分享开发经验与思考
                        </motion.p>
                    </div>
                </div>

                {/* 主要内容区域 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                    <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
                        {/* 左侧博客列表 */}
                        <div className="flex-1 lg:w-2/3">
                            {selectedBlog ? (
                                <BlogDetail
                                    blog={selectedBlog}
                                    onBack={() => setSelectedBlogId(null)}
                                />
                            ) : (
                                <BlogList
                                    blogs={blogs}
                                    onSelectBlog={setSelectedBlogId}
                                />
                            )}
                        </div>

                        {/* 右侧导航和筛选 */}
                        <div className="lg:w-1/3">
                            <BlogNavigation
                                categories={categories}
                                tags={tags}
                                onFilter={(filters) => {
                                    // 这里可以实现筛选逻辑
                                    console.log('筛选条件:', filters)
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </PageWrapper>
    )
} 