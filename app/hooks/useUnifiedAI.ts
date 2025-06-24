/**
 * 统一的AI助手Hook
 * 整合普通对话、LangChain记忆和RAG功能
 * 实现智能模式选择
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { AIModel, ChatMessage, ModelParams, PromptTemplate, ChatSession } from '../types/aiChat'
import { RAGDocument } from '../types/rag'
import { modelManager } from '../utils/modelManager'
import { callOpenAIStream, convertToOpenAIMessages } from '../utils/openai'

// AI模式枚举
export enum AIMode {
    NORMAL = 'normal',        // 普通对话模式
    LANGCHAIN = 'langchain',  // LangChain记忆模式
    RAG = 'rag'              // RAG知识库模式
}

// 模式配置
export interface ModeConfig {
    mode: AIMode
    name: string
    description: string
    icon: string
    color: string
    features: string[]
}

// 统一的Hook配置
export interface UnifiedAIConfig {
    enableAutoModeSwitch?: boolean  // 是否启用自动模式切换
    defaultMode?: AIMode            // 默认模式
    enableStreaming?: boolean       // 是否启用流式响应
    maxHistoryLength?: number       // 最大历史记录长度
}

// 文档上下文
interface DocumentContext {
    documents: Map<string, RAGDocument>
    isIndexed: boolean
    lastIndexTime?: Date
}

// Hook返回类型
export interface UnifiedAIReturn {
    // 状态
    currentMode: AIMode
    selectedModel: AIModel
    models: AIModel[]
    messages: ChatMessage[]
    inputMessage: string
    isLoading: boolean
    isStreaming: boolean
    streamingMessage: string
    isConnected: boolean
    connectionError: string | null
    documentContext: DocumentContext

    // 模式配置
    modeConfigs: ModeConfig[]

    // 基础操作
    setInputMessage: (message: string) => void
    sendMessage: () => Promise<void>
    clearMessages: () => void

    // 模式操作
    switchMode: (mode: AIMode) => void
    detectAndSwitchMode: (userInput: string, hasDocuments: boolean) => AIMode

    // 模型操作
    switchModel: (model: AIModel) => void
    reloadModels: () => void

    // 文档操作
    uploadDocument: (file: File) => Promise<void>
    indexDocuments: (documents: RAGDocument[]) => Promise<void>
    clearDocuments: () => void

    // 会话管理
    sessions: ChatSession[]
    currentSessionId: string | null
    loadSession: (sessionId: string) => void
    saveSession: () => void
    deleteSession: (sessionId: string) => void

    // 工具函数
    exportChat: () => void
    copyMessage: (content: string) => void

    // 参数配置
    modelParams: ModelParams
    updateParam: (key: keyof ModelParams, value: number) => void

    // 系统提示词
    systemPrompt: string
    setSystemPrompt: (prompt: string) => void

    // Refs
    messagesEndRef: React.RefObject<HTMLDivElement>
    inputRef: React.RefObject<HTMLTextAreaElement>
}

/**
 * 统一的AI助手Hook实现
 */
export function useUnifiedAI(config: UnifiedAIConfig = {}): UnifiedAIReturn {
    const {
        enableAutoModeSwitch = true,
        defaultMode = AIMode.NORMAL,
        enableStreaming = true,
        maxHistoryLength = 50
    } = config

    // 模式配置定义
    const modeConfigs: ModeConfig[] = [
        {
            mode: AIMode.NORMAL,
            name: '普通对话',
            description: '标准AI对话，无记忆功能',
            icon: 'MessageSquare',
            color: 'blue',
            features: ['快速响应', '适合简单问答', '无上下文限制']
        },
        {
            mode: AIMode.LANGCHAIN,
            name: 'LangChain对话',
            description: '具有记忆能力的AI助手',
            icon: 'Brain',
            color: 'purple',
            features: ['对话记忆', '上下文理解', '高级推理']
        },
        {
            mode: AIMode.RAG,
            name: 'RAG知识库',
            description: '基于文档的智能问答',
            icon: 'Database',
            color: 'green',
            features: ['文档检索', '知识问答', '引用来源']
        }
    ]

    // 基础状态
    const [currentMode, setCurrentMode] = useState<AIMode>(defaultMode)
    const [models, setModels] = useState<AIModel[]>([])
    const [selectedModel, setSelectedModel] = useState<AIModel | null>(null)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [inputMessage, setInputMessage] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isStreaming, setIsStreaming] = useState(false)
    const [streamingMessage, setStreamingMessage] = useState('')
    const [isConnected, setIsConnected] = useState(false)
    const [connectionError, setConnectionError] = useState<string | null>(null)

    // 文档上下文
    const [documentContext, setDocumentContext] = useState<DocumentContext>({
        documents: new Map(),
        isIndexed: false
    })

    // 会话管理
    const [sessions, setSessions] = useState<ChatSession[]>([])
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)

    // 参数配置
    const [modelParams, setModelParams] = useState<ModelParams>({
        temperature: 0.7,
        maxTokens: 2048,
        topP: 1.0,
        frequencyPenalty: 0.0,
        presencePenalty: 0.0
    })

    const [systemPrompt, setSystemPrompt] = useState('')

    // Refs
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLTextAreaElement>(null)
    const abortControllerRef = useRef<AbortController | null>(null)

    // 初始化模型
    useEffect(() => {
        loadModels()
        // 监听模型变化
        const unsubscribe = modelManager.addListener(loadModels)
        return () => {
            unsubscribe()
            if (abortControllerRef.current) {
                abortControllerRef.current.abort()
            }
        }
    }, [])

    // 加载模型列表
    const loadModels = () => {
        const allModels = modelManager.getModels()
        setModels(allModels)

        // 设置默认选中的模型
        if (!selectedModel && allModels.length > 0) {
            setSelectedModel(allModels[0])
        }
    }

    // 重新加载模型
    const reloadModels = () => {
        loadModels()
    }

    // 切换模型
    const switchModel = (model: AIModel) => {
        setSelectedModel(model)
        // 可能需要清空当前对话或进行其他处理
    }

    // 切换模式
    const switchMode = (mode: AIMode) => {
        if (mode === currentMode) return

        // 检查是否可以切换到RAG模式
        if (mode === AIMode.RAG && documentContext.documents.size === 0) {
            alert('请先上传文档才能使用RAG模式')
            return
        }

        setCurrentMode(mode)

        // 根据模式设置不同的系统提示词
        switch (mode) {
            case AIMode.NORMAL:
                setSystemPrompt('你是一个友善、专业的AI助手。请用中文回复用户的问题。')
                break
            case AIMode.LANGCHAIN:
                setSystemPrompt('你是一个具有记忆能力的AI助手。你能记住我们之前的对话内容。请用中文回复。')
                break
            case AIMode.RAG:
                setSystemPrompt('你是一个基于文档知识的AI助手。请根据提供的文档内容回答问题。如果文档中没有相关信息，请明确说明。')
                break
        }
    }

    /**
     * 智能检测并切换模式
     */
    const detectAndSwitchMode = (userInput: string, hasDocuments: boolean): AIMode => {
        if (!enableAutoModeSwitch) return currentMode

        // 检测关键词和模式
        const input = userInput.toLowerCase()

        // RAG模式触发条件
        if (hasDocuments || documentContext.documents.size > 0) {
            const ragKeywords = [
                '文档', '文件', '资料', '根据', '基于', '参考',
                'document', 'file', 'based on', 'according to',
                '在.*中', '从.*提取', '查找', '检索'
            ]

            if (ragKeywords.some(keyword => input.includes(keyword))) {
                switchMode(AIMode.RAG)
                return AIMode.RAG
            }
        }

        // LangChain模式触发条件
        const memoryKeywords = [
            '记住', '之前', '刚才', '上次', '我们讨论过',
            'remember', 'previous', 'before', 'last time',
            '继续', '接着说', '回到'
        ]

        if (memoryKeywords.some(keyword => input.includes(keyword)) || messages.length > 5) {
            switchMode(AIMode.LANGCHAIN)
            return AIMode.LANGCHAIN
        }

        // 默认使用普通模式
        return AIMode.NORMAL
    }

    /**
     * 发送消息 - 根据当前模式调用不同的处理逻辑
     */
    const sendMessage = async () => {
        if (!inputMessage.trim() || isLoading || !selectedModel) return

        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: inputMessage.trim(),
            timestamp: new Date()
        }

        // 智能模式检测
        const detectedMode = detectAndSwitchMode(inputMessage, documentContext.documents.size > 0)

        // 清空输入
        setInputMessage('')

        // 根据模式发送消息
        switch (detectedMode) {
            case AIMode.NORMAL:
                await sendNormalMessage(userMessage)
                break
            case AIMode.LANGCHAIN:
                await sendLangChainMessage(userMessage)
                break
            case AIMode.RAG:
                await sendRAGMessage(userMessage)
                break
        }
    }

    /**
     * 普通模式发送消息
     */
    const sendNormalMessage = async (userMessage: ChatMessage) => {
        const assistantMessageId = (Date.now() + 1).toString()
        const assistantMessage: ChatMessage = {
            id: assistantMessageId,
            role: 'assistant',
            content: '',
            timestamp: new Date()
        }

        const messagesWithTemp = [...messages, userMessage, assistantMessage]
        setMessages(messagesWithTemp)
        setIsLoading(true)
        setIsStreaming(true)

        try {
            const messagesToSend = convertToOpenAIMessages([...messages, userMessage], systemPrompt)
            let fullContent = ''

            await callOpenAIStream(
                messagesToSend,
                selectedModel!.id,
                modelParams,
                (chunk: string) => {
                    fullContent += chunk
                    setStreamingMessage(fullContent)
                    setMessages(prev => prev.map(msg =>
                        msg.id === assistantMessageId
                            ? { ...msg, content: fullContent }
                            : msg
                    ))
                }
            )

            // 保存到会话
            const finalMessages = messagesWithTemp.map(msg =>
                msg.id === assistantMessageId
                    ? { ...msg, content: fullContent }
                    : msg
            )
            setMessages(finalMessages)

        } catch (error) {
            console.error('发送消息失败:', error)
            setMessages(prev => prev.map(msg =>
                msg.id === assistantMessageId
                    ? { ...msg, content: `发送失败: ${error instanceof Error ? error.message : '未知错误'}` }
                    : msg
            ))
        } finally {
            setIsLoading(false)
            setIsStreaming(false)
            setStreamingMessage('')
        }
    }

    /**
     * LangChain模式发送消息
     */
    const sendLangChainMessage = async (userMessage: ChatMessage) => {
        // 这里需要调用LangChain API
        // 暂时使用模拟实现
        const assistantMessageId = (Date.now() + 1).toString()
        const assistantMessage: ChatMessage = {
            id: assistantMessageId,
            role: 'assistant',
            content: '',
            timestamp: new Date()
        }

        const messagesWithTemp = [...messages, userMessage, assistantMessage]
        setMessages(messagesWithTemp)
        setIsLoading(true)

        try {
            // 调用LangChain API
            const response = await fetch('/api/chat-langchain', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMessage.content,
                    systemPrompt,
                    temperature: modelParams.temperature,
                    maxTokens: modelParams.maxTokens,
                    chatHistory: messages,
                    stream: enableStreaming
                })
            })

            if (!response.ok) {
                throw new Error(`LangChain请求失败: ${response.status}`)
            }

            let fullContent = ''

            if (enableStreaming && response.body) {
                const reader = response.body.getReader()
                const decoder = new TextDecoder()

                while (true) {
                    const { done, value } = await reader.read()
                    if (done) break

                    const chunk = decoder.decode(value, { stream: true })
                    const lines = chunk.split('\n')

                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const data = line.slice(6)
                            if (data === '[DONE]') continue

                            try {
                                const parsed = JSON.parse(data)
                                if (parsed.content) {
                                    fullContent += parsed.content
                                    setMessages(prev => prev.map(msg =>
                                        msg.id === assistantMessageId
                                            ? { ...msg, content: fullContent }
                                            : msg
                                    ))
                                }
                            } catch (e) {
                                // 忽略解析错误
                            }
                        }
                    }
                }
            } else {
                const result = await response.json()
                fullContent = result.answer || result.content || ''
                setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                        ? { ...msg, content: fullContent }
                        : msg
                ))
            }

        } catch (error) {
            console.error('LangChain发送失败:', error)
            setMessages(prev => prev.map(msg =>
                msg.id === assistantMessageId
                    ? { ...msg, content: `发送失败: ${error instanceof Error ? error.message : '未知错误'}` }
                    : msg
            ))
        } finally {
            setIsLoading(false)
            setIsStreaming(false)
        }
    }

    /**
     * RAG模式发送消息
     */
    const sendRAGMessage = async (userMessage: ChatMessage) => {
        if (documentContext.documents.size === 0) {
            alert('请先上传文档')
            return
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
        setIsLoading(true)

        try {
            // 调用RAG API
            const response = await fetch('/api/rag', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'query',
                    question: userMessage.content,
                    chatHistory: messages.map(m => ({
                        role: m.role,
                        content: m.content
                    }))
                })
            })

            if (!response.ok) {
                throw new Error(`RAG请求失败: ${response.status}`)
            }

            const result = await response.json()

            if (!result.success) {
                throw new Error(result.error || 'RAG查询失败')
            }

            // 格式化RAG响应
            let ragResponse = result.answer || ''

            // 添加来源信息
            if (result.sources && result.sources.length > 0) {
                ragResponse += '\n\n**参考来源：**\n'
                result.sources.forEach((source: string, index: number) => {
                    ragResponse += `${index + 1}. ${source}\n`
                })
            }

            setMessages(prev => prev.map(msg =>
                msg.id === assistantMessageId
                    ? { ...msg, content: ragResponse }
                    : msg
            ))

        } catch (error) {
            console.error('RAG发送失败:', error)
            setMessages(prev => prev.map(msg =>
                msg.id === assistantMessageId
                    ? { ...msg, content: `RAG查询失败: ${error instanceof Error ? error.message : '未知错误'}` }
                    : msg
            ))
        } finally {
            setIsLoading(false)
        }
    }

    /**
     * 上传文档
     */
    const uploadDocument = async (file: File) => {
        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await fetch('/api/rag', {
                method: 'POST',
                body: formData
            })

            if (!response.ok) {
                throw new Error('文件上传失败')
            }

            const result = await response.json()

            // 添加到文档上下文
            if (result.document) {
                setDocumentContext(prev => ({
                    documents: new Map(prev.documents).set(result.document.id, result.document),
                    isIndexed: true,
                    lastIndexTime: new Date()
                }))
            }

            // 自动切换到RAG模式
            if (enableAutoModeSwitch && currentMode !== AIMode.RAG) {
                switchMode(AIMode.RAG)
            }

        } catch (error) {
            console.error('文档上传失败:', error)
            throw error
        }
    }

    /**
     * 索引文档
     */
    const indexDocuments = async (documents: RAGDocument[]) => {
        try {
            const response = await fetch('/api/rag', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'index_documents',
                    documents
                })
            })

            if (!response.ok) {
                throw new Error('文档索引失败')
            }

            // 更新文档上下文
            documents.forEach(doc => {
                documentContext.documents.set(doc.id, doc)
            })

            setDocumentContext(prev => ({
                ...prev,
                isIndexed: true,
                lastIndexTime: new Date()
            }))

        } catch (error) {
            console.error('文档索引失败:', error)
            throw error
        }
    }

    /**
     * 清空文档
     */
    const clearDocuments = async () => {
        try {
            await fetch('/api/rag', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'clear_index' })
            })

            setDocumentContext({
                documents: new Map(),
                isIndexed: false
            })

            // 如果当前是RAG模式，切换回普通模式
            if (currentMode === AIMode.RAG) {
                switchMode(AIMode.NORMAL)
            }

        } catch (error) {
            console.error('清空文档失败:', error)
        }
    }

    /**
     * 清空消息
     */
    const clearMessages = () => {
        setMessages([])
        setCurrentSessionId(null)
    }

    /**
     * 导出聊天记录
     */
    const exportChat = () => {
        const chatData = {
            mode: currentMode,
            model: selectedModel?.name || 'Unknown',
            messages: messages.map(m => ({
                role: m.role,
                content: m.content,
                timestamp: m.timestamp.toISOString()
            })),
            documents: Array.from(documentContext.documents.values()).map(doc => ({
                id: doc.id,
                title: doc.metadata?.title || 'Untitled',
                source: doc.metadata?.source || 'Unknown'
            })),
            exportTime: new Date().toISOString()
        }

        const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `unified-ai-chat-${new Date().toISOString().split('T')[0]}.json`
        a.click()
        URL.revokeObjectURL(url)
    }

    /**
     * 复制消息
     */
    const copyMessage = (content: string) => {
        navigator.clipboard.writeText(content)
    }

    /**
     * 更新参数
     */
    const updateParam = (key: keyof ModelParams, value: number) => {
        setModelParams(prev => ({ ...prev, [key]: value }))
    }

    // 会话管理函数（简化版）
    const loadSession = (sessionId: string) => {
        const session = sessions.find(s => s.id === sessionId)
        if (session) {
            setMessages(session.messages)
            setCurrentSessionId(sessionId)
        }
    }

    const saveSession = () => {
        // 实现会话保存逻辑
    }

    const deleteSession = (sessionId: string) => {
        setSessions(prev => prev.filter(s => s.id !== sessionId))
        if (currentSessionId === sessionId) {
            setCurrentSessionId(null)
            setMessages([])
        }
    }

    return {
        // 状态
        currentMode,
        selectedModel: selectedModel!,
        models,
        messages,
        inputMessage,
        isLoading,
        isStreaming,
        streamingMessage,
        isConnected,
        connectionError,
        documentContext,

        // 模式配置
        modeConfigs,

        // 基础操作
        setInputMessage,
        sendMessage,
        clearMessages,

        // 模式操作
        switchMode,
        detectAndSwitchMode,

        // 模型操作
        switchModel,
        reloadModels,

        // 文档操作
        uploadDocument,
        indexDocuments,
        clearDocuments,

        // 会话管理
        sessions,
        currentSessionId,
        loadSession,
        saveSession,
        deleteSession,

        // 工具函数
        exportChat,
        copyMessage,

        // 参数配置
        modelParams,
        updateParam,

        // 系统提示词
        systemPrompt,
        setSystemPrompt,

        // Refs
        messagesEndRef,
        inputRef
    }
} 