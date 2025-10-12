/**
 * 安全的OpenAI API代理路由
 * 在服务端处理API请求，保护API密钥不在客户端暴露
 */

import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/app/utils/logger'

// 限流映射
const rateLimitMap = new Map<string, { count: number; lastReset: number }>()

/**
 * 简单的限流检查
 * @param ip 客户端IP
 * @returns 是否允许请求
 */
function checkRateLimit(ip: string): boolean {
    const now = Date.now()
    const windowMs = 60 * 1000 // 1分钟窗口
    const maxRequests = 20 // 每分钟最大请求数

    const record = rateLimitMap.get(ip)

    if (!record) {
        rateLimitMap.set(ip, { count: 1, lastReset: now })
        return true
    }

    // 重置窗口
    if (now - record.lastReset > windowMs) {
        record.count = 1
        record.lastReset = now
        return true
    }

    // 检查是否超过限制
    if (record.count >= maxRequests) {
        return false
    }

    record.count++
    return true
}

/**
 * 验证请求数据
 * @param data 请求数据
 * @returns 验证结果
 */
function validateRequest(data: any): { isValid: boolean; error?: string } {
    if (!data.messages || !Array.isArray(data.messages)) {
        return { isValid: false, error: '消息格式不正确' }
    }

    if (data.messages.length === 0) {
        return { isValid: false, error: '消息不能为空' }
    }

    // 验证消息长度
    for (const message of data.messages) {
        if (!message.content || typeof message.content !== 'string') {
            return { isValid: false, error: '消息内容格式不正确' }
        }

        if (message.content.length > 10000) {
            return { isValid: false, error: '消息内容过长' }
        }
    }

    return { isValid: true }
}

/**
 * 构建OpenAI API请求体
 */
function buildOpenAIRequest(data: any, model: string, maxTokens: number) {
    return {
        model: model,
        messages: data.messages,
        temperature: data.temperature || 0.7,
        max_tokens: data.maxTokens || maxTokens,
        top_p: data.topP || 1.0,
        frequency_penalty: data.frequencyPenalty || 0.0,
        presence_penalty: data.presencePenalty || 0.0,
        stream: data.stream || false
    }
}

/**
 * POST /api/chat
 * 处理聊天请求
 */
export async function POST(request: NextRequest) {
    try {
        // 获取客户端IP进行限流
        const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'

        // 检查限流
        if (!checkRateLimit(ip)) {
            return NextResponse.json(
                { error: '请求过于频繁，请稍后再试' },
                { status: 429 }
            )
        }

        // 解析请求数据
        const data = await request.json()

        // 验证请求数据
        const validation = validateRequest(data)
        if (!validation.isValid) {
            return NextResponse.json(
                { error: validation.error },
                { status: 400 }
            )
        }

        // 只支持GPT-3.5 Turbo模型
        const model = 'gpt-3.5-turbo'
        const maxTokens = 4096

        // 获取API配置
        const apiKey = process.env.OPENAI_API_KEY
        const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'

        if (!apiKey) {
            logger.error('OpenAI API密钥未配置')
            return NextResponse.json(
                { error: 'OpenAI服务配置错误，请配置OPENAI_API_KEY' },
                { status: 500 }
            )
        }

        // 构建OpenAI请求体
        const apiRequest = buildOpenAIRequest(data, model, maxTokens)

        logger.log('调用OpenAI API:', {
            model: model,
            baseUrl: baseUrl,
            messagesCount: data.messages.length
        })

        // 调用OpenAI API
        const apiEndpoint = `${baseUrl}/chat/completions`

        const response = await fetch(apiEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(apiRequest)
        })

        if (!response.ok) {
            const errorText = await response.text()
            logger.error('OpenAI API错误:', {
                status: response.status,
                statusText: response.statusText,
                url: apiEndpoint,
                responseBody: errorText
            })

            // 尝试解析错误响应
            let errorData: any = {}
            try {
                errorData = JSON.parse(errorText)
            } catch (e) {
                // 如果无法解析JSON，使用原始文本
            }

            // 根据状态码返回相应错误
            switch (response.status) {
                case 400:
                    const badRequestMsg = errorData.error?.message || errorData.message || '请求参数错误'
                    return NextResponse.json(
                        { error: `API请求失败: 400 . ${badRequestMsg}`, details: errorData },
                        { status: 400 }
                    )
                case 401:
                    return NextResponse.json(
                        { error: 'API密钥无效，请检查配置' },
                        { status: 401 }
                    )
                case 429:
                    return NextResponse.json(
                        { error: 'API配额已用完或请求过于频繁' },
                        { status: 429 }
                    )
                case 500:
                case 502:
                case 503:
                    return NextResponse.json(
                        { error: 'OpenAI服务器错误，请稍后重试' },
                        { status: 500 }
                    )
                default:
                    const errorMsg = errorData.error?.message || errorData.message || response.statusText
                    return NextResponse.json(
                        { error: `API请求失败: ${response.status} . ${errorMsg}`, details: errorData },
                        { status: response.status }
                    )
            }
        }

        // 如果是流式响应，直接返回流
        if (data.stream) {
            return new Response(response.body, {
                headers: {
                    'Content-Type': 'text/event-stream',
                    'Cache-Control': 'no-cache',
                    'Connection': 'keep-alive',
                },
            })
        }

        // 返回普通响应
        const result = await response.json()
        return NextResponse.json(result)

    } catch (error) {
        logger.error('聊天API错误:', error)
        return NextResponse.json(
            { error: '服务器内部错误，请稍后重试' },
            { status: 500 }
        )
    }
}

/**
 * GET /api/chat
 * 健康检查端点
 */
export async function GET() {
    return NextResponse.json({
        message: '聊天API服务正常运行',
        timestamp: new Date().toISOString(),
        supportedModel: 'gpt-3.5-turbo'
    })
} 