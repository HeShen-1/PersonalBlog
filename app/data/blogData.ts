import { BlogPost } from '../types/blog'

/**
 * 博客文章数据
 * 用于静态展示，包含多篇文章的完整信息
 */
export const mockBlogPosts: BlogPost[] = [
    {
        id: '1',
        slug: 'react-18-features',
        title: 'React 18 新特性深度解析：并发渲染与自动批处理',
        excerpt: '深入探讨 React 18 带来的革命性变化，包括并发渲染、自动批处理、Suspense 改进等核心特性，以及这些特性如何提升应用性能和用户体验。',
        author: {
            name: 'River',
            avatar: '/image/ico/R.png'
        },
        publishDate: '2025-06-25',
        updateDate: '2025-06-27',
        tags: ['React', 'JavaScript', '前端开发', '性能优化'],
        coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '前端技术',
        featured: true,
        status: 'published',
        markdownFile: '/posts/react-18-features.md'
    },
    {
        id: '2',
        slug: 'typescript-5-0-guide',
        title: 'TypeScript 5.0 完全指南：装饰器、const 断言与性能提升',
        excerpt: 'TypeScript 5.0 正式发布！本文详细介绍了新版本的装饰器支持、const 断言优化、性能改进等重要更新，帮助开发者快速上手新特性。',
        author: {
            name: 'River',
            avatar: '/image/ico/R.png'
        },
        publishDate: '2025-06-25',
        tags: ['TypeScript', 'JavaScript', '类型系统', '开发工具'],
        coverImage: 'https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '编程语言',
        featured: false,
        status: 'published',
        markdownFile: '/posts/typescript-5-0-guide.md'
    },
    {
        id: '3',
        slug: 'spring-boot-microservices',
        title: 'Spring Boot 3.x 微服务架构最佳实践',
        excerpt: '基于 Spring Boot 3.x 构建企业级微服务架构的完整指南，涵盖服务发现、配置管理、链路追踪、容错处理等核心话题。',
        author: {
            name: 'River',
            avatar: '/image/ico/R.png'
        },
        publishDate: '2025-06-25',
        tags: ['Spring Boot', 'Java', '微服务', '后端开发'],
        coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '后端技术',
        featured: true,
        status: 'published',
        markdownFile: '/posts/spring-boot-microservices.md'
    },
    {
        id: '4',
        slug: 'vue-3-composition-api-advanced',
        title: 'Vue 3 Composition API 进阶技巧与最佳实践',
        excerpt: 'Composition API 是 Vue 3 的核心特性之一，本文分享在实际项目中使用 Composition API 的进阶技巧和最佳实践经验。',
        author: {
            name: 'River',
            avatar: '/image/ico/R.png'
        },
        publishDate: '2025-07-02',
        tags: ['Vue.js', 'Composition API', '前端框架', 'JavaScript'],
        coverImage: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '前端技术',
        featured: false,
        status: 'published',
        markdownFile: '/posts/vue-3-composition-api-advanced.md'
    },
    {
        id: '5',
        slug: 'mysql-8-performance-tuning',
        title: 'MySQL 8.0 性能优化实战：索引设计与查询调优',
        excerpt: '数据库性能直接影响应用体验，本文深入分析 MySQL 8.0 的性能优化策略，包括索引设计原则、查询优化技巧和监控方法。',
        author: {
            name: 'River',
            avatar: '/image/ico/R.png'
        },
        publishDate: '2025-07-02',
        tags: ['MySQL', '数据库', '性能优化', 'SQL'],
        coverImage: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '数据库',
        featured: false,
        status: 'published',
        markdownFile: '/posts/mysql-8-performance-tuning.md'
    },
    {
        id: '6',
        slug: 'docker-deployment-guide',
        title: 'Docker 容器化部署完全指南：从开发到生产',
        excerpt: '容器化已成为现代应用部署的标准实践，本文详细介绍如何使用 Docker 构建、部署和管理应用容器，从开发环境到生产环境的完整流程。',
        author: {
            name: 'River',
            avatar: '/image/ico/R.png'
        },
        publishDate: '2025-07-02',
        tags: ['Docker', '容器化', 'DevOps', '部署'],
        coverImage: 'https://images.unsplash.com/photo-1605745341112-85968b19335a?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '运维部署',
        featured: true,
        status: 'published',
        markdownFile: '/posts/docker-deployment-guide.md'
    },
    {
        id: '7',
        slug: 'redis-caching-and-distributed-locks',
        title: 'Redis 缓存策略与分布式锁实现',
        excerpt: 'Redis 在现代应用架构中扮演重要角色，本文详细讲解 Redis 的缓存策略选择、分布式锁实现方案以及常见的性能优化技巧。',
        author: {
            name: 'River',
            avatar: '/image/ico/R.png'
        },
        publishDate: '2025-07-02',
        tags: ['Redis', '缓存', '分布式', 'NoSQL'],
        coverImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '数据库',
        featured: false,
        status: 'published',
        markdownFile: '/posts/redis-caching-and-distributed-locks.md'
    },
    {
        id: '8',
        slug: 'ai-llm-integration',
        title: 'AI 大模型集成实战：从 API 调用到智能应用开发',
        excerpt: '随着 AI 技术的快速发展，如何将大模型集成到实际应用中成为热门话题。本文分享大模型 API 集成的实践经验和应用开发技巧。',
        author: {
            name: 'River',
            avatar: '/image/ico/R.png'
        },
        publishDate: '2025-07-02',
        tags: ['AI', '大模型', 'API集成', '人工智能'],
        coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: '/posts/ai-llm-integration.md'
    },
    {
        id: '9',
        slug: 'nextjs-14-app-router-deep-dive',
        title: 'Next.js 14 App Router 深度解析与实践应用',
        excerpt: 'Next.js 14 的 App Router 带来了全新的路由体验，本文深入分析其工作原理、最佳实践以及在实际项目中的应用场景。',
        author: {
            name: 'River',
            avatar: '/image/ico/R.png'
        },
        publishDate: '2025-07-02',
        tags: ['Next.js', 'React', 'App Router', '全栈开发'],
        coverImage: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '前端技术',
        featured: false,
        status: 'published',
        markdownFile: '/posts/nextjs-14-app-router-deep-dive.md'
    }
]

/**
 * 获取所有文章标签
 * @returns 标签数组，按使用频率排序
 */
export const getAllTags = (): string[] => {
    const tagCount = new Map<string, number>()

    mockBlogPosts.forEach(post => {
        post.tags.forEach(tag => {
            tagCount.set(tag, (tagCount.get(tag) || 0) + 1)
        })
    })

    return Array.from(tagCount.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([tag]) => tag)
}

/**
 * 获取所有文章分类
 * @returns 分类数组
 */
export const getAllCategories = (): string[] => {
    const categories = new Set<string>()

    mockBlogPosts.forEach(post => {
        if (post.category) {
            categories.add(post.category)
        }
    })

    return Array.from(categories)
}

/**
 * 获取特色文章
 * @returns 特色文章列表
 */
export const getFeaturedPosts = (): BlogPost[] => {
    return mockBlogPosts.filter(post => post.featured)
}

/**
 * 根据标签获取相关文章
 * @param tag 标签名称
 * @param limit 返回数量限制
 * @returns 相关文章列表
 */
export const getPostsByTag = (tag: string, limit?: number): BlogPost[] => {
    const posts = mockBlogPosts.filter(post =>
        post.tags.some(postTag => postTag.toLowerCase() === tag.toLowerCase())
    )

    return limit ? posts.slice(0, limit) : posts
}

/**
 * 根据分类获取文章
 * @param category 分类名称
 * @param limit 返回数量限制
 * @returns 分类下的文章列表
 */
export const getPostsByCategory = (category: string, limit?: number): BlogPost[] => {
    const posts = mockBlogPosts.filter(post =>
        post.category?.toLowerCase() === category.toLowerCase()
    )

    return limit ? posts.slice(0, limit) : posts
}

/**
 * 根据slug获取文章详情
 * @param slug 文章的URL标识符
 * @returns 文章对象，如果未找到返回undefined
 */
export const getPostBySlug = (slug: string): BlogPost | undefined => {
    return mockBlogPosts.find(post => post.slug === slug)
}

/**
 * 获取所有文章的slug列表（用于生成静态路由）
 * @returns slug数组
 */
export const getAllPostSlugs = (): string[] => {
    return mockBlogPosts.map(post => post.slug)
}
