import { useState, useEffect, useRef } from 'react'
import { AIModel, ChatMessage, ModelParams, ChatHistory, PromptTemplate, AISettings, ChatSession } from '../types/aiChat'
import { callOpenAIStream, convertToOpenAIMessages, validateAPIConfig, validateCustomAPIConfig } from '../utils/openai'
import { logger } from '../utils/logger'

/**
 * AI聊天Hook - 管理聊天状态和逻辑
 */
export const useAIChat = () => {
    // 默认模型配置 - 只保留GPT-3.5 Turbo
    const getDefaultModels = (): AIModel[] => [
        {
            id: 'gpt-3.5-turbo',
            name: 'gpt-3.5-turbo', // API模型名称
            displayName: 'GPT-3.5 Turbo', // 用户友好的显示名称
            provider: 'OpenAI',
            maxTokens: 4096,
            description: '快速、高效的对话模型'
        }
    ]

    // 默认系统提示词模板
    const getDefaultPromptTemplates = (): PromptTemplate[] => [
        {
            id: 'default',
            name: '默认助手',
            content: '你是一个友善、专业的AI助手。请用中文回复用户的问题，提供准确、有用的信息。支持使用Markdown语法来格式化回复内容，包括代码块、表格、列表等。',
            description: '通用的AI助手角色',
            isDefault: true,
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: 'programmer',
            name: '编程助手',
            content: '你是一个专业的编程助手。你精通多种编程语言和技术栈，能够提供代码示例、调试建议、最佳实践和技术解决方案。请用中文回复，代码部分使用适当的语法高亮。',
            description: '专门用于编程和技术相关问题',
            isDefault: true,
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: 'writer',
            name: '写作助手',
            content: '你是一个专业的写作助手。你可以帮助用户改善文章结构、优化表达方式、检查语法错误，并提供创意写作建议。请用中文回复，注重文字的准确性和优美性。',
            description: '专门用于写作和文本编辑',
            isDefault: true,
            createdAt: new Date(),
            updatedAt: new Date()
        }
    ]

    // 保存设置到localStorage
    const saveSettings = (settings: AISettings) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('ai-chat-settings', JSON.stringify(settings))
        }
    }

    // 从localStorage加载设置
    const loadSettings = (): AISettings | null => {
        if (typeof window !== 'undefined') {
            try {
                const saved = localStorage.getItem('ai-chat-settings')
                return saved ? JSON.parse(saved) : null
            } catch (error) {
                logger.error('加载设置失败:', error)
                return null
            }
        }
        return null
    }

    // 保存提示词模板到localStorage
    const savePromptTemplates = (templates: PromptTemplate[]) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('ai-chat-prompt-templates', JSON.stringify(templates))
        }
    }

    // 从localStorage加载提示词模板
    const loadPromptTemplates = (): PromptTemplate[] => {
        if (typeof window !== 'undefined') {
            try {
                const saved = localStorage.getItem('ai-chat-prompt-templates')
                if (saved) {
                    const templates = JSON.parse(saved)
                    // 确保日期对象正确
                    return templates.map((template: any) => ({
                        ...template,
                        createdAt: new Date(template.createdAt),
                        updatedAt: new Date(template.updatedAt)
                    }))
                }
            } catch (error) {
                logger.error('加载提示词模板失败:', error)
            }
        }
        return getDefaultPromptTemplates()
    }

    // 保存自定义模型到localStorage
    const saveCustomModels = (models: AIModel[]) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('ai-chat-custom-models', JSON.stringify(models))
        }
    }

    // 从localStorage加载自定义模型
    const loadCustomModels = (): AIModel[] => {
        if (typeof window !== 'undefined') {
            try {
                const saved = localStorage.getItem('ai-chat-custom-models')
                if (saved) {
                    const models: AIModel[] = JSON.parse(saved)
                    // 修复旧的DeepSeek模型名称
                    const fixedModels = models.map(model => {
                        if (model.provider === 'DeepSeek') {
                            // 如果模型名称不是正确的API名称，修复它
                            if (model.name !== 'deepseek-chat' && model.name !== 'deepseek-reasoner') {
                                return {
                                    ...model,
                                    name: model.displayName?.toLowerCase().includes('reasoner') 
                                        ? 'deepseek-reasoner' 
                                        : 'deepseek-chat'
                                }
                            }
                        }
                        return model
                    })
                    // 如果有修复，保存回localStorage
                    if (JSON.stringify(models) !== JSON.stringify(fixedModels)) {
                        localStorage.setItem('ai-chat-custom-models', JSON.stringify(fixedModels))
                    }
                    return fixedModels
                }
            } catch (error) {
                logger.error('加载自定义模型失败:', error)
            }
        }
        return []
    }

    // 模型状态 - 包含默认模型和自定义模型
    const [customModels, setCustomModels] = useState<AIModel[]>(() => loadCustomModels())

    // 初始化状态时从localStorage加载设置
    const [selectedModel, setSelectedModel] = useState<AIModel>(() => {
        const defaultModels = getDefaultModels()
        const customModels = loadCustomModels()
        const allModels = [...defaultModels, ...customModels]
        
        const savedSettings = loadSettings()
        if (savedSettings && savedSettings.selectedModelId) {
            const savedModel = allModels.find(m => m.id === savedSettings.selectedModelId)
            if (savedModel) {
                // 确保DeepSeek模型使用正确的名称
                if (savedModel.provider === 'DeepSeek') {
                    if (savedModel.name !== 'deepseek-chat' && savedModel.name !== 'deepseek-reasoner') {
                        return {
                            ...savedModel,
                            name: savedModel.displayName?.toLowerCase().includes('reasoner') 
                                ? 'deepseek-reasoner' 
                                : 'deepseek-chat'
                        }
                    }
                }
                return savedModel
            }
        }
        
        const fallbackModel = allModels[0]
        if (!fallbackModel) {
            throw new Error('No models available')
        }
        return fallbackModel
    })

    const [_modelChatHistory, setModelChatHistory] = useState<ChatHistory>({})
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [inputMessage, setInputMessage] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isStreaming, setIsStreaming] = useState(false)
    const [streamingMessage, setStreamingMessage] = useState('')
    const [isAPIConnected, setIsAPIConnected] = useState<boolean | null>(null)
    const [apiError, setApiError] = useState<string | null>(null)

    // 提示词模板状态
    const [promptTemplates, setPromptTemplates] = useState<PromptTemplate[]>(() => loadPromptTemplates())
    const [selectedPromptTemplate, setSelectedPromptTemplate] = useState<PromptTemplate>(() => {
        const templates = loadPromptTemplates()
        const savedSettings = loadSettings()

        if (savedSettings && savedSettings.selectedPromptTemplateId) {
            const savedTemplate = templates.find(t => t.id === savedSettings.selectedPromptTemplateId)
            if (savedTemplate) {
                return savedTemplate
            }
        }

        const fallbackTemplate = templates.find(t => t.id === 'default') || templates[0]
        if (!fallbackTemplate) {
            throw new Error('No default prompt templates available')
        }
        return fallbackTemplate
    })

    const [systemPrompt, setSystemPrompt] = useState(() => {
        const savedSettings = loadSettings()
        if (savedSettings) {
            return savedSettings.systemPrompt
        }
        return '你是一个友善、专业的AI助手。请用中文回复用户的问题，提供准确、有用的信息。支持使用Markdown语法来格式化回复内容，包括代码块、表格、列表等。'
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
            const saved = localStorage.getItem('ai-chat-sessions')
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
            logger.error('加载历史对话失败:', error)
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

    // 检查API连接状态
    useEffect(() => {
        const checkAPIConnection = async () => {
            try {
                // 如果是自定义模型，使用自定义的API配置进行验证
                if (selectedModel.apiKey && selectedModel.baseURL) {
                    const result = await validateCustomAPIConfig(selectedModel.apiKey, selectedModel.baseURL, selectedModel.id)
                    setIsAPIConnected(result.valid)
                    if (!result.valid) {
                        setApiError(result.error || '自定义模型API配置无效，请检查API密钥和基础URL设置')
                    } else {
                        setApiError(null)
                    }
                } else {
                    // 使用默认的API验证
                    const result = await validateAPIConfig()
                    setIsAPIConnected(result.valid)
                    if (!result.valid) {
                        setApiError(result.error || 'API配置无效，请检查API密钥和基础URL设置')
                    } else {
                        setApiError(null)
                    }
                }
            } catch (error) {
                logger.error('API连接检查失败:', error)
                setIsAPIConnected(false)
                setApiError(error instanceof Error ? error.message : '未知错误')
            }
        }

        checkAPIConnection()
    }, [selectedModel])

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

    // 添加提示词模板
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
        savePromptTemplates(updatedTemplates)

        return newTemplate
    }

    // 更新提示词模板
    const updatePromptTemplate = (id: string, updates: Partial<Omit<PromptTemplate, 'id' | 'createdAt' | 'isDefault'>>) => {
        const updatedTemplates = promptTemplates.map(template =>
            template.id === id
                ? { ...template, ...updates, updatedAt: new Date() }
                : template
        )
        setPromptTemplates(updatedTemplates)
        savePromptTemplates(updatedTemplates)

        // 如果更新的是当前选中的模板，也要更新选中状态
        if (selectedPromptTemplate.id === id) {
            const updatedTemplate = updatedTemplates.find(t => t.id === id)
            if (updatedTemplate) {
                setSelectedPromptTemplate(updatedTemplate)
            }
        }
    }

    // 删除提示词模板
    const deletePromptTemplate = (id: string) => {
        // 不能删除默认模板
        const template = promptTemplates.find(t => t.id === id)
        if (!template || template.isDefault) {
            logger.warn('无法删除默认模板')
            return false
        }

        const updatedTemplates = promptTemplates.filter(t => t.id !== id)
        setPromptTemplates(updatedTemplates)
        savePromptTemplates(updatedTemplates)

        // 如果删除的是当前选中的模板，切换到默认模板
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

    // 保存历史对话到localStorage
    const saveChatSessions = (sessions: ChatSession[]) => {
        try {
            localStorage.setItem('ai-chat-sessions', JSON.stringify(sessions))
        } catch (error) {
            logger.error('保存历史对话失败:', error)
        }
    }

    // 生成对话标题（总结第一条用户消息，不超过10个字）
    const generateSessionTitle = (firstUserMessage: string): string => {
        // 移除多余的空白字符
        const cleanMessage = firstUserMessage.trim().replace(/\s+/g, ' ')

        // 如果消息很短，直接返回
        if (cleanMessage.length <= 10) {
            return cleanMessage
        }

        // 简单的关键词提取和总结
        const keywords = ['如何', '什么', '为什么', '怎么', '帮我', '请', '能否', '可以']
        const hasKeyword = keywords.some(keyword => cleanMessage.includes(keyword))

        if (hasKeyword) {
            // 如果包含疑问词，尝试提取主要内容
            const match = cleanMessage.match(/(如何|什么|为什么|怎么|帮我|请|能否|可以)([^？！。,，]{1,8})/)
            if (match && match[2]) {
                return match[1] + match[2].substring(0, 6)
            }
        }

        // 直接截取前10个字符
        return cleanMessage.substring(0, 10) + (cleanMessage.length > 10 ? '...' : '')
    }

    // 创建新的对话会话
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

    // 更新会话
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

    // 加载历史对话
    const loadChatSession = (session: ChatSession) => {
        setMessages(session.messages)
        setCurrentSessionId(session.id)
        // 切换到对应的模型（如果需要）
        // 这里可能需要根据实际情况调整
    }

    // 置顶/取消置顶对话
    const pinChatSession = (sessionId: string) => {
        setChatSessions(prev => {
            const updated = prev.map(session =>
                session.id === sessionId
                    ? { ...session, isPinned: !session.isPinned }
                    : session
            )
            saveChatSessions(updated)
            return updated
        })
    }

    // 重命名对话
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

    // 删除对话
    const deleteChatSession = (sessionId: string) => {
        setChatSessions(prev => {
            const updated = prev.filter(session => session.id !== sessionId)
            saveChatSessions(updated)
            return updated
        })

        // 如果删除的是当前对话，清空当前消息
        if (currentSessionId === sessionId) {
            setMessages([])
            setCurrentSessionId(null)
        }
    }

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
            const messagesToSend = convertToOpenAIMessages([...messages, userMessage], systemPrompt)

            let fullContent = ''

            await callOpenAIStream(
                messagesToSend,
                selectedModel.id,
                modelParams,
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
                selectedModel.apiKey, // 传递API密钥
                selectedModel.baseURL  // 传递基础URL
            )

            // 完成后保存到聊天历史
            const finalMessages = messagesWithTemp.map(msg =>
                msg.id === assistantMessageId
                    ? { ...msg, content: fullContent }
                    : msg
            )

            setMessages(finalMessages)
            setModelChatHistory(prev => ({
                ...prev,
                [selectedModel.id]: finalMessages
            }))

            // 保存到历史对话
            if (currentSessionId) {
                // 更新现有会话
                updateSession(currentSessionId, finalMessages)
            } else {
                // 创建新会话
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
            logger.error('发送消息失败:', error)
            const errorContent = `发送失败: ${error instanceof Error ? error.message : '未知错误'}`

            const errorMessages = messagesWithTemp.map(msg =>
                msg.id === assistantMessageId
                    ? { ...msg, content: errorContent }
                    : msg
            )

            setMessages(errorMessages)
            setModelChatHistory(prev => ({
                ...prev,
                [selectedModel.id]: errorMessages
            }))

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

    // 清空当前模型的对话
    const clearMessages = () => {
        setMessages([])
        setCurrentSessionId(null)
        setModelChatHistory(prev => ({
            ...prev,
            [selectedModel.id]: []
        }))
    }

    // 复制消息内容
    const copyMessage = (content: string) => {
        navigator.clipboard.writeText(content)
    }

    // 导出对话记录
    const exportChat = () => {
        const chatData = {
            model: selectedModel.name,
            params: modelParams,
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
        a.download = `ai-chat-${new Date().toISOString().split('T')[0]}.json`
        a.click()
        URL.revokeObjectURL(url)
    }

    // 更新模型参数
    const updateParam = (key: keyof ModelParams, value: number) => {
        setModelParams(prev => ({ ...prev, [key]: value }))
    }

    // 处理键盘事件
    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    // 添加自定义模型
    const addCustomModel = (modelData: Omit<AIModel, 'id'>) => {
        // 根据提供商确定正确的模型名称
        let actualModelName = modelData.name
        if (modelData.provider === 'DeepSeek') {
            // DeepSeek的API统一使用 deepseek-chat 模型名称
            // 无论是V3.2、V3.1还是其他版本，API调用时都使用 deepseek-chat
            if (modelData.name.toLowerCase().includes('reasoner')) {
                actualModelName = 'deepseek-reasoner' // 推理模型
            } else {
                actualModelName = 'deepseek-chat' // 默认对话模型
            }
        } else if (modelData.provider === 'Anthropic') {
            actualModelName = 'claude-3-sonnet-20240229'
        } else if (modelData.provider === 'OpenAI') {
            if (modelData.name.includes('GPT-4')) {
                actualModelName = modelData.name.includes('Turbo') ? 'gpt-4-turbo-preview' : 'gpt-4'
            } else {
                actualModelName = 'gpt-3.5-turbo'
            }
        }

        const newModel: AIModel = {
            ...modelData,
            id: `custom-${Date.now()}`,
            name: actualModelName, // 使用实际的API模型名称
            displayName: modelData.name // 保存用户友好的显示名称
        }
        
        const updatedCustomModels = [...customModels, newModel]
        setCustomModels(updatedCustomModels)
        saveCustomModels(updatedCustomModels)
        
        return newModel
    }

    // 选择模型
    const selectModel = (model: AIModel) => {
        // 确保DeepSeek模型使用正确的名称
        let fixedModel = model
        if (model.provider === 'DeepSeek') {
            if (model.name !== 'deepseek-chat' && model.name !== 'deepseek-reasoner') {
                fixedModel = {
                    ...model,
                    name: model.displayName?.toLowerCase().includes('reasoner') 
                        ? 'deepseek-reasoner' 
                        : 'deepseek-chat'
                }
            }
        }
        
        setSelectedModel(fixedModel)
        // 清空当前对话，因为切换了模型
        setMessages([])
        setCurrentSessionId(null)
    }

    // 删除自定义模型
    const deleteCustomModel = (modelId: string) => {
        const updatedCustomModels = customModels.filter(model => model.id !== modelId)
        setCustomModels(updatedCustomModels)
        saveCustomModels(updatedCustomModels)
        
        // 如果删除的是当前选中的模型，切换到默认模型
        if (selectedModel.id === modelId) {
            const defaultModels = getDefaultModels()
            const fallbackModel = defaultModels[0]
            if (fallbackModel) {
                setSelectedModel(fallbackModel)
                // 清空当前对话
                setMessages([])
                setCurrentSessionId(null)
            }
        }
    }

    // 获取所有可用模型（包括默认模型和自定义模型）
    const getAllAvailableModels = (): AIModel[] => {
        return [...getDefaultModels(), ...customModels]
    }

    return {
        // 状态
        models: getAllAvailableModels(), // 返回所有可用模型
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

        // 提示词模板状态
        promptTemplates,
        selectedPromptTemplate,

        // 历史对话状态
        chatSessions,
        currentSessionId,

        // 状态更新函数
        setInputMessage,
        setSystemPrompt,

        // 操作函数
        sendMessage,
        clearMessages,
        copyMessage,
        exportChat,
        updateParam,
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

        // 模型管理函数
        addCustomModel,
        selectModel,
        deleteCustomModel,
        getAllAvailableModels
    }
} 