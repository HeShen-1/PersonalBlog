/**
 * 博客文章接口定义
 */
export interface BlogPost {
    /** 文章唯一标识 */
    id: string
    /** URL友好的文章标识符，用于动态路由 */
    slug: string
    /** 文章标题 */
    title: string
    /** 文章摘要/简介 */
    excerpt: string
    /** 文章内容（Markdown格式） */
    content?: string
    /** Markdown文件路径（相对于public目录） */
    markdownFile?: string
    /** 作者信息 */
    author: {
        /** 作者姓名 */
        name: string
        /** 作者头像URL */
        avatar?: string
    }
    /** 发布日期 */
    publishDate: string
    /** 最后更新日期 */
    updateDate?: string
    /** 文章标签 */
    tags: string[]
    /** 文章封面图片URL */
    coverImage?: string
    /** 浏览量 */
    viewCount: number
    /** 点赞数 */
    likeCount?: number
    /** 评论数 */
    commentCount?: number
    /** 文章分类 */
    category?: string
    /** 是否置顶 */
    featured?: boolean
    /** 文章状态 */
    status: 'published' | 'draft' | 'archived'
}

/**
 * 分页信息接口
 */
export interface PaginationInfo {
    /** 当前页码 */
    currentPage: number
    /** 总页数 */
    totalPages: number
    /** 每页条数 */
    pageSize: number
    /** 总条数 */
    total: number
    /** 是否有上一页 */
    hasPrev: boolean
    /** 是否有下一页 */
    hasNext: boolean
}

/**
 * 博客查询参数接口
 */
export interface BlogQueryParams {
    /** 页码 */
    page?: number
    /** 每页条数 */
    pageSize?: number
    /** 搜索关键词 */
    keyword?: string
    /** 标签过滤 */
    tag?: string
    /** 分类过滤 */
    category?: string
    /** 排序方式 */
    sortBy?: 'publishDate' | 'viewCount' | 'likeCount'
    /** 排序顺序 */
    sortOrder?: 'asc' | 'desc'
}

/**
 * 评论接口定义
 */
export interface Comment {
    /** 评论ID */
    id: string
    /** 评论内容 */
    content: string
    /** 评论者信息 */
    author: {
        /** 评论者姓名 */
        name: string
        /** 评论者头像 */
        avatar?: string
        /** 评论者邮箱 */
        email?: string
    }
    /** 评论时间 */
    createdAt: string
    /** 父评论ID（用于回复） */
    parentId?: string
    /** 点赞数 */
    likeCount?: number
    /** 子评论列表 */
    replies?: Comment[]
} 