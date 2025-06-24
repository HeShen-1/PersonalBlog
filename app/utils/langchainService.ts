/**
 * LangChain服务层 - 使用LangChain框架管理AI对话
 */
import { ChatOpenAI } from '@langchain/openai'
import { ConversationChain } from 'langchain/chains'
import { BufferWindowMemory } from 'langchain/memory'
import { PromptTemplate } from '@langchain/core/prompts'
import { ChatMessageHistory } from 'langchain/memory'
import { HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages'
import { RunnableSequence, RunnablePassthrough } from '@langchain/core/runnables'
import { StringOutputParser } from '@langchain/core/output_parsers'

// LangChain配置接口
export interface LangChainConfig {
    apiKey: string
    baseURL?: string
    temperature?: number
    maxTokens?: number
    topP?: number
    frequencyPenalty?: number
    presencePenalty?: number
    memorySize?: number
}

// 消息接口
export interface LangChainMessage {
    role: 'system' | 'human' | 'ai'
    content: string
    timestamp?: Date
}

/**
 * LangChain AI助手服务类
 */
export class LangChainAIService {
    private llm: ChatOpenAI
    private memory: BufferWindowMemory
    private chain: ConversationChain | RunnableSequence<any, string>
    private customPrompt?: PromptTemplate
    private useExpressionLanguage: boolean = true

    constructor(config: LangChainConfig) {
        // 初始化LLM
        this.llm = new ChatOpenAI({
            openAIApiKey: config.apiKey,
            configuration: {
                baseURL: config.baseURL || 'https://api.openai.com/v1'
            },
            temperature: config.temperature || 0.7,
            maxTokens: config.maxTokens || 2048,
            topP: config.topP || 1.0,
            frequencyPenalty: config.frequencyPenalty || 0.0,
            presencePenalty: config.presencePenalty || 0.0,
            modelName: 'gpt-3.5-turbo',
            streaming: true
        })

        // 初始化记忆模块 - 使用窗口记忆，保留最近的对话
        this.memory = new BufferWindowMemory({
            k: config.memorySize || 10, // 保留最近10轮对话
            returnMessages: true,
            memoryKey: 'chat_history'
        })

        // 先初始化一个默认的chain，后续会在initializeChain中重新设置
        this.chain = new ConversationChain({
            llm: this.llm,
            memory: this.memory
        })

        // 初始化对话链
        this.initializeChain()
    }

    /**
     * 初始化对话链 - 使用LangChain表达式语言
     */
    private initializeChain() {
        if (this.useExpressionLanguage) {
            // 使用LCEL (LangChain Expression Language) 构建链
            const defaultPrompt = PromptTemplate.fromTemplate(`
你是一个友善、专业的AI助手。你具有记忆能力，能够记住我们之前的对话内容。
请用中文回复用户的问题，提供准确、有用的信息。
支持使用Markdown语法来格式化回复内容，包括代码块、表格、列表等。

对话历史:
{chat_history}

当前问题: {input}
AI助手:`)

            const promptToUse = this.customPrompt || defaultPrompt

            // 使用LCEL构建处理链
            this.chain = RunnableSequence.from([
                {
                    input: new RunnablePassthrough(),
                    chat_history: async () => {
                        const history = await this.memory.chatHistory.getMessages()
                        return history.map(msg => {
                            if (msg instanceof HumanMessage) {
                                return `人类: ${msg.content}`
                            } else if (msg instanceof AIMessage) {
                                return `AI: ${msg.content}`
                            }
                            return msg.content
                        }).join('\n')
                    }
                },
                promptToUse,
                this.llm,
                new StringOutputParser()
            ])
        } else {
            // 传统ConversationChain方式
            const chainConfig: any = {
                llm: this.llm,
                memory: this.memory
            }

            // 只有在customPrompt存在时才添加prompt属性
            if (this.customPrompt) {
                chainConfig.prompt = this.customPrompt
            }

            this.chain = new ConversationChain(chainConfig)
        }
    }

    /**
     * 设置自定义提示词模板
     * @param systemPrompt 系统提示词
     */
    public setSystemPrompt(systemPrompt: string) {
        this.customPrompt = PromptTemplate.fromTemplate(`
${systemPrompt}

对话历史:
{chat_history}

当前问题: {input}
AI助手:`)

        // 重新初始化链
        this.initializeChain()
    }

    /**
     * 设置是否使用LangChain表达式语言
     * @param useEL 是否使用表达式语言
     */
    public setUseExpressionLanguage(useEL: boolean) {
        this.useExpressionLanguage = useEL
        this.initializeChain()
    }

    /**
     * 发送消息并获取回复
     * @param message 用户消息
     * @returns AI回复
     */
    public async sendMessage(message: string): Promise<string> {
        try {
            let response: string

            if (this.useExpressionLanguage && this.chain instanceof RunnableSequence) {
                // 使用LCEL链
                response = await this.chain.invoke({ input: message })

                // 手动添加到记忆中
                await this.memory.chatHistory.addUserMessage(message)
                await this.memory.chatHistory.addMessage(new AIMessage(response))
            } else {
                // 使用传统ConversationChain
                const result = await (this.chain as ConversationChain).call({
                    input: message
                })
                response = result.response || result.text || ''

                // 手动添加到记忆中
                await this.memory.chatHistory.addUserMessage(message)
                await this.memory.chatHistory.addMessage(new AIMessage(response))
            }

            return response
        } catch (error) {
            console.error('LangChain调用失败:', error)
            throw new Error(`AI服务调用失败: ${error instanceof Error ? error.message : '未知错误'}`)
        }
    }

    /**
     * 流式发送消息
     * @param message 用户消息
     * @param onChunk 接收流式数据的回调
     */
    public async sendMessageStream(
        message: string,
        onChunk: (chunk: string) => void
    ): Promise<string> {
        try {
            let fullContent = ''

            if (this.useExpressionLanguage && this.chain instanceof RunnableSequence) {
                // 使用LCEL流式处理
                const stream = await this.chain.stream({ input: message })

                for await (const chunk of stream) {
                    if (typeof chunk === 'string') {
                        fullContent += chunk
                        onChunk(chunk)
                    }
                }

                // 手动添加到记忆中
                await this.memory.chatHistory.addUserMessage(message)
                await this.memory.chatHistory.addMessage(new AIMessage(fullContent))
            } else {
                // 使用传统方式的流式处理
                const result = await (this.chain as ConversationChain).call({
                    input: message
                }, [{
                    handleLLMNewToken: (token: string) => {
                        fullContent += token
                        onChunk(token)
                    }
                }])

                if (!fullContent) {
                    fullContent = result.response || result.text || ''
                }

                // 手动添加到记忆中
                await this.memory.chatHistory.addUserMessage(message)
                await this.memory.chatHistory.addMessage(new AIMessage(fullContent))
            }

            return fullContent
        } catch (error) {
            console.error('LangChain流式调用失败:', error)
            throw new Error(`AI服务调用失败: ${error instanceof Error ? error.message : '未知错误'}`)
        }
    }

    /**
     * 加载历史对话到记忆中
     * @param messages 历史消息列表
     */
    public async loadChatHistory(messages: LangChainMessage[]) {
        // 清空当前记忆
        await this.memory.clear()

        // 重新构建消息历史
        const messageHistory = new ChatMessageHistory()

        for (const msg of messages) {
            switch (msg.role) {
                case 'system':
                    await messageHistory.addMessage(new SystemMessage(msg.content))
                    break
                case 'human':
                    await messageHistory.addMessage(new HumanMessage(msg.content))
                    break
                case 'ai':
                    await messageHistory.addMessage(new AIMessage(msg.content))
                    break
            }
        }

        // 将历史消息加载到记忆中
        this.memory = new BufferWindowMemory({
            k: 10,
            returnMessages: true,
            memoryKey: 'chat_history',
            chatHistory: messageHistory
        })

        // 重新初始化链
        this.initializeChain()
    }

    /**
     * 清空对话记忆
     */
    public async clearMemory() {
        await this.memory.clear()
    }

    /**
     * 获取当前对话历史
     */
    public async getChatHistory(): Promise<LangChainMessage[]> {
        const history = await this.memory.chatHistory.getMessages()

        return history.map(msg => {
            let role: 'system' | 'human' | 'ai' = 'human'

            if (msg instanceof SystemMessage) role = 'system'
            else if (msg instanceof HumanMessage) role = 'human'
            else if (msg instanceof AIMessage) role = 'ai'

            return {
                role,
                content: msg.content as string,
                timestamp: new Date()
            }
        })
    }

    /**
     * 更新LLM配置
     * @param config 新的配置
     */
    public updateConfig(config: Partial<LangChainConfig>) {
        // 更新LLM参数
        if (config.temperature !== undefined) {
            this.llm.temperature = config.temperature
        }
        if (config.maxTokens !== undefined) {
            this.llm.maxTokens = config.maxTokens
        }
        if (config.topP !== undefined) {
            this.llm.topP = config.topP
        }
        if (config.frequencyPenalty !== undefined) {
            this.llm.frequencyPenalty = config.frequencyPenalty
        }
        if (config.presencePenalty !== undefined) {
            this.llm.presencePenalty = config.presencePenalty
        }

        // 重新初始化链
        this.initializeChain()
    }

    /**
     * 使用LangChain表达式语言创建高级提示词链
     * @param promptTemplate 提示词模板
     * @param variables 变量映射
     */
    public createAdvancedPromptChain(promptTemplate: string, variables?: Record<string, any>) {
        const prompt = PromptTemplate.fromTemplate(promptTemplate)

        // 创建包含变量处理的链
        const advancedChain = RunnableSequence.from([
            {
                input: new RunnablePassthrough(),
                chat_history: async () => {
                    const history = await this.memory.chatHistory.getMessages()
                    return history.map(msg => {
                        if (msg instanceof HumanMessage) {
                            return `人类: ${msg.content}`
                        } else if (msg instanceof AIMessage) {
                            return `AI: ${msg.content}`
                        }
                        return msg.content
                    }).join('\n')
                },
                ...variables // 添加自定义变量
            },
            prompt,
            this.llm,
            new StringOutputParser()
        ])

        this.chain = advancedChain
        return advancedChain
    }

    /**
     * 验证LangChain服务状态
     */
    public async validateService(): Promise<{ valid: boolean; error?: string }> {
        try {
            // 发送一个简单的测试消息
            const testResponse = await this.sendMessage('你好，请回复"测试成功"')

            if (testResponse && testResponse.trim().length > 0) {
                return { valid: true }
            } else {
                return { valid: false, error: 'AI服务返回空响应' }
            }
        } catch (error) {
            return {
                valid: false,
                error: error instanceof Error ? error.message : '未知错误'
            }
        }
    }
}

/**
 * 创建LangChain AI服务实例
 * @param config LangChain配置
 * @returns LangChain AI服务实例
 */
export function createLangChainService(config: LangChainConfig): LangChainAIService {
    return new LangChainAIService(config)
}

/**
 * 全局服务实例管理器
 */
class LangChainServiceManager {
    private static instance: LangChainServiceManager
    private services: Map<string, LangChainAIService> = new Map()

    private constructor() { }

    public static getInstance(): LangChainServiceManager {
        if (!LangChainServiceManager.instance) {
            LangChainServiceManager.instance = new LangChainServiceManager()
        }
        return LangChainServiceManager.instance
    }

    /**
     * 获取或创建服务实例
     * @param key 服务键
     * @param config 配置
     */
    public getOrCreateService(key: string, config: LangChainConfig): LangChainAIService {
        if (!this.services.has(key)) {
            this.services.set(key, createLangChainService(config))
        }
        return this.services.get(key)!
    }

    /**
     * 清理服务实例
     * @param key 服务键
     */
    public clearService(key: string) {
        this.services.delete(key)
    }

    /**
     * 清理所有服务实例
     */
    public clearAllServices() {
        this.services.clear()
    }
}

export const langchainServiceManager = LangChainServiceManager.getInstance() 