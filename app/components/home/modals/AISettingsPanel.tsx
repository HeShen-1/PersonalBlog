import React, { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HelpCircle, X, Move, RotateCcw, Settings, MessageSquare, ChevronLeft, History, ChevronRight, MoreVertical, Pin, Edit2, Trash2, Plus } from 'lucide-react'
import { AIModel, ModelParams, ChatSession, ChatSessionAction } from '../../../types/aiChat'

interface AISettingsPanelProps {
    selectedModel: AIModel
    modelParams: ModelParams
    isDarkMode: boolean
    chatSessions: ChatSession[]
    availableModels: AIModel[]
    onParamUpdate: (key: keyof ModelParams, value: number) => void
    onClearMessages: () => void
    onOpenPromptSettings: () => void
    onCloseSidebar: () => void
    onLoadChatSession: (session: ChatSession) => void
    onPinChatSession: (sessionId: string) => void
    onRenameChatSession: (sessionId: string, newTitle: string) => void
    onDeleteChatSession: (sessionId: string) => void
    onAddCustomModel: () => void
    onSelectModel: (model: AIModel) => void
    onDeleteCustomModel: (modelId: string) => void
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
 * 参数设置弹窗组件
 */
function ParameterSettingsModal({
    selectedModel,
    modelParams,
    isDarkMode,
    onParamUpdate,
    onClose,
    onShowHelp
}: {
    selectedModel: AIModel
    modelParams: ModelParams
    isDarkMode: boolean
    onParamUpdate: (key: keyof ModelParams, value: number) => void
    onClose: () => void
    onShowHelp: () => void
}) {

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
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
                    <div className="flex items-center justify-between w-full">
                        <h3 className={`text-lg font-medium flex items-center ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            <Settings size={20} className="mr-2" />
                            参数设置
                        </h3>
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={onShowHelp}
                                className={`p-1.5 rounded-lg transition-colors ${isDarkMode
                                    ? 'hover:bg-white/10 text-white/70'
                                    : 'hover:bg-gray-200 text-gray-600'
                                    }`}
                                title="查看参数说明"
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

                {/* 参数设置内容 */}
                <div className="p-4 space-y-4">
                    {/* Temperature */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className={`text-sm ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                温度 (Temperature)
                            </label>
                            <input
                                type="number"
                                min="0"
                                max="2"
                                step="0.1"
                                value={modelParams.temperature}
                                onChange={(e) => onParamUpdate('temperature', parseFloat(e.target.value))}
                                className={`w-16 px-2 py-1 border rounded text-xs ${isDarkMode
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
                        <div className="flex justify-between items-center mb-2">
                            <label className={`text-sm ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                最大Token
                            </label>
                            <input
                                type="number"
                                min="1"
                                max={selectedModel.maxTokens}
                                value={modelParams.maxTokens}
                                onChange={(e) => onParamUpdate('maxTokens', parseInt(e.target.value))}
                                className={`w-20 px-2 py-1 border rounded text-xs ${isDarkMode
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
                        <div className="flex justify-between items-center mb-2">
                            <label className={`text-sm ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                Top P
                            </label>
                            <input
                                type="number"
                                min="0"
                                max="1"
                                step="0.1"
                                value={modelParams.topP}
                                onChange={(e) => onParamUpdate('topP', parseFloat(e.target.value))}
                                className={`w-16 px-2 py-1 border rounded text-xs ${isDarkMode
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
                        <div className="flex justify-between items-center mb-2">
                            <label className={`text-sm ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                频率惩罚
                            </label>
                            <input
                                type="number"
                                min="-2"
                                max="2"
                                step="0.1"
                                value={modelParams.frequencyPenalty}
                                onChange={(e) => onParamUpdate('frequencyPenalty', parseFloat(e.target.value))}
                                className={`w-16 px-2 py-1 border rounded text-xs ${isDarkMode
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
                        <div className="flex justify-between items-center mb-2">
                            <label className={`text-sm ${isDarkMode ? 'text-white/80' : 'text-gray-700'}`}>
                                存在惩罚
                            </label>
                            <input
                                type="number"
                                min="-2"
                                max="2"
                                step="0.1"
                                value={modelParams.presencePenalty}
                                onChange={(e) => onParamUpdate('presencePenalty', parseFloat(e.target.value))}
                                className={`w-16 px-2 py-1 border rounded text-xs ${isDarkMode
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

    const parameterDescriptions = [
        {
            name: '温度 (Temperature)',
            range: '0.0 - 2.0',
            description: '控制回复的随机性和创造性。较低的值（如0.1）会产生更确定和一致的回复，较高的值（如1.5）会产生更有创造性和多样化的回复。',
            recommendation: '推荐值：0.7（平衡创造性和一致性）'
        },
        {
            name: '最大Token',
            range: '1 - 4096',
            description: '限制AI回复的最大长度。1个Token大约等于0.75个英文单词或1个中文字符。较高的值允许更长的回复，但会消耗更多资源。',
            recommendation: '推荐值：2048（适合大多数对话）'
        },
        {
            name: 'Top P',
            range: '0.0 - 1.0',
            description: '核采样参数，控制AI从多少个最可能的词汇中选择。较低的值会使回复更集中和一致，较高的值会增加词汇的多样性。',
            recommendation: '推荐值：1.0（使用全部词汇表）'
        },
        {
            name: '频率惩罚 (Frequency Penalty)',
            range: '-2.0 - 2.0',
            description: '减少重复词汇的使用。正值会惩罚已经出现过的词汇，使回复更加多样化；负值则相反。',
            recommendation: '推荐值：0.0（无惩罚）'
        },
        {
            name: '存在惩罚 (Presence Penalty)',
            range: '-2.0 - 2.0',
            description: '鼓励AI讨论新话题。正值会惩罚已经提到过的主题，促使AI探索新的话题；负值则相反。',
            recommendation: '推荐值：0.0（无惩罚）'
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
                            参数说明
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
                <div className="p-4 space-y-4 max-h-[500px] overflow-y-auto">
                    {parameterDescriptions.map((param, index) => (
                        <div key={index} className={`p-3 rounded-lg border ${isDarkMode
                            ? 'bg-white/5 border-white/10'
                            : 'bg-gray-50 border-gray-200'
                            }`}>
                            <div className="flex items-center justify-between mb-2">
                                <h4 className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                    {param.name}
                                </h4>
                                <span className={`text-xs px-2 py-1 rounded ${isDarkMode
                                    ? 'bg-blue-500/20 text-blue-400'
                                    : 'bg-blue-100 text-blue-600'
                                    }`}>
                                    {param.range}
                                </span>
                            </div>
                            <p className={`text-xs mb-2 leading-relaxed ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>
                                {param.description}
                            </p>
                            <div className={`text-xs p-2 rounded ${isDarkMode
                                ? 'bg-green-500/10 text-green-400'
                                : 'bg-green-50 text-green-600'
                                }`}>
                                💡 {param.recommendation}
                            </div>
                        </div>
                    ))}

                    {/* 底部提示 */}
                    <div className={`p-3 rounded-lg ${isDarkMode
                        ? 'bg-yellow-500/10 border border-yellow-400/20'
                        : 'bg-yellow-50 border border-yellow-200'
                        }`}>
                        <p className={`text-xs ${isDarkMode ? 'text-yellow-300' : 'text-yellow-700'}`}>
                            <strong>提示：</strong> 调整这些参数可以显著影响AI的回复风格。建议先使用默认值，然后根据需要逐步调整。
                        </p>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    )
}

/**
 * 模型卡片模板组件
 * 为所有AI模型提供统一的卡片模板，包含四个标准功能：清空对话、提示词设置、参数设置、删除模型
 */
function ModelCard({
    model,
    isDarkMode,
    isSelected,
    onClearMessages,
    onOpenPromptSettings,
    onOpenSettings,
    onSelect,
    onDelete
}: {
    model: AIModel
    isDarkMode: boolean
    isSelected: boolean
    onClearMessages: () => void
    onOpenPromptSettings: () => void
    onOpenSettings: () => void
    onSelect: () => void
    onDelete?: () => void
}) {
    return (
        <div 
            className={`p-3 rounded-lg border cursor-pointer transition-colors ${isSelected 
                ? isDarkMode
                    ? 'border-blue-400/50 bg-blue-500/10'
                    : 'border-blue-500 bg-blue-50'
                : isDarkMode
                    ? 'border-white/10 hover:border-white/20 hover:bg-white/5'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
            onClick={onSelect}
        >
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {model.displayName || model.name}
                    </div>
                    <div className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                        {model.provider}
                    </div>
                    <div className={`text-xs mt-1 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                        {model.description}
                    </div>
                    {/* 显示API密钥状态 */}
                    {model.apiKey && (
                        <div className={`text-xs mt-1 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>
                            ✓ 已配置API密钥
                        </div>
                    )}
                </div>
                <div className="flex flex-col items-end space-y-1 ml-2">
                    {/* 第一行：清空对话和提示词设置 */}
                    <div className="flex items-center space-x-1">
                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                onClearMessages()
                            }}
                            className={`p-1.5 rounded-lg transition-colors ${isDarkMode
                                ? 'hover:bg-white/10 text-white/70'
                                : 'hover:bg-gray-200 text-gray-600'
                                }`}
                            title="清空对话"
                        >
                            <RotateCcw size={14} />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                onOpenPromptSettings()
                            }}
                            className={`p-1.5 rounded-lg transition-colors ${isDarkMode
                                ? 'hover:bg-white/10 text-white/70'
                                : 'hover:bg-gray-200 text-gray-600'
                                }`}
                            title="提示词设置"
                        >
                            <MessageSquare size={14} />
                        </button>
                    </div>
                    {/* 第二行：参数设置和删除按钮 */}
                    <div className="flex items-center space-x-1">
                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                onOpenSettings()
                            }}
                            className={`p-1.5 rounded-lg transition-colors ${isDarkMode
                                ? 'hover:bg-white/10 text-white/70'
                                : 'hover:bg-gray-200 text-gray-600'
                                }`}
                            title="参数设置"
                        >
                            <Settings size={14} />
                        </button>
                        {/* 删除按钮 - 仅对自定义模型显示 */}
                        {onDelete && model.id.startsWith('custom-') && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation()
                                    if (confirm('确定要删除这个自定义模型吗？')) {
                                        onDelete()
                                    }
                                }}
                                className={`p-1.5 rounded-lg transition-colors ${isDarkMode
                                    ? 'hover:bg-red-500/20 text-red-400'
                                    : 'hover:bg-red-100 text-red-600'
                                    }`}
                                title="删除模型"
                            >
                                <Trash2 size={14} />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

/**
 * AI设置面板组件
 * 提供模型管理和设置功能
 */
export default function AISettingsPanel({
    selectedModel,
    modelParams,
    isDarkMode,
    chatSessions,
    availableModels,
    onParamUpdate,
    onClearMessages,
    onOpenPromptSettings,
    onCloseSidebar,
    onLoadChatSession,
    onPinChatSession,
    onRenameChatSession,
    onDeleteChatSession,
    onAddCustomModel,
    onSelectModel,
    onDeleteCustomModel
}: AISettingsPanelProps) {
    const [showParameterSettings, setShowParameterSettings] = useState(false)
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
                                ) : (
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
                                {/* 当前选中的模型 */}
                                <ModelCard
                                    model={selectedModel}
                                    isDarkMode={isDarkMode}
                                    isSelected={true}
                                    onClearMessages={onClearMessages}
                                    onOpenPromptSettings={onOpenPromptSettings}
                                    onOpenSettings={() => setShowParameterSettings(true)}
                                    onSelect={() => onSelectModel(selectedModel)}
                                    {...(selectedModel.id.startsWith('custom-') && { onDelete: () => onDeleteCustomModel(selectedModel.id) })}
                                />
                                
                                {/* 其他可用模型 */}
                                {availableModels.filter(model => model.id !== selectedModel.id).map((model) => (
                                    <ModelCard
                                        key={model.id}
                                        model={model}
                                        isDarkMode={isDarkMode}
                                        isSelected={false}
                                        onClearMessages={onClearMessages}
                                        onOpenPromptSettings={onOpenPromptSettings}
                                        onOpenSettings={() => setShowParameterSettings(true)}
                                        onSelect={() => onSelectModel(model)}
                                        {...(model.id.startsWith('custom-') && { onDelete: () => onDeleteCustomModel(model.id) })}
                                    />
                                ))}
                                
                                {/* 添加自定义模型按钮 */}
                                <button
                                    onClick={onAddCustomModel}
                                    className={`w-full p-3 rounded-lg border-2 border-dashed transition-colors ${isDarkMode
                                        ? 'border-white/20 hover:border-white/40 hover:bg-white/5 text-white/70 hover:text-white'
                                        : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-600 hover:text-gray-900'
                                        }`}
                                >
                                    <div className="flex items-center justify-center space-x-2">
                                        <Plus size={16} />
                                        <span className="text-sm">添加自定义模型</span>
                                    </div>
                                </button>
                            </div>
                        )}
                    </div>

                    {/* 未来可以在这里添加更多模型 */}
                    {/* 
                    <div className="mb-6">
                        <h4 className={`font-medium mb-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            可用模型
                        </h4>
                        <div className="space-y-3">
                            {availableModels.map((model, index) => (
                                <ModelCard
                                    key={index}
                                    model={model}
                                    isDarkMode={isDarkMode}
                                    onClearMessages={() => handleClearMessages(model)}
                                    onExportChat={() => handleExportChat(model)}
                                    onOpenPromptSettings={() => handleOpenPromptSettings(model)}
                                    onOpenSettings={() => handleOpenSettings(model)}
                                />
                            ))}
                        </div>
                    </div>
                    */}
                </div>

                {/* 参数设置弹窗 */}
                <AnimatePresence>
                    {showParameterSettings && (
                        <ParameterSettingsModal
                            selectedModel={selectedModel}
                            modelParams={modelParams}
                            isDarkMode={isDarkMode}
                            onParamUpdate={onParamUpdate}
                            onClose={() => setShowParameterSettings(false)}
                            onShowHelp={() => setShowGlobalHelp(true)}
                        />
                    )}
                </AnimatePresence>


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