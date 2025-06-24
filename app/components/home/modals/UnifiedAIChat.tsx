/**
 * 统一的AI助手组件
 * 整合普通对话、LangChain记忆和RAG功能，自动智能切换
 */
'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    X, Send, Settings, Bot, Upload, Trash2, Copy, Download,
    MessageSquare, FileText, Loader2, CheckCircle, AlertCircle,
    Database, Brain, RefreshCw, Maximize2, Minimize2
} from 'lucide-react'
import { useUnifiedAI, AIMode } from '../../../hooks/useUnifiedAI'
import PromptSettingsModal from './PromptSettingsModal'
import ModelManagementModal from './ModelManagementModal'

interface UnifiedAIChatProps {
    onClose: () => void
}

/**
 * 统一的AI助手组件
 */
export default function UnifiedAIChat({ onClose }: UnifiedAIChatProps) {
    const {
        // 状态
        currentMode,
        selectedModel,
        models,
        messages,
        inputMessage,
        isLoading,
        isStreaming,
        streamingMessage,
        isConnected,
        connectionError,
        documentContext,

        // 操作
        setInputMessage,
        sendMessage,
        clearMessages,
        switchModel,
        reloadModels,
        uploadDocument,
        clearDocuments,
        exportChat,
        copyMessage,

        // 参数
        modelParams,
        updateParam,
        systemPrompt,
        setSystemPrompt,

        // Refs
        messagesEndRef,
        inputRef
    } = useUnifiedAI({
        enableAutoModeSwitch: true,
        defaultMode: AIMode.NORMAL,
        enableStreaming: true
    })

    // UI状态
    const [isDarkMode, setIsDarkMode] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('darkMode') === 'true'
        }
        return false
    })
    const [showSettings, setShowSettings] = useState(false)
    const [showPromptSettings, setShowPromptSettings] = useState(false)
    const [showModelManagement, setShowModelManagement] = useState(false)
    const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [uploadedFiles, setUploadedFiles] = useState<Array<{
        id: string
        name: string
        size: string
        type: string
        uploadTime: string
    }>>([])

    // 文件上传处理
    const fileInputRef = useRef<HTMLInputElement>(null)

    // 处理按键事件
    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    // 复制消息
    const handleCopyMessage = (content: string, messageId: string) => {
        copyMessage(content)
        setCopiedMessageId(messageId)
        setTimeout(() => setCopiedMessageId(null), 2000)
    }

    // 文件上传
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        try {
            await uploadDocument(file)

            // 添加到上传文件列表
            const newFile = {
                id: Date.now().toString(),
                name: file.name,
                size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
                type: file.type,
                uploadTime: new Date().toLocaleString()
            }
            setUploadedFiles(prev => [...prev, newFile])

        } catch (error) {
            console.error('文件上传失败:', error)
            alert('文件上传失败: ' + (error as Error).message)
        }

        // 清空文件输入
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    // 获取当前模式图标和颜色
    const getModeDisplay = () => {
        switch (currentMode) {
            case AIMode.NORMAL:
                return { icon: MessageSquare, name: '普通对话', color: 'blue' }
            case AIMode.LANGCHAIN:
                return { icon: Brain, name: 'LangChain对话', color: 'purple' }
            case AIMode.RAG:
                return { icon: Database, name: 'RAG知识库', color: 'green' }
        }
    }

    const modeDisplay = getModeDisplay()
    const ModeIcon = modeDisplay.icon

    return (
        <AnimatePresence>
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
                    className={`rounded-2xl border w-full transition-all duration-300 ${isFullscreen
                        ? 'max-w-7xl h-[95vh]'
                        : 'max-w-4xl h-[80vh]'
                        } overflow-hidden ${isDarkMode
                            ? 'bg-black/90 backdrop-blur-md border-white/20'
                            : 'bg-white/95 backdrop-blur-md border-gray-200'
                        }`}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* 头部 */}
                    <div className={`px-6 py-4 border-b flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-200'
                        }`}>
                        <div className="flex items-center space-x-3">
                            <div className="relative">
                                <Bot size={24} className={isDarkMode ? 'text-white' : 'text-gray-900'} />
                                <ModeIcon
                                    size={14}
                                    className={`absolute -top-1 -right-1 ${modeDisplay.color === 'blue' ? 'text-blue-400' :
                                        modeDisplay.color === 'purple' ? 'text-purple-400' :
                                            'text-green-400'
                                        }`}
                                />
                            </div>
                            <div>
                                <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'
                                    }`}>
                                    AI智能助手
                                </h2>
                                <p className={`text-sm ${isDarkMode ? 'text-white/60' : 'text-gray-600'
                                    }`}>
                                    当前模式: {modeDisplay.name}
                                    {documentContext.documents.size > 0 && (
                                        <span className="ml-2 text-green-400">
                                            • {documentContext.documents.size} 个文档已加载
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2">
                            {/* 模型选择器 */}
                            <select
                                value={selectedModel?.id || ''}
                                onChange={(e) => {
                                    const model = models.find(m => m.id === e.target.value)
                                    if (model) switchModel(model)
                                }}
                                className={`px-3 py-1.5 rounded-lg border text-sm ${isDarkMode
                                    ? 'bg-white/10 border-white/20 text-white'
                                    : 'bg-gray-50 border-gray-300 text-gray-900'
                                    }`}
                            >
                                {models.map(model => (
                                    <option key={model.id} value={model.id}>
                                        {model.name}
                                    </option>
                                ))}
                            </select>

                            {/* 文件上传按钮 */}
                            <label
                                className={`p-2 rounded-lg cursor-pointer transition-colors ${isDarkMode
                                    ? 'hover:bg-white/10 text-white/70'
                                    : 'hover:bg-gray-100 text-gray-600'
                                    }`}
                                title="上传文档"
                            >
                                <Upload size={20} />
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    onChange={handleFileUpload}
                                    accept=".pdf,.txt,.md,.csv,.json,.docx,.doc"
                                    className="hidden"
                                />
                            </label>

                            {/* 工具按钮 */}
                            <button
                                onClick={() => setIsFullscreen(!isFullscreen)}
                                className={`p-2 rounded-lg transition-colors ${isDarkMode
                                    ? 'hover:bg-white/10 text-white/70'
                                    : 'hover:bg-gray-100 text-gray-600'
                                    }`}
                                title={isFullscreen ? "退出全屏" : "全屏"}
                            >
                                {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                            </button>

                            <button
                                onClick={() => setShowSettings(!showSettings)}
                                className={`p-2 rounded-lg transition-colors ${isDarkMode
                                    ? 'hover:bg-white/10 text-white/70'
                                    : 'hover:bg-gray-100 text-gray-600'
                                    }`}
                                title="设置"
                            >
                                <Settings size={20} />
                            </button>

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

                    {/* 主要内容区域 */}
                    <div className="flex h-full">
                        {/* 聊天区域 */}
                        <div className="flex-1 flex flex-col">
                            {/* 消息列表 */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {messages.length === 0 ? (
                                    <div className="flex items-center justify-center h-full">
                                        <div className="text-center">
                                            <Bot size={48} className={`mx-auto mb-4 ${isDarkMode ? 'text-white/30' : 'text-gray-400'
                                                }`} />
                                            <p className={`${isDarkMode ? 'text-white/60' : 'text-gray-600'
                                                } mb-2`}>
                                                欢迎使用AI智能助手！
                                            </p>
                                            <p className={`text-sm ${isDarkMode ? 'text-white/40' : 'text-gray-500'
                                                } mb-4`}>
                                                我会根据您的需求自动选择最合适的模式来为您服务
                                            </p>
                                            <div className="space-y-2 text-xs">
                                                <div className={`flex items-center justify-center space-x-2 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'
                                                    }`}>
                                                    <MessageSquare size={14} />
                                                    <span>普通对话 - 快速问答，无记忆</span>
                                                </div>
                                                <div className={`flex items-center justify-center space-x-2 ${isDarkMode ? 'text-purple-400' : 'text-purple-600'
                                                    }`}>
                                                    <Brain size={14} />
                                                    <span>智能记忆 - 长对话，有上下文</span>
                                                </div>
                                                <div className={`flex items-center justify-center space-x-2 ${isDarkMode ? 'text-green-400' : 'text-green-600'
                                                    }`}>
                                                    <Database size={14} />
                                                    <span>知识问答 - 基于您上传的文档</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        {messages.map((message) => (
                                            <div
                                                key={message.id}
                                                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'
                                                    }`}
                                            >
                                                <div
                                                    className={`max-w-3xl p-4 rounded-2xl ${message.role === 'user'
                                                        ? isDarkMode
                                                            ? 'bg-blue-500/20 text-white ml-12'
                                                            : 'bg-blue-500 text-white ml-12'
                                                        : isDarkMode
                                                            ? 'bg-white/10 text-white mr-12'
                                                            : 'bg-gray-100 text-gray-900 mr-12'
                                                        }`}
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1">
                                                            <div className="whitespace-pre-wrap break-words">
                                                                {message.content}
                                                            </div>
                                                            <div className={`text-xs mt-2 opacity-70`}>
                                                                {message.timestamp.toLocaleTimeString()}
                                                            </div>
                                                        </div>
                                                        {message.role === 'assistant' && (
                                                            <button
                                                                onClick={() => handleCopyMessage(message.content, message.id)}
                                                                className={`ml-2 p-1 rounded hover:bg-white/10 transition-colors ${copiedMessageId === message.id ? 'text-green-400' : 'opacity-50 hover:opacity-100'
                                                                    }`}
                                                                title="复制消息"
                                                            >
                                                                {copiedMessageId === message.id ? (
                                                                    <CheckCircle size={16} />
                                                                ) : (
                                                                    <Copy size={16} />
                                                                )}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {/* 流式消息显示 */}
                                        {isStreaming && streamingMessage && (
                                            <div className="flex justify-start">
                                                <div className={`max-w-3xl p-4 rounded-2xl mr-12 ${isDarkMode
                                                    ? 'bg-white/10 text-white'
                                                    : 'bg-gray-100 text-gray-900'
                                                    }`}>
                                                    <div className="whitespace-pre-wrap break-words">
                                                        {streamingMessage}
                                                    </div>
                                                    <div className="flex items-center space-x-2 mt-2 text-xs opacity-70">
                                                        <Loader2 size={12} className="animate-spin" />
                                                        <span>AI正在思考...</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* 输入区域 */}
                            <div className={`p-4 border-t ${isDarkMode ? 'border-white/10' : 'border-gray-200'
                                }`}>
                                <div className="relative">
                                    <textarea
                                        ref={inputRef}
                                        value={inputMessage}
                                        onChange={(e) => setInputMessage(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        placeholder="输入您的问题... (支持文档问答、智能记忆对话)"
                                        className={`w-full p-3 pr-20 border rounded-2xl resize-none focus:outline-none focus:border-blue-400/50 ${isDarkMode
                                            ? 'bg-white/10 border-white/20 text-white placeholder-white/50'
                                            : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                                            }`}
                                        rows={3}
                                        disabled={isLoading || isStreaming}
                                    />

                                    {/* 发送按钮 */}
                                    <button
                                        onClick={sendMessage}
                                        disabled={!inputMessage.trim() || isLoading || isStreaming}
                                        className={`absolute bottom-3 right-3 p-2 rounded-xl transition-all duration-200 ${!inputMessage.trim() || isLoading || isStreaming
                                            ? 'opacity-50 cursor-not-allowed'
                                            : isDarkMode
                                                ? 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-300'
                                                : 'bg-blue-500 hover:bg-blue-600 text-white'
                                            }`}
                                    >
                                        {isLoading || isStreaming ? (
                                            <Loader2 size={18} className="animate-spin" />
                                        ) : (
                                            <Send size={18} />
                                        )}
                                    </button>
                                </div>

                                {/* 状态指示器 */}
                                <div className="flex items-center justify-between mt-2 text-xs">
                                    <div className="flex items-center space-x-4">
                                        <span className={isDarkMode ? 'text-white/60' : 'text-gray-600'}>
                                            当前模式: <span className={`font-medium ${modeDisplay.color === 'blue' ? 'text-blue-400' :
                                                modeDisplay.color === 'purple' ? 'text-purple-400' :
                                                    'text-green-400'
                                                }`}>{modeDisplay.name}</span>
                                        </span>
                                        {documentContext.documents.size > 0 && (
                                            <span className={`flex items-center space-x-1 ${isDarkMode ? 'text-green-400' : 'text-green-600'
                                                }`}>
                                                <FileText size={12} />
                                                <span>{documentContext.documents.size} 个文档</span>
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        {documentContext.documents.size > 0 && (
                                            <button
                                                onClick={clearDocuments}
                                                className={`flex items-center space-x-1 px-2 py-1 rounded ${isDarkMode
                                                    ? 'hover:bg-red-500/20 text-red-400'
                                                    : 'hover:bg-red-50 text-red-600'
                                                    }`}
                                                title="清空文档"
                                            >
                                                <Trash2 size={12} />
                                                <span>清空文档</span>
                                            </button>
                                        )}
                                        {messages.length > 0 && (
                                            <button
                                                onClick={clearMessages}
                                                className={`flex items-center space-x-1 px-2 py-1 rounded ${isDarkMode
                                                    ? 'hover:bg-white/10 text-white/60'
                                                    : 'hover:bg-gray-100 text-gray-600'
                                                    }`}
                                                title="清空对话"
                                            >
                                                <RefreshCw size={12} />
                                                <span>清空对话</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 侧边栏 - 设置面板 */}
                        {showSettings && (
                            <div className={`w-80 border-l ${isDarkMode ? 'border-white/10' : 'border-gray-200'
                                }`}>
                                <div className="p-4 space-y-4">
                                    {/* 设置面板标题 */}
                                    <div className="flex items-center justify-between">
                                        <h3 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'
                                            }`}>
                                            设置
                                        </h3>
                                        <button
                                            onClick={() => setShowSettings(false)}
                                            className={`p-1 rounded transition-colors ${isDarkMode
                                                ? 'hover:bg-white/10 text-white/70'
                                                : 'hover:bg-gray-100 text-gray-600'
                                                }`}
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>

                                    {/* 模型参数 */}
                                    <div className="space-y-3">
                                        <h4 className={`text-sm font-medium ${isDarkMode ? 'text-white/80' : 'text-gray-700'
                                            }`}>
                                            模型参数
                                        </h4>

                                        {/* 温度 */}
                                        <div>
                                            <div className="flex justify-between items-center mb-1">
                                                <label className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-gray-600'
                                                    }`}>
                                                    温度 (Temperature)
                                                </label>
                                                <span className={`text-xs ${isDarkMode ? 'text-white/80' : 'text-gray-700'
                                                    }`}>
                                                    {modelParams.temperature}
                                                </span>
                                            </div>
                                            <input
                                                type="range"
                                                min="0"
                                                max="2"
                                                step="0.1"
                                                value={modelParams.temperature}
                                                onChange={(e) => updateParam('temperature', parseFloat(e.target.value))}
                                                className="w-full"
                                            />
                                        </div>

                                        {/* 最大令牌数 */}
                                        <div>
                                            <div className="flex justify-between items-center mb-1">
                                                <label className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-gray-600'
                                                    }`}>
                                                    最大令牌数
                                                </label>
                                                <span className={`text-xs ${isDarkMode ? 'text-white/80' : 'text-gray-700'
                                                    }`}>
                                                    {modelParams.maxTokens}
                                                </span>
                                            </div>
                                            <input
                                                type="range"
                                                min="100"
                                                max="4000"
                                                step="100"
                                                value={modelParams.maxTokens}
                                                onChange={(e) => updateParam('maxTokens', parseInt(e.target.value))}
                                                className="w-full"
                                            />
                                        </div>

                                        {/* Top P */}
                                        <div>
                                            <div className="flex justify-between items-center mb-1">
                                                <label className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-gray-600'
                                                    }`}>
                                                    Top P
                                                </label>
                                                <span className={`text-xs ${isDarkMode ? 'text-white/80' : 'text-gray-700'
                                                    }`}>
                                                    {modelParams.topP}
                                                </span>
                                            </div>
                                            <input
                                                type="range"
                                                min="0"
                                                max="1"
                                                step="0.05"
                                                value={modelParams.topP}
                                                onChange={(e) => updateParam('topP', parseFloat(e.target.value))}
                                                className="w-full"
                                            />
                                        </div>
                                    </div>

                                    {/* 快捷操作 */}
                                    <div className="space-y-2">
                                        <h4 className={`text-sm font-medium ${isDarkMode ? 'text-white/80' : 'text-gray-700'
                                            }`}>
                                            快捷操作
                                        </h4>

                                        <button
                                            onClick={() => setShowPromptSettings(true)}
                                            className={`w-full p-2 rounded-lg text-sm transition-colors ${isDarkMode
                                                ? 'bg-white/10 hover:bg-white/20 text-white'
                                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                }`}
                                        >
                                            系统提示词设置
                                        </button>

                                        <button
                                            onClick={() => setShowModelManagement(true)}
                                            className={`w-full p-2 rounded-lg text-sm transition-colors ${isDarkMode
                                                ? 'bg-white/10 hover:bg-white/20 text-white'
                                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                }`}
                                        >
                                            模型管理
                                        </button>

                                        <button
                                            onClick={reloadModels}
                                            className={`w-full p-2 rounded-lg text-sm transition-colors ${isDarkMode
                                                ? 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-300'
                                                : 'bg-blue-100 hover:bg-blue-200 text-blue-600'
                                                }`}
                                        >
                                            刷新模型列表
                                        </button>

                                        {messages.length > 0 && (
                                            <button
                                                onClick={exportChat}
                                                className={`w-full p-2 rounded-lg text-sm transition-colors ${isDarkMode
                                                    ? 'bg-green-500/20 hover:bg-green-500/30 text-green-300'
                                                    : 'bg-green-100 hover:bg-green-200 text-green-600'
                                                    }`}
                                            >
                                                导出对话
                                            </button>
                                        )}
                                    </div>

                                    {/* 状态信息 */}
                                    <div className="space-y-2 pt-4 border-t border-white/10">
                                        <div className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-gray-600'
                                            }`}>
                                            <div>模型: {selectedModel?.name}</div>
                                            <div>提供商: {selectedModel?.provider}</div>
                                            <div>对话数: {messages.length}</div>
                                            {documentContext.documents.size > 0 && (
                                                <div className="text-green-400">
                                                    文档: {documentContext.documents.size} 个
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 子弹窗 */}
                    <AnimatePresence>
                        {showPromptSettings && (
                            <PromptSettingsModal
                                isDarkMode={isDarkMode}
                                systemPrompt={systemPrompt}
                                promptTemplates={[]}
                                selectedPromptTemplate={{
                                    id: 'default',
                                    name: '默认提示词',
                                    content: systemPrompt,
                                    description: '系统默认提示词模板',
                                    isDefault: true,
                                    createdAt: new Date(),
                                    updatedAt: new Date()
                                }}
                                onClose={() => setShowPromptSettings(false)}
                                onSystemPromptChange={setSystemPrompt}
                                onSelectPromptTemplate={() => { }}
                                onAddPromptTemplate={() => { }}
                                onUpdatePromptTemplate={() => { }}
                                onDeletePromptTemplate={() => { }}
                            />
                        )}

                        {showModelManagement && (
                            <ModelManagementModal
                                isOpen={showModelManagement}
                                onClose={() => setShowModelManagement(false)}
                                isDarkMode={isDarkMode}
                                onModelUpdate={reloadModels}
                            />
                        )}
                    </AnimatePresence>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    )
}
