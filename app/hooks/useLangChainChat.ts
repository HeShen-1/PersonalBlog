/**
 * LangChain AI聊天Hook - 使用LangChain框架的聊天管理
 * 适配原有的AI聊天功能，增加LangChain特性
 */
import { useState, useEffect, useRef } from 'react'
import { AIModel, ChatMessage, ModelParams, PromptTemplate, AISettings, ChatSession } from '../types/aiChat'

/**
 * LangChain聊天Hook
 */
export const useLangChainChat = () => {
    // 默认模型配置 - LangChain版本
    const getDefaultModels = (): AIModel[] => [
        {
            id: 'gpt-3.5-turbo',
            name: 'GPT-3.5 Turbo',
            provider: 'OpenAI + LangChain',
            maxTokens: 4096,
            description: '使用LangChain框架的智能对话模型，支持记忆管理、表达式语言和高级提示词功能'
        },
        {
            id: 'gpt-4',
            name: 'GPT-4',
            provider: 'OpenAI + LangChain',
            maxTokens: 8192,
            description: '更强大的推理能力，适合复杂任务，结合LangChain的高级功能'
        },
        {
            id: 'gpt-4-turbo',
            name: 'GPT-4 Turbo',
            provider: 'OpenAI + LangChain',
            maxTokens: 128000,
            description: '最新的GPT-4模型，支持更长上下文，配合LangChain记忆管理'
        },
        {
            id: 'deepseek-r1',
            name: 'DeepSeek R1',
            provider: 'DeepSeek + LangChain',
            maxTokens: 128000,
            description: 'DeepSeek公司推出的最新模型，通过LangChain框架提供增强功能'
        },
        {
            id: 'custom-langchain',
            name: '自定义LangChain模型',
            provider: 'Custom + LangChain',
            maxTokens: 4096,
            description: '自定义配置的AI模型，通过LangChain框架集成',
            apiKey: '', // 可选：自定义API密钥
            baseURL: 'https://your-api-endpoint.com/v1' // 可选：自定义API端点
        }
    ]

    // 默认系统提示词模板 - 针对LangChain优化
    const getDefaultPromptTemplates = (): PromptTemplate[] => [
        {
            id: 'default',
            name: '默认助手',
            content: '你是一个友善、专业的AI助手。你具有记忆能力，能够记住我们之前的对话内容。请用中文回复用户的问题，提供准确、有用的信息。支持使用Markdown语法来格式化回复内容，包括代码块、表格、列表等。',
            description: '通用的AI助手角色，具有对话记忆能力',
            isDefault: true,
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: 'programmer',
            name: '编程助手',
            content: '你是一个专业的编程助手，具有记忆我们之前讨论的代码和技术方案的能力。你精通多种编程语言和技术栈，能够提供代码示例、调试建议、最佳实践和技术解决方案。请用中文回复，代码部分使用适当的语法高亮。你会记住我们之前的技术讨论，并能够基于之前的对话提供更好的建议。',
            description: '专门用于编程和技术相关问题，具有技术对话记忆',
            isDefault: true,
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: 'memory-enhanced',
            name: '记忆增强助手',
            content: '你是一个具有强大记忆能力的AI助手。你能够记住我们对话中的所有重要信息，包括我的偏好、之前讨论的话题、以及我们建立的任何约定或规则。请在回复时适当地引用我们之前的对话内容，展现你的记忆能力。用中文回复，保持友善和专业的语调。',
            description: '专注于展现和利用对话记忆能力的助手',
            isDefault: true,
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: 'advanced-chain',
            name: '高级链式助手',
            content: `你是一个使用高级思维链的AI助手。请按照以下步骤处理用户问题：

1. 分析理解：首先理解用户的问题和意图
2. 记忆检索：回忆我们之前的相关对话内容
3. 知识整合：整合当前问题和历史信息
4. 解决方案：提供详细的解决方案或回答
5. 总结确认：总结关键要点并确认理解

请用中文回复，在回答中体现这个思维过程。`,
            description: '使用高级思维链处理复杂问题的助手',
            isDefault: true,
            createdAt: new Date(),
            updatedAt: new Date()
        }
    ]

    // 保存设置到localStorage
    const saveSettings = (settings: AISettings) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('langchain-chat-settings', JSON.stringify(settings))
        }
    }

    // 从localStorage加载设置
    const loadSettings = (): AISettings | null => {
        if (typeof window !== 'undefined') {
            try {
                const saved = localStorage.getItem('langchain-chat-settings')
                return saved ? JSON.parse(saved) : null
            } catch (error) {
                console.error('加载LangChain设置失败:', error)
                return null
            }
        }
        return null
    }

    // 保存模型列表到localStorage
    const saveModels = (models: AIModel[]) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('langchain-chat-models', JSON.stringify(models))
        }
    }

    // 从localStorage加载模型列表
    const loadModels = (): AIModel[] => {
        if (typeof window !== 'undefined') {
            try {
                const saved = localStorage.getItem('langchain-chat-models')
                const defaultModels = getDefaultModels()

                // 添加版本控制，当默认模型发生变化时强制更新
                const MODELS_VERSION = '1.0' // LangChain模型版本
                const savedVersion = localStorage.getItem('langchain-chat-models-version')

                // 如果版本不匹配，清除旧的模型列表
                if (savedVersion !== MODELS_VERSION) {
                    localStorage.removeItem('langchain-chat-models')
                    localStorage.setItem('langchain-chat-models-version', MODELS_VERSION)
                    console.log('[LangChain] 模型列表版本已更新，重新加载默认模型', defaultModels)
                    return defaultModels
                }

                if (saved) {
                    const savedModels = JSON.parse(saved)

                    // 合并默认模型和保存的模型，避免重复
                    const allModels = [...defaultModels]

                    // 添加保存的模型中不在默认模型列表中的模型
                    savedModels.forEach((savedModel: AIModel) => {
                        const exists = allModels.some(model => model.id === savedModel.id)
                        if (!exists) {
                            allModels.push(savedModel)
                        } else {
                            // 如果模型已存在，更新其配置（保留用户自定义的apiKey和baseURL）
                            const existingIndex = allModels.findIndex(model => model.id === savedModel.id)
                            if (existingIndex !== -1) {
                                allModels[existingIndex] = {
                                    ...allModels[existingIndex],
                                    apiKey: savedModel.apiKey || allModels[existingIndex].apiKey,
                                    baseURL: savedModel.baseURL || allModels[existingIndex].baseURL
                                }
                            }
                        }
                    })

                    return allModels
                }
            } catch (error) {
                console.error('[LangChain] 加载模型列表失败:', error)
            }
        }
        return getDefaultModels()
    }

    // 基础状态
    const [models, setModels] = useState<AIModel[]>(() => loadModels())
    const [selectedModel, setSelectedModel] = useState<AIModel>(() => {
        const savedModels = loadModels()
        const savedSettings = loadSettings()

        // 优先使用保存的选中模型
        if (savedSettings && savedSettings.selectedModelId) {
            const savedModel = savedModels.find(m => m.id === savedSettings.selectedModelId)
            if (savedModel) {
                return savedModel
            }
        }

        // 否则使用第一个可用模型
        const fallbackModel = savedModels[0]
        if (!fallbackModel) {
            // 如果没有任何模型，返回默认配置
            return {
                id: 'gpt-3.5-turbo',
                name: 'GPT-3.5 Turbo',
                provider: 'OpenAI + LangChain',
                maxTokens: 4096,
                description: '使用LangChain框架的智能对话模型，支持记忆管理、表达式语言和高级提示词功能'
            }
        }
        return fallbackModel
    })
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [inputMessage, setInputMessage] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isStreaming, setIsStreaming] = useState(false)
    const [streamingMessage, setStreamingMessage] = useState('')
    const [isAPIConnected, setIsAPIConnected] = useState<boolean | null>(null)
    const [apiError, setApiError] = useState<string | null>(null)

    // LangChain特有状态
    const [useExpressionLanguage, setUseExpressionLanguage] = useState(true)
    const [advancedPromptTemplate, setAdvancedPromptTemplate] = useState<string>('')
    const [promptVariables, setPromptVariables] = useState<Record<string, any>>({})

    // 提示词模板状态
    const [promptTemplates, setPromptTemplates] = useState<PromptTemplate[]>(() => getDefaultPromptTemplates())
    const [selectedPromptTemplate, setSelectedPromptTemplate] = useState<PromptTemplate>(() => {
        const templates = getDefaultPromptTemplates()
        const savedSettings = loadSettings()

        if (savedSettings && savedSettings.selectedPromptTemplateId) {
            const savedTemplate = templates.find(t => t.id === savedSettings.selectedPromptTemplateId)
            if (savedTemplate) {
                return savedTemplate
            }
        }

        // 确保返回有效的模板，如果找不到就返回第一个
        return templates[0] || {
            id: 'default',
            name: '默认助手',
            content: '你是一个友善、专业的AI助手。你具有记忆能力，能够记住我们之前的对话内容。请用中文回复用户的问题，提供准确、有用的信息。支持使用Markdown语法来格式化回复内容，包括代码块、表格、列表等。',
            description: '通用的AI助手角色，具有对话记忆能力',
            isDefault: true,
            createdAt: new Date(),
            updatedAt: new Date()
        }
    })

    const [systemPrompt, setSystemPrompt] = useState(() => {
        const savedSettings = loadSettings()
        if (savedSettings) {
            return savedSettings.systemPrompt
        }
        return '你是一个友善、专业的AI助手。你具有记忆能力，能够记住我们之前的对话内容。请用中文回复用户的问题，提供准确、有用的信息。'
    })

    const [modelParams, setModelParams] = useState<ModelParams>(() => {
        const savedSettings = loadSettings()
        if (savedSettings) {
            return savedSettings.modelParams
        }
        return {
            temperature: 0.7,
            maxTokens: 2048,
            topP: 1.0,
            frequencyPenalty: 0.0,
            presencePenalty: 0.0
        }
    })

    // 历史对话状态
    const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
        try {
            const saved = localStorage.getItem('langchain-chat-sessions')
            if (saved) {
                const parsed = JSON.parse(saved)
                return parsed.map((session: any) => ({
                    ...session,
                    createdAt: new Date(session.createdAt),
                    updatedAt: new Date(session.updatedAt),
                    messages: session.messages.map((msg: any) => ({
                        ...msg,
                        timestamp: new Date(msg.timestamp)
                    }))
                }))
            }
        } catch (error) {
            console.error('加载LangChain历史对话失败:', error)
        }
        return []
    })
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)

    // 引用
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLTextAreaElement>(null)

    // 滚动到消息底部
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    // 滚动到底部
    useEffect(() => {
        scrollToBottom()
    }, [messages, streamingMessage])

    /**
     * 验证LangChain API连接
     */
    const validateLangChainAPI = async (): Promise<{ valid: boolean; error?: string }> => {
        try {
            const response = await fetch('/api/chat-langchain', {
                method: 'GET'
            })

            const data = await response.json()

            if (response.ok && data.status === 'ok') {
                return { valid: true }
            } else if (data.status === 'configuration_needed') {
                return {
                    valid: false,
                    error: '需要配置API密钥 - 请创建.env文件并添加OPENAI_API_KEY'
                }
            } else {
                return {
                    valid: false,
                    error: data.error || data.message || `API连接失败: ${response.status}`
                }
            }
        } catch (error) {
            return {
                valid: false,
                error: `网络连接失败: ${error instanceof Error ? error.message : '未知错误'}`
            }
        }
    }

    /**
     * 使用LangChain流式发送消息
     */
    const sendMessageStreamWithLangChain = async (
        message: string,
        onChunk: (chunk: string) => void,
        chatHistory?: ChatMessage[]
    ): Promise<string> => {
        const requestBody = {
            message: message,
            systemPrompt: systemPrompt,
            temperature: modelParams.temperature,
            maxTokens: modelParams.maxTokens,
            topP: modelParams.topP,
            frequencyPenalty: modelParams.frequencyPenalty,
            presencePenalty: modelParams.presencePenalty,
            memorySize: 10,
            useExpressionLanguage: useExpressionLanguage,
            advancedPromptTemplate: advancedPromptTemplate || undefined,
            promptVariables: Object.keys(promptVariables).length > 0 ? promptVariables : undefined,
            chatHistory: chatHistory || [],
            stream: true
        }

        const response = await fetch('/api/chat-langchain', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        })

        if (!response.ok) {
            const errorData = await response.json()
            throw new Error(errorData.error || `LangChain请求失败: ${response.status}`)
        }

        let fullContent = ''
        const reader = response.body?.getReader()
        const decoder = new TextDecoder()

        if (!reader) {
            throw new Error('无法获取LangChain响应流')
        }

        try {
            while (true) {
                const { done, value } = await reader.read()

                if (done) break

                const chunk = decoder.decode(value, { stream: true })
                const lines = chunk.split('\n')

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6)

                        if (data === '[DONE]') {
                            return fullContent
                        }

                        try {
                            const parsed = JSON.parse(data)
                            if (parsed.error) {
                                throw new Error(parsed.error)
                            }

                            if (parsed.content) {
                                onChunk(parsed.content)
                            }

                            if (parsed.fullContent) {
                                fullContent = parsed.fullContent
                            }
                        } catch (e) {
                            // 忽略JSON解析错误，继续处理
                        }
                    }
                }
            }
        } finally {
            reader.releaseLock()
        }

        return fullContent
    }

    /**
     * 发送消息 - 使用LangChain
     */
    const sendMessage = async () => {
        if (!inputMessage.trim() || isLoading || isStreaming) return

        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: inputMessage.trim(),
            timestamp: new Date()
        }

        const assistantMessageId = (Date.now() + 1).toString()
        const assistantMessage: ChatMessage = {
            id: assistantMessageId,
            role: 'assistant',
            content: '',
            timestamp: new Date()
        }

        const messagesWithTemp = [...messages, userMessage, assistantMessage]
        setMessages(messagesWithTemp)
        setInputMessage('')
        setIsLoading(true)
        setIsStreaming(true)

        try {
            // 准备对话历史 - 转换为LangChain格式
            const chatHistory: ChatMessage[] = messages.map(msg => ({
                id: msg.id,
                role: msg.role === 'user' ? 'user' : 'assistant',
                content: msg.content,
                timestamp: msg.timestamp
            }))

            let fullContent = ''

            // 使用LangChain流式API
            await sendMessageStreamWithLangChain(
                userMessage.content,
                (chunk: string) => {
                    fullContent += chunk
                    setStreamingMessage(fullContent)

                    // 实时更新消息
                    setMessages(prev => prev.map(msg =>
                        msg.id === assistantMessageId
                            ? { ...msg, content: fullContent }
                            : msg
                    ))
                },
                chatHistory
            )

            // 完成后保存
            const finalMessages = messagesWithTemp.map(msg =>
                msg.id === assistantMessageId
                    ? { ...msg, content: fullContent }
                    : msg
            )

            setMessages(finalMessages)

            // 保存到历史对话
            if (currentSessionId) {
                updateSession(currentSessionId, finalMessages)
            } else {
                const newSession = createNewSession(userMessage)
                newSession.messages = finalMessages
                setChatSessions(prev => {
                    const updated = [...prev, newSession]
                    saveChatSessions(updated)
                    return updated
                })
                setCurrentSessionId(newSession.id)
            }

        } catch (error) {
            console.error('AI模型发送消息失败:', error)
            const errorContent = `发送失败: ${error instanceof Error ? error.message : '未知错误'}`

            const errorMessages = messagesWithTemp.map(msg =>
                msg.id === assistantMessageId
                    ? { ...msg, content: errorContent }
                    : msg
            )

            setMessages(errorMessages)

            // 保存错误消息到历史对话
            if (currentSessionId) {
                updateSession(currentSessionId, errorMessages)
            } else {
                const newSession = createNewSession(userMessage)
                newSession.messages = errorMessages
                setChatSessions(prev => {
                    const updated = [...prev, newSession]
                    saveChatSessions(updated)
                    return updated
                })
                setCurrentSessionId(newSession.id)
            }
        } finally {
            setIsLoading(false)
            setIsStreaming(false)
            setStreamingMessage('')
        }
    }

    // 检查API连接状态
    useEffect(() => {
        const checkAPIConnection = async () => {
            try {
                const result = await validateLangChainAPI()
                setIsAPIConnected(result.valid)
                if (!result.valid) {
                    setApiError(result.error || 'AI模型API配置无效')
                } else {
                    setApiError(null)
                }
            } catch (error) {
                console.error('AI模型API连接检查失败:', error)
                setIsAPIConnected(false)
                setApiError(error instanceof Error ? error.message : '未知错误')
            }
        }

        checkAPIConnection()
    }, [])

    // 保存设置到localStorage
    useEffect(() => {
        const settings: AISettings = {
            selectedModelId: selectedModel.id,
            modelParams,
            systemPrompt,
            selectedPromptTemplateId: selectedPromptTemplate.id
        }
        saveSettings(settings)
    }, [selectedModel.id, modelParams, systemPrompt, selectedPromptTemplate.id])

    // 提示词模板管理函数
    const addPromptTemplate = (template: Omit<PromptTemplate, 'id' | 'createdAt' | 'updatedAt'>) => {
        const newTemplate: PromptTemplate = {
            ...template,
            id: Date.now().toString(),
            createdAt: new Date(),
            updatedAt: new Date(),
            isDefault: false
        }

        const updatedTemplates = [...promptTemplates, newTemplate]
        setPromptTemplates(updatedTemplates)

        return newTemplate
    }

    const updatePromptTemplate = (id: string, updates: Partial<Omit<PromptTemplate, 'id' | 'createdAt' | 'isDefault'>>) => {
        const updatedTemplates = promptTemplates.map(template =>
            template.id === id
                ? { ...template, ...updates, updatedAt: new Date() }
                : template
        )
        setPromptTemplates(updatedTemplates)

        if (selectedPromptTemplate.id === id) {
            const updatedTemplate = updatedTemplates.find(t => t.id === id)
            if (updatedTemplate) {
                setSelectedPromptTemplate(updatedTemplate)
            }
        }
    }

    const deletePromptTemplate = (id: string) => {
        const template = promptTemplates.find(t => t.id === id)
        if (!template || template.isDefault) {
            console.warn('无法删除默认模板')
            return false
        }

        const updatedTemplates = promptTemplates.filter(t => t.id !== id)
        setPromptTemplates(updatedTemplates)

        if (selectedPromptTemplate.id === id) {
            const defaultTemplate = updatedTemplates.find(t => t.id === 'default') || updatedTemplates[0]
            if (defaultTemplate) {
                setSelectedPromptTemplate(defaultTemplate)
                setSystemPrompt(defaultTemplate.content)
            }
        }

        return true
    }

    const selectPromptTemplate = (template: PromptTemplate) => {
        setSelectedPromptTemplate(template)
        setSystemPrompt(template.content)
    }

    // 历史对话管理函数
    const saveChatSessions = (sessions: ChatSession[]) => {
        try {
            localStorage.setItem('langchain-chat-sessions', JSON.stringify(sessions))
        } catch (error) {
            console.error('保存AI模型历史对话失败:', error)
        }
    }

    // 生成会话标题
    const generateSessionTitle = (firstUserMessage: string): string => {
        const cleanMessage = firstUserMessage.trim().replace(/\s+/g, ' ')

        if (cleanMessage.length <= 20) {
            return cleanMessage
        }

        const keywords = [
            '如何', '什么', '为什么', '怎么', '帮我', '请', '能否', '可以', '能不能',
            '介绍', '解释', '说明', '分析', '比较', '推荐', '建议', '优化',
            '写一个', '创建', '生成', '制作', '设计', '开发', '实现',
            '查找', '搜索', '找到', '获取', '计算', '转换', '翻译'
        ]

        const hasKeyword = keywords.some(keyword => cleanMessage.includes(keyword))

        if (hasKeyword) {
            const match = cleanMessage.match(/(如何|什么|为什么|怎么|帮我|请|能否|可以|能不能|介绍|解释|说明|分析|比较|推荐|建议|优化|写一个|创建|生成|制作|设计|开发|实现|查找|搜索|找到|获取|计算|转换|翻译)([^？！。,，；;]{1,15})/)
            if (match && match[2]) {
                const extracted = match[1] + match[2].substring(0, 12)
                return extracted.length > 18 ? extracted : extracted + '...'
            }
        }

        const punctuations = ['。', '！', '？', '，', '；', ';', ',', '.', '!', '?']
        for (let i = 18; i <= Math.min(25, cleanMessage.length); i++) {
            const char = cleanMessage[i]
            if (char && punctuations.includes(char)) {
                return cleanMessage.substring(0, i)
            }
        }

        for (let i = 20; i <= Math.min(25, cleanMessage.length); i++) {
            if (cleanMessage[i] === ' ') {
                return cleanMessage.substring(0, i) + '...'
            }
        }

        return cleanMessage.substring(0, 20) + (cleanMessage.length > 20 ? '...' : '')
    }

    const createNewSession = (firstMessage: ChatMessage): ChatSession => {
        const session: ChatSession = {
            id: Date.now().toString(),
            title: generateSessionTitle(firstMessage.content),
            messages: [firstMessage],
            createdAt: new Date(),
            updatedAt: new Date(),
            modelId: selectedModel.id,
            isPinned: false
        }
        return session
    }

    const updateSession = (sessionId: string, messages: ChatMessage[]) => {
        setChatSessions(prev => {
            const updated = prev.map(session =>
                session.id === sessionId
                    ? { ...session, messages, updatedAt: new Date() }
                    : session
            )
            saveChatSessions(updated)
            return updated
        })
    }

    const loadChatSession = (session: ChatSession) => {
        setMessages(session.messages)
        setCurrentSessionId(session.id)
    }

    const pinChatSession = (sessionId: string) => {
        setChatSessions(prev => {
            const updated = prev.map(session =>
                session.id === sessionId
                    ? { ...session, isPinned: !session.isPinned, updatedAt: new Date() }
                    : session
            )
            saveChatSessions(updated)
            return updated
        })
    }

    const renameChatSession = (sessionId: string, newTitle: string) => {
        setChatSessions(prev => {
            const updated = prev.map(session =>
                session.id === sessionId
                    ? { ...session, title: newTitle, updatedAt: new Date() }
                    : session
            )
            saveChatSessions(updated)
            return updated
        })
    }

    const deleteChatSession = (sessionId: string) => {
        setChatSessions(prev => {
            const updated = prev.filter(session => session.id !== sessionId)
            saveChatSessions(updated)
            return updated
        })

        if (currentSessionId === sessionId) {
            setMessages([])
            setCurrentSessionId(null)
        }
    }

    // 其他操作函数
    const clearMessages = () => {
        setMessages([])
        setCurrentSessionId(null)
    }

    const startNewChat = () => {
        setMessages([])
        setCurrentSessionId(null)
    }

    const copyMessage = (content: string) => {
        navigator.clipboard.writeText(content)
    }

    const exportChat = () => {
        const chatData = {
            model: selectedModel.name,
            framework: 'LangChain',
            params: modelParams,
            langchainSettings: {
                useExpressionLanguage,
                advancedPromptTemplate,
                promptVariables
            },
            messages: messages.map(m => ({
                role: m.role,
                content: m.content,
                timestamp: m.timestamp.toISOString()
            })),
            exportTime: new Date().toISOString()
        }

        const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `langchain-chat-${new Date().toISOString().split('T')[0]}.json`
        a.click()
        URL.revokeObjectURL(url)
    }

    const updateParam = (key: keyof ModelParams, value: number) => {
        setModelParams(prev => ({ ...prev, [key]: value }))
    }

    // 更新模型信息
    const updateModel = (updates: Partial<AIModel>) => {
        const updatedModel = { ...selectedModel, ...updates }
        setSelectedModel(updatedModel)

        // 同时更新models数组中的对应模型
        const updatedModels = models.map(model =>
            model.id === selectedModel.id ? updatedModel : model
        )
        setModels(updatedModels)
        saveModels(updatedModels)

        console.log('[LangChain] 模型信息已更新:', updatedModel)
    }

    // 切换模型
    const switchModel = (model: AIModel) => {
        setSelectedModel(model)

        // 清空当前对话，因为切换模型后应该开始新的对话
        setMessages([])
        setCurrentSessionId(null)

        console.log('[LangChain] 已切换到模型:', model.name)
    }

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    return {
        // 状态
        models,
        selectedModel,
        messages,
        inputMessage,
        isLoading,
        isStreaming,
        streamingMessage,
        isAPIConnected,
        apiError,
        systemPrompt,
        modelParams,
        messagesEndRef,
        inputRef,

        // LangChain特有状态
        useExpressionLanguage,
        advancedPromptTemplate,
        promptVariables,

        // 提示词模板状态
        promptTemplates,
        selectedPromptTemplate,

        // 历史对话状态
        chatSessions,
        currentSessionId,

        // 状态更新函数
        setInputMessage,
        setSystemPrompt,
        setUseExpressionLanguage,
        setAdvancedPromptTemplate,
        setPromptVariables,

        // 操作函数
        sendMessage,
        clearMessages,
        startNewChat,
        copyMessage,
        exportChat,
        updateParam,
        updateModel,
        handleKeyPress,

        // 提示词模板管理函数
        addPromptTemplate,
        updatePromptTemplate,
        deletePromptTemplate,
        selectPromptTemplate,

        // 历史对话管理函数
        loadChatSession,
        pinChatSession,
        renameChatSession,
        deleteChatSession,

        // 切换模型
        switchModel
    }
} 