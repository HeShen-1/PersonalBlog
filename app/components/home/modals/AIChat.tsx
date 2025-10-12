'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Bot, Copy, Wifi, WifiOff, Sun, Moon, Send, Menu } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'

import { AIChatProps } from '../../../types/aiChat'
import { useAIChat } from '../../../hooks/useAIChat'
import AISettingsPanel from './AISettingsPanel'
import PromptSettingsModal from './PromptSettingsModal'
import CustomModelModal from './CustomModelModal'

/**
 * AI聊天弹窗组件
 * 提供参数配置和对话功能
 */
export default function AIChat({ onClose }: AIChatProps) {
    // 使用自定义Hook管理聊天状态
    const {
        // 状态
        selectedModel,
        messages,
        inputMessage,
        isLoading,
        isStreaming,
        isAPIConnected,
        apiError,
        systemPrompt,
        modelParams,
        messagesEndRef,
        inputRef,

        // 提示词模板状态
        promptTemplates,
        selectedPromptTemplate,

        // 状态更新函数
        setInputMessage,
        setSystemPrompt,

        // 操作函数
        sendMessage,
        clearMessages,
        copyMessage,
        updateParam,
        handleKeyPress,

        // 提示词模板管理函数
        addPromptTemplate,
        updatePromptTemplate,
        deletePromptTemplate,
        selectPromptTemplate,

        // 历史对话状态和函数
        chatSessions,
        loadChatSession,
        pinChatSession,
        renameChatSession,
        deleteChatSession,

        // 模型管理函数
        addCustomModel,
        selectModel,
        deleteCustomModel,
        getAllAvailableModels
    } = useAIChat()

    // UI状态
    const [showSettings, setShowSettings] = useState(false)
    const [showPromptSettings, setShowPromptSettings] = useState(false)
    const [showCustomModelModal, setShowCustomModelModal] = useState(false)
    const [isDarkMode, setIsDarkMode] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('ai-chat-dark-mode') === 'true'
        }
        return true
    })

    // 切换深色模式
    const toggleDarkMode = () => {
        const newDarkMode = !isDarkMode
        setIsDarkMode(newDarkMode)
        if (typeof window !== 'undefined') {
            localStorage.setItem('ai-chat-dark-mode', newDarkMode.toString())
        }
    }

    // 处理添加自定义模型
    const handleAddCustomModel = (modelData: any) => {
        const newModel = addCustomModel(modelData)
        // 自动选择新添加的模型
        selectModel(newModel)
        setShowCustomModelModal(false)
    }

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        >
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className={`rounded-2xl border w-full max-w-6xl h-[80vh] flex flex-col ${isDarkMode
                    ? 'bg-black/60 backdrop-blur-md border-white/20'
                    : 'bg-white/90 backdrop-blur-md border-gray-200'
                    }`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* 头部 */}
                <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-200'
                    }`}>
                    <div className="flex items-center space-x-3">
                        <Bot size={24} className={isDarkMode ? 'text-white' : 'text-gray-900'} />
                        <div>
                            <h3 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                AI 助手
                            </h3>
                            <div className="flex items-center space-x-2">
                                <div className={`text-sm ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>
                                    {selectedModel.displayName || selectedModel.name} ({selectedModel.provider})
                                </div>
                                <div className="flex items-center space-x-1">
                                    {isAPIConnected === true ? (
                                        <Wifi size={14} className="text-green-400" />
                                    ) : isAPIConnected === false ? (
                                        <WifiOff size={14} className="text-red-400" />
                                    ) : null}
                                    <span className={`text-xs ${isAPIConnected === true ? 'text-green-400' :
                                        isAPIConnected === false ? 'text-red-400' :
                                            isDarkMode ? 'text-white/50' : 'text-gray-500'
                                        }`}>
                                        {isAPIConnected === true ? '已连接' :
                                            isAPIConnected === false ? '连接失败' :
                                                '检查中...'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <button
                            onClick={toggleDarkMode}
                            className={`p-2 rounded-lg transition-colors ${isDarkMode
                                ? 'bg-white/10 hover:bg-white/20'
                                : 'bg-gray-100 hover:bg-gray-200'
                                }`}
                            title={isDarkMode ? '切换到浅色模式' : '切换到深色模式'}
                        >
                            {isDarkMode ? (
                                <Sun size={18} className="text-white/70" />
                            ) : (
                                <Moon size={18} className="text-gray-600" />
                            )}
                        </button>
                        <button
                            onClick={onClose}
                            className={`p-2 rounded-lg transition-colors ${isDarkMode
                                ? 'bg-white/10 hover:bg-white/20'
                                : 'bg-gray-100 hover:bg-gray-200'
                                }`}
                        >
                            <X size={18} className={isDarkMode ? 'text-white/70' : 'text-gray-600'} />
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* 设置面板 */}
                    <AnimatePresence>
                        {showSettings && (
                            <AISettingsPanel
                                selectedModel={selectedModel}
                                modelParams={modelParams}
                                isDarkMode={isDarkMode}
                                chatSessions={chatSessions}
                                availableModels={getAllAvailableModels()}
                                onParamUpdate={updateParam}
                                onClearMessages={clearMessages}
                                onOpenPromptSettings={() => setShowPromptSettings(true)}
                                onCloseSidebar={() => setShowSettings(false)}
                                onLoadChatSession={loadChatSession}
                                onPinChatSession={pinChatSession}
                                onRenameChatSession={renameChatSession}
                                onDeleteChatSession={deleteChatSession}
                                onAddCustomModel={() => setShowCustomModelModal(true)}
                                onSelectModel={selectModel}
                                onDeleteCustomModel={deleteCustomModel}
                            />
                        )}
                    </AnimatePresence>

                    {/* 对话区域 */}
                    <div className="flex-1 flex flex-col relative">
                        {/* 展开侧栏按钮 - 仅在侧栏关闭时显示 */}
                        {!showSettings && (
                            <button
                                onClick={() => setShowSettings(true)}
                                className={`absolute top-4 left-4 z-10 p-2 rounded-lg transition-colors ${isDarkMode
                                    ? 'bg-white/10 hover:bg-white/20 text-white/70'
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                                    } shadow-lg`}
                                title="展开模型列表"
                            >
                                <Menu size={18} />
                            </button>
                        )}

                        {/* 消息列表 */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.length === 0 ? (
                                <div className="flex items-center justify-center h-full">
                                    <div className="text-center">
                                        <Bot size={48} className={`mx-auto mb-4 ${isDarkMode ? 'text-white/30' : 'text-gray-400'
                                            }`} />
                                        <p className={isDarkMode ? 'text-white/60' : 'text-gray-600'}>
                                            开始与AI助手对话吧！
                                        </p>
                                        {!isAPIConnected && apiError && (
                                            <div className="mt-4 p-3 bg-red-500/20 border border-red-400/30 rounded-lg">
                                                <p className="text-red-300 text-sm">{apiError}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {messages.map((message) => (
                                        <div
                                            key={message.id}
                                            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div
                                                className={`max-w-[70%] p-3 rounded-2xl group ${message.role === 'user'
                                                    ? isDarkMode
                                                        ? 'bg-blue-500/20 text-blue-100'
                                                        : 'bg-blue-500/20 text-blue-900'
                                                    : isDarkMode
                                                        ? 'bg-white/10 text-white'
                                                        : 'bg-gray-100 text-gray-800'
                                                    }`}
                                            >
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        {message.role === 'assistant' ? (
                                                            <div className={`prose prose-sm max-w-none break-words ${isDarkMode
                                                                ? 'prose-invert prose-headings:text-white prose-p:text-white prose-strong:text-white prose-em:text-white prose-code:text-green-300 prose-pre:bg-gray-800 prose-blockquote:text-white/80 prose-li:text-white prose-ul:text-white prose-ol:text-white'
                                                                : 'prose-gray prose-headings:text-gray-900 prose-p:text-gray-800 prose-strong:text-gray-900 prose-em:text-gray-700 prose-code:text-green-600 prose-pre:bg-gray-50 prose-blockquote:text-gray-700 prose-li:text-gray-800 prose-ul:text-gray-800 prose-ol:text-gray-800'
                                                                }`}>
                                                                <ReactMarkdown
                                                                    remarkPlugins={[remarkGfm]}
                                                                    rehypePlugins={[rehypeHighlight]}
                                                                    components={{
                                                                        code: ({ node, inline, className, children, ...props }: any) => {
                                                                            const match = /language-(\w+)/.exec(className || '')
                                                                            if (!inline && match) {
                                                                                return (
                                                                                    <div className={`relative group rounded-lg overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
                                                                                        <button
                                                                                            onClick={() => {
                                                                                                try {
                                                                                                    const text = (Array.isArray(children) ? children.join('') : String(children || '')).toString()
                                                                                                    navigator.clipboard.writeText(text)
                                                                                                } catch (_e) {}
                                                                                            }}
                                                                                            className="absolute right-2 top-2 z-10 px-2 py-1 text-xs rounded bg-gray-700/70 hover:bg-gray-600 text-gray-200 opacity-0 group-hover:opacity-100 transition"
                                                                                        >
                                                                                            复制
                                                                                        </button>
                                                                                        <pre className={`${className} p-3 overflow-x-auto text-sm`}>
                                                                                            <code className={`${className} ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`} {...props}>
                                                                                                {children}
                                                                                            </code>
                                                                                        </pre>
                                                                                    </div>
                                                                                )
                                                                            }
                                                                            return (
                                                                                <code className={`${isDarkMode ? 'bg-gray-700 text-green-300' : 'bg-gray-200 text-green-600'} px-1 py-0.5 rounded text-sm font-mono`} {...props}>
                                                                                    {children}
                                                                                </code>
                                                                            )
                                                                        },
                                                                        table: ({ children }) => (
                                                                            <div className="overflow-x-auto">
                                                                                <table className={`min-w-full border-collapse border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'}`}>
                                                                                    {children}
                                                                                </table>
                                                                            </div>
                                                                        ),
                                                                        th: ({ children }) => (
                                                                            <th className={`border px-3 py-2 text-left font-semibold ${isDarkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300 bg-gray-100'}`}>
                                                                                {children}
                                                                            </th>
                                                                        ),
                                                                        td: ({ children }) => (
                                                                            <td className={`border px-3 py-2 ${isDarkMode ? 'border-gray-600' : 'border-gray-300'}`}>
                                                                                {children}
                                                                            </td>
                                                                        )
                                                                    }}
                                                                >
                                                                    {message.content}
                                                                </ReactMarkdown>
                                                            </div>
                                                        ) : (
                                                            <div className={`whitespace-pre-wrap break-words ${isDarkMode
                                                                ? 'text-blue-100'
                                                                : 'text-blue-900'
                                                                }`}>
                                                                {message.content}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={() => copyMessage(message.content)}
                                                        className={`ml-2 p-1 opacity-0 group-hover:opacity-100 rounded transition-all ${isDarkMode ? 'hover:bg-white/10' : 'hover:bg-gray-200'}`}
                                                        title="复制"
                                                    >
                                                        <Copy size={12} className={isDarkMode ? 'text-white/50' : 'text-gray-500'} />
                                                    </button>
                                                </div>
                                                <div className={`text-xs mt-2 ${isDarkMode ? 'text-white/40' : 'text-gray-500'
                                                    }`}>
                                                    {message.timestamp instanceof Date
                                                        ? message.timestamp.toLocaleTimeString()
                                                        : new Date(message.timestamp).toLocaleTimeString()
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    
                                    {/* AI 回复加载动画 - 显示在 AI 回复位置 */}
                                    {(isLoading || isStreaming) && (
                                        <div className="flex justify-start">
                                            <div className={`max-w-[70%] p-3 rounded-2xl ${isDarkMode ? 'bg-white/10' : 'bg-gray-100'
                                                }`}>
                                                <div className="flex space-x-1">
                                                    <div className={`w-2 h-2 rounded-full animate-bounce ${isDarkMode ? 'bg-white/60' : 'bg-gray-600'
                                                        }`}></div>
                                                    <div className={`w-2 h-2 rounded-full animate-bounce ${isDarkMode ? 'bg-white/60' : 'bg-gray-600'
                                                        }`} style={{ animationDelay: '0.1s' }}></div>
                                                    <div className={`w-2 h-2 rounded-full animate-bounce ${isDarkMode ? 'bg-white/60' : 'bg-gray-600'
                                                        }`} style={{ animationDelay: '0.2s' }}></div>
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
                            <div className="flex space-x-2">
                                <textarea
                                    ref={inputRef}
                                    value={inputMessage}
                                    onChange={(e) => setInputMessage(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="输入您的问题..."
                                    className={`flex-1 p-3 border rounded-2xl resize-none focus:outline-none focus:border-blue-400/50 ${isDarkMode
                                        ? 'bg-white/10 border-white/20 text-white placeholder-white/50'
                                        : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                                        }`}
                                    rows={2}
                                    disabled={isLoading || isStreaming}
                                />
                                <button
                                    onClick={sendMessage}
                                    disabled={!inputMessage.trim() || isLoading || isStreaming || !isAPIConnected}
                                    className={`p-3 rounded-2xl transition-colors ${(!inputMessage.trim() || isLoading || isStreaming || !isAPIConnected)
                                        ? (isDarkMode ? 'bg-white/10 text-white/30' : 'bg-gray-100 text-gray-400')
                                        : 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-400'
                                        }`}
                                >
                                    <Send size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* 独立的提示词设置窗口 - 高层级 */}
            <AnimatePresence>
                {showPromptSettings && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 flex items-center justify-center p-4"
                        style={{ zIndex: 9999 }}
                        onClick={() => setShowPromptSettings(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <PromptSettingsModal
                                isDarkMode={isDarkMode}
                                promptTemplates={promptTemplates}
                                selectedPromptTemplate={selectedPromptTemplate}
                                systemPrompt={systemPrompt}
                                onClose={() => setShowPromptSettings(false)}
                                onAddPromptTemplate={addPromptTemplate}
                                onUpdatePromptTemplate={updatePromptTemplate}
                                onDeletePromptTemplate={deletePromptTemplate}
                                onSelectPromptTemplate={selectPromptTemplate}
                                onSystemPromptChange={setSystemPrompt}
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 自定义模型配置弹窗 - 高层级 */}
            <AnimatePresence>
                {showCustomModelModal && (
                    <CustomModelModal
                        isDarkMode={isDarkMode}
                        onClose={() => setShowCustomModelModal(false)}
                        onSave={handleAddCustomModel}
                    />
                )}
            </AnimatePresence>
        </motion.div>
    )
} 