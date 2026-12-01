'use client'

import { useCallback, useState } from 'react'
import type { SearchDoc } from '../lib/search'

/**
 * 懒加载全文索引。
 *
 * 索引 ~120 KB(gzip),所以只在用户真正要搜索时(聚焦搜索框 / 开始输入)
 * 才去取,不进入首屏预算。模块级 cache + inflight 保证只请求一次。
 */

let cache: SearchDoc[] | null = null
let inflight: Promise<SearchDoc[]> | null = null

export function useSearchIndex() {
    const [docs, setDocs] = useState<SearchDoc[] | null>(cache)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const load = useCallback(async (): Promise<void> => {
        if (cache) {
            setDocs(cache)
            return
        }
        if (loading || inflight) {
            if (inflight) {
                setLoading(true)
                const loaded = await inflight.catch(() => null)
                setLoading(false)
                if (loaded) setDocs(loaded)
            }
            return
        }

        setLoading(true)
        setError(null)
        const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
        inflight = fetch(`${basePath}/search-index.json`)
            .then((response) => {
                if (!response.ok) throw new Error(`HTTP ${response.status}`)
                return response.json() as Promise<{ posts: SearchDoc[] }>
            })
            .then((payload) => {
                cache = payload.posts
                return payload.posts
            })
            .finally(() => {
                inflight = null
            })

        try {
            const loaded = await inflight
            setDocs(loaded)
        } catch (err) {
            setError(err instanceof Error ? err.message : '索引加载失败')
        } finally {
            setLoading(false)
        }
    }, [loading])

    return { docs, loading, error, load }
}
