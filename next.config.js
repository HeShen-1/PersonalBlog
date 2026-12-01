/** @type {import('next').NextConfig} */
// 本项目只部署到 Cloudflare Pages 静态托管(https://river911.pages.dev)。
// 因此构建时永远走静态导出——本地构建产物 == 线上产物。
//
// 唯一的例外是开发模式:Next 14.0.4 的 dev server 在 output: 'export' 下
// 访问带动态参数的路由(/blog/[slug]、/tags/[tag])会直接 500
// ("missing exported function generateStaticParams",实为 fallbackMode 未填充的框架 bug)。
// 所以 dev 时关掉 export,让这些路由按需渲染;next build 时 NODE_ENV=production,仍是纯静态导出。
const isDev = process.env.NODE_ENV === 'development'

const nextConfig = {
    output: isDev ? undefined : 'export',
    // dev 与生产产物必须分目录:共用 out/ 会让 npm run dev 冲掉可部署的静态导出
    distDir: isDev ? '.next' : 'out',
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
