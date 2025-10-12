'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Bot, Key, Globe, Settings, AlertCircle, CheckCircle } from 'lucide-react'
import { AIModel } from '../../../types/aiChat'

interface CustomModelModalProps {
    isDarkMode: boolean
    onClose: () => void
    onSave: (model: Omit<AIModel, 'id'>) => void
}

/**
 * 自定义模型配置弹窗组件
 * 允许用户添加自定义AI模型配置
 */
export default function CustomModelModal({ isDarkMode, onClose, onSave }: CustomModelModalProps) {
    const [formData, setFormData] = useState({
        name: '',
        provider: '',
        maxTokens: 4096,
        description: '',
        apiKey: '',
        baseURL: 'https://api.openai.com/v1'
    })
    const [isValidating, setIsValidating] = useState(false)
    const [validationResult, setValidationResult] = useState<{ valid: boolean; message?: string } | null>(null)
    const [showPresets, setShowPresets] = useState(false)

    // 预设配置
    const presets = [
        {
            name: 'DeepSeek V3.2',
            provider: 'DeepSeek',
            modelName: 'deepseek-v3.2-exp',
            baseURL: 'https://api.deepseek.com/v1',
            description: 'DeepSeek V3.2 实验版，最新对话模型',
            maxTokens: 4096
        },
        {
            name: 'DeepSeek V3.1',
            provider: 'DeepSeek',
            modelName: 'deepseek-v3.1',
            baseURL: 'https://api.deepseek.com/v1',
            description: 'DeepSeek V3.1 稳定版，高性能对话模型',
            maxTokens: 4096
        },
        {
            name: 'DeepSeek V3',
            provider: 'DeepSeek',
            modelName: 'deepseek-v3',
            baseURL: 'https://api.deepseek.com/v1',
            description: 'DeepSeek V3 基础版，通用对话模型',
            maxTokens: 4096
        },
        {
            name: 'Claude 3 Sonnet',
            provider: 'Anthropic',
            modelName: 'claude-3-sonnet-20240229',
            baseURL: 'https://api.anthropic.com/v1',
            description: 'Anthropic Claude 3 Sonnet模型',
            maxTokens: 4096
        },
        {
            name: 'GPT-4',
            provider: 'OpenAI',
            modelName: 'gpt-4',
            baseURL: 'https://api.openai.com/v1',
            description: 'OpenAI GPT-4模型',
            maxTokens: 4096
        },
        {
            name: 'GPT-4 Turbo',
            provider: 'OpenAI',
            modelName: 'gpt-4-turbo-preview',
            baseURL: 'https://api.openai.com/v1',
            description: 'OpenAI GPT-4 Turbo模型',
            maxTokens: 4096
        }
    ]

    // 更新表单数据
    const updateFormData = (field: string, value: string | number) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        // 清除验证结果
        if (validationResult) {
            setValidationResult(null)
        }
    }

    // 应用预设配置
    const applyPreset = (preset: typeof presets[0]) => {
        setFormData({
            name: preset.name,
            provider: preset.provider,
            maxTokens: preset.maxTokens,
            description: preset.description,
            apiKey: formData.apiKey, // 保持用户已输入的API密钥
            baseURL: preset.baseURL
        })
        setShowPresets(false)
        // 清除验证结果
        if (validationResult) {
            setValidationResult(null)
        }
    }

    // 验证API配置
    const validateAPI = async () => {
        if (!formData.apiKey || !formData.baseURL) {
            setValidationResult({ valid: false, message: '请填写API密钥和基础URL' })
            return
        }

        setIsValidating(true)
        setValidationResult(null)

        try {
            // 根据提供商确定正确的模型名称
            let modelName = formData.name
            if (formData.provider === 'DeepSeek') {
                // DeepSeek的模型名称映射
                if (formData.name.includes('V3.2') || formData.name.includes('v3.2')) {
                    modelName = 'deepseek-v3.2-exp'
                } else if (formData.name.includes('V3.1') || formData.name.includes('v3.1')) {
                    modelName = 'deepseek-v3.1'
                } else if (formData.name.includes('V3') || formData.name.includes('v3')) {
                    modelName = 'deepseek-v3'
                } else if (formData.name.includes('Chat') || formData.name.includes('chat')) {
                    modelName = 'deepseek-chat'
                } else if (formData.name.includes('Coder') || formData.name.includes('coder')) {
                    modelName = 'deepseek-coder'
                } else {
                    modelName = 'deepseek-v3.1' // 默认使用V3.1模型
                }
            } else if (formData.provider === 'Anthropic') {
                // Claude模型名称
                modelName = 'claude-3-sonnet-20240229'
            } else if (formData.provider === 'OpenAI') {
                // OpenAI模型名称
                if (formData.name.includes('GPT-4')) {
                    modelName = formData.name.includes('Turbo') ? 'gpt-4-turbo-preview' : 'gpt-4'
                } else {
                    modelName = 'gpt-3.5-turbo'
                }
            }

            // 发送测试请求验证API配置
            const response = await fetch(`${formData.baseURL}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${formData.apiKey}`
                },
                body: JSON.stringify({
                    model: modelName,
                    messages: [
                        { role: 'user', content: 'test' }
                    ],
                    max_tokens: 1
                })
            })

            if (response.ok) {
                setValidationResult({ valid: true, message: `API配置验证成功 (使用模型: ${modelName})` })
            } else {
                const errorData = await response.json().catch(() => ({}))
                setValidationResult({ 
                    valid: false, 
                    message: `API验证失败: ${errorData.error?.message || response.statusText}` 
                })
            }
        } catch (error) {
            setValidationResult({ 
                valid: false, 
                message: `网络错误: ${error instanceof Error ? error.message : '未知错误'}` 
            })
        } finally {
            setIsValidating(false)
        }
    }

    // 保存模型配置
    const handleSave = () => {
        if (!formData.name || !formData.provider || !formData.apiKey || !formData.baseURL) {
            setValidationResult({ valid: false, message: '请填写所有必填字段' })
            return
        }

        // 保存用户友好的显示名称，实际的API模型名称会在Hook中处理
        onSave({
            name: formData.name, // 显示名称
            provider: formData.provider,
            maxTokens: formData.maxTokens,
            description: formData.description,
            apiKey: formData.apiKey,
            baseURL: formData.baseURL
        })
        onClose()
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className={`rounded-2xl border w-full max-w-md max-h-[80vh] overflow-y-auto ${isDarkMode
                    ? 'bg-black/80 backdrop-blur-md border-white/20'
                    : 'bg-white/90 backdrop-blur-md border-gray-200'
                    }`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* 头部 */}
                <div className={`flex items-center justify-between p-4 border-b ${isDarkMode ? 'border-white/10' : 'border-gray-200'}`}>
                    <div className="flex items-center">
                        <Bot size={20} className={`mr-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`} />
                        <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            添加自定义模型
                        </h3>
                    </div>
                    <button
                        onClick={onClose}
                        className={`p-2 rounded-lg transition-colors ${isDarkMode
                            ? 'hover:bg-white/10 text-white/70'
                            : 'hover:bg-gray-100 text-gray-600'
                            }`}
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* 表单内容 */}
                <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="p-4 space-y-4">
                    {/* 预设配置选择 */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className={`block text-sm font-medium ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                快速配置
                            </label>
                            <button
                                type="button"
                                onClick={() => setShowPresets(!showPresets)}
                                className={`text-xs px-2 py-1 rounded transition-colors ${isDarkMode
                                    ? 'bg-white/10 hover:bg-white/20 text-white/70'
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                                    }`}
                            >
                                {showPresets ? '隐藏预设' : '选择预设'}
                            </button>
                        </div>
                        
                        {showPresets && (
                            <div className="grid grid-cols-1 gap-2 mb-4">
                                {presets.map((preset, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        onClick={() => applyPreset(preset)}
                                        className={`p-2 text-left rounded-lg border transition-colors ${isDarkMode
                                            ? 'border-white/20 hover:border-white/40 hover:bg-white/5 text-white/80'
                                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700'
                                            }`}
                                    >
                                        <div className="font-medium text-sm">{preset.name}</div>
                                        <div className="text-xs opacity-70">{preset.description}</div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* 模型名称 */}
                    <div>
                        <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                            模型名称 *
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => updateFormData('name', e.target.value)}
                            placeholder="例如: GPT-4, Claude-3, 等"
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${isDarkMode
                                ? 'bg-white/10 border-white/20 text-white placeholder-white/50'
                                : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                                }`}
                        />
                    </div>

                    {/* 提供商 */}
                    <div>
                        <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                            提供商 *
                        </label>
                        <input
                            type="text"
                            value={formData.provider}
                            onChange={(e) => updateFormData('provider', e.target.value)}
                            placeholder="例如: OpenAI, Anthropic, 等"
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${isDarkMode
                                ? 'bg-white/10 border-white/20 text-white placeholder-white/50'
                                : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                                }`}
                        />
                    </div>

                    {/* 最大Token数 */}
                    <div>
                        <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                            最大Token数
                        </label>
                        <input
                            type="number"
                            min="1"
                            max="32768"
                            value={formData.maxTokens}
                            onChange={(e) => updateFormData('maxTokens', parseInt(e.target.value) || 4096)}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${isDarkMode
                                ? 'bg-white/10 border-white/20 text-white'
                                : 'bg-gray-50 border-gray-300 text-gray-900'
                                }`}
                        />
                    </div>

                    {/* 描述 */}
                    <div>
                        <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                            描述
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => updateFormData('description', e.target.value)}
                            placeholder="模型的简要描述..."
                            rows={2}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none ${isDarkMode
                                ? 'bg-white/10 border-white/20 text-white placeholder-white/50'
                                : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                                }`}
                        />
                    </div>

                    {/* API密钥 */}
                    <div>
                        <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                            <Key size={16} className="inline mr-1" />
                            API密钥 *
                        </label>
                        <input
                            type="password"
                            value={formData.apiKey}
                            onChange={(e) => updateFormData('apiKey', e.target.value)}
                            placeholder="sk-..."
                            autoComplete="current-password"
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${isDarkMode
                                ? 'bg-white/10 border-white/20 text-white placeholder-white/50'
                                : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                                }`}
                        />
                    </div>

                    {/* 基础URL */}
                    <div>
                        <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                            <Globe size={16} className="inline mr-1" />
                            基础URL *
                        </label>
                        <input
                            type="url"
                            value={formData.baseURL}
                            onChange={(e) => updateFormData('baseURL', e.target.value)}
                            placeholder="https://api.openai.com/v1"
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${isDarkMode
                                ? 'bg-white/10 border-white/20 text-white placeholder-white/50'
                                : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                                }`}
                        />
                    </div>

                    {/* 验证结果 */}
                    {validationResult && (
                        <div className={`p-3 rounded-lg flex items-center space-x-2 ${validationResult.valid
                            ? isDarkMode
                                ? 'bg-green-500/20 border border-green-400/30'
                                : 'bg-green-50 border border-green-200'
                            : isDarkMode
                                ? 'bg-red-500/20 border border-red-400/30'
                                : 'bg-red-50 border border-red-200'
                            }`}>
                            {validationResult.valid ? (
                                <CheckCircle size={16} className="text-green-400" />
                            ) : (
                                <AlertCircle size={16} className="text-red-400" />
                            )}
                            <span className={`text-sm ${validationResult.valid
                                ? isDarkMode ? 'text-green-300' : 'text-green-700'
                                : isDarkMode ? 'text-red-300' : 'text-red-700'
                                }`}>
                                {validationResult.message}
                            </span>
                        </div>
                    )}

                    {/* 操作按钮 */}
                    <div className="flex space-x-3 pt-4">
                        <button
                            onClick={validateAPI}
                            disabled={isValidating || !formData.apiKey || !formData.baseURL}
                            className={`flex-1 px-4 py-2 rounded-lg transition-colors ${(!formData.apiKey || !formData.baseURL || isValidating)
                                ? isDarkMode
                                    ? 'bg-white/10 text-white/30'
                                    : 'bg-gray-100 text-gray-400'
                                : 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-400'
                                }`}
                        >
                            {isValidating ? '验证中...' : '验证API配置'}
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!formData.name || !formData.provider || !formData.apiKey || !formData.baseURL}
                            className={`flex-1 px-4 py-2 rounded-lg transition-colors ${(!formData.name || !formData.provider || !formData.apiKey || !formData.baseURL)
                                ? isDarkMode
                                    ? 'bg-white/10 text-white/30'
                                    : 'bg-gray-100 text-gray-400'
                                : 'bg-green-500/20 hover:bg-green-500/30 text-green-400'
                                }`}
                        >
                            保存模型
                        </button>
                    </div>

                    {/* 帮助信息 */}
                    <div className={`p-3 rounded-lg ${isDarkMode
                        ? 'bg-blue-500/10 border border-blue-400/20'
                        : 'bg-blue-50 border border-blue-200'
                        }`}>
                        <div className="flex items-start space-x-2">
                            <Settings size={16} className={`mt-0.5 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                            <div className={`text-xs ${isDarkMode ? 'text-blue-300' : 'text-blue-700'}`}>
                                <p className="font-medium mb-1">配置说明：</p>
                                <ul className="space-y-1">
                                    <li>• API密钥：从AI服务提供商获取</li>
                                    <li>• 基础URL：API服务的基础地址</li>
                                    <li>• 建议先验证API配置再保存</li>
                                    <li>• 配置信息将保存在本地浏览器中</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    )
}
