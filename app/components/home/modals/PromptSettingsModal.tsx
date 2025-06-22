import { useState } from 'react'
import { MessageSquare, Save, Library } from 'lucide-react'
import { PromptTemplate } from '../../../types/aiChat'
import PromptTemplateManager from './PromptTemplateManager'

interface PromptSettingsModalProps {
    isDarkMode: boolean
    systemPrompt: string
    promptTemplates: PromptTemplate[]
    selectedPromptTemplate: PromptTemplate
    onClose: () => void
    onSystemPromptChange: (prompt: string) => void
    onSelectPromptTemplate: (template: PromptTemplate) => void
    onAddPromptTemplate: (template: Omit<PromptTemplate, 'id' | 'createdAt' | 'updatedAt'>) => void
    onUpdatePromptTemplate: (id: string, updates: Partial<Omit<PromptTemplate, 'id' | 'createdAt' | 'isDefault'>>) => void
    onDeletePromptTemplate: (id: string) => void
}

/**
 * 提示词设置弹窗组件
 */
export default function PromptSettingsModal({
    isDarkMode,
    systemPrompt,
    promptTemplates,
    selectedPromptTemplate,
    onClose,
    onSystemPromptChange,
    onSelectPromptTemplate,
    onAddPromptTemplate,
    onUpdatePromptTemplate,
    onDeletePromptTemplate
}: PromptSettingsModalProps) {
    const [activeTab, setActiveTab] = useState<'editor' | 'templates'>('editor')

    return (
        <div
            className={`rounded-2xl border w-full max-w-4xl h-[80vh] flex flex-col ${isDarkMode
                ? 'bg-black/60 backdrop-blur-md border-white/20'
                : 'bg-white/90 backdrop-blur-md border-gray-200'
                }`}
        >
            {/* 头部和标签页 */}
            <div className={`flex items-center justify-between p-6 border-b ${isDarkMode ? 'border-white/10' : 'border-gray-200'}`}>
                <h4 className={`font-medium flex items-center ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    <MessageSquare size={18} className="mr-2" />
                    系统提示词设置
                </h4>

                <div className="flex items-center space-x-1">
                    <button
                        onClick={() => setActiveTab('editor')}
                        className={`px-4 py-2 rounded-lg text-sm transition-colors ${activeTab === 'editor'
                            ? isDarkMode
                                ? 'bg-blue-500/20 text-blue-400'
                                : 'bg-blue-100 text-blue-600'
                            : isDarkMode
                                ? 'text-white/70 hover:bg-white/10'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        <MessageSquare size={16} className="mr-1 inline" />
                        编辑器
                    </button>
                    <button
                        onClick={() => setActiveTab('templates')}
                        className={`px-4 py-2 rounded-lg text-sm transition-colors ${activeTab === 'templates'
                            ? isDarkMode
                                ? 'bg-blue-500/20 text-blue-400'
                                : 'bg-blue-100 text-blue-600'
                            : isDarkMode
                                ? 'text-white/70 hover:bg-white/10'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        <Library size={16} className="mr-1 inline" />
                        模板管理
                    </button>
                </div>
            </div>

            {/* 内容区域 */}
            <div className="flex-1 overflow-hidden">
                {activeTab === 'editor' ? (
                    <div className="p-6 h-full flex flex-col">
                        <div className="flex-1 space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className={`text-sm ${isDarkMode ? 'text-white/70' : 'text-gray-700'}`}>
                                        当前选中模板: {selectedPromptTemplate.name}
                                    </label>
                                    <div className="text-xs space-x-2">
                                        <button
                                            onClick={() => onSystemPromptChange(selectedPromptTemplate.content)}
                                            className={`px-2 py-1 rounded transition-colors ${isDarkMode
                                                ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'
                                                : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                                                }`}
                                        >
                                            应用模板
                                        </button>
                                    </div>
                                </div>
                                <p className={`text-xs mb-3 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                                    系统提示词将告诉AI如何回应您的问题。您可以自定义AI的角色、回复风格、专业领域等。
                                </p>
                                <textarea
                                    value={systemPrompt}
                                    onChange={(e) => onSystemPromptChange(e.target.value)}
                                    placeholder="输入系统提示词..."
                                    className={`w-full p-4 border rounded-lg resize-none focus:outline-none focus:border-blue-400 ${isDarkMode
                                        ? 'bg-white/10 border-white/20 text-white placeholder-white/50'
                                        : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                                        }`}
                                    rows={12}
                                />
                            </div>
                        </div>

                        <div className="flex space-x-3 mt-6">
                            <button
                                onClick={onClose}
                                className={`flex-1 py-2 rounded-lg transition-colors flex items-center justify-center ${isDarkMode
                                    ? 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-400'
                                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                                    }`}
                            >
                                <Save size={16} className="mr-2" />
                                保存设置
                            </button>
                            <button
                                onClick={() => {
                                    const defaultTemplate = promptTemplates.find(t => t.id === 'default')
                                    if (defaultTemplate) {
                                        onSelectPromptTemplate(defaultTemplate)
                                        onSystemPromptChange(defaultTemplate.content)
                                    }
                                }}
                                className={`flex-1 py-2 rounded-lg transition-colors ${isDarkMode
                                    ? 'bg-white/10 hover:bg-white/20 text-white'
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                                    }`}
                            >
                                重置默认
                            </button>
                        </div>
                    </div>
                ) : (
                    <PromptTemplateManager
                        templates={promptTemplates}
                        selectedTemplate={selectedPromptTemplate}
                        isDarkMode={isDarkMode}
                        onSelectTemplate={onSelectPromptTemplate}
                        onAddTemplate={onAddPromptTemplate}
                        onUpdateTemplate={onUpdatePromptTemplate}
                        onDeleteTemplate={onDeletePromptTemplate}
                    />
                )}
            </div>
        </div>
    )
} 