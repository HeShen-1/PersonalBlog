/**
 * 统一的AI模型管理服务
 * 负责管理所有AI模型的配置、存储和操作
 */

import { AIModel } from '../types/aiChat'

// 模型存储键名
const MODELS_STORAGE_KEY = 'unified-ai-models'
const MODELS_VERSION_KEY = 'unified-ai-models-version'
const CURRENT_VERSION = '2.0'

// 默认模型列表
const DEFAULT_MODELS: AIModel[] = [
    {
        id: 'gpt-3.5-turbo',
        name: 'GPT-3.5 Turbo',
        provider: 'OpenAI',
        maxTokens: 4096,
        description: '快速、高效的对话模型，适合日常使用'
    },
    {
        id: 'gpt-4',
        name: 'GPT-4',
        provider: 'OpenAI',
        maxTokens: 8192,
        description: '更强大的推理能力，适合复杂任务'
    },
    {
        id: 'gpt-4-turbo',
        name: 'GPT-4 Turbo',
        provider: 'OpenAI',
        maxTokens: 128000,
        description: '最新的GPT-4模型，支持更长上下文'
    },
    {
        id: 'claude-3-opus',
        name: 'Claude 3 Opus',
        provider: 'Anthropic',
        maxTokens: 200000,
        description: 'Anthropic最强大的模型，擅长分析和创作'
    },
    {
        id: 'claude-3-sonnet',
        name: 'Claude 3 Sonnet',
        provider: 'Anthropic',
        maxTokens: 200000,
        description: '平衡性能和成本的Claude模型'
    },
    {
        id: 'deepseek-chat',
        name: 'DeepSeek Chat',
        provider: 'DeepSeek',
        maxTokens: 32768,
        description: '国产大模型，中文理解能力强'
    },
    {
        id: 'deepseek-coder',
        name: 'DeepSeek Coder',
        provider: 'DeepSeek',
        maxTokens: 16384,
        description: '专门针对编程优化的模型'
    },
    {
        id: 'gemini-pro',
        name: 'Gemini Pro',
        provider: 'Google',
        maxTokens: 32768,
        description: 'Google的多模态AI模型'
    },
    {
        id: 'mixtral-8x7b',
        name: 'Mixtral 8x7B',
        provider: 'Mistral AI',
        maxTokens: 32768,
        description: '开源的混合专家模型'
    }
]

/**
 * 模型管理类
 */
export class ModelManager {
    private static instance: ModelManager
    private models: AIModel[] = []
    private listeners: ((models: AIModel[]) => void)[] = []

    private constructor() {
        this.loadModels()
    }

    /**
     * 获取单例实例
     */
    static getInstance(): ModelManager {
        if (!ModelManager.instance) {
            ModelManager.instance = new ModelManager()
        }
        return ModelManager.instance
    }

    /**
     * 从localStorage加载模型列表
     */
    private loadModels(): void {
        if (typeof window === 'undefined') {
            this.models = DEFAULT_MODELS
            return
        }

        try {
            const savedVersion = localStorage.getItem(MODELS_VERSION_KEY)

            // 版本检查
            if (savedVersion !== CURRENT_VERSION) {
                this.resetToDefaults()
                return
            }

            const saved = localStorage.getItem(MODELS_STORAGE_KEY)
            if (saved) {
                const savedModels = JSON.parse(saved)
                // 合并默认模型和保存的模型
                this.models = this.mergeModels(DEFAULT_MODELS, savedModels)
            } else {
                this.models = DEFAULT_MODELS
            }
        } catch (error) { /* 忽略 */ }
    }

    /**
     * 合并默认模型和保存的模型
     */
    private mergeModels(defaultModels: AIModel[], savedModels: AIModel[]): AIModel[] {
        const modelMap = new Map<string, AIModel>()

        // 先添加默认模型
        defaultModels.forEach(model => {
            modelMap.set(model.id, model)
        })

        // 添加或更新保存的模型
        savedModels.forEach(model => {
            if (modelMap.has(model.id)) {
                // 合并用户自定义的配置
                const defaultModel = modelMap.get(model.id)!
                modelMap.set(model.id, {
                    ...defaultModel,
                    ...model,
                    // 保留某些不应被覆盖的字段
                    id: defaultModel.id,
                    provider: defaultModel.provider
                })
            } else {
                // 添加自定义模型
                modelMap.set(model.id, model)
            }
        })

        return Array.from(modelMap.values())
    }

    /**
     * 保存模型列表到localStorage
     */
    private saveModels(): void {
        if (typeof window === 'undefined') return

        try {
            localStorage.setItem(MODELS_STORAGE_KEY, JSON.stringify(this.models))
            localStorage.setItem(MODELS_VERSION_KEY, CURRENT_VERSION)
            this.notifyListeners()
        } catch (error) { /* 忽略 */ }
    }

    /**
     * 重置为默认模型列表
     */
    resetToDefaults(): void {
        this.models = [...DEFAULT_MODELS]
        this.saveModels()
    }

    /**
     * 获取所有模型
     */
    getModels(): AIModel[] {
        return [...this.models]
    }

    /**
     * 根据ID获取模型
     */
    getModel(id: string): AIModel | undefined {
        return this.models.find(model => model.id === id)
    }

    /**
     * 添加模型
     */
    addModel(model: AIModel): boolean {
        // 检查ID是否已存在
        if (this.models.some(m => m.id === model.id)) {
            return false
        }

        this.models.push(model)
        this.saveModels()
        return true
    }

    /**
     * 更新模型
     */
    updateModel(id: string, updates: Partial<AIModel>): boolean {
        const index = this.models.findIndex(model => model.id === id)
        if (index === -1) {
            return false
        }

        // 不允许修改ID
        const { id: _, ...safeUpdates } = updates
        this.models[index] = {
            ...this.models[index],
            ...safeUpdates
        }

        this.saveModels()
        return true
    }

    /**
     * 删除模型
     */
    deleteModel(id: string): boolean {
        // 检查是否是默认模型
        const isDefault = DEFAULT_MODELS.some(model => model.id === id)
        if (isDefault) {
            return false
        }

        const index = this.models.findIndex(model => model.id === id)
        if (index === -1) {
            return false
        }

        this.models.splice(index, 1)
        this.saveModels()
        return true
    }

    /**
     * 验证模型配置
     */
    validateModel(model: Partial<AIModel>): string[] {
        const errors: string[] = []

        if (!model.id || model.id.trim() === '') {
            errors.push('模型ID不能为空')
        }

        if (!model.name || model.name.trim() === '') {
            errors.push('模型名称不能为空')
        }

        if (!model.provider || model.provider.trim() === '') {
            errors.push('提供商不能为空')
        }

        if (model.maxTokens !== undefined && model.maxTokens <= 0) {
            errors.push('最大Token数必须大于0')
        }

        return errors
    }

    /**
     * 导出模型配置
     */
    exportModels(): string {
        return JSON.stringify({
            version: CURRENT_VERSION,
            models: this.models,
            exportTime: new Date().toISOString()
        }, null, 2)
    }

    /**
     * 导入模型配置
     */
    importModels(data: string): boolean {
        try {
            const parsed = JSON.parse(data)
            if (!parsed.models || !Array.isArray(parsed.models)) {
                throw new Error('无效的导入数据格式')
            }

            // 验证所有模型
            for (const model of parsed.models) {
                const errors = this.validateModel(model)
                if (errors.length > 0) {
                    throw new Error(`模型 ${model.id} 验证失败: ${errors.join(', ')}`)
                }
            }

            // 合并导入的模型
            this.models = this.mergeModels(DEFAULT_MODELS, parsed.models)
            this.saveModels()
            return true
        } catch (error) {
            return false
        }
    }

    /**
     * 添加变更监听器
     */
    addListener(listener: (models: AIModel[]) => void): () => void {
        this.listeners.push(listener)
        // 返回取消监听的函数
        return () => {
            const index = this.listeners.indexOf(listener)
            if (index > -1) {
                this.listeners.splice(index, 1)
            }
        }
    }

    /**
     * 通知所有监听器
     */
    private notifyListeners(): void {
        const models = this.getModels()
        this.listeners.forEach(listener => listener(models))
    }

    /**
     * 获取提供商列表
     */
    getProviders(): string[] {
        const providers = new Set(this.models.map(model => model.provider))
        return Array.from(providers).sort()
    }

    /**
     * 根据提供商获取模型
     */
    getModelsByProvider(provider: string): AIModel[] {
        return this.models.filter(model => model.provider === provider)
    }
}

// 导出单例实例
export const modelManager = ModelManager.getInstance() 