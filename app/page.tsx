import HomeClient from './components/home/HomeClient'
import { getRecentPosts } from './lib/posts'

/**
 * 首页(服务端)
 * 只负责在构建期读出最近文章,交互交给 HomeClient。
 */
export default async function Page() {
    const recentPosts = await getRecentPosts(3)
    return <HomeClient recentPosts={recentPosts} />
}
