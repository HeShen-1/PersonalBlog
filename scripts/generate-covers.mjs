#!/usr/bin/env node
/**
 * 为每篇文章生成一张本地封面(SVG,零外部请求、零版权依赖)。
 *
 * 颜色由 slug 哈希决定 —— 同一篇文章的封面永远一样。
 * 运行:npm run content:covers
 */
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts')
const OUT_DIR = path.join(process.cwd(), 'public', 'image', 'covers')

/** 稳定的字符串哈希 */
function hash(text) {
    let h = 2166136261
    for (let i = 0; i < text.length; i += 1) {
        h ^= text.charCodeAt(i)
        h = Math.imul(h, 16777619)
    }
    return h >>> 0
}

function mulberry32(seed) {
    return () => {
        seed |= 0
        seed = (seed + 0x6d2b79f5) | 0
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function cover(slug) {
    const seed = hash(slug)
    const rand = mulberry32(seed)
    const baseHue = seed % 360
    const hue2 = (baseHue + 40 + Math.floor(rand() * 80)) % 360

    const blobs = Array.from({ length: 3 }, (_, index) => {
        const cx = 120 + rand() * 960
        const cy = 90 + rand() * 450
        const r = 120 + rand() * 220
        const opacity = 0.12 + rand() * 0.12
        return `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}" fill="hsl(${(hue2 + index * 18) % 360} 70% 60%)" opacity="${opacity.toFixed(2)}" />`
    }).join('\n        ')

    // 斜线纹理
    const lines = Array.from({ length: 14 }, (_, index) => {
        const x = -400 + index * 120
        return `<line x1="${x}" y1="630" x2="${x + 500}" y2="0" stroke="hsl(${baseHue} 80% 85%)" stroke-width="1" opacity="0.06" />`
    }).join('\n        ')

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="文章封面">
    <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="hsl(${baseHue} 45% 12%)" />
            <stop offset="55%" stop-color="hsl(${hue2} 55% 18%)" />
            <stop offset="100%" stop-color="hsl(${(baseHue + 200) % 360} 50% 10%)" />
        </linearGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="40" /></filter>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)" />
    <g filter="url(#soft)">
        ${blobs}
    </g>
    <g>
        ${lines}
    </g>
</svg>
`
}

async function main() {
    const files = (await readdir(POSTS_DIR)).filter((f) => f.toLowerCase().endsWith('.md'))
    await mkdir(OUT_DIR, { recursive: true })

    for (const file of files) {
        const slug = file.replace(/\.md$/i, '')
        await writeFile(path.join(OUT_DIR, `${slug}.svg`), cover(slug), 'utf8')
    }

    console.log(`[covers] 生成 ${files.length} 张封面 → public/image/covers/`)
}

main().catch((error) => {
    console.error('[covers] 失败:', error)
    process.exitCode = 1
})
