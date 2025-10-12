import { getPostBySlug, getAllPostSlugs } from '../../data/blogData'
import BlogDetailClient from './BlogDetailClient'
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
 * 生成静态路由参数
 * 用于静态导出时预生成所有博客文章页面
 */
export function generateStaticParams() {
    const slugs = getAllPostSlugs()
    return slugs.map(slug => ({
        slug: slug
    }))
}

/**
 * 博客详情页面组件（服务端组件）
 * 通过slug参数加载并展示对应的博客文章详情
 */
export default function BlogDetailPage({ params }: BlogDetailPageProps) {
    const { slug } = params
    
    // 根据slug获取博客文章数据
    const blog = getPostBySlug(slug)

    // 渲染客户端组件，传递博客数据
    return (
        <PageWrapper>
            <div className="navbar-safe-area">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <BlogDetailClient blog={blog} slug={slug} />
                </div>
            </div>
        </PageWrapper>
    )
}

