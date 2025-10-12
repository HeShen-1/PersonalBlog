'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import BlogList from './components/BlogList'
import BlogDetail from './components/BlogDetail'
import { mockBlogPosts, getAllCategories } from '../data/blogData'
import PageWrapper from '../components/PageWrapper'

/**
 * 博客页面组件
 * 包含博客列表、详情、分类筛选和搜索功能
 */
export default function BlogPage() {
    const [selectedBlogId, setSelectedBlogId] = useState<string | null>(null)
    const [selectedCategory, setSelectedCategory] = useState<string>('全部')
    const [searchKeyword, setSearchKeyword] = useState<string>('')

    // 使用静态数据
    const allBlogs = mockBlogPosts
    const categories = ['全部', ...getAllCategories()]

    // 当前选中的博客
    const selectedBlog = selectedBlogId ? allBlogs.find(blog => blog.id === selectedBlogId) : null

    // 根据分类和搜索关键词筛选博客
    const filteredBlogs = useMemo(() => {
        let filtered = allBlogs

        // 分类筛选
        if (selectedCategory !== '全部') {
            filtered = filtered.filter(blog => blog.category === selectedCategory)
        }

        // 关键词搜索（搜索标题、摘要和标签）
        if (searchKeyword.trim()) {
            const keyword = searchKeyword.toLowerCase().trim()
            filtered = filtered.filter(blog =>
                blog.title.toLowerCase().includes(keyword) ||
                blog.excerpt.toLowerCase().includes(keyword) ||
                blog.tags.some(tag => tag.toLowerCase().includes(keyword))
            )
        }

        return filtered
    }, [allBlogs, selectedCategory, searchKeyword])

    // 清空搜索
    const handleClearSearch = () => {
        setSearchKeyword('')
    }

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

                {/* 搜索和筛选区域 */}
                {!selectedBlog && (
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                        <div className="space-y-6">
                            {/* 搜索框 */}
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.2 }}
                                className="flex justify-center"
                            >
                                <div className="relative w-full max-w-2xl">
                                    <input
                                        type="text"
                                        placeholder="搜索文章标题、内容或标签..."
                                        value={searchKeyword}
                                        onChange={(e) => setSearchKeyword(e.target.value)}
                                        className="w-full px-12 py-4 bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                                    />
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    {searchKeyword && (
                                        <button
                                            onClick={handleClearSearch}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-700 rounded-full transition-colors"
                                        >
                                            <X className="w-5 h-5 text-gray-400 hover:text-white" />
                                        </button>
                                    )}
                                </div>
                            </motion.div>

                            {/* 分类标签 */}
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                                className="flex justify-center"
                            >
                                <div className="flex flex-wrap justify-center gap-3">
                                    {categories.map((category, index) => (
                                        <motion.button
                                            key={category}
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
                                            onClick={() => setSelectedCategory(category)}
                                            className={`px-6 py-2.5 rounded-full font-medium transition-all duration-300 ${
                                                selectedCategory === category
                                                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30 scale-105'
                                                    : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50 hover:text-white border border-gray-700'
                                            }`}
                                        >
                                            {category}
                                        </motion.button>
                                    ))}
                                </div>
                            </motion.div>

                            {/* 搜索结果提示 */}
                            {(selectedCategory !== '全部' || searchKeyword) && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-center text-gray-400 text-sm"
                                >
                                    找到 {filteredBlogs.length} 篇文章
                                    {selectedCategory !== '全部' && ` / 分类: ${selectedCategory}`}
                                    {searchKeyword && ` / 关键词: "${searchKeyword}"`}
                                </motion.div>
                            )}
                        </div>
                    </div>
                )}

                {/* 主要内容区域 */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {selectedBlog ? (
                        <BlogDetail
                            blog={selectedBlog}
                            onBack={() => setSelectedBlogId(null)}
                        />
                    ) : (
                        <BlogList
                            blogs={filteredBlogs}
                            onSelectBlog={setSelectedBlogId}
                        />
                    )}
                </div>
            </div>
        </PageWrapper>
    )
} 