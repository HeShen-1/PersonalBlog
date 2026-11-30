/**
 * 文章数据结构(客户端可安全引用,不要在这里 import node 内置模块)
 *
 * 注意:项目开启了 exactOptionalPropertyTypes,
 * 可选字段统一写成 `?: T | undefined`,方便从 frontmatter 里直接赋值。
 */

/** post = 自己写的原创长文;note = AI 协助整理的资料/综述 */
export type PostType = 'post' | 'note'

export interface PostMeta {
    /** 文件名(不含扩展名),同时是 URL 段 */
    slug: string
    title: string
    /** YYYY-MM-DD */
    date: string
    /** YYYY-MM-DD */
    updated?: string | undefined
    description: string
    tags: string[]
    category?: string | undefined
    type: PostType
    draft: boolean
    /** 封面图路径,例如 /image/covers/xxx.svg */
    cover?: string | undefined
    featured?: boolean | undefined
    /** 预计阅读分钟数 */
    readingTime: number
    /** 是否包含 mermaid 图,用于按需加载渲染器 */
    hasMermaid: boolean
}

export interface TocEntry {
    id: string
    text: string
    level: number
}

export interface PostWithContent extends PostMeta {
    content: string
}

export interface TagCount {
    tag: string
    count: number
}
