/**
 * LangChain集成的聊天API路由
 * 使用LangChain框架处理AI对话
 */

import { NextRequest, NextResponse } from 'next/server'
import { LangChainConfig, LangChainMessage, langchainServiceManager } from '../../utils/langchainService'

// 限流映射
const rateLimitMap = new Map<string, { count: number; lastReset: number }>()

/**
 * 简单的限流检查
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

    if (now - record.lastReset > windowMs) {
        record.count = 1
        record.lastReset = now
        return true
    }

    if (record.count >= maxRequests) {
        return false
    }

    record.count++
    return true
}

/**
 * 验证请求数据
 */
function validateRequest(data: any): { isValid: boolean; error?: string } {
    if (!data.message || typeof data.message !== 'string') {
        return { isValid: false, error: '消息内容不能为空' }
    }

    if (data.message.length > 10000) {
        return { isValid: false, error: '消息内容过长，请控制在10000字符以内' }
    }

    return { isValid: true }
}

/**
 * 生成配置hash，用于缓存服务实例
 */
function generateConfigHash(config: LangChainConfig): string {
    return `${config.apiKey.slice(-8)}_${config.temperature}_${config.maxTokens}_${config.memorySize}`
}

/**
 * 获取或创建LangChain服务实例
 */
function getOrCreateService(config: LangChainConfig): any {
    const configHash = generateConfigHash(config)
    return langchainServiceManager.getOrCreateService(configHash, config)
}

/**
 * POST /api/chat-langchain
 * 处理LangChain聊天请求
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

        // 获取环境变量配置
        const apiKey = process.env.OPENAI_API_KEY
        const baseURL = process.env.OPENAI_BASE_URL

        if (!apiKey) {
            return NextResponse.json(
                { error: 'OpenAI API密钥未配置，请设置OPENAI_API_KEY环境变量' },
                { status: 500 }
            )
        }

        // 构建LangChain配置
        const langchainConfig: LangChainConfig = {
            apiKey,
            ...(baseURL && { baseURL }),
            temperature: data.temperature || 0.7,
            maxTokens: data.maxTokens || 2048,
            topP: data.topP || 1.0,
            frequencyPenalty: data.frequencyPenalty || 0.0,
            presencePenalty: data.presencePenalty || 0.0,
            memorySize: data.memorySize || 10
        }

        // 获取或创建LangChain服务实例
        const langchainService = getOrCreateService(langchainConfig)

        // 设置系统提示词
        if (data.systemPrompt) {
            langchainService.setSystemPrompt(data.systemPrompt)
        }

        // 设置使用表达式语言
        if (data.useExpressionLanguage !== undefined) {
            langchainService.setUseExpressionLanguage(data.useExpressionLanguage)
        }

        // 创建高级提示词链（如果提供）
        if (data.advancedPromptTemplate) {
            langchainService.createAdvancedPromptChain(
                data.advancedPromptTemplate,
                data.promptVariables || {}
            )
        }

        // 加载历史对话（如果提供）
        if (data.chatHistory && Array.isArray(data.chatHistory)) {
            const historyMessages: LangChainMessage[] = data.chatHistory.map((msg: any) => ({
                role: msg.role === 'user' ? 'human' : msg.role === 'assistant' ? 'ai' : 'system',
                content: msg.content,
                timestamp: new Date(msg.timestamp)
            }))

            await langchainService.loadChatHistory(historyMessages)
        }

        console.log('使用LangChain处理消息:', {
            message: data.message.substring(0, 100) + (data.message.length > 100 ? '...' : ''),
            hasHistory: !!(data.chatHistory && data.chatHistory.length > 0),
            temperature: langchainConfig.temperature,
            useEL: data.useExpressionLanguage !== false
        })

        // 检查是否需要流式响应
        if (data.stream) {
            // 流式响应
            const encoder = new TextEncoder()
            let fullContent = ''

            const readableStream = new ReadableStream({
                async start(controller) {
                    try {
                        await langchainService.sendMessageStream(
                            data.message,
                            (chunk: string) => {
                                fullContent += chunk
                                const chunkData = `data: ${JSON.stringify({
                                    content: chunk,
                                    fullContent: fullContent
                                })}\n\n`
                                controller.enqueue(encoder.encode(chunkData))
                            }
                        )

                        // 发送结束标记
                        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
                        controller.close()
                    } catch (error) {
                        console.error('LangChain流式处理错误:', error)
                        const errorData = `data: ${JSON.stringify({
                            error: error instanceof Error ? error.message : '未知错误'
                        })}\n\n`
                        controller.enqueue(encoder.encode(errorData))
                        controller.close()
                    }
                }
            })

            return new Response(readableStream, {
                headers: {
                    'Content-Type': 'text/plain; charset=utf-8',
                    'Cache-Control': 'no-cache',
                    'Connection': 'keep-alive'
                }
            })
        } else {
            // 非流式响应
            const response = await langchainService.sendMessage(data.message)

            return NextResponse.json({
                message: response,
                timestamp: new Date().toISOString(),
                model: 'gpt-3.5-turbo-langchain',
                framework: 'LangChain',
                features: {
                    memory: true,
                    expressionLanguage: data.useExpressionLanguage !== false,
                    advancedPrompts: !!data.advancedPromptTemplate
                }
            })
        }

    } catch (error) {
        console.error('LangChain API路由错误:', error)

        return NextResponse.json(
            {
                error: `服务处理失败: ${error instanceof Error ? error.message : '未知错误'}`,
                timestamp: new Date().toISOString(),
                framework: 'LangChain'
            },
            { status: 500 }
        )
    }
}

/**
 * GET /api/chat-langchain
 * 获取API状态信息
 */
export async function GET() {
    // 检查环境变量配置
    const apiKey = process.env.OPENAI_API_KEY
    const baseURL = process.env.OPENAI_BASE_URL

    // 如果没有配置API密钥，返回配置提示
    if (!apiKey) {
        return NextResponse.json({
            status: 'configuration_needed',
            service: 'LangChain Chat API',
            timestamp: new Date().toISOString(),
            framework: 'LangChain',
            error: '需要配置API密钥',
            message: '请在项目根目录创建 .env 文件并配置 OPENAI_API_KEY',
            instructions: [
                '1. 在项目根目录创建 .env 文件',
                '2. 添加: OPENAI_API_KEY=your_api_key_here',
                '3. 重启开发服务器: npm run dev',
                '4. 获取API密钥: https://platform.openai.com/api-keys'
            ]
        }, { status: 500 })
    }

    return NextResponse.json({
        status: 'ok',
        service: 'LangChain Chat API',
        timestamp: new Date().toISOString(),
        framework: 'LangChain',
        configuration: {
            apiKeyConfigured: !!apiKey,
            baseURL: baseURL || 'https://api.openai.com/v1'
        },
        features: [
            '对话记忆管理',
            'LangChain表达式语言',
            '提示词模板优化',
            '流式响应',
            '参数配置',
            '历史对话加载',
            '高级提示词链'
        ],
        endpoints: {
            POST: {
                description: '发送聊天消息',
                parameters: {
                    message: '用户消息内容',
                    systemPrompt: '系统提示词（可选）',
                    temperature: '温度参数（可选）',
                    maxTokens: '最大token数（可选）',
                    stream: '是否使用流式响应（可选）',
                    useExpressionLanguage: '是否使用表达式语言（可选）',
                    advancedPromptTemplate: '高级提示词模板（可选）',
                    promptVariables: '提示词变量（可选）',
                    chatHistory: '对话历史（可选）'
                }
            },
            GET: {
                description: '获取API状态信息'
            }
        }
    })
}

/**
 * PUT /api/chat-langchain
 * 清理服务缓存
 */
export async function PUT(request: NextRequest) {
    try {
        const data = await request.json()

        if (data.action === 'clear_cache') {
            langchainServiceManager.clearAllServices()
            return NextResponse.json({
                message: '服务缓存已清理',
                timestamp: new Date().toISOString()
            })
        } else if (data.action === 'clear_service' && data.serviceKey) {
            langchainServiceManager.clearService(data.serviceKey)
            return NextResponse.json({
                message: `服务 ${data.serviceKey} 已清理`,
                timestamp: new Date().toISOString()
            })
        }

        return NextResponse.json(
            { error: '无效的操作' },
            { status: 400 }
        )
    } catch (error) {
        return NextResponse.json(
            { error: '清理操作失败' },
            { status: 500 }
        )
    }
} 