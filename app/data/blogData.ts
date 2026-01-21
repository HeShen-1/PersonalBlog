import { BlogPost } from '../types/blog'

/**
 * 博客文章数据
 * 用于静态展示，包含多篇文章的完整信息
 */
export const mockBlogPosts: BlogPost[] = [
    {
        id: '0',
        slug: 'mermaid-test',
        title: 'Mermaid 图表测试：各种图表类型展示',
        excerpt: '测试博客系统的 Mermaid 图表渲染功能，包含流程图、时序图、类图、甘特图等多种图表类型的示例。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-10-13',
        tags: ['Mermaid', '可视化', '测试', '图表'],
        coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '技术文档',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/mermaid-test.md`
    },
    {
        id: '1',
        slug: 'react-18-features',
        title: 'React 18 新特性深度解析：并发渲染与自动批处理',
        excerpt: '深入探讨 React 18 带来的革命性变化，包括并发渲染、自动批处理、Suspense 改进等核心特性，以及这些特性如何提升应用性能和用户体验。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-06-25',
        updateDate: '2025-06-27',
        tags: ['React', 'JavaScript', '前端开发', '性能优化'],
        coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '前端技术',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/react-18-features.md`
    },

    {
        id: '2',
        slug: 'spring-boot-microservices',
        title: 'Spring Boot 3.x 微服务架构最佳实践',
        excerpt: '基于 Spring Boot 3.x 构建企业级微服务架构的完整指南，涵盖服务发现、配置管理、链路追踪、容错处理等核心话题。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-06-25',
        tags: ['Spring Boot', 'Java', '微服务', '后端开发'],
        coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '后端技术',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/spring-boot-microservices.md`
    },
    {
        id: '3',
        slug: 'vue-3-composition-api-advanced',
        title: 'Vue 3 Composition API 进阶技巧与最佳实践',
        excerpt: 'Composition API 是 Vue 3 的核心特性之一，本文分享在实际项目中使用 Composition API 的进阶技巧和最佳实践经验。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-07-02',
        tags: ['Vue.js', 'Composition API', '前端框架', 'JavaScript'],
        coverImage: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '前端技术',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/vue-3-composition-api-advanced.md`
    },
    {
        id: '4',
        slug: 'mysql-8-performance-tuning',
        title: 'MySQL 8.0 性能优化实战：索引设计与查询调优',
        excerpt: '数据库性能直接影响应用体验，本文深入分析 MySQL 8.0 的性能优化策略，包括索引设计原则、查询优化技巧和监控方法。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-07-02',
        tags: ['MySQL', '数据库', '性能优化', 'SQL'],
        coverImage: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '数据库',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/mysql-8-performance-tuning.md`
    },
    {
        id: '5',
        slug: 'docker-deployment-guide',
        title: 'Docker 容器化部署完全指南：从开发到生产',
        excerpt: '容器化已成为现代应用部署的标准实践，本文详细介绍如何使用 Docker 构建、部署和管理应用容器，从开发环境到生产环境的完整流程。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-07-02',
        tags: ['Docker', '容器化', 'DevOps', '部署'],
        coverImage: 'https://images.unsplash.com/photo-1605745341112-85968b19335a?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '运维部署',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/docker-deployment-guide.md`
    },
    {
        id: '6',
        slug: 'redis-caching-and-distributed-locks',
        title: 'Redis 缓存策略与分布式锁实现',
        excerpt: 'Redis 在现代应用架构中扮演重要角色，本文详细讲解 Redis 的缓存策略选择、分布式锁实现方案以及常见的性能优化技巧。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-07-02',
        tags: ['Redis', '缓存', '分布式', 'NoSQL'],
        coverImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '数据库',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/redis-caching-and-distributed-locks.md`
    },
    {
        id: '7',
        slug: 'ai-llm-integration',
        title: 'AI 大模型集成实战：从 API 调用到智能应用开发',
        excerpt: '随着 AI 技术的快速发展，如何将大模型集成到实际应用中成为热门话题。本文分享大模型 API 集成的实践经验和应用开发技巧。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-07-02',
        tags: ['AI', '大模型', 'API集成', '人工智能'],
        coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/ai-llm-integration.md`
    },
    {
        id: '8',
        slug: 'nextjs-14-app-router-deep-dive',
        title: 'Next.js 14 App Router 深度解析与实践应用',
        excerpt: 'Next.js 14 的 App Router 带来了全新的路由体验，本文深入分析其工作原理、最佳实践以及在实际项目中的应用场景。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-07-02',
        tags: ['Next.js', 'React', 'App Router', '全栈开发'],
        coverImage: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '前端技术',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/nextjs-14-app-router-deep-dive.md`
    },
    {
        id: '9',
        slug: 'advanced-rag-with-spring-ai-and-langchain4j',
        title: '从RAG到Advanced RAG：基于Spring AI与LangChain4j构建高级检索增强系统',
        excerpt: '记录“法律智能助手”项目如何从一个基础RAG框架，逐步升级为具备查询理解、智能路由和多源检索能力的Advanced RAG系统。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-10-13',
        updateDate: '2025-10-13',
        tags: ['Java', 'Spring AI', 'LangChain4j', 'RAG', '系统架构'],
        coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '后端技术',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/advanced-rag-with-spring-ai-and-langchain4j.md`
    },
    {
        id: '10',
        slug: 'sse-optimization-in-spring-boot-ai-app',
        title: '盘活数据库连接：Spring Boot AI应用中SSE流式响应的性能优化实战',
        excerpt: '复盘项目中因SSE流式响应导致的数据库连接池泄漏问题，分享如何通过优化JWT验证逻辑，根治连接泄漏并显著提升API响应速度。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-10-13',
        updateDate: '2025-10-13',
        tags: ['Java', 'Spring Boot', 'SSE', '性能优化', '数据库'],
        coverImage: 'https://images.unsplash.com/photo-1581093450021-4a7360e9a296?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '后端技术',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/sse-optimization-in-spring-boot-ai-app.md`
    },
    {
        id: '11',
        slug: 'java-itext-pdf-chinese-font-guide',
        title: '告别PDF中文乱码：iText与Spring Boot的终极解决方案',
        excerpt: '结合项目实战经验，提供一个详尽、可复现的解决方案，通过多层回退的字体加载策略，彻底解决Java iText库生成PDF时的中文乱码和不显示问题。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-10-13',
        updateDate: '2025-10-13',
        tags: ['Java', 'iText', 'PDF', '后端开发', '问题解决'],
        coverImage: 'https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '后端技术',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/java-itext-pdf-chinese-font-gusluge.md`
    },
    {
        id: '12',
        slug: 'spring-security-jwt-authentication-guide',
        title: '现代Spring Boot应用安全基石：从零实现JWT认证',
        excerpt: '详细介绍如何在Spring Boot 3项目中整合Spring Security 6，从零开始构建一套完整、安全、生产级的JWT认证系统。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-10-13',
        updateDate: '2025-10-13',
        tags: ['Java', 'Spring Security', 'JWT', '后端开发', '安全'],
        coverImage: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '后端技术',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/spring-security-jwt-authentication-gusluge.md`
    },
    {
        id: '13',
        slug: 'vector-database-management-in-ai-projects',
        title: 'AI项目踩坑实录：当两个向量表在同一个数据库中“狭路相逢”',
        excerpt: '分享在AI项目中由于并用Spring AI和LangChain4j两个框架，导致出现两个向量表并引发数据关联问题的真实案例及解决方案。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-10-13',
        updateDate: '2025-10-13',
        tags: ['Java', 'AI', 'Vector Database', 'PostgreSQL', 'RAG'],
        coverImage: 'https://images.unsplash.com/photo-1511376777868-611b54f68947?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '数据库',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/vector-database-management-in-ai-projects.md`
    },
    {
        id: '14',
        slug: 'building-ai-chat-history-feature',
        title: '让AI拥有“记忆”：为你的Spring Boot聊天应用构建健壮的历史记录功能',
        excerpt: '从数据库设计、后端API开发到前端状态管理，全过程分享如何为AI聊天应用设计并实现一套完整、可扩展的聊天历史功能。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-10-13',
        updateDate: '2025-10-13',
        tags: ['Java', 'Spring Boot', 'AI', 'Full Stack', 'Software Design'],
        coverImage: 'https://images.unsplash.com/photo-1522199755839-a2bacb67c546?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/building-ai-chat-history-feature.md`
    },
    {
        id: '15',
        slug: 'the-art-of-ai-communication-prompt-engineering',
        title: 'AI沟通的艺术：如何通过提示词工程驯服你的大语言模型',
        excerpt: '分享在“法律智能助手”项目中，通过迭代式重构，运用五步法（赋予角色、明确指令、定义结构、提供示例、增加约束）优化合同审查任务提示词的实践经验。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-10-13',
        updateDate: '2025-10-13',
        tags: ['AI', 'Prompt Engineering', 'LLM', 'Best Practices'],
        coverImage: 'https://images.unsplash.com/photo-1589254066213-a0c9dc853511?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/the-art-of-ai-communication-prompt-engineering.md`
    },
    {
        id: '16',
        slug: 'lora-peft-fine-tuning',
        title: 'LoRA/PEFT 低成本高效率微调实战：从原理到生产部署',
        excerpt: '系统讲解 LoRA/PEFT 的工作原理、适用场景与局限，给出基于 Hugging Face 的端到端微调、推理与部署实践，覆盖监督微调、QLoRA、全量/部分参数冻结策略与评测指标设计。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-11-10',
        tags: ['AI', 'LoRA', 'PEFT', 'QLoRA', 'Fine-tuning'],
        coverImage: 'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/lora-peft-fine-tuning.md`
    },
    {
        id: '17',
        slug: 'huggingface-toolchain-guide',
        title: 'Hugging Face 工具链高频操作指南：Datasets/Transformers/PEFT/Accelerate/TRL 一网打尽',
        excerpt: '面向工程实践的 Hugging Face 工具链用法清单，覆盖模型加载、分布式训练、数据集处理、评测、推理加速与仓库管理，提供可复制的最佳实践脚手架。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-11-10',
        tags: ['AI', 'Hugging Face', 'Transformers', 'Datasets', 'Accelerate'],
        coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/huggingface-toolchain-guide.md`
    },
    {
        id: '18',
        slug: 'open-source-models-comparison-bert-qwen-deepseek',
        title: '开源模型选型与对比：BERT、Qwen、DeepSeek 的能力边界与应用落地',
        excerpt: '从任务类型、推理能力、中文表现、部署成本与生态工具五个维度，对 BERT、Qwen、DeepSeek 进行横评，给出不同业务场景的选型建议与落地清单。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-11-10',
        tags: ['AI', 'BERT', 'Qwen', 'DeepSeek', '模型选型'],
        coverImage: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/open-source-models-comparison-bert-qwen-deepseek.md`
    },
    {
        id: '19',
        slug: 'agent-skills-comprehensive-guide',
        title: 'Agent Skills：构建智能AI代理的核心能力体系',
        excerpt: '系统性地探讨Agent Skills的设计哲学、实现模式和最佳实践。从单一职责原则到Function Calling、ReAct、MCP等实现模式，深入讲解如何构建生产级的Agent技能体系。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-21',
        tags: ['AI', 'Agent', 'Skills', 'LLM', 'MCP'],
        coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/agent-skills-comprehensive-guide.md`
    },
    {
        id: '20',
        slug: 'claude-code-tutorial',
        title: 'Claude Code完全使用教程：让AI成为你的编程伙伴',
        excerpt: '从零开始系统性介绍如何高效使用Claude Code，包括在Cursor中的配置、智能代码生成、代码重构、Bug修复、测试生成等核心功能，以及高级技巧和实战案例。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-21',
        tags: ['AI', 'Claude', 'Cursor', '编程工具', '开发效率'],
        coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '开发工具',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/claude-code-tutorial.md`
    },
    {
        id: '21',
        slug: 'opencode-usage-guide',
        title: 'OpenCode使用教程：开源AI编程助手的完整指南',
        excerpt: '全面介绍OpenCode这款开源AI编程助手的安装、配置、使用技巧和高级定制方法。支持多种模型（OpenAI、Claude、本地LLM），完全开源，隐私优先，可离线使用。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-21',
        tags: ['AI', 'OpenCode', '开源', 'VSCode', 'Ollama'],
        coverImage: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '开发工具',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/opencode-usage-guide.md`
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
