#!/usr/bin/env node
/**
 * 构建期抓取 GitHub 仓库统计 → app/data/projects.json
 *
 * 为什么要快照:
 *  - 原来项目页在浏览器里直连 GitHub API 拿 star/fork,没有 token,
 *    每个访客共享 60 次/小时的配额,失败时页面显示 "--"。这跟当初
 *    "贡献图接口挂了就编数据" 是同一类问题,只是这次表现为空值。
 *  - 改成构建期抓一次、提交进仓库,线上零请求、零配额。
 *
 * 优先用 gh CLI(本地已登录),没有则退回 REST API(可给 GITHUB_TOKEN)。
 * 抓取失败不覆盖旧文件。
 *
 * 用法:npm run content:projects
 */
import { readFile, writeFile } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import path from 'node:path'
import process from 'node:process'
import { promisify } from 'node:util'

const run = promisify(execFile)
const USERNAME = process.env.GITHUB_USERNAME ?? 'HeShen-1'
const OUT = path.join(process.cwd(), 'app', 'data', 'projects.json')

function normalize(repos) {
    const result = {}
    for (const repo of repos) {
        if (!repo?.name) continue
        result[repo.name] = {
            stars: Number(repo.stargazerCount ?? repo.stargazers_count ?? 0),
            forks: Number(repo.forkCount ?? repo.forks_count ?? 0),
            pushedAt: String(repo.pushedAt ?? repo.pushed_at ?? '').slice(0, 10),
            language: repo.primaryLanguage?.name ?? repo.language ?? null,
            isFork: Boolean(repo.isFork ?? repo.fork ?? false),
        }
    }
    return result
}

async function viaGh() {
    const { stdout } = await run('gh', [
        'repo', 'list', USERNAME,
        '--limit', '100',
        '--json', 'name,stargazerCount,forkCount,pushedAt,primaryLanguage,isFork',
    ])
    return normalize(JSON.parse(stdout))
}

async function viaRest() {
    const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'personal-blog-build' }
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
    const response = await fetch(
        `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`,
        { headers }
    )
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return normalize(await response.json())
}

async function main() {
    let repos
    let source
    try {
        repos = await viaGh()
        source = 'gh'
    } catch (error) {
        console.warn(`[projects] gh 不可用(${error.message}),改用 REST API`)
        repos = await viaRest()
        source = 'rest'
    }

    const count = Object.keys(repos).length
    if (count === 0) throw new Error('没有拿到任何仓库')

    const payload = {
        updatedAt: new Date().toISOString().slice(0, 10),
        source,
        repos,
    }
    await writeFile(OUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
    console.log(`[projects] ✓ ${count} 个仓库(来源 ${source})→ ${path.relative(process.cwd(), OUT)}`)
}

main().catch(async (error) => {
    console.error(`[projects] ✗ 抓取失败:${error.message}`)
    try {
        await readFile(OUT, 'utf8')
        console.error('[projects] 保留上一次的快照,构建继续')
        process.exit(0)
    } catch {
        process.exit(1)
    }
})
