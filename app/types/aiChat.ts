/**
 * AI聊天相关的类型定义
 */

export interface AIModel {
    id: string
    name: string // API模型名称
    displayName?: string // 用户友好的显示名称
    provider: string
    maxTokens: number
    description: string
    apiKey?: string
    baseURL?: string
}

export interface ChatMessage {
    id: string
    role: 'user' | 'assistant'
    content: string
    timestamp: Date
}

export interface ModelParams {
    temperature: number
    maxTokens: number
    topP: number
    frequencyPenalty: number
    presencePenalty: number
}

export interface AIChatProps {
    onClose: () => void
}

export interface ChatHistory {
    [modelId: string]: ChatMessage[]
}

export interface PromptTemplate {
    id: string
    name: string
    content: string
    description?: string
    isDefault?: boolean
    createdAt: Date
    updatedAt: Date
}

export interface AISettings {
    selectedModelId: string
    modelParams: ModelParams
    systemPrompt: string
    selectedPromptTemplateId?: string
}

export interface ChatSession {
    id: string
    title: string
    messages: ChatMessage[]
    createdAt: Date
    updatedAt: Date
    modelId: string
    isPinned?: boolean
}

export interface ChatSessionAction {
    type: 'pin' | 'rename' | 'delete'
    label: string
} 