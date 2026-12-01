const { execFileSync } = require('node:child_process')
const path = require('node:path')

// 本项目只部署到 Cloudflare Pages 静态托管(https://river911.pages.dev)。
// 因此构建时永远走静态导出——本地构建产物 == 线上产物。
//
// 唯一的例外是开发模式:Next 14.0.4 的 dev server 在 output: 'export' 下
// 访问带动态参数的路由(/blog/[slug]、/tags/[tag])会直接 500
// ("missing exported function generateStaticParams",实为 fallbackMode 未填充的框架 bug)。
// 所以 dev 时关掉 export,让这些路由按需渲染;next build 时 NODE_ENV=production,仍是纯静态导出。
const isDev = process.env.NODE_ENV === 'development'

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
