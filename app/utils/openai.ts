/**
 * OpenAI API 配置和调用工具
 * 提供与OpenAI API的交互功能
 */

import { logger } from './logger'

interface OpenAIMessage {
    role: 'system' | 'user' | 'assistant'
    content: string
}

interface OpenAIResponse {
    choices: {
        message: {
            content: string
        }
    }[]
}

interface ModelParams {
    temperature: number
    maxTokens: number
    topP: number
    frequencyPenalty: number
    presencePenalty: number
}

/**
 * OpenAI API 配置
 * 使用环境变量管理敏感信息
 */
const OPENAI_CONFIG = {
    baseURL: process.env.NEXT_PUBLIC_OPENAI_BASE_URL || 'https://api.openai.com/v1',
    // 注意：在生产环境中，API密钥应该通过服务端API路由处理，而不是在客户端暴露
    apiKey: process.env.OPENAI_API_KEY || ''
}

/**
 * 调用OpenAI Chat API (非流式)
 * @param messages 对话消息历史
 * @param model 使用的模型ID
 * @param params 模型参数
 * @returns AI回复内容
 */
export const callOpenAI = async (
    messages: OpenAIMessage[],
    model: string = 'gpt-3.5-turbo',
    params: ModelParams,
    apiKey?: string,
    baseURL?: string
): Promise<string> => {
    try {
        const apiUrl = baseURL || OPENAI_CONFIG.baseURL
        const apiToken = apiKey || OPENAI_CONFIG.apiKey
        
        // 检测是否是DeepSeek API
        const isDeepSeek = apiUrl.includes('deepseek.com')
        
        // 构建请求体，根据不同的API提供商调整参数
        const requestBody: any = {
            model: model,
            messages: messages,
            temperature: params.temperature,
            max_tokens: params.maxTokens,
            stream: false
        }
        
        // 非DeepSeek API才添加这些参数
        if (!isDeepSeek) {
            requestBody.top_p = params.topP
            requestBody.frequency_penalty = params.frequencyPenalty
            requestBody.presence_penalty = params.presencePenalty
        }

        const response = await fetch(`${apiUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiToken}`
            },
            body: JSON.stringify(requestBody)
        })

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            throw new Error(`API请求失败: ${response.status} ${response.statusText}. ${errorData.error?.message || ''}`)
        }

        const data: OpenAIResponse = await response.json()

        if (!data.choices || data.choices.length === 0) {
            throw new Error('API返回数据格式错误：没有找到回复内容')
        }

        return data.choices[0]?.message?.content || '抱歉，我没有生成任何回复。'

    } catch (error) {
        logger.error('OpenAI API调用失败:', error)

        if (error instanceof Error) {
            // 处理不同类型的错误
            if (error.message.includes('401')) {
                throw new Error('API密钥无效，请检查配置')
            } else if (error.message.includes('429')) {
                throw new Error('API调用频率限制，请稍后重试')
            } else if (error.message.includes('500')) {
                throw new Error('OpenAI服务器错误，请稍后重试')
            } else if (error.message.includes('Failed to fetch')) {
                throw new Error('网络连接失败，请检查网络设置')
            } else {
                throw error
            }
        }

        throw new Error('未知错误，请稍后重试')
    }
}

/**
 * 调用OpenAI Chat API (流式输出)
 * 优先使用服务端API路由以确保安全性
 * @param messages 对话消息历史
 * @param model 使用的模型ID
 * @param params 模型参数
 * @param onChunk 接收流式数据的回调函数
 * @param apiKey 可选的API密钥，用于自定义模型
 * @param baseURL 可选的API基础URL，用于自定义模型
 * @returns Promise<void>
 */
export const callOpenAIStream = async (
    messages: OpenAIMessage[],
    model: string = 'gpt-3.5-turbo',
    params: ModelParams,
    onChunk: (chunk: string) => void,
    apiKey?: string,
    baseURL?: string
): Promise<void> => {
    try {
        // 如果是自定义模型（有自己的API密钥和baseURL），直接调用
        if (apiKey && baseURL && baseURL !== 'https://api.openai.com/v1') {
            return await callExternalOpenAIStream(messages, model, params, onChunk, apiKey, baseURL)
        }

        // 对于默认模型，使用服务端API路由
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                messages: messages,
                model: model,
                temperature: params.temperature,
                maxTokens: params.maxTokens,
                topP: params.topP,
                frequencyPenalty: params.frequencyPenalty,
                presencePenalty: params.presencePenalty,
                stream: true
            })
        })

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            throw new Error(`API请求失败: ${response.status} ${response.statusText}. ${errorData.error || ''}`)
        }

        const reader = response.body?.getReader()
        if (!reader) {
            throw new Error('无法获取响应流')
        }

        const decoder = new TextDecoder()
        let buffer = ''

        try {
            while (true) {
                const { done, value } = await reader.read()
                if (done) break

                buffer += decoder.decode(value, { stream: true })
                const lines = buffer.split('\n')
                buffer = lines.pop() || ''

                for (const line of lines) {
                    const trimmedLine = line.trim()
                    if (trimmedLine === '' || trimmedLine === 'data: [DONE]') continue

                    if (trimmedLine.startsWith('data: ')) {
                        try {
                            const jsonStr = trimmedLine.slice(6)
                            const data = JSON.parse(jsonStr)
                            const content = data.choices?.[0]?.delta?.content
                            if (content) {
                                onChunk(content)
                            }
                        } catch (e) {
                            // 忽略解析错误，继续处理下一行
                            logger.warn('解析SSE数据失败:', e)
                        }
                    }
                }
            }
        } finally {
            reader.releaseLock()
        }

    } catch (error) {
        logger.error('OpenAI 流式API调用失败:', error)

        if (error instanceof Error) {
            // 处理不同类型的错误
            if (error.message.includes('401')) {
                throw new Error('API密钥无效，请检查配置')
            } else if (error.message.includes('429')) {
                throw new Error('API调用频率限制，请稍后重试')
            } else if (error.message.includes('500')) {
                throw new Error('OpenAI服务器错误，请稍后重试')
            } else if (error.message.includes('Failed to fetch')) {
                throw new Error('网络连接失败，请检查网络设置')
            } else {
                throw error
            }
        }

        throw new Error('未知错误，请稍后重试')
    }
}

/**
 * 直接调用外部OpenAI API (流式输出)
 * 用于自定义模型的API调用
 * @param messages 对话消息历史
 * @param model 使用的模型ID
 * @param params 模型参数
 * @param onChunk 接收流式数据的回调函数
 * @param apiKey API密钥
 * @param baseURL API基础URL
 * @returns Promise<void>
 */
const callExternalOpenAIStream = async (
    messages: OpenAIMessage[],
    model: string,
    params: ModelParams,
    onChunk: (chunk: string) => void,
    apiKey: string,
    baseURL: string
): Promise<void> => {
    // 检测是否是DeepSeek API
    const isDeepSeek = baseURL.includes('deepseek.com')
    
    // 构建请求体，根据不同的API提供商调整参数
    const requestBody: any = {
        model: model,
        messages: messages,
        temperature: params.temperature,
        max_tokens: params.maxTokens,
        stream: true
    }
    
    // 非DeepSeek API才添加这些参数
    if (!isDeepSeek) {
        requestBody.top_p = params.topP
        requestBody.frequency_penalty = params.frequencyPenalty
        requestBody.presence_penalty = params.presencePenalty
    }
    
    const response = await fetch(`${baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(`API请求失败: ${response.status} ${response.statusText}. ${errorData.error?.message || ''}`)
    }

    const reader = response.body?.getReader()
    if (!reader) {
        throw new Error('无法获取响应流')
    }

    const decoder = new TextDecoder()
    let buffer = ''

    try {
        while (true) {
            const { done, value } = await reader.read()
            if (done) break

            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split('\n')
            buffer = lines.pop() || ''

            for (const line of lines) {
                const trimmedLine = line.trim()
                if (trimmedLine === '' || trimmedLine === 'data: [DONE]') continue

                if (trimmedLine.startsWith('data: ')) {
                    try {
                        const jsonStr = trimmedLine.slice(6)
                        const data = JSON.parse(jsonStr)
                        const content = data.choices?.[0]?.delta?.content
                        if (content) {
                            onChunk(content)
                        }
                    } catch (e) {
                        // 忽略解析错误，继续处理下一行
                        logger.warn('解析SSE数据失败:', e)
                    }
                }
            }
        }
    } finally {
        reader.releaseLock()
    }
}

/**
 * 验证API配置是否有效
 * @returns 是否配置有效
 */
export const validateAPIConfig = async (): Promise<{ valid: boolean; error?: string }> => {
    try {
        // 使用服务端API路由进行验证
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                messages: [
                    { role: 'system', content: '你是一个AI助手' },
                    { role: 'user', content: '测试' }
                ],
                model: 'gpt-3.5-turbo',
                temperature: 0.7,
                maxTokens: 10,
                topP: 1.0,
                frequencyPenalty: 0.0,
                presencePenalty: 0.0,
                stream: false
            })
        })

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            return {
                valid: false,
                error: errorData.error || `API验证失败: ${response.status}`
            }
        }

        return { valid: true }
    } catch (error) {
        return {
            valid: false,
            error: error instanceof Error ? error.message : '配置验证失败'
        }
    }
}

/**
 * 验证自定义API配置是否有效
 * @param apiKey API密钥
 * @param baseURL 基础URL
 * @param model 模型名称
 * @returns 是否配置有效
 */
export const validateCustomAPIConfig = async (
    apiKey: string, 
    baseURL: string, 
    model: string
): Promise<{ valid: boolean; error?: string }> => {
    try {
        // 检测是否是DeepSeek API
        const isDeepSeek = baseURL.includes('deepseek.com')
        
        // 构建请求体，根据不同的API提供商调整参数
        const requestBody: any = {
            messages: [
                { role: 'user', content: '你好' }
            ],
            model: model,
            temperature: 0.7,
            max_tokens: 10,
            stream: false
        }
        
        // 非DeepSeek API才添加这些参数
        if (!isDeepSeek) {
            requestBody.top_p = 1.0
            requestBody.frequency_penalty = 0.0
            requestBody.presence_penalty = 0.0
        }
        
        const response = await fetch(`${baseURL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(requestBody)
        })

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            return {
                valid: false,
                error: errorData.error?.message || errorData.message || `API验证失败: ${response.status} ${response.statusText}`
            }
        }

        return { valid: true }
    } catch (error) {
        return {
            valid: false,
            error: error instanceof Error ? error.message : '配置验证失败'
        }
    }
}

/**
 * 获取可用的模型列表
 * @returns 模型列表
 */
export const getAvailableModels = async (): Promise<string[]> => {
    try {
        const response = await fetch(`${OPENAI_CONFIG.baseURL}/models`, {
            headers: {
                'Authorization': `Bearer ${OPENAI_CONFIG.apiKey}`
            }
        })

        if (!response.ok) {
            logger.warn('无法获取模型列表，使用默认模型')
            return ['gpt-3.5-turbo', 'gpt-4', 'claude-3-sonnet-20240229']
        }

        const data = await response.json()
        const models = data.data?.map((model: any) => model.id) || []

        // 过滤出聊天模型
        const chatModels = models.filter((model: string) =>
            model.includes('gpt') || model.includes('chat') || model.includes('claude')
        )

        return chatModels.length > 0 ? chatModels : ['gpt-3.5-turbo', 'gpt-4', 'claude-3-sonnet-20240229']
    } catch (error) {
        logger.warn('获取模型列表失败，使用默认模型:', error)
        return ['gpt-3.5-turbo', 'gpt-4', 'claude-3-sonnet-20240229']
    }
}

/**
 * 转换聊天消息格式
 * @param messages 应用内的消息格式
 * @param customSystemPrompt 可选的自定义系统提示词
 * @returns OpenAI API格式的消息
 */
export const convertToOpenAIMessages = (
    messages: Array<{ role: 'user' | 'assistant'; content: string }>,
    customSystemPrompt?: string
): OpenAIMessage[] => {
    // 添加系统提示
    const systemMessage: OpenAIMessage = {
        role: 'system',
        content: customSystemPrompt || '你是一个友善、专业的AI助手。请用中文回复用户的问题，提供准确、有用的信息。'
    }

    const openAIMessages: OpenAIMessage[] = [systemMessage]

    // 转换用户消息
    messages.forEach(msg => {
        openAIMessages.push({
            role: msg.role,
            content: msg.content
        })
    })

    return openAIMessages
} 