/** @type {import('next').NextConfig} */
// 本项目只部署到 Cloudflare Pages 静态托管(https://river911.pages.dev)。
// 因此永远走静态导出,不再按环境变量分支——本地构建产物 == 线上产物。
const nextConfig = {
    output: 'export',
    distDir: 'out',
    trailingSlash: true,
    skipTrailingSlashRedirect: true,
    images: {
        // 静态导出没有图片优化服务,所有图片在构建期或源码里处理
        unoptimized: true,
    },
    eslint: {
        // 构建时不跑 lint(CI 里单独跑 npm run lint)
        ignoreDuringBuilds: true,
    },
}

module.exports = nextConfig
