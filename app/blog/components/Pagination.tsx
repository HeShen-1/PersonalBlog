import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'

interface PaginationProps {
    /** 当前页码 */
    currentPage: number
    /** 总页数 */
    totalPages: number
    /** 页码变化回调函数 */
    onPageChange: (page: number) => void
    /** 每页显示数量 */
    pageSize?: number
    /** 总条数 */
    total?: number
}

/**
 * 分页组件
 * 支持页码跳转、上下页导航的响应式分页组件
 */
export default function Pagination({
    currentPage,
    totalPages,
    onPageChange,
    pageSize = 10,
    total = 0
}: PaginationProps) {
    // 如果只有一页或没有数据，不显示分页
    if (totalPages <= 1) {
        return null
    }

    /**
     * 生成显示的页码数组
     * 智能显示页码，避免显示过多页码按钮
     */
    const generatePageNumbers = (): (number | string)[] => {
        const pages: (number | string)[] = []
        const showEllipsis = totalPages > 7

        if (!showEllipsis) {
            // 页数较少时显示所有页码
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i)
            }
        } else {
            // 页数较多时智能显示
            if (currentPage <= 4) {
                // 当前页在前面时
                for (let i = 1; i <= 5; i++) {
                    pages.push(i)
                }
                pages.push('ellipsis')
                pages.push(totalPages)
            } else if (currentPage >= totalPages - 3) {
                // 当前页在后面时
                pages.push(1)
                pages.push('ellipsis')
                for (let i = totalPages - 4; i <= totalPages; i++) {
                    pages.push(i)
                }
            } else {
                // 当前页在中间时
                pages.push(1)
                pages.push('ellipsis')
                for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                    pages.push(i)
                }
                pages.push('ellipsis')
                pages.push(totalPages)
            }
        }

        return pages
    }

    const pageNumbers = generatePageNumbers()

    // 计算显示范围
    const startItem = (currentPage - 1) * pageSize + 1
    const endItem = Math.min(currentPage * pageSize, total)

    return (
        <div className="glass flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0 p-6">
            {/* 左侧：显示范围信息 */}
            <div className="text-sm text-gray-600 dark:text-gray-400">
                显示 <span className="font-medium text-emerald-300">{startItem}</span> 到{' '}
                <span className="font-medium text-emerald-300">{endItem}</span> 条，
                共 <span className="font-medium text-emerald-300">{total}</span> 条记录
            </div>

            {/* 右侧：分页控件 */}
            <div className="flex items-center space-x-2">
                {/* 上一页按钮 */}
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`flex items-center space-x-2 rounded-xl px-4 py-2 transition-all duration-200 hover:scale-105 active:scale-95 ${currentPage === 1
                        ? 'text-gray-400 cursor-not-allowed bg-gray-100/10 dark:bg-gray-800/10'
                        : 'text-gray-700 dark:text-gray-300 bg-white/10 dark:bg-black/20 hover:bg-white/20 dark:hover:bg-black/30 border border-white/20'
                        }`}
                >
                    <ChevronLeft size={16} />
                    <span className="hidden sm:block">上一页</span>
                </button>

                {/* 页码按钮 */}
                <div className="flex items-center space-x-1">
                    {pageNumbers.map((page, index) => (
                        <div key={index}>
                            {page === 'ellipsis' ? (
                                <div className="px-3 py-2 text-gray-400">
                                    <MoreHorizontal size={16} />
                                </div>
                            ) : (
                                <button
                                    onClick={() => onPageChange(page as number)}
                                    className={`h-10 w-10 rounded-xl font-medium transition-all duration-200 hover:scale-110 active:scale-90 ${currentPage === page
                                        ? 'bg-emerald-400 text-black shadow-lg shadow-emerald-400/25'
                                        : 'text-gray-700 dark:text-gray-300 bg-white/10 dark:bg-black/20 hover:bg-white/20 dark:hover:bg-black/30 border border-white/20'
                                        }`}
                                >
                                    {page}
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                {/* 下一页按钮 */}
                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 ${currentPage === totalPages
                        ? 'text-gray-400 cursor-not-allowed bg-gray-100/10 dark:bg-gray-800/10'
                        : 'text-gray-700 dark:text-gray-300 bg-white/10 dark:bg-black/20 hover:bg-white/20 dark:hover:bg-black/30 border border-white/20'
                        }`}
                >
                    <span className="hidden sm:block">下一页</span>
                    <ChevronRight size={16} />
                </button>
            </div>
        </div>
    )
}

/**
 * 简化版分页组件
 * 仅显示基本的上下页导航
 */
export function SimplePagination({ currentPage, totalPages, onPageChange }: Omit<PaginationProps, 'pageSize' | 'total'>) {
    if (totalPages <= 1) {
        return null
    }

    return (
        <div className="glass flex items-center justify-center space-x-4 p-4">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all duration-300 ${currentPage === 1
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-white bg-emerald-400/20 hover:bg-emerald-400/30 border border-emerald-400/30'
                    }`}
            >
                <ChevronLeft size={16} />
                <span>上一页</span>
            </button>

            <div className="px-4 py-2 text-gray-700 dark:text-gray-300">
                <span className="font-medium">{currentPage}</span> / <span className="font-medium">{totalPages}</span>
            </div>

            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all duration-300 ${currentPage === totalPages
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-white bg-emerald-400/20 hover:bg-emerald-400/30 border border-emerald-400/30'
                    }`}
            >
                <span>下一页</span>
                <ChevronRight size={16} />
            </button>
        </div>
    )
} 