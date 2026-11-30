#!/usr/bin/env node
/**
 * 背景图压缩:public/image/bg 下的 PNG/JPG → 1920px 宽的 WebP。
 *
 * 原图是 2560×1440、单张最大 5 MB;手机首屏为它要下近 7 MB。
 * 压缩后单张约 150–350 KB,视觉上几乎无差别。
 *
 * 运行:npm run assets:backgrounds
 */
import { readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import sharp from 'sharp'

const BG_DIR = path.join(process.cwd(), 'public', 'image', 'bg')
const MAX_WIDTH = 1920
const QUALITY = 72

function outName(file) {
    const base = file.replace(/\.(png|jpe?g)$/i, '').toLowerCase()
    const slug = base
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
    return `${slug}.webp`
}

function kb(bytes) {
    return `${(bytes / 1024).toFixed(0)} KB`
}

async function main() {
    const files = (await readdir(BG_DIR)).filter((f) => /\.(png|jpe?g)$/i.test(f))
    if (files.length === 0) {
        console.log('[backgrounds] 没有需要处理的图片')
        return
    }

    for (const file of files) {
        const src = path.join(BG_DIR, file)
        const dest = path.join(BG_DIR, outName(file))
        const before = (await stat(src)).size

        await sharp(src)
            .resize({ width: MAX_WIDTH, withoutEnlargement: true })
            .webp({ quality: QUALITY, effort: 5 })
            .toFile(dest)

        const after = (await stat(dest)).size
        console.log(`[backgrounds] ${file} ${kb(before)} → ${path.basename(dest)} ${kb(after)}`)
    }
}

main().catch((error) => {
    console.error('[backgrounds] 失败:', error)
    process.exitCode = 1
})
