import { motion } from 'framer-motion'
import { Search, Filter, Tag, Folder } from 'lucide-react'
import { useState } from 'react'

interface BlogNavigationProps {
    categories: string[]
    tags: string[]
    onFilter: (filters: { category?: string; tag?: string; search?: string }) => void
}

/**
 * 博客导航组件
 * 提供搜索、分类和标签筛选功能
 */
export default function BlogNavigation({ categories, tags, onFilter }: BlogNavigationProps) {
    const [searchKeyword, setSearchKeyword] = useState('')
    const [selectedCategory, setSelectedCategory] = useState<string | undefined>()
    const [selectedTag, setSelectedTag] = useState<string | undefined>()

    // 处理搜索
    const handleSearch = (keyword: string) => {
        setSearchKeyword(keyword)
        const filters: { category?: string; tag?: string; search?: string } = { search: keyword }
        if (selectedCategory) filters.category = selectedCategory
        if (selectedTag) filters.tag = selectedTag
        onFilter(filters)
    }

    // 处理分类选择
    const handleCategorySelect = (category: string | undefined) => {
        setSelectedCategory(category)
        const filters: { category?: string; tag?: string; search?: string } = {}
        if (searchKeyword) filters.search = searchKeyword
        if (category) filters.category = category
        if (selectedTag) filters.tag = selectedTag
        onFilter(filters)
    }

    // 处理标签选择
    const handleTagSelect = (tag: string | undefined) => {
        setSelectedTag(tag)
        const filters: { category?: string; tag?: string; search?: string } = {}
        if (searchKeyword) filters.search = searchKeyword
        if (selectedCategory) filters.category = selectedCategory
        if (tag) filters.tag = tag
        onFilter(filters)
    }

    // 清除所有筛选
    const clearFilters = () => {
        setSearchKeyword('')
        setSelectedCategory(undefined)
        setSelectedTag(undefined)
        onFilter({})
    }

    return (
        <div className="space-y-6">
            {/* 搜索框 */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-gray-800/50 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-700"
            >
                <h3 className="flex items-center text-white font-semibold mb-4">
                    <Search className="w-5 h-5 mr-2" />
                    搜索文章
                </h3>
                <div className="relative">
                    <input
                        type="text"
                        placeholder="搜索标题、内容或标签..."
                        value={searchKeyword}
                        onChange={(e) => handleSearch(e.target.value)}
                        className="w-full px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors text-sm"
                    />
                    <Search className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
                </div>
            </motion.div>

            {/* 分类筛选 */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="bg-gray-800/50 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-700"
            >
                <h3 className="flex items-center text-white font-semibold mb-4">
                    <Folder className="w-5 h-5 mr-2" />
                    分类
                </h3>
                <div className="space-y-2">
                    <button
                        onClick={() => handleCategorySelect(undefined)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${!selectedCategory
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                            }`}
                    >
                        全部分类
                    </button>
                    {categories.map(category => (
                        <button
                            key={category}
                            onClick={() => handleCategorySelect(category)}
                            className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${selectedCategory === category
                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                                }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* 标签筛选 */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-gray-800/50 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-700"
            >
                <h3 className="flex items-center text-white font-semibold mb-4">
                    <Tag className="w-5 h-5 mr-2" />
                    标签
                </h3>
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => handleTagSelect(undefined)}
                        className={`px-3 py-1 rounded-full transition-colors text-xs ${!selectedTag
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : 'bg-gray-700/50 text-gray-400 hover:text-white hover:bg-gray-600/50'
                            }`}
                    >
                        全部标签
                    </button>
                    {tags.map(tag => (
                        <button
                            key={tag}
                            onClick={() => handleTagSelect(tag)}
                            className={`px-3 py-1 rounded-full transition-colors text-xs ${selectedTag === tag
                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                : 'bg-gray-700/50 text-gray-400 hover:text-white hover:bg-gray-600/50'
                                }`}
                        >
                            {tag}
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* 清除筛选 */}
            {(searchKeyword || selectedCategory || selectedTag) && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                >
                    <button
                        onClick={clearFilters}
                        className="w-full px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-colors text-sm"
                    >
                        清除所有筛选
                    </button>
                </motion.div>
            )}
        </div>
    )
} 