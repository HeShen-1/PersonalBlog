/**
 * 模型管理弹窗组件
 * 提供模型的增删改查和导入导出功能
 */
'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    X, Plus, Edit2, Trash2, Download, Upload,
    AlertCircle, CheckCircle, Save, RefreshCw,
    Settings, Copy, ExternalLink, Shield
} from 'lucide-react'
import { AIModel } from '../../../types/aiChat'
import { modelManager } from '../../../utils/modelManager'

interface ModelManagementModalProps {
    isOpen: boolean
    onClose: () => void
    isDarkMode: boolean
    onModelUpdate?: () => void
}

interface ModelFormData {
    id: string
    name: string
    provider: string
    maxTokens: number
    description: string
    apiKey?: string
    baseURL?: string
}

export default function ModelManagementModal({
    isOpen,
    onClose,
    isDarkMode,
    onModelUpdate
}: ModelManagementModalProps) {
    // 状态管理
    const [models, setModels] = useState<AIModel[]>([])
    const [selectedProvider, setSelectedProvider] = useState<string>('all')
    const [editingModel, setEditingModel] = useState<AIModel | null>(null)
    const [showAddForm, setShowAddForm] = useState(false)
    const [formData, setFormData] = useState<ModelFormData>({
        id: '',
        name: '',
        provider: '',
        maxTokens: 4096,
        description: ''
    })
    const [formErrors, setFormErrors] = useState<string[]>([])
    const [successMessage, setSuccessMessage] = useState('')
    const [providers, setProviders] = useState<string[]>([])

    // 加载模型列表
    useEffect(() => {
        if (isOpen) {
            loadModels()
            // 监听模型变化
            const unsubscribe = modelManager.addListener(loadModels)
            return unsubscribe
        }
        return undefined
    }, [isOpen])

    // 加载模型数据
    const loadModels = () => {
        const allModels = modelManager.getModels()
        setModels(allModels)
        setProviders(['all', ...modelManager.getProviders()])
    }

    // 过滤显示的模型
    const filteredModels = selectedProvider === 'all'
        ? models
        : models.filter(m => m.provider === selectedProvider)

    // 开始编辑模型
    const startEdit = (model: AIModel) => {
        setEditingModel(model)
        setFormData({
            id: model.id,
            name: model.name,
            provider: model.provider,
            maxTokens: model.maxTokens,
            description: model.description || '',
            apiKey: model.apiKey || '',
            baseURL: model.baseURL || ''
        })
        setShowAddForm(true)
        setFormErrors([])
    }

    // 开始添加模型
    const startAdd = () => {
        setEditingModel(null)
        setFormData({
            id: '',
            name: '',
            provider: '',
            maxTokens: 4096,
            description: ''
        })
        setShowAddForm(true)
        setFormErrors([])
    }

    // 保存模型
    const saveModel = () => {
        const errors = modelManager.validateModel(formData)
        if (errors.length > 0) {
            setFormErrors(errors)
            return
        }

        try {
            if (editingModel) {
                // 更新模型
                const success = modelManager.updateModel(editingModel.id, formData)
                if (success) {
                    showSuccess('模型更新成功')
                    setShowAddForm(false)
                    onModelUpdate?.()
                } else {
                    setFormErrors(['更新模型失败'])
                }
            } else {
                // 添加模型
                const newModel: AIModel = {
                    ...formData,
                    id: formData.id.toLowerCase().replace(/\s+/g, '-')
                }
                const success = modelManager.addModel(newModel)
                if (success) {
                    showSuccess('模型添加成功')
                    setShowAddForm(false)
                    onModelUpdate?.()
                } else {
                    setFormErrors(['模型ID已存在'])
                }
            }
        } catch (error) {
            setFormErrors(['保存失败: ' + (error as Error).message])
        }
    }

    // 删除模型
    const deleteModel = (model: AIModel) => {
        if (!confirm(`确定要删除模型 "${model.name}" 吗？`)) {
            return
        }

        const success = modelManager.deleteModel(model.id)
        if (success) {
            showSuccess('模型删除成功')
            onModelUpdate?.()
        } else {
            alert('删除失败：不能删除默认模型')
        }
    }

    // 导出配置
    const exportConfig = () => {
        const data = modelManager.exportModels()
        const blob = new Blob([data], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `ai-models-${new Date().toISOString().split('T')[0]}.json`
        a.click()
        URL.revokeObjectURL(url)
        showSuccess('模型配置已导出')
    }

    // 导入配置
    const importConfig = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = (e) => {
            try {
                const data = e.target?.result as string
                const success = modelManager.importModels(data)
                if (success) {
                    showSuccess('模型配置导入成功')
                    loadModels()
                    onModelUpdate?.()
                } else {
                    alert('导入失败：配置格式无效')
                }
            } catch (error) {
                alert('导入失败：' + (error as Error).message)
            }
        }
        reader.readAsText(file)
        event.target.value = ''
    }

    // 重置为默认
    const resetToDefaults = () => {
        if (!confirm('确定要重置为默认模型列表吗？所有自定义模型将被删除。')) {
            return
        }

        modelManager.resetToDefaults()
        showSuccess('已重置为默认模型列表')
        onModelUpdate?.()
    }

    // 显示成功消息
    const showSuccess = (message: string) => {
        setSuccessMessage(message)
        setTimeout(() => setSuccessMessage(''), 3000)
    }

    // 复制模型ID
    const copyModelId = (id: string) => {
        navigator.clipboard.writeText(id)
        showSuccess('模型ID已复制')
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className={`rounded-2xl border w-full max-w-4xl max-h-[80vh] overflow-hidden ${isDarkMode
                            ? 'bg-black/80 backdrop-blur-md border-white/20'
                            : 'bg-white/95 backdrop-blur-md border-gray-200'
                            }`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* 头部 */}
                        <div className={`px-6 py-4 border-b ${isDarkMode ? 'border-white/10' : 'border-gray-200'
                            }`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <Settings size={24} className={isDarkMode ? 'text-white' : 'text-gray-900'} />
                                    <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'
                                        }`}>
                                        模型管理
                                    </h2>
                                </div>
                                <button
                                    onClick={onClose}
                                    className={`p-2 rounded-lg transition-colors ${isDarkMode
                                        ? 'hover:bg-white/10 text-white/70'
                                        : 'hover:bg-gray-100 text-gray-600'
                                        }`}
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* 工具栏 */}
                        <div className={`px-6 py-3 border-b flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-200'
                            }`}>
                            <div className="flex items-center space-x-3">
                                {/* 提供商筛选 */}
                                <select
                                    value={selectedProvider}
                                    onChange={(e) => setSelectedProvider(e.target.value)}
                                    className={`px-3 py-1.5 rounded-lg border text-sm ${isDarkMode
                                        ? 'bg-white/10 border-white/20 text-white'
                                        : 'bg-gray-50 border-gray-300 text-gray-900'
                                        }`}
                                >
                                    {providers.map(provider => (
                                        <option key={provider} value={provider}>
                                            {provider === 'all' ? '全部提供商' : provider}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    onClick={startAdd}
                                    className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${isDarkMode
                                        ? 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-300'
                                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                                        }`}
                                >
                                    <Plus size={16} />
                                    <span>添加模型</span>
                                </button>
                            </div>

                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={exportConfig}
                                    className={`p-2 rounded-lg transition-colors ${isDarkMode
                                        ? 'hover:bg-white/10 text-white/70'
                                        : 'hover:bg-gray-100 text-gray-600'
                                        }`}
                                    title="导出配置"
                                >
                                    <Download size={18} />
                                </button>
                                <label
                                    className={`p-2 rounded-lg transition-colors cursor-pointer ${isDarkMode
                                        ? 'hover:bg-white/10 text-white/70'
                                        : 'hover:bg-gray-100 text-gray-600'
                                        }`}
                                    title="导入配置"
                                >
                                    <Upload size={18} />
                                    <input
                                        type="file"
                                        accept=".json"
                                        onChange={importConfig}
                                        className="hidden"
                                    />
                                </label>
                                <button
                                    onClick={resetToDefaults}
                                    className={`p-2 rounded-lg transition-colors ${isDarkMode
                                        ? 'hover:bg-red-500/20 text-red-400'
                                        : 'hover:bg-red-50 text-red-600'
                                        }`}
                                    title="重置为默认"
                                >
                                    <RefreshCw size={18} />
                                </button>
                            </div>
                        </div>

                        {/* 主内容区 */}
                        <div className="overflow-y-auto max-h-[calc(80vh-140px)]">
                            {showAddForm ? (
                                /* 添加/编辑表单 */
                                <div className="p-6">
                                    <h3 className={`text-lg font-medium mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'
                                        }`}>
                                        {editingModel ? '编辑模型' : '添加模型'}
                                    </h3>

                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-white/80' : 'text-gray-700'
                                                    }`}>
                                                    模型ID *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.id}
                                                    onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                                                    disabled={!!editingModel}
                                                    placeholder="例如: gpt-4-custom"
                                                    className={`w-full px-3 py-2 rounded-lg border ${isDarkMode
                                                        ? 'bg-white/10 border-white/20 text-white placeholder-white/40'
                                                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                                                        } ${editingModel ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                />
                                            </div>

                                            <div>
                                                <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-white/80' : 'text-gray-700'
                                                    }`}>
                                                    模型名称 *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    placeholder="例如: GPT-4 Custom"
                                                    className={`w-full px-3 py-2 rounded-lg border ${isDarkMode
                                                        ? 'bg-white/10 border-white/20 text-white placeholder-white/40'
                                                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                                                        }`}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-white/80' : 'text-gray-700'
                                                    }`}>
                                                    提供商 *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.provider}
                                                    onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                                                    placeholder="例如: OpenAI"
                                                    className={`w-full px-3 py-2 rounded-lg border ${isDarkMode
                                                        ? 'bg-white/10 border-white/20 text-white placeholder-white/40'
                                                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                                                        }`}
                                                />
                                            </div>

                                            <div>
                                                <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-white/80' : 'text-gray-700'
                                                    }`}>
                                                    最大Token数
                                                </label>
                                                <input
                                                    type="number"
                                                    value={formData.maxTokens}
                                                    onChange={(e) => setFormData({ ...formData, maxTokens: parseInt(e.target.value) || 0 })}
                                                    min="1"
                                                    className={`w-full px-3 py-2 rounded-lg border ${isDarkMode
                                                        ? 'bg-white/10 border-white/20 text-white'
                                                        : 'bg-white border-gray-300 text-gray-900'
                                                        }`}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-white/80' : 'text-gray-700'
                                                }`}>
                                                描述
                                            </label>
                                            <textarea
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                placeholder="模型的功能和特点描述"
                                                rows={2}
                                                className={`w-full px-3 py-2 rounded-lg border ${isDarkMode
                                                    ? 'bg-white/10 border-white/20 text-white placeholder-white/40'
                                                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                                                    }`}
                                            />
                                        </div>

                                        <div>
                                            <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-white/80' : 'text-gray-700'
                                                }`}>
                                                API密钥（可选）
                                            </label>
                                            <input
                                                type="password"
                                                value={formData.apiKey || ''}
                                                onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                                                placeholder="使用专用的API密钥"
                                                className={`w-full px-3 py-2 rounded-lg border ${isDarkMode
                                                    ? 'bg-white/10 border-white/20 text-white placeholder-white/40'
                                                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                                                    }`}
                                            />
                                        </div>

                                        <div>
                                            <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-white/80' : 'text-gray-700'
                                                }`}>
                                                API端点（可选）
                                            </label>
                                            <input
                                                type="url"
                                                value={formData.baseURL || ''}
                                                onChange={(e) => setFormData({ ...formData, baseURL: e.target.value })}
                                                placeholder="https://api.openai.com/v1"
                                                className={`w-full px-3 py-2 rounded-lg border ${isDarkMode
                                                    ? 'bg-white/10 border-white/20 text-white placeholder-white/40'
                                                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                                                    }`}
                                            />
                                        </div>

                                        {/* 错误提示 */}
                                        {formErrors.length > 0 && (
                                            <div className="p-3 rounded-lg bg-red-500/20 border border-red-400/30">
                                                {formErrors.map((error, index) => (
                                                    <div key={index} className="flex items-center space-x-2 text-red-300 text-sm">
                                                        <AlertCircle size={16} />
                                                        <span>{error}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* 按钮 */}
                                        <div className="flex items-center justify-end space-x-3">
                                            <button
                                                onClick={() => setShowAddForm(false)}
                                                className={`px-4 py-2 rounded-lg transition-colors ${isDarkMode
                                                    ? 'bg-white/10 hover:bg-white/20 text-white'
                                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                    }`}
                                            >
                                                取消
                                            </button>
                                            <button
                                                onClick={saveModel}
                                                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${isDarkMode
                                                    ? 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-300'
                                                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                                                    }`}
                                            >
                                                <Save size={16} />
                                                <span>保存</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                /* 模型列表 */
                                <div className="p-6">
                                    <div className="space-y-3">
                                        {filteredModels.map((model) => {
                                            const isDefault = modelManager.getModels().some(
                                                m => m.id === model.id && models.indexOf(m) < 9
                                            )

                                            return (
                                                <div
                                                    key={model.id}
                                                    className={`p-4 rounded-lg border transition-colors ${isDarkMode
                                                        ? 'bg-white/5 border-white/10 hover:bg-white/10'
                                                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                                                        }`}
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1">
                                                            <div className="flex items-center space-x-3">
                                                                <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'
                                                                    }`}>
                                                                    {model.name}
                                                                </h4>
                                                                {isDefault && (
                                                                    <span className={`px-2 py-0.5 text-xs rounded-full ${isDarkMode
                                                                        ? 'bg-green-500/20 text-green-300'
                                                                        : 'bg-green-100 text-green-700'
                                                                        }`}>
                                                                        默认
                                                                    </span>
                                                                )}
                                                                <span className={`px-2 py-0.5 text-xs rounded-full ${isDarkMode
                                                                    ? 'bg-blue-500/20 text-blue-300'
                                                                    : 'bg-blue-100 text-blue-700'
                                                                    }`}>
                                                                    {model.provider}
                                                                </span>
                                                            </div>
                                                            <div className={`mt-1 flex items-center space-x-4 text-sm ${isDarkMode ? 'text-white/60' : 'text-gray-600'
                                                                }`}>
                                                                <span className="font-mono">{model.id}</span>
                                                                <span>•</span>
                                                                <span>{model.maxTokens.toLocaleString()} tokens</span>
                                                                {model.apiKey && (
                                                                    <>
                                                                        <span>•</span>
                                                                        <span className="flex items-center space-x-1">
                                                                            <Shield size={12} />
                                                                            <span>自定义密钥</span>
                                                                        </span>
                                                                    </>
                                                                )}
                                                            </div>
                                                            {model.description && (
                                                                <p className={`mt-2 text-sm ${isDarkMode ? 'text-white/50' : 'text-gray-500'
                                                                    }`}>
                                                                    {model.description}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <div className="flex items-center space-x-2 ml-4">
                                                            <button
                                                                onClick={() => copyModelId(model.id)}
                                                                className={`p-1.5 rounded transition-colors ${isDarkMode
                                                                    ? 'hover:bg-white/10 text-white/60'
                                                                    : 'hover:bg-gray-200 text-gray-600'
                                                                    }`}
                                                                title="复制模型ID"
                                                            >
                                                                <Copy size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => startEdit(model)}
                                                                className={`p-1.5 rounded transition-colors ${isDarkMode
                                                                    ? 'hover:bg-white/10 text-white/60'
                                                                    : 'hover:bg-gray-200 text-gray-600'
                                                                    }`}
                                                                title="编辑"
                                                            >
                                                                <Edit2 size={16} />
                                                            </button>
                                                            {!isDefault && (
                                                                <button
                                                                    onClick={() => deleteModel(model)}
                                                                    className={`p-1.5 rounded transition-colors ${isDarkMode
                                                                        ? 'hover:bg-red-500/20 text-red-400'
                                                                        : 'hover:bg-red-50 text-red-600'
                                                                        }`}
                                                                    title="删除"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 成功消息 */}
                        <AnimatePresence>
                            {successMessage && (
                                <motion.div
                                    initial={{ opacity: 0, y: -20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className={`absolute top-4 right-4 px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2 ${isDarkMode
                                        ? 'bg-green-500/20 border border-green-400/30 text-green-300'
                                        : 'bg-green-50 border border-green-200 text-green-700'
                                        }`}
                                >
                                    <CheckCircle size={16} />
                                    <span>{successMessage}</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
