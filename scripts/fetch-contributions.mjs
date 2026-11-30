#!/usr/bin/env node
/**
 * 构建期抓取 GitHub 贡献数据 → app/data/contributions.json
 *
 * 为什么放在构建期:
 *  - 线上零请求,不依赖任何第三方 API 的可用性和限额
 *  - 数据是真实的(来自 GitHub 贡献日历),不再有"接口失败就编数据"的兜底
 *
 * 抓取失败时不覆盖旧文件,构建继续用上一次的真实数据。
 * 用法:npm run content:github
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

const USERNAME = process.env.GITHUB_USERNAME ?? 'HeShen-1'
const OUT = path.join(process.cwd(), 'app', 'data', 'contributions.json')
const YEARS = [new Date().getFullYear(), new Date().getFullYear() - 1]

async function fetchYear(year) {
    const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=${year}`, {
        headers: { Accept: 'application/json' },
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = await response.json()
    if (!Array.isArray(data.contributions)) throw new Error('返回格式不是预期的 contributions 数组')

    const days = {}
    let total = 0
    for (const item of data.contributions) {
        if (typeof item.date !== 'string') continue
        const count = Number(item.count) || 0
        if (count > 0) days[item.date] = count
        total += count
    }
    return { total, days }
}

async function main() {
    const years = {}
    let ok = 0
    for (const year of YEARS) {
        try {
            years[year] = await fetchYear(year)
            ok += 1
            console.log(`[contributions] ${year}: ${years[year].total} 次贡献`)
        } catch (error) {
            console.warn(`[contributions] ${year} 抓取失败(${error.message}),跳过`)
        }
    }

    if (ok === 0) {
        const existing = await readFile(OUT, 'utf8').catch(() => null)
        if (existing) {
            console.warn('[contributions] 本次全部失败,保留上一次的数据')
            return
        }
        console.warn('[contributions] 没有可用数据,写入空快照')
    }

    const payload = {
        username: USERNAME,
        generatedAt: new Date().toISOString().slice(0, 10),
        years,
    }

    await mkdir(path.dirname(OUT), { recursive: true })
    await writeFile(OUT, JSON.stringify(payload, null, 2) + '\n', 'utf8')
    console.log(`[contributions] 已写入 ${path.relative(process.cwd(), OUT)}`)
}

main().catch((error) => {
    console.error('[contributions] 失败:', error)
    process.exitCode = 1
})
