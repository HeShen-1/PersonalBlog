import React, { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HelpCircle, X, Move, RotateCcw, Download, Settings, MessageSquare, ChevronLeft, History, ChevronRight, MoreVertical, Pin, Edit2, Trash2, Plus } from 'lucide-react'
import { AIModel, ModelParams, ChatSession, ChatSessionAction } from '../../../types/aiChat'

interface AISettingsPanelProps {
    selectedModel: AIModel
    models: AIModel[]
    modelParams: ModelParams
    isDarkMode: boolean
    chatSessions: ChatSession[]
    onParamUpdate: (key: keyof ModelParams, value: number) => void
    onModelUpdate: (updates: Partial<AIModel>) => void
    onSwitchModel: (model: AIModel) => void
    onClearMessages: () => void
    onStartNewChat: () => void
    onExportChat: () => void
    onOpenPromptSettings: () => void
    onCloseSidebar: () => void
    onLoadChatSession: (session: ChatSession) => void
    onPinChatSession: (sessionId: string) => void
    onRenameChatSession: (sessionId: string, newTitle: string) => void
    onDeleteChatSession: (sessionId: string) => void
}

/**
 * 历史对话项组件
 */
function ChatSessionItem({
    session,
    isDarkMode,
    onLoad,
    onPin,
    onRename,
    onDelete
}: {
    session: ChatSession
    isDarkMode: boolean
    onLoad: () => void
    onPin: () => void
    onRename: (newTitle: string) => void
    onDelete: () => void
}) {
    const [showActions, setShowActions] = useState(false)
    const [isRenaming, setIsRenaming] = useState(false)
    const [editTitle, setEditTitle] = useState(session.title)

    const handleRename = () => {
        if (editTitle.trim() && editTitle.trim() !== session.title) {
            onRename(editTitle.trim())
        }
        setIsRenaming(false)
    }

    const actions: ChatSessionAction[] = [
        { type: 'pin', label: session.isPinned ? '取消置顶' : '置顶' },
        { type: 'rename', label: '重命名' },
        { type: 'delete', label: '删除' }
    ]

    return (
        <div className={`p-3 rounded-lg border relative ${isDarkMode
            ? 'border-white/10 bg-white/5 hover:bg-white/10'
            : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
            } transition-colors cursor-pointer`}
            onClick={onLoad}
        >
            <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                    {isRenaming ? (
                        <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onBlur={handleRename}
                            onKeyPress={(e) => e.key === 'Enter' && handleRename()}
                            onClick={(e) => e.stopPropagation()}
                            className={`w-full text-sm font-medium bg-transparent border-b ${isDarkMode
                                ? 'text-white border-white/30 focus:border-blue-400'
                                : 'text-gray-900 border-gray-300 focus:border-blue-500'
                                } outline-none`}
                            autoFocus
                        />
                    ) : (
                        <div className="flex items-center">
                            {session.isPinned && (
                                <Pin size={12} className={`mr-1 ${isDarkMode ? 'text-yellow-400' : 'text-yellow-600'}`} />
                            )}
                            <div className={`text-sm font-medium truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                {session.title}
                            </div>
                        </div>
                    )}
                    <div className={`text-xs mt-1 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                        {session.createdAt.toLocaleDateString()}
                    </div>
                </div>
                <div className="relative">
                    <button
                        onClick={(e) => {
                            e.stopPropagation()
                            setShowActions(!showActions)
                        }}
                        className={`p-1 rounded transition-colors ${isDarkMode
                            ? 'hover:bg-white/10 text-white/70'
                            : 'hover:bg-gray-200 text-gray-600'
                            }`}
                    >
                        <MoreVertical size={14} />
                    </button>

                    {showActions && (
                        <div className={`absolute right-0 top-6 w-32 rounded-lg border shadow-lg z-20 ${isDarkMode
                            ? 'bg-black/90 border-white/20'
                            : 'bg-white border-gray-200'
                            }`}>
                            {actions.map((action) => (
                                <button
                                    key={action.type}
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        setShowActions(false)
                                        if (action.type === 'pin') {
                                            onPin()
                                        } else if (action.type === 'rename') {
                                            setIsRenaming(true)
                                        } else if (action.type === 'delete') {
                                            onDelete()
                                        }
                                    }}
                                    className={`w-full text-left px-3 py-2 text-xs hover:bg-opacity-50 transition-colors ${isDarkMode
                                        ? 'text-white hover:bg-white/10'
                                        : 'text-gray-900 hover:bg-gray-100'
                                        } ${action.type === 'delete' ? 'text-red-500' : ''}`}
                                >
                                    <div className="flex items-center">
                                        {action.type === 'pin' && <Pin size={12} className="mr-2" />}
                                        {action.type === 'rename' && <Edit2 size={12} className="mr-2" />}
                                        {action.type === 'delete' && <Trash2 size={12} className="mr-2" />}
                                        {action.label}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

/**
 * 综合模型设置弹窗组件
 */
function ModelSettingsModal({
    selectedModel,
    modelParams,
    isDarkMode,
    onParamUpdate,
    onModelUpdate,
    onClose,
    onShowHelp
}: {
    selectedModel: AIModel
    modelParams: ModelParams
    isDarkMode: boolean
    onParamUpdate: (key: keyof ModelParams, value: number) => void
    onModelUpdate: (updates: Partial<AIModel>) => void
    onClose: () => void
    onShowHelp: () => void
}) {
    const [activeTab, setActiveTab] = useState<'info' | 'config' | 'params'>('info')
    const [localModel, setLocalModel] = useState<AIModel>(selectedModel)

    // 保存模型配置更改
    const handleSaveModelConfig = () => {
        // 验证必填字段
        if (!localModel.name.trim()) {
            alert('模型名称不能为空')
            return
        }
        if (!localModel.provider.trim()) {
            alert('提供商不能为空')
            return
        }
        if (localModel.maxTokens < 1) {
            alert('最大Token数必须大于0')
            return
        }

        // 创建更新后的模型对象
        const updatedModel = {
            ...localModel,
            name: localModel.name.trim(),
            provider: localModel.provider.trim(),
            description: localModel.description.trim()
        }

        // 调用更新函数
        onModelUpdate(updatedModel)

        // 显示成功提示
        console.log('模型信息已更新:', updatedModel)
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        >
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className={`rounded-2xl border w-full max-w-2xl max-h-[80vh] overflow-hidden ${isDarkMode
                    ? 'bg-black/80 backdrop-blur-md border-white/20'
                    : 'bg-white/90 backdrop-blur-md border-gray-200'
                    }`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* 头部 */}
                <div className={`flex items-center justify-between p-4 border-b ${isDarkMode ? 'border-white/10' : 'border-gray-200'}`}>
                    <div className="flex items-center justify-between w-full">
                        <h3 className={`text-lg font-medium flex items-center ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            <Settings size={20} className="mr-2" />
                            模型设置 - {selectedModel.name}
                        </h3>
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={onShowHelp}
                                className={`p-1.5 rounded-lg transition-colors ${isDarkMode
                                    ? 'hover:bg-white/10 text-white/70'
                                    : 'hover:bg-gray-200 text-gray-600'
                                    }`}
                                title="设置说明"
                            >
                                <HelpCircle size={16} />
                            </button>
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
                    </div>
                </div>

                {/* 标签页导航 */}
                <div className={`flex border-b ${isDarkMode ? 'border-white/10' : 'border-gray-200'}`}>
                    {[
                        { key: 'info', label: '模型信息', icon: '📋' },
                        { key: 'config', label: 'API配置', icon: '🔧' },
                        { key: 'params', label: '参数设置', icon: '⚙️' }
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key as any)}
                            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${activeTab === tab.key
                                ? isDarkMode
                                    ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-500/10'
                                    : 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                                : isDarkMode
                                    ? 'text-white/60 hover:text-white/80'
                                    : 'text-gray-600 hover:text-gray-900'
                                }`}
                        >
                            <span className="mr-2">{tab.icon}</span>
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* 内容区域 */}
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                    {/* 模型信息标签页 */}
                    {activeTab === 'info' && (
                        <div className="space-y-6">
                            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                                <h4 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                    编辑模型信息
                                </h4>

                                {/* 模型ID - 只读 */}
                                <div className="mb-4">
                                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                        模型ID
                                    </label>
                                    <input
                                        type="text"
                                        value={selectedModel.id}
                                        disabled
                                        className={`w-full px-3 py-2 border rounded-lg ${isDarkMode
                                            ? 'bg-white/5 border-white/10 text-white/50 cursor-not-allowed'
                                            : 'bg-gray-100 border-gray-200 text-gray-500 cursor-not-allowed'
                                            }`}
                                    />
                                    <p className={`mt-1 text-xs ${isDarkMode ? 'text-white/40' : 'text-gray-400'}`}>
                                        模型ID不可修改，用于系统内部识别
                                    </p>
                                </div>

                                {/* 模型名称 */}
                                <div className="mb-4">
                                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                        模型名称 <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={localModel.name}
                                        onChange={(e) => setLocalModel(prev => ({ ...prev, name: e.target.value }))}
                                        placeholder="输入模型显示名称..."
                                        className={`w-full px-3 py-2 border rounded-lg ${isDarkMode
                                            ? 'bg-white/10 border-white/20 text-white placeholder-white/40'
                                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                            }`}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    {/* 提供商 */}
                                    <div>
                                        <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                            提供商 <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            value={localModel.provider}
                                            onChange={(e) => setLocalModel(prev => ({ ...prev, provider: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg ${isDarkMode
                                                ? 'bg-white/10 border-white/20 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                }`}
                                        >
                                            <option value="OpenAI">OpenAI</option>
                                            <option value="Anthropic">Anthropic</option>
                                            <option value="Google">Google</option>
                                            <option value="Meta">Meta</option>
                                            <option value="Mistral">Mistral</option>
                                            <option value="Cohere">Cohere</option>
                                            <option value="Ollama">Ollama</option>
                                            <option value="Custom">自定义</option>
                                        </select>
                                    </div>

                                    {/* 最大Token数 */}
                                    <div>
                                        <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                            最大Token数 <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="1000000"
                                            value={localModel.maxTokens}
                                            onChange={(e) => setLocalModel(prev => ({ ...prev, maxTokens: parseInt(e.target.value) || 1 }))}
                                            className={`w-full px-3 py-2 border rounded-lg ${isDarkMode
                                                ? 'bg-white/10 border-white/20 text-white'
                                                : 'bg-white border-gray-300 text-gray-900'
                                                }`}
                                        />
                                        <p className={`mt-1 text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                                            模型支持的最大Token数量
                                        </p>
                                    </div>
                                </div>

                                {/* 模型描述 */}
                                <div className="mb-6">
                                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                        模型描述
                                    </label>
                                    <textarea
                                        value={localModel.description}
                                        onChange={(e) => setLocalModel(prev => ({ ...prev, description: e.target.value }))}
                                        placeholder="输入模型的详细描述..."
                                        rows={4}
                                        className={`w-full px-3 py-2 border rounded-lg resize-none ${isDarkMode
                                            ? 'bg-white/10 border-white/20 text-white placeholder-white/40'
                                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                            }`}
                                    />
                                    <p className={`mt-1 text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                                        描述模型的特点、用途和能力
                                    </p>
                                </div>

                                {/* 保存按钮 */}
                                <div className="flex justify-end space-x-3">
                                    <button
                                        onClick={() => setLocalModel(selectedModel)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode
                                            ? 'bg-white/10 hover:bg-white/20 text-white/70'
                                            : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                                            }`}
                                    >
                                        重置
                                    </button>
                                    <button
                                        onClick={handleSaveModelConfig}
                                        disabled={!localModel.name.trim() || !localModel.provider.trim() || localModel.maxTokens < 1}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${!localModel.name.trim() || !localModel.provider.trim() || localModel.maxTokens < 1
                                            ? isDarkMode
                                                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            : isDarkMode
                                                ? 'bg-blue-500 hover:bg-blue-600 text-white'
                                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                                            }`}
                                    >
                                        保存模型信息
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* API配置标签页 */}
                    {activeTab === 'config' && (
                        <div className="space-y-4">
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                    API密钥
                                </label>
                                <input
                                    type="password"
                                    value={localModel.apiKey || ''}
                                    onChange={(e) => setLocalModel(prev => ({ ...prev, apiKey: e.target.value }))}
                                    placeholder="输入API密钥..."
                                    className={`w-full px-3 py-2 border rounded-lg ${isDarkMode
                                        ? 'bg-white/10 border-white/20 text-white placeholder-white/40'
                                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                        }`}
                                />
                                <p className={`mt-1 text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                                    留空将使用环境变量配置的默认API密钥
                                </p>
                            </div>
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                    Base URL
                                </label>
                                <input
                                    type="url"
                                    value={localModel.baseURL || ''}
                                    onChange={(e) => setLocalModel(prev => ({ ...prev, baseURL: e.target.value }))}
                                    placeholder="https://api.openai.com/v1"
                                    className={`w-full px-3 py-2 border rounded-lg ${isDarkMode
                                        ? 'bg-white/10 border-white/20 text-white placeholder-white/40'
                                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                        }`}
                                />
                                <p className={`mt-1 text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                                    API请求的基础URL，用于代理或自托管服务
                                </p>
                            </div>
                            <div className="flex justify-end">
                                <button
                                    onClick={handleSaveModelConfig}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode
                                        ? 'bg-blue-500 hover:bg-blue-600 text-white'
                                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                                        }`}
                                >
                                    保存API配置
                                </button>
                            </div>
                        </div>
                    )}

                    {/* 参数设置标签页 */}
                    {activeTab === 'params' && (
                        <div className="space-y-6">
                            {/* Temperature */}
                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <div>
                                        <label className={`text-sm font-medium ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                            温度 (Temperature)
                                        </label>
                                        <p className={`text-xs mt-1 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                                            控制输出的随机性，值越高越随机
                                        </p>
                                    </div>
                                    <input
                                        type="number"
                                        min="0"
                                        max="2"
                                        step="0.1"
                                        value={modelParams.temperature}
                                        onChange={(e) => onParamUpdate('temperature', parseFloat(e.target.value))}
                                        className={`w-20 px-2 py-1 border rounded text-sm ${isDarkMode
                                            ? 'bg-white/10 border-white/20 text-white'
                                            : 'bg-gray-50 border-gray-300 text-gray-900'
                                            }`}
                                    />
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="2"
                                    step="0.1"
                                    value={modelParams.temperature}
                                    onChange={(e) => onParamUpdate('temperature', parseFloat(e.target.value))}
                                    className="w-full"
                                />
                            </div>

                            {/* Max Tokens */}
                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <div>
                                        <label className={`text-sm font-medium ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                            最大Token数
                                        </label>
                                        <p className={`text-xs mt-1 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                                            生成内容的最大长度限制
                                        </p>
                                    </div>
                                    <input
                                        type="number"
                                        min="1"
                                        max={selectedModel.maxTokens}
                                        value={modelParams.maxTokens}
                                        onChange={(e) => onParamUpdate('maxTokens', parseInt(e.target.value))}
                                        className={`w-24 px-2 py-1 border rounded text-sm ${isDarkMode
                                            ? 'bg-white/10 border-white/20 text-white'
                                            : 'bg-gray-50 border-gray-300 text-gray-900'
                                            }`}
                                    />
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max={selectedModel.maxTokens}
                                    value={modelParams.maxTokens}
                                    onChange={(e) => onParamUpdate('maxTokens', parseInt(e.target.value))}
                                    className="w-full"
                                />
                            </div>

                            {/* Top P */}
                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <div>
                                        <label className={`text-sm font-medium ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                            Top P
                                        </label>
                                        <p className={`text-xs mt-1 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                                            核心采样，控制词汇的多样性
                                        </p>
                                    </div>
                                    <input
                                        type="number"
                                        min="0"
                                        max="1"
                                        step="0.1"
                                        value={modelParams.topP}
                                        onChange={(e) => onParamUpdate('topP', parseFloat(e.target.value))}
                                        className={`w-20 px-2 py-1 border rounded text-sm ${isDarkMode
                                            ? 'bg-white/10 border-white/20 text-white'
                                            : 'bg-gray-50 border-gray-300 text-gray-900'
                                            }`}
                                    />
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.1"
                                    value={modelParams.topP}
                                    onChange={(e) => onParamUpdate('topP', parseFloat(e.target.value))}
                                    className="w-full"
                                />
                            </div>

                            {/* Frequency Penalty */}
                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <div>
                                        <label className={`text-sm font-medium ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                            频率惩罚
                                        </label>
                                        <p className={`text-xs mt-1 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                                            减少重复词汇的出现频率
                                        </p>
                                    </div>
                                    <input
                                        type="number"
                                        min="-2"
                                        max="2"
                                        step="0.1"
                                        value={modelParams.frequencyPenalty}
                                        onChange={(e) => onParamUpdate('frequencyPenalty', parseFloat(e.target.value))}
                                        className={`w-20 px-2 py-1 border rounded text-sm ${isDarkMode
                                            ? 'bg-white/10 border-white/20 text-white'
                                            : 'bg-gray-50 border-gray-300 text-gray-900'
                                            }`}
                                    />
                                </div>
                                <input
                                    type="range"
                                    min="-2"
                                    max="2"
                                    step="0.1"
                                    value={modelParams.frequencyPenalty}
                                    onChange={(e) => onParamUpdate('frequencyPenalty', parseFloat(e.target.value))}
                                    className="w-full"
                                />
                            </div>

                            {/* Presence Penalty */}
                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <div>
                                        <label className={`text-sm font-medium ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                            存在惩罚
                                        </label>
                                        <p className={`text-xs mt-1 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                                            鼓励谈论新主题，避免重复
                                        </p>
                                    </div>
                                    <input
                                        type="number"
                                        min="-2"
                                        max="2"
                                        step="0.1"
                                        value={modelParams.presencePenalty}
                                        onChange={(e) => onParamUpdate('presencePenalty', parseFloat(e.target.value))}
                                        className={`w-20 px-2 py-1 border rounded text-sm ${isDarkMode
                                            ? 'bg-white/10 border-white/20 text-white'
                                            : 'bg-gray-50 border-gray-300 text-gray-900'
                                            }`}
                                    />
                                </div>
                                <input
                                    type="range"
                                    min="-2"
                                    max="2"
                                    step="0.1"
                                    value={modelParams.presencePenalty}
                                    onChange={(e) => onParamUpdate('presencePenalty', parseFloat(e.target.value))}
                                    className="w-full"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </motion.div>
        </motion.div>
    )
}

/**
 * 可拖动的参数说明窗口组件
 */
function DraggableParameterHelpWindow({ isDarkMode, onClose }: { isDarkMode: boolean; onClose: () => void }) {
    const [position, setPosition] = useState({ x: 100, y: 100 })
    const [isDragging, setIsDragging] = useState(false)
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
    const windowRef = useRef<HTMLDivElement>(null)

    const settingsSections = [
        {
            title: '📋 模型信息',
            items: [
                {
                    name: '模型名称',
                    description: '用于显示的模型名称，可以自定义为更容易识别的名称。',
                    tip: '建议使用简洁明了的名称，如"GPT-4 聊天"或"Claude 3.5 Sonnet"'
                },
                {
                    name: '提供商',
                    description: '模型的服务提供商，影响API调用方式和参数配置。',
                    tip: '选择正确的提供商以确保API兼容性'
                },
                {
                    name: '最大Token数',
                    description: '模型支持的最大上下文长度，包括输入和输出的总Token数。',
                    tip: '根据实际需求设置，过大可能增加成本，过小可能影响对话连续性'
                }
            ]
        },
        {
            title: '🔧 API配置',
            items: [
                {
                    name: 'API密钥',
                    description: '用于身份验证的密钥。留空将使用环境变量中的默认配置。',
                    tip: '为了安全，建议使用环境变量配置而不是在界面中直接输入'
                },
                {
                    name: 'Base URL',
                    description: 'API请求的基础地址，支持代理服务或自托管服务。',
                    tip: '使用代理时，确保URL格式正确且服务可访问'
                }
            ]
        },
        {
            title: '⚙️ 参数设置',
            items: [
                {
                    name: '温度 (Temperature)',
                    description: '控制回复的随机性和创造性。值越高，回复越有创造性但可能不够准确。',
                    tip: '创意任务使用0.8-1.2，准确性要求高的任务使用0.1-0.5'
                },
                {
                    name: '最大Token',
                    description: '单次回复的最大长度限制，影响回复的详细程度。',
                    tip: '长文本生成使用2048-4096，简短回复使用512-1024'
                },
                {
                    name: 'Top P',
                    description: '核采样参数，控制词汇选择的多样性。',
                    tip: '一般保持在0.9-1.0之间，较低值会使回复更保守'
                },
                {
                    name: '频率惩罚',
                    description: '减少重复词汇的使用，提高回复的多样性。',
                    tip: '避免重复时设置0.1-0.5，允许重复时保持0.0'
                },
                {
                    name: '存在惩罚',
                    description: '鼓励探索新话题，减少话题重复。',
                    tip: '鼓励创新讨论时设置0.1-0.5，保持专注时使用0.0'
                }
            ]
        }
    ]

    // 开始拖动
    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        if (e.target === e.currentTarget || (e.target as HTMLElement).closest('.drag-handle')) {
            setIsDragging(true)
            setDragStart({
                x: e.clientX - position.x,
                y: e.clientY - position.y
            })
            e.preventDefault()
        }
    }, [position])

    // 拖动中
    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (isDragging) {
            const newX = e.clientX - dragStart.x
            const newY = e.clientY - dragStart.y

            // 限制窗口不能拖出屏幕
            const maxX = window.innerWidth - 400 // 窗口宽度
            const maxY = window.innerHeight - 200 // 最小可见高度

            setPosition({
                x: Math.max(0, Math.min(newX, maxX)),
                y: Math.max(0, Math.min(newY, maxY))
            })
        }
    }, [isDragging, dragStart])

    // 结束拖动
    const handleMouseUp = useCallback(() => {
        setIsDragging(false)
    }, [])

    // 添加全局事件监听
    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove)
            document.addEventListener('mouseup', handleMouseUp)
            document.body.style.userSelect = 'none' // 防止拖动时选中文本

            return () => {
                document.removeEventListener('mousemove', handleMouseMove)
                document.removeEventListener('mouseup', handleMouseUp)
                document.body.style.userSelect = ''
            }
        }
        return () => { } // 确保所有代码路径都返回清理函数
    }, [isDragging, handleMouseMove, handleMouseUp])

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 pointer-events-none"
            style={{ zIndex: 9999 }}
        >
            {/* 背景遮罩 */}
            <div
                className="absolute inset-0 bg-black/20 pointer-events-auto"
                onClick={onClose}
            />

            {/* 可拖动窗口 */}
            <motion.div
                ref={windowRef}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className={`absolute pointer-events-auto rounded-2xl border shadow-2xl w-[500px] max-h-[600px] ${isDarkMode
                    ? 'bg-black/90 backdrop-blur-md border-white/20'
                    : 'bg-white/95 backdrop-blur-md border-gray-200'
                    } ${isDragging ? 'cursor-grabbing' : ''}`}
                style={{
                    left: position.x,
                    top: position.y,
                    transform: isDragging ? 'scale(1.02)' : 'scale(1)',
                    transition: isDragging ? 'none' : 'transform 0.2s ease'
                }}
                onMouseDown={handleMouseDown}
            >
                {/* 可拖动的头部 */}
                <div className={`flex items-center justify-between p-4 border-b cursor-grab drag-handle ${isDarkMode ? 'border-white/10' : 'border-gray-200'
                    } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}>
                    <div className="flex items-center">
                        <Move size={16} className={`mr-2 ${isDarkMode ? 'text-white/50' : 'text-gray-400'}`} />
                        <h3 className={`text-lg font-medium flex items-center ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            <HelpCircle size={20} className="mr-2" />
                            设置说明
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

                {/* 内容区域 */}
                <div className="p-4 space-y-6 max-h-[500px] overflow-y-auto">
                    {settingsSections.map((section, sectionIndex) => (
                        <div key={sectionIndex} className="space-y-3">
                            {/* 分区标题 */}
                            <h4 className={`font-medium text-base ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                {section.title}
                            </h4>

                            {/* 分区内容 */}
                            <div className="space-y-3">
                                {section.items.map((item, itemIndex) => (
                                    <div key={itemIndex} className={`p-3 rounded-lg border ${isDarkMode
                                        ? 'bg-white/5 border-white/10'
                                        : 'bg-gray-50 border-gray-200'
                                        }`}>
                                        <h5 className={`font-medium text-sm mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                            {item.name}
                                        </h5>
                                        <p className={`text-xs mb-2 leading-relaxed ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>
                                            {item.description}
                                        </p>
                                        <div className={`text-xs p-2 rounded ${isDarkMode
                                            ? 'bg-blue-500/10 text-blue-400'
                                            : 'bg-blue-50 text-blue-600'
                                            }`}>
                                            💡 {item.tip}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}

                    {/* 总体说明 */}
                    <div className={`p-4 rounded-lg ${isDarkMode
                        ? 'bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-400/20'
                        : 'bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200'
                        }`}>
                        <h4 className={`font-medium text-sm mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            🎯 使用建议
                        </h4>
                        <ul className={`text-xs space-y-1 ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                            <li>• <strong>新手用户：</strong> 建议先使用默认设置，熟悉后再调整参数</li>
                            <li>• <strong>创意工作：</strong> 适当提高温度值，降低重复惩罚</li>
                            <li>• <strong>专业任务：</strong> 降低温度值，提高准确性和一致性</li>
                            <li>• <strong>长对话：</strong> 合理设置最大Token数，平衡成本和体验</li>
                        </ul>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    )
}

/**
 * AI设置面板组件
 * 提供模型管理和设置功能
 */
export default function AISettingsPanel({
    selectedModel,
    models,
    modelParams,
    isDarkMode,
    chatSessions,
    onParamUpdate,
    onModelUpdate,
    onSwitchModel,
    onClearMessages,
    onStartNewChat,
    onExportChat,
    onOpenPromptSettings,
    onCloseSidebar,
    onLoadChatSession,
    onPinChatSession,
    onRenameChatSession,
    onDeleteChatSession
}: AISettingsPanelProps) {
    const [showModelSettings, setShowModelSettings] = useState(false)
    const [showGlobalHelp, setShowGlobalHelp] = useState(false)
    const [showChatHistory, setShowChatHistory] = useState(false)

    return (
        <>
            <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 320, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                className={`border-r overflow-hidden relative ${isDarkMode
                    ? 'border-white/10 bg-black/20'
                    : 'border-gray-200 bg-gray-50/50'
                    }`}
            >
                <div className="p-4 h-full overflow-y-auto">
                    {/* 标题栏 */}
                    <div className="mb-6">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                {showChatHistory ? '历史对话' : '模型列表'}
                            </h4>
                            <div className="flex items-center space-x-2">
                                {showChatHistory ? (
                                    <>
                                        <button
                                            onClick={onStartNewChat}
                                            className={`p-2 rounded-lg transition-colors ${isDarkMode
                                                ? 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-400'
                                                : 'bg-blue-100 hover:bg-blue-200 text-blue-600'
                                                }`}
                                            title="新建对话"
                                        >
                                            <Plus size={18} />
                                        </button>
                                        <button
                                            onClick={() => setShowChatHistory(false)}
                                            className={`p-2 rounded-lg transition-colors ${isDarkMode
                                                ? 'bg-white/10 hover:bg-white/20 text-white/70'
                                                : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                                                }`}
                                            title="返回模型列表"
                                        >
                                            <ChevronRight size={18} />
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            onClick={onStartNewChat}
                                            className={`p-2 rounded-lg transition-colors ${isDarkMode
                                                ? 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-400'
                                                : 'bg-blue-100 hover:bg-blue-200 text-blue-600'
                                                }`}
                                            title="新建对话"
                                        >
                                            <Plus size={18} />
                                        </button>
                                        <button
                                            onClick={() => setShowChatHistory(true)}
                                            className={`p-2 rounded-lg transition-colors ${isDarkMode
                                                ? 'bg-white/10 hover:bg-white/20 text-white/70'
                                                : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                                                }`}
                                            title="历史对话"
                                        >
                                            <History size={18} />
                                        </button>
                                    </>
                                )}
                                <button
                                    onClick={onCloseSidebar}
                                    className={`p-2 rounded-lg transition-colors ${isDarkMode
                                        ? 'bg-white/10 hover:bg-white/20 text-white/70'
                                        : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                                        }`}
                                    title="收起侧栏"
                                >
                                    <ChevronLeft size={18} />
                                </button>
                            </div>
                        </div>

                        {/* 内容区域 */}
                        {showChatHistory ? (
                            /* 历史对话列表 */
                            <div className="space-y-3">
                                {chatSessions.length === 0 ? (
                                    <div className="text-center py-8">
                                        <History size={32} className={`mx-auto mb-2 ${isDarkMode ? 'text-white/30' : 'text-gray-400'}`} />
                                        <p className={`text-sm ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                                            暂无历史对话
                                        </p>
                                    </div>
                                ) : (
                                    chatSessions
                                        .sort((a, b) => {
                                            // 置顶的对话排在前面
                                            if (a.isPinned && !b.isPinned) return -1
                                            if (!a.isPinned && b.isPinned) return 1
                                            // 按更新时间倒序排列
                                            return b.updatedAt.getTime() - a.updatedAt.getTime()
                                        })
                                        .map((session) => (
                                            <ChatSessionItem
                                                key={session.id}
                                                session={session}
                                                isDarkMode={isDarkMode}
                                                onLoad={() => onLoadChatSession(session)}
                                                onPin={() => onPinChatSession(session.id)}
                                                onRename={(newTitle) => onRenameChatSession(session.id, newTitle)}
                                                onDelete={() => onDeleteChatSession(session.id)}
                                            />
                                        ))
                                )}
                            </div>
                        ) : (
                            /* 模型列表 */
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                        AI 模型
                                    </h4>
                                </div>

                                {models.map((model) => (
                                    <div
                                        key={model.id}
                                        className={`p-3 rounded-lg border cursor-pointer transition-all ${selectedModel.id === model.id
                                            ? isDarkMode
                                                ? 'border-blue-400/50 bg-blue-500/10 ring-1 ring-blue-400/30'
                                                : 'border-blue-500 bg-blue-50 ring-1 ring-blue-500/30'
                                            : isDarkMode
                                                ? 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20'
                                                : 'border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300'
                                            }`}
                                        onClick={selectedModel.id !== model.id ? () => onSwitchModel(model) : undefined}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center">
                                                    <div className={`text-sm font-medium truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                        {model.name}
                                                    </div>
                                                    {selectedModel.id === model.id && (
                                                        <div className={`ml-2 px-2 py-1 text-xs rounded-full ${isDarkMode
                                                            ? 'bg-blue-500/20 text-blue-400 border border-blue-400/30'
                                                            : 'bg-blue-100 text-blue-600 border border-blue-200'
                                                            }`}>
                                                            当前
                                                        </div>
                                                    )}
                                                </div>
                                                <div className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                                                    {model.provider}
                                                </div>
                                                <div className={`text-xs mt-1 truncate ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                                                    {model.description}
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end space-y-1 ml-2" onClick={(e) => e.stopPropagation()}>
                                                {/* 第一行：清空和导出按钮 */}
                                                <div className="flex items-center space-x-1">
                                                    <button
                                                        onClick={onClearMessages}
                                                        className={`p-1.5 rounded-lg transition-colors ${isDarkMode
                                                            ? 'hover:bg-white/10 text-white/70'
                                                            : 'hover:bg-gray-200 text-gray-600'
                                                            }`}
                                                        title="清空对话"
                                                    >
                                                        <RotateCcw size={14} />
                                                    </button>
                                                    <button
                                                        onClick={onExportChat}
                                                        className={`p-1.5 rounded-lg transition-colors ${isDarkMode
                                                            ? 'hover:bg-white/10 text-white/70'
                                                            : 'hover:bg-gray-200 text-gray-600'
                                                            }`}
                                                        title="导出对话"
                                                    >
                                                        <Download size={14} />
                                                    </button>
                                                </div>
                                                {/* 第二行：提示词设置和参数设置按钮 */}
                                                <div className="flex items-center space-x-1">
                                                    <button
                                                        onClick={onOpenPromptSettings}
                                                        className={`p-1.5 rounded-lg transition-colors ${isDarkMode
                                                            ? 'hover:bg-white/10 text-white/70'
                                                            : 'hover:bg-gray-200 text-gray-600'
                                                            }`}
                                                        title="提示词设置"
                                                    >
                                                        <MessageSquare size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => setShowModelSettings(true)}
                                                        className={`p-1.5 rounded-lg transition-colors ${isDarkMode
                                                            ? 'hover:bg-white/10 text-white/70'
                                                            : 'hover:bg-gray-200 text-gray-600'
                                                            }`}
                                                        title="设置"
                                                    >
                                                        <Settings size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* 参数设置弹窗 */}
                    <AnimatePresence>
                        {showModelSettings && (
                            <ModelSettingsModal
                                selectedModel={selectedModel}
                                modelParams={modelParams}
                                isDarkMode={isDarkMode}
                                onParamUpdate={onParamUpdate}
                                onModelUpdate={onModelUpdate}
                                onClose={() => setShowModelSettings(false)}
                                onShowHelp={() => setShowGlobalHelp(true)}
                            />
                        )}
                    </AnimatePresence>


                </div>
            </motion.div>

            {/* 全局参数说明窗口 - 在最高层级 */}
            <AnimatePresence>
                {showGlobalHelp && (
                    <DraggableParameterHelpWindow
                        isDarkMode={isDarkMode}
                        onClose={() => setShowGlobalHelp(false)}
                    />
                )}
            </AnimatePresence>
        </>
    )
} 