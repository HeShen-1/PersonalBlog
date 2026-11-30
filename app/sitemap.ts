import type { MetadataRoute } from 'next'
import { getAllPosts, getIndexedTags, siteUrl } from './lib/posts'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const base = siteUrl()
    const [posts, tags] = await Promise.all([getAllPosts(), getIndexedTags()])

    const staticRoutes: MetadataRoute.Sitemap = [
        { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
        { url: `${base}/blog/`, changeFrequency: 'weekly', priority: 0.9 },
        { url: `${base}/projects/`, changeFrequency: 'monthly', priority: 0.6 },
        { url: `${base}/lab/`, changeFrequency: 'monthly', priority: 0.6 },
        { url: `${base}/about/`, changeFrequency: 'monthly', priority: 0.5 },
    ]

    const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
        url: `${base}/blog/${post.slug}/`,
        lastModified: new Date(post.updated ?? post.date),
        changeFrequency: 'monthly',
        priority: 0.7,
    }))

    const tagRoutes: MetadataRoute.Sitemap = tags.map(({ tag }) => ({
        url: `${base}/tags/${encodeURIComponent(tag)}/`,
        changeFrequency: 'monthly',
        priority: 0.4,
    }))

    return [...staticRoutes, ...postRoutes, ...tagRoutes]
}
