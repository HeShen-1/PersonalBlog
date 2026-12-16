const { execFileSync } = require('node:child_process')
const path = require('node:path')

// 主站部署在 Cloudflare Pages(https://riverkits.com,根路径),同时保留 GitHub Pages 镜像。
// 生产构建永远走静态导出——本地构建产物 == 线上产物。
// 构建 GitHub Pages 项目子路径时通过环境变量传入 NEXT_PUBLIC_BASE_PATH=/PersonalBlog。
const isDev = process.env.NODE_ENV === 'development'
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/$/, '')

/**
 * 构建期产物(RSS、全文索引)直接在配置加载阶段生成。
 *
 * 为什么要塞进 next.config 而不是 npm 的 prebuild:
 * Cloudflare Pages 的后台构建命令可能是 `npm run build`,也可能直接是 `next build`。
 * 前者会触发 npm lifecycle,后者不会 —— 一旦是后者,RSS 和搜索索引就会缺文件。
 * 放在配置加载阶段,两种调用方式都覆盖,后台命令写什么都对。
 * 失败只警告不中断:宁可少一个 RSS,也不要整站构建不出来。
 */
function generateBuildArtifacts() {
    if (isDev) return
    const artifacts = [
        'scripts/build-feeds.mjs',
        'scripts/build-search-index.mjs',
    ]
    for (const script of artifacts) {
        try {
            execFileSync(process.execPath, [script], { cwd: __dirname, stdio: 'inherit' })
        } catch (error) {
            console.warn(`[build] 生成 ${script} 失败(继续构建):${error.message}`)
        }
    }
}

generateBuildArtifacts()

const nextConfig = {
    output: isDev ? undefined : 'export',
    // dev 与生产产物必须分目录:共用 out/ 会让 npm run dev 冲掉可部署的静态导出
    distDir: isDev ? '.next' : 'out',
    ...(basePath ? { basePath, assetPrefix: basePath } : {}),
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
