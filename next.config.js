/** @type {import('next').NextConfig} */
const nextConfig = {
    // 根据部署平台选择不同的配置
    // Cloudflare Pages 部署时使用静态导出
    ...(process.env.CF_PAGES === '1' && {
        output: 'export',
        distDir: 'out',
        trailingSlash: true,
        skipTrailingSlashRedirect: true,
        images: {
            unoptimized: true
        },
    }),
    // GitHub Pages 部署配置
    ...(process.env.GITHUB_PAGES === '1' && {
        output: 'export',
        distDir: 'dist',
        trailingSlash: true,
        skipTrailingSlashRedirect: true,
        images: {
            unoptimized: true
        },
        basePath: '/PersonalBlog',
        assetPrefix: '/PersonalBlog',
        env: {
            NEXT_PUBLIC_BASE_PATH: '/PersonalBlog',
        },
    }),
    // 本地开发配置
    ...((process.env.CF_PAGES !== '1' && process.env.GITHUB_PAGES !== '1') && {
        images: {
            unoptimized: true
        },
    }),
}

module.exports = nextConfig 