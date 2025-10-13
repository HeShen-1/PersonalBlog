/** @type {import('next').NextConfig} */
const nextConfig = {
    // 仅在生产构建时使用静态导出和自定义输出目录
    ...(process.env.NODE_ENV === 'production' && { 
        output: 'export',
        distDir: 'dist'
    }),
    trailingSlash: true,
    skipTrailingSlashRedirect: true,
    images: {
        unoptimized: true
    },
    // GitHub Pages配置 - 仅在生产环境启用
    // 注意：basePath 和 assetPrefix 必须一致，都不带尾部斜杠
    basePath: process.env.NODE_ENV === 'production' ? '/PersonalBlog' : '',
    assetPrefix: process.env.NODE_ENV === 'production' ? '/PersonalBlog' : '',
    // 确保静态资源路径正确
    env: {
        NEXT_PUBLIC_BASE_PATH: process.env.NODE_ENV === 'production' ? '/PersonalBlog' : '',
    },
}

module.exports = nextConfig 