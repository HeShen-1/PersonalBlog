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
    },
    {
        id: '22',
        slug: 'ai-agent-memory-architecture',
        title: 'AI Agent 内存体系设计：从短期记忆到长期知识的完整架构',
        excerpt: '深入探讨 AI Agent 内存体系的设计原理、实现模式和最佳实践，涵盖从对话级别的短期记忆到跨会话的长期知识存储的完整技术栈。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'Agent', 'Memory', '架构设计', 'LLM'],
        coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/ai-agent-memory-architecture.md`
    },
    {
        id: '23',
        slug: 'ai-agent-security-best-practices',
        title: 'AI Agent 安全最佳实践：构建可靠的智能体系统',
        excerpt: 'AI Agent 正在从实验性工具走向生产应用，深入探讨 AI Agent 安全的核心威胁模型、OWASP 安全指南，以及构建安全 Agent 系统的最佳实践。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'Agent', 'Security', '安全', 'Best Practices'],
        coverImage: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/ai-agent-security-best-practices.md`
    },
    {
        id: '24',
        slug: 'ai-app-cicd-pipelines',
        title: 'AI 应用 CI/CD 流水线最佳实践',
        excerpt: '将 AI/LLM 应用纳入现代软件工程流程是确保产品质量和开发效率的关键。详细介绍如何构建完整的 AI 应用 CI/CD 流水线，包括 RAG 管道测试、LLM 集成测试、提示词部署工作流、模型版本管理以及生产环境监控。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'CI/CD', 'DevOps', 'LLM', '测试'],
        coverImage: 'https://images.unsplash.com/photo-1605745341112-85968b19335a?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '运维部署',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/ai-app-cicd-pipelines.md`
    },
    {
        id: '25',
        slug: 'ai-code-review-tool-ecosystem',
        title: 'AI 代码审查工具生态全景：智能化代码质量保障',
        excerpt: 'AI 代码审查工具正在革新代码审查流程，通过自动化分析、上下文理解和智能建议，让代码审查更高效、更全面。全面介绍当前主流的 AI 代码审查工具，包括它们的功能特点、集成方式和最佳实践。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'Code Review', '代码质量', '开发工具', 'GitHub'],
        coverImage: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '开发工具',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/ai-code-review-tool-ecosystem.md`
    },
    {
        id: '26',
        slug: 'autogpt-evolution-analysis',
        title: 'AutoGPT 演进分析：从开源实验到 AI Agent 范式',
        excerpt: 'AutoGPT 的出现标志着 AI Agent 研究的一个重要里程碑。深入分析 AutoGPT 的技术演进历程、核心架构变化、关键创新点，以及它对整个 AI Agent 生态系统的影响。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'AutoGPT', 'Agent', 'GPT-4', '开源'],
        coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/autogpt-evolution-analysis.md`
    },
    {
        id: '27',
        slug: 'chinese-llms-ecosystem',
        title: '中国大语言模型生态全景：主流模型对比与选型指南',
        excerpt: '中国大语言模型产业在近年来经历了爆发式增长，从阿里巴巴的通义千问到百度的文心一言，从智谱 GLM 到 DeepSeek。全面梳理中国主流大语言模型的产品线、技术特点、定价策略和适用场景。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'LLM', 'Qwen', 'DeepSeek', '模型选型'],
        coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/chinese-llms-ecosystem.md`
    },
    {
        id: '28',
        slug: 'function-calling-evolution',
        title: 'Function Calling 进化论：从工具调用到智能代理的完整演进',
        excerpt: 'Function Calling（函数调用/工具使用）是现代 AI Agent 的核心能力之一。深入解析 function calling 的技术演进、主流框架的实现差异，以及如何构建生产级的工具调用系统。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'Function Calling', 'Agent', 'OpenAI', 'Tools'],
        coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/function-calling-evolution.md`
    },
    {
        id: '29',
        slug: 'graphrag-complete-guide',
        title: 'GraphRAG 全解析：从局部到全局的知识推理革命',
        excerpt: '微软研究院发布的 GraphRAG 通过构建知识图谱，将分散的文档连接成有结构的信息网络，实现了从"局部检索"到"全局理解"的质的飞跃。深入剖析GraphRAG的架构设计、核心算法、最佳实践。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'GraphRAG', 'RAG', '知识图谱', 'Microsoft'],
        coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/graphrag-complete-guide.md`
    },
    {
        id: '30',
        slug: 'kubernetes-ai-workload-scheduling',
        title: 'Kubernetes AI 工作负载调度：大规模模型服务架构实践',
        excerpt: '深入探讨 Kubernetes 上的 AI 工作负载调度策略，包括 GPU 资源管理、模型服务部署、批处理任务调度以及成本优化等核心主题。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['Kubernetes', 'AI', 'GPU', '调度', 'DevOps'],
        coverImage: 'https://images.unsplash.com/photo-1605745341112-85968b19335a?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '运维部署',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/kubernetes-ai-workload-scheduling.md`
    },
    {
        id: '31',
        slug: 'llm-fine-tuning-cost-analysis',
        title: 'LLM 微调成本分析：全参数微调、LoRA 与 QLoRA 对比指南',
        excerpt: '从 GPU 内存需求、训练时间、云服务成本、性能对比等多个维度，深入分析全参数微调、LoRA 和 QLoRA 三种主流方法的成本效益，帮助你在不同场景下做出最优选择。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'LLM', 'Fine-tuning', 'LoRA', 'QLoRA'],
        coverImage: 'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/llm-fine-tuning-cost-analysis.md`
    },
    {
        id: '32',
        slug: 'llm-token-optimization',
        title: 'AI Token 优化实战：成本控制与性能提升的完整指南',
        excerpt: '从 Token 计数与定价模型、上下文压缩技术、缓存策略、Prompt 优化、请求批处理等多个维度，系统性地讲解如何将 AI 应用的成本降低 70-90%，同时保持甚至提升响应质量。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'Token', '成本优化', 'LLM', '性能优化'],
        coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/llm-token-optimization.md`
    },
    {
        id: '33',
        slug: 'mcp-protocol-deep-dive',
        title: 'MCP 深度实战：AI Agent 工具交互的标准化革命',
        excerpt: 'Anthropic 推出的 Model Context Protocol (MCP) 是一个开放标准，旨在统一 AI 应用与外部工具、数据源的交互方式。从协议设计、SDK 使用、生产部署等多个维度，深入解析 MCP 的核心技术。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'MCP', 'Protocol', 'Anthropic', 'Agent'],
        coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/mcp-protocol-deep-dive.md`
    },
    {
        id: '34',
        slug: 'multimodal-rag-guide',
        title: '多模态 RAG 技术全景：从文本到图像的检索增强生成',
        excerpt: '多模态 RAG 通过融合不同模态的检索和理解能力，为 AI 系统提供了更全面的知识访问能力。深入探讨多模态 RAG 的技术架构、核心算法、实现方案和最佳实践。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'RAG', 'Multimodal', '多模态', 'Vision'],
        coverImage: 'https://images.unsplash.com/photo-1507146153580-69a1fe6d8aa1?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/multimodal-rag-guide.md`
    },
    {
        id: '35',
        slug: 'prompt-ab-testing-methodology',
        title: '提示词 A/B 测试方法论：系统化优化 LLM 应用质量',
        excerpt: '系统化的 A/B 测试方法可以将提示词优化从艺术转变为科学，通过数据驱动的方式持续提升应用质量。详细介绍提示词测试框架、实验设计方法、评估指标体系、统计显著性检验，以及生产环境监控的最佳实践。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'Prompt', 'A/B Testing', 'LLM', '测试'],
        coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/prompt-ab-testing-methodology.md`
    },
    {
        id: '36',
        slug: 'ragas-deep-practice',
        title: 'RAGAS 深度实践：构建企业级 RAG 评估体系',
        excerpt: 'RAGAS 是当前最流行、最专业的 RAG 评估框架，它提供了一系列标准化指标，帮助开发者从忠实度、答案相关性、上下文精度、上下文召回率等多个维度评估 RAG 系统。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'RAGAS', 'RAG', '评估', 'Testing'],
        coverImage: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/ragas-deep-practice.md`
    },
    {
        id: '37',
        slug: 'vector-db-deep-comparison',
        title: '向量数据库深度对比：生产环境选型指南（2025）',
        excerpt: '从架构特性、性能基准、成本分析、混合搜索能力等维度，对主流向量数据库进行深度对比，并提供基于不同场景的选型建议。',
        author: {
            name: 'River',
            avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png`
        },
        publishDate: '2025-01-22',
        tags: ['AI', 'Vector Database', 'Pinecone', 'Weaviate', 'Milvus'],
        coverImage: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '数据库',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/vector-db-deep-comparison.md`
    },
    // ========== 2026-06-22 新增30篇 ==========
    // === 技术文档 (3篇) ===
    {
        id: '38',
        slug: 'agent-harness-engineering',
        title: 'Agent Harness 工程化实战：从 Vibe Coding 到生产级 Agent',
        excerpt: '深入解析 Agent = Model + Harness 核心公式，六层Harness架构(记忆/技能/安全/上下文/多Agent/生命周期)，以及LangChain仅通过改进Harness将Terminal-Bench得分从52.8%提升到66.5%的实战案例。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Agent', 'Harness', 'Claude Code', 'Skills', '架构设计'],
        coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '技术文档',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/agent-harness-engineering.md`
    },
    {
        id: '39',
        slug: 'claude-code-skills-development',
        title: 'Claude Code Skills 开发完全指南：让AI编码助手学会你的项目',
        excerpt: '系统讲解Claude Code Skills的九大类别(Anthropic内部实践)、渐进式加载机制、SKILL.md最佳实践与避坑指南，手把手教你从零构建可复用的Agent Skill。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Claude Code', 'Skills', 'Agent', '开发工具', 'Best Practices'],
        coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '技术文档',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/claude-code-skills-development.md`
    },
    {
        id: '40',
        slug: 'cursor-ide-2026-advanced',
        title: 'Cursor IDE 2026进阶：从 Agent 到 Automation的五大范式转变',
        excerpt: '详解Cursor 2.6自动化Agent、Composer 1.5蒸馏模型、五大编程范式转变(先规划再执行/上下文管理/Rules+Skills/并行Agent/协作)、模型选择策略以及Vibe Coding工作流。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Cursor', 'IDE', 'AI编程', 'Automation', '开发工具'],
        coverImage: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '技术文档',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/cursor-ide-2026-advanced.md`
    },
    // === 前端技术 (3篇) ===
    {
        id: '41',
        slug: 'nextjs-16-deep-dive',
        title: 'Next.js 16 深度解析：Turbopack、"use cache"与AI原生工具链',
        excerpt: '全面解析Next.js 16的三大支柱：Turbopack稳定默认(2-5x构建提速)、`use cache`显式缓存范式革命、AI原生DevTools MCP让编码助手直连运行时上下文。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Next.js', 'React', 'Turbopack', '缓存', 'AI'],
        coverImage: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '前端技术',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/nextjs-16-deep-dive.md`
    },
    {
        id: '42',
        slug: 'tailwind-v4-complete-guide',
        title: 'Tailwind CSS v4 完全指南：Oxide引擎、CSS优先配置与迁移实战',
        excerpt: 'Tailwind CSS v4从零重写：Rust Oxide引擎带来100x增量构建、CSS-first配置告别tailwind.config.js、OKLCH广色域原生支持，附完整v3→v4迁移checklist。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Tailwind CSS', 'CSS', '前端开发', 'Oxide', 'OKLCH'],
        coverImage: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '前端技术',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/tailwind-v4-complete-guide.md`
    },
    {
        id: '43',
        slug: 'typescript-5-8-features',
        title: 'TypeScript 5.8 新特性实战：erasableSyntaxOnly与编译性能飞跃',
        excerpt: '详解TypeScript 5.8的erasableSyntaxOnly标志、条件返回类型分支检查、V8编译缓存2-3x提速，以及TypeScript 7 Go重写前瞻(预计10x编译提升)。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['TypeScript', 'JavaScript', '前端开发', '编译器', '性能优化'],
        coverImage: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '前端技术',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/typescript-5-8-features.md`
    },
    // === 后端技术 (3篇) ===
    {
        id: '44',
        slug: 'spring-boot-4-upgrade-guide',
        title: 'Spring Boot 4 & Spring Framework 7 升级实战：从3.x到4.0的平滑迁移',
        excerpt: 'Spring Framework 7内建容错(@Retryable)、自动配置模块化(47模块)、镜像减小19%/启动提速33%，完整的3.5.x→4.0迁移路径与依赖兼容性检查指南。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Spring Boot', 'Spring Framework', 'Java', '后端开发', '升级迁移'],
        coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '后端技术',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/spring-boot-4-upgrade-guide.md`
    },
    {
        id: '45',
        slug: 'java-ai-framework-comparison-2026',
        title: 'Java AI框架2026选型：Spring AI vs LangChain4j 企业级对比',
        excerpt: 'Spring AI 1.1.6与LangChain4j 1.15全方位对比：MCP/A2A协议支持、Agent模式成熟度、RAG实现方式、多Agent协作能力，含SB 3.5 EOL的迁移风险警告与决策矩阵。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Java', 'Spring AI', 'LangChain4j', 'AI', '框架对比'],
        coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '后端技术',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/java-ai-framework-comparison-2026.md`
    },
    {
        id: '46',
        slug: 'openclaw-architecture-deep-dive',
        title: 'OpenClaw 架构深度解析：多渠道AI Agent操作系统的三层设计',
        excerpt: '深入拆解OpenClaw的三层架构(25+ Channels→Agents→Tools/Skills)，ACP线程绑定支持在会话中启动Claude Code/Codex，10K+并发会话与K8s托管方案。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['OpenClaw', 'Agent', '架构设计', '多平台', '开源'],
        coverImage: 'https://images.unsplash.com/photo-1605745341112-85968b19335a?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '后端技术',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/openclaw-architecture-deep-dive.md`
    },
    // === 数据库 (2篇) ===
    {
        id: '47',
        slug: 'pgvector-production-optimization',
        title: 'PostgreSQL + PGVector 向量搜索实战：从入门到生产优化',
        excerpt: '深度解析PGVector生产环境的内存瓶颈(20-25KB/向量)、pgvector 0.8迭代索引扫描、halfvec量化(内存减半)、StreamingDiskANN磁盘索引、混合搜索RRF融合与规模决策框架。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['PostgreSQL', 'PGVector', '向量搜索', '性能优化', '数据库'],
        coverImage: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '数据库',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/pgvector-production-optimization.md`
    },
    {
        id: '48',
        slug: 'ai-app-database-architecture',
        title: 'AI应用数据库架构设计：向量库、关系库与缓存的协同之道',
        excerpt: '三种AI数据存储方案(大一统PG/独立向量DB/双PG混合)的决策矩阵、Redis三层缓存设计(查询结果/会话上下文/速率限制)、双向量表并存的踩坑与统一抽象层解法。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['数据库', '架构设计', 'Redis', 'PostgreSQL', 'AI'],
        coverImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '数据库',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/ai-app-database-architecture.md`
    },
    // === 运维部署 (2篇) ===
    {
        id: '49',
        slug: 'docker-k8s-ai-model-serving',
        title: 'Docker + K8s AI模型服务部署实战：从打包到生产',
        excerpt: '从多阶段Docker构建、模型权重外置、liveness vs readiness探针分离，到GPU MIG分区、vLLM PagedAttention、AWQ量化与成本优化的完整AI模型生产部署指南。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Docker', 'Kubernetes', 'AI', '模型部署', 'GPU'],
        coverImage: 'https://images.unsplash.com/photo-1605745341112-85968b19335a?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '运维部署',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/docker-k8s-ai-model-serving.md`
    },
    {
        id: '50',
        slug: 'ai-app-cicd-2026-update',
        title: 'AI应用CI/CD流水线2026版：从Git Push到生产API的自动化',
        excerpt: '全面更新AI应用CI/CD最佳实践：RAG管道自动化测试、提示词版本管理与回归测试、LLM集成测试框架、OpenTelemetry全链路追踪，以及模型切换时的测试策略。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['CI/CD', 'DevOps', 'AI', '测试', 'OpenTelemetry'],
        coverImage: 'https://images.unsplash.com/photo-1605745341112-85968b19335a?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '运维部署',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/ai-app-cicd-2026-update.md`
    },
    // === 人工智能 (10篇) ===
    {
        id: '51',
        slug: 'ai-agent-frameworks-2026-comparison',
        title: '2026 AI Agent框架全景对比：LangChain/LangGraph/LlamaIndex/CrewAI/AutoGPT选型决策',
        excerpt: '七大AI Agent框架全方位横评：能力矩阵、架构对比、代码示例、选型决策树，覆盖LangChain、LangGraph、LlamaIndex、CrewAI、AutoGPT、Spring AI、LangChain4j。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['AI', 'Agent', 'LangChain', 'LangGraph', 'LlamaIndex'],
        coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/ai-agent-frameworks-2026-comparison.md`
    },
    {
        id: '52',
        slug: 'langchain-vs-langgraph-2026',
        title: 'LangChain vs LangGraph 1.0：技术选型与架构演进',
        excerpt: '深度解析LangChain v1.0底层已构建在LangGraph之上的架构真相，同一任务的双框架代码对比，以及"何时用高层封装，何时直接控制状态图"的决策框架。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['LangChain', 'LangGraph', 'Agent', 'Python', '架构设计'],
        coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/langchain-vs-langgraph-2026.md`
    },
    {
        id: '53',
        slug: 'langgraph-production-patterns',
        title: 'LangGraph 生产级多Agent编排：七大实战模式',
        excerpt: 'LangGraph 1.0的七大生产模式(ReAct循环/顺序流水线/散集Saga/监督者门控/状态检查点/Human-in-the-Loop/审查批评循环)、状态管理最佳实践与400+企业部署经验。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['LangGraph', 'Agent', '多Agent', 'Python', '生产部署'],
        coverImage: 'https://images.unsplash.com/photo-1518432031352-d6fc5c10da5a?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/langgraph-production-patterns.md`
    },
    {
        id: '54',
        slug: 'llamaindex-2026-complete-guide',
        title: 'LlamaIndex 2026技术全景：从RAG框架到企业级自治Agent',
        excerpt: 'LlamaIndex战略转型深度解读：事件驱动Workflows API取代静态DAG、长时间运行文档Agent、混合检索(稀疏+稠密RRF)、LlamaParse 500M+页处理、14种索引类型与四层评估体系。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['LlamaIndex', 'RAG', 'Agent', 'Python', '文档处理'],
        coverImage: 'https://images.unsplash.com/photo-1504711434969-e33886168d6e?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/llamaindex-2026-complete-guide.md`
    },
    {
        id: '55',
        slug: 'crewai-flow-production-patterns',
        title: 'CrewAI多智能体编排进阶：Flow模式、结构化输出与生产部署',
        excerpt: 'CrewAI四大编排模式(顺序/层级/并行/Flow事件驱动)、Per-Agent LLM降本策略、Pydantic结构化输出、Guardrails+重试机制，以及OpenTelemetry生产可观测性。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['CrewAI', '多Agent', 'Agent', 'Python', '编排'],
        coverImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/crewai-flow-production-patterns.md`
    },
    {
        id: '56',
        slug: 'autogpt-platform-evolution-2026',
        title: 'AutoGPT平台演进：从自主实验到可视化Agent工厂',
        excerpt: 'AutoGPT从2023年实验CLI到2026年成熟可视化Agent平台的完整进化史：AutoPilot对话式编排、可视化Flow Builder、13个Telegram Bot块、以及"确定性工作流+LLM增强"的哲学转变。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['AutoGPT', 'Agent', '平台', '可视化', '开源'],
        coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/autogpt-platform-evolution-2026.md`
    },
    {
        id: '57',
        slug: 'gemini-enterprise-agent-platform',
        title: 'Gemini企业Agent平台深度解析：Google的Agent操作系统',
        excerpt: 'Google Cloud Next 2026发布的Gemini Enterprise Agent Platform四大支柱(Build/Scale/Govern/Optimize)、Agentic RAG(准确率+34%)、ADK开发示例与企业级安全治理架构。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Google', 'Gemini', 'Agent', '企业', 'ADK'],
        coverImage: 'https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/gemini-enterprise-agent-platform.md`
    },
    {
        id: '58',
        slug: 'qwen3-tts-complete-guide',
        title: 'Qwen3-TTS全解析：3秒语音克隆、VoiceDesign与Web应用构建',
        excerpt: '阿里千问开源的Qwen3-TTS全系列解析：双轨架构97ms首包延迟、3秒零样本语音克隆、VoiceDesign文本创造声音(独家)、Apache 2.0开源，以及与ElevenLabs的全方位对比。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['AI', 'TTS', 'Qwen', '语音合成', '开源'],
        coverImage: 'https://images.unsplash.com/photo-1589254066213-a0c9dc853511?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/qwen3-tts-complete-guide.md`
    },
    {
        id: '59',
        slug: 'claude-code-dynamic-workflows',
        title: 'Claude Code动态Workflows：Agent为自己编写编排引擎',
        excerpt: 'Anthropic 2026年6月发布的JavaScript工作流引擎深度解读：六大编排模式(Classify-and-act/Fan-out/Adversarial/Tournament/Loop-until-done)、子Agent独立上下文隔离与可恢复执行。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Claude Code', 'Workflows', 'Agent', 'Harness', '编排'],
        coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/claude-code-dynamic-workflows.md`
    },
    {
        id: '60',
        slug: 'react-ai-stack-2026',
        title: 'React + AI 技术栈2026：从RSC到AI Agent的下一代全栈范式',
        excerpt: 'React 19.2与Next.js 16的AI深度融合：三大集成模式(RSC+AI流式/AI Agent+MCP DevTools/use cache+AI内容)、智能表单、AI导航与Vercel AI SDK 2026最佳实践。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['React', 'Next.js', 'AI', '全栈', 'RSC'],
        coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '人工智能',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/react-ai-stack-2026.md`
    },
    // === 开发工具 (7篇) ===
    {
        id: '61',
        slug: 'ai-coding-tools-2026-comparison',
        title: '2026 AI编程工具链全景对比：Claude Code/Cursor/Codex/Antigravity/MiMo Code/Pi/Reasonix',
        excerpt: '七大AI编程工具全方位横评：SWE-bench得分、模型支持、多Agent能力、费用对比、缓存优化、选型决策矩阵，以及"Harness质量>模型选择"的2026核心趋势。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['AI编程', '工具对比', 'Claude Code', 'Cursor', 'Codex'],
        coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '开发工具',
        featured: true,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/ai-coding-tools-2026-comparison.md`
    },
    {
        id: '62',
        slug: 'google-antigravity-2-0',
        title: 'Google Antigravity 2.0 全解析：Agent优先的下一代开发平台',
        excerpt: 'Google I/O 2026发布的Antigravity 2.0五屏统一(桌面/CLI/SDK/API/企业)、动态子Agent并行、原生语音编码、定时后台任务，与Cursor/Codex的差异化对比。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Google', 'Antigravity', 'IDE', 'Agent', '开发工具'],
        coverImage: 'https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '开发工具',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/google-antigravity-2-0.md`
    },
    {
        id: '63',
        slug: 'pi-coding-agent-minimalist',
        title: 'Pi Coding Agent：极简主义终端编程代理的逆袭',
        excerpt: '仅4个工具+200 token提示词即达TerminalBench #2的Pi Coding Agent：极简哲学、15+LLM提供商、树形会话分支、状态化Cron任务，以及"减法是更难的加法"的架构思考。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Pi', '终端编程', 'Agent', '极简', '开源'],
        coverImage: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '开发工具',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/pi-coding-agent-minimalist.md`
    },
    {
        id: '64',
        slug: 'reasonix-deepseek-agent',
        title: 'Reasonix：DeepSeek原生的缓存优先编程Agent',
        excerpt: 'MIT开源的Reasonix以99.82%缓存命中率实现日成本$12(vs普通Agent $61+)：三区上下文架构、四阶段工具调用修复管道、Go重写单二进制，以及"缓存经济学"驱动的Agent设计理念。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Reasonix', 'DeepSeek', 'Agent', '缓存', '开源'],
        coverImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '开发工具',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/reasonix-deepseek-agent.md`
    },
    {
        id: '65',
        slug: 'mimo-code-open-source',
        title: '小米MiMo Code：挑战Claude Code的开源黑马',
        excerpt: '5人团队2周打造的MIT开源终端编程Agent：SWE-bench 82%(宣称超Claude Code)、3Agent协作、持久化记忆+Goal验收机制、免费内置MiMo-V2.5-Pro模型，以及初期Bug与潜力的客观评估。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['MiMo Code', '小米', '开源', 'Agent', '编程工具'],
        coverImage: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '开发工具',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/mimo-code-open-source.md`
    },
    {
        id: '66',
        slug: 'bun-2-deep-review',
        title: 'Bun 2.0深度评测：Anthropic收购后的JS运行时新格局',
        excerpt: 'Bun 2.0性能实测(HTTP 185K req/s, 冷启动38ms, npm install 2.1s)、99.7% Node.js兼容率、内置SQLite/PostgreSQL/Redis，以及Anthropic收购后的AI-native路线图与Node.js/Deno对比。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Bun', 'JavaScript', '运行时', 'Node.js', '性能'],
        coverImage: 'https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '开发工具',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/bun-2-deep-review.md`
    },
    {
        id: '67',
        slug: 'build-agent-skill-from-scratch',
        title: '从零构建Agent Skill：让AI编码助手学会你的私有框架',
        excerpt: '手把手教你构建Agent Skill：四要素(SKILL.md/references/assets/scripts)、渐进式加载原理、描述写作技巧(写给模型看)、Gotchas积累方法论，以及实测+60%代码质量提升的A/B测试数据。',
        author: { name: 'River', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/image/ico/R.png` },
        publishDate: '2026-06-22',
        tags: ['Skills', 'Agent', 'Claude Code', '开发工具', 'Best Practices'],
        coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=400&fit=crop',
        viewCount: 0,
        category: '开发工具',
        featured: false,
        status: 'published',
        markdownFile: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/posts/build-agent-skill-from-scratch.md`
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
