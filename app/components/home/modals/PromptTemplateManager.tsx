'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit, Trash2, Save, X, Copy, Check } from 'lucide-react'
import { PromptTemplate } from '../../../types/aiChat'
import { logger } from '@/app/utils/logger'

interface PromptTemplateManagerProps {
    templates: PromptTemplate[]
    selectedTemplate: PromptTemplate
    isDarkMode: boolean
    onSelectTemplate: (template: PromptTemplate) => void
    onAddTemplate: (template: Omit<PromptTemplate, 'id' | 'createdAt' | 'updatedAt'>) => void
    onUpdateTemplate: (id: string, updates: Partial<Omit<PromptTemplate, 'id' | 'createdAt' | 'isDefault'>>) => void
    onDeleteTemplate: (id: string) => void
}

/**
 * 提示词模板管理组件
 * 提供模板的查看、添加、编辑、删除功能
 */
export default function PromptTemplateManager({
    templates,
    selectedTemplate,
    isDarkMode,
    onSelectTemplate,
    onAddTemplate,
    onUpdateTemplate,
    onDeleteTemplate
}: PromptTemplateManagerProps) {
    const [isAddingTemplate, setIsAddingTemplate] = useState(false)
    const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null)
    const [copiedTemplateId, setCopiedTemplateId] = useState<string | null>(null)

    // 新模板表单状态
    const [newTemplate, setNewTemplate] = useState({
        name: '',
        content: '',
        description: ''
    })

    // 编辑模板状态
    const [editTemplate, setEditTemplate] = useState({
        name: '',
        content: '',
        description: ''
    })

    // 处理添加模板
    const handleAddTemplate = () => {
        if (!newTemplate.name.trim() || !newTemplate.content.trim()) {
            return
        }

        onAddTemplate({
            name: newTemplate.name.trim(),
            content: newTemplate.content.trim(),
            description: newTemplate.description.trim()
        })

        // 重置表单
        setNewTemplate({ name: '', content: '', description: '' })
        setIsAddingTemplate(false)
    }

    // 开始编辑模板
    const startEditTemplate = (template: PromptTemplate) => {
        setEditTemplate({
            name: template.name,
            content: template.content,
            description: template.description || ''
        })
        setEditingTemplateId(template.id)
    }

    // 保存编辑的模板
    const saveEditTemplate = () => {
        if (!editTemplate.name.trim() || !editTemplate.content.trim() || !editingTemplateId) {
            return
        }

        onUpdateTemplate(editingTemplateId, {
            name: editTemplate.name.trim(),
            content: editTemplate.content.trim(),
            description: editTemplate.description.trim()
        })

        setEditingTemplateId(null)
        setEditTemplate({ name: '', content: '', description: '' })
    }

    // 取消编辑
    const cancelEdit = () => {
        setEditingTemplateId(null)
        setEditTemplate({ name: '', content: '', description: '' })
    }

    // 复制模板内容
    const copyTemplateContent = async (template: PromptTemplate) => {
        try {
            await navigator.clipboard.writeText(template.content)
            setCopiedTemplateId(template.id)
            setTimeout(() => setCopiedTemplateId(null), 2000)
        } catch (error) {
            logger.error('复制失败:', error)
        }
    }

    return (
        <div className="h-full flex flex-col">
            {/* 头部 */}
            <div className="flex items-center justify-between p-4 border-b border-white/10">
                <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    提示词模板管理
                </h3>
                <button
                    onClick={() => setIsAddingTemplate(true)}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${isDarkMode
                        ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'
                        : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                        }`}
                >
                    <Plus size={16} />
                    <span>添加模板</span>
                </button>
            </div>

            {/* 模板列表 */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <AnimatePresence>
                    {/* 添加模板表单 */}
                    {isAddingTemplate && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className={`p-4 rounded-lg border ${isDarkMode
                                ? 'bg-white/5 border-white/10'
                                : 'bg-gray-50 border-gray-200'
                                }`}
                        >
                            <div className="space-y-3">
                                <input
                                    type="text"
                                    placeholder="模板名称"
                                    value={newTemplate.name}
                                    onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                                    className={`w-full px-3 py-2 rounded-lg border text-sm ${isDarkMode
                                        ? 'bg-white/10 border-white/20 text-white placeholder-white/50'
                                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                        }`}
                                />
                                <input
                                    type="text"
                                    placeholder="模板描述（可选）"
                                    value={newTemplate.description}
                                    onChange={(e) => setNewTemplate(prev => ({ ...prev, description: e.target.value }))}
                                    className={`w-full px-3 py-2 rounded-lg border text-sm ${isDarkMode
                                        ? 'bg-white/10 border-white/20 text-white placeholder-white/50'
                                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                        }`}
                                />
                                <textarea
                                    placeholder="系统提示词内容"
                                    value={newTemplate.content}
                                    onChange={(e) => setNewTemplate(prev => ({ ...prev, content: e.target.value }))}
                                    rows={4}
                                    className={`w-full px-3 py-2 rounded-lg border text-sm resize-none ${isDarkMode
                                        ? 'bg-white/10 border-white/20 text-white placeholder-white/50'
                                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                        }`}
                                />
                                <div className="flex items-center space-x-2">
                                    <button
                                        onClick={handleAddTemplate}
                                        disabled={!newTemplate.name.trim() || !newTemplate.content.trim()}
                                        className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${!newTemplate.name.trim() || !newTemplate.content.trim()
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            : isDarkMode
                                                ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                                                : 'bg-green-100 text-green-600 hover:bg-green-200'
                                            }`}
                                    >
                                        <Save size={14} />
                                        <span>保存</span>
                                    </button>
                                    <button
                                        onClick={() => {
                                            setIsAddingTemplate(false)
                                            setNewTemplate({ name: '', content: '', description: '' })
                                        }}
                                        className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${isDarkMode
                                            ? 'bg-white/10 text-white/70 hover:bg-white/20'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                    >
                                        <X size={14} />
                                        <span>取消</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* 模板列表 */}
                    {templates.map((template) => (
                        <motion.div
                            key={template.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`p-4 rounded-lg border cursor-pointer transition-all ${selectedTemplate.id === template.id
                                ? isDarkMode
                                    ? 'border-blue-400/50 bg-blue-500/10'
                                    : 'border-blue-500 bg-blue-50'
                                : isDarkMode
                                    ? 'border-white/10 bg-white/5 hover:bg-white/10'
                                    : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                                }`}
                            onClick={() => editingTemplateId !== template.id && onSelectTemplate(template)}
                        >
                            {editingTemplateId === template.id ? (
                                // 编辑模式
                                <div className="space-y-3" onClick={(e) => e.stopPropagation()}>
                                    <input
                                        type="text"
                                        value={editTemplate.name}
                                        onChange={(e) => setEditTemplate(prev => ({ ...prev, name: e.target.value }))}
                                        className={`w-full px-3 py-2 rounded-lg border text-sm ${isDarkMode
                                            ? 'bg-white/10 border-white/20 text-white'
                                            : 'bg-white border-gray-300 text-gray-900'
                                            }`}
                                    />
                                    <input
                                        type="text"
                                        value={editTemplate.description}
                                        onChange={(e) => setEditTemplate(prev => ({ ...prev, description: e.target.value }))}
                                        placeholder="描述（可选）"
                                        className={`w-full px-3 py-2 rounded-lg border text-sm ${isDarkMode
                                            ? 'bg-white/10 border-white/20 text-white placeholder-white/50'
                                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                            }`}
                                    />
                                    <textarea
                                        value={editTemplate.content}
                                        onChange={(e) => setEditTemplate(prev => ({ ...prev, content: e.target.value }))}
                                        rows={4}
                                        className={`w-full px-3 py-2 rounded-lg border text-sm resize-none ${isDarkMode
                                            ? 'bg-white/10 border-white/20 text-white'
                                            : 'bg-white border-gray-300 text-gray-900'
                                            }`}
                                    />
                                    <div className="flex items-center space-x-2">
                                        <button
                                            onClick={saveEditTemplate}
                                            disabled={!editTemplate.name.trim() || !editTemplate.content.trim()}
                                            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${!editTemplate.name.trim() || !editTemplate.content.trim()
                                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                : isDarkMode
                                                    ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                                                    : 'bg-green-100 text-green-600 hover:bg-green-200'
                                                }`}
                                        >
                                            <Save size={14} />
                                            <span>保存</span>
                                        </button>
                                        <button
                                            onClick={cancelEdit}
                                            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${isDarkMode
                                                ? 'bg-white/10 text-white/70 hover:bg-white/20'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                }`}
                                        >
                                            <X size={14} />
                                            <span>取消</span>
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                // 显示模式
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <div>
                                            <div className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                {template.name}
                                                {template.isDefault && (
                                                    <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${isDarkMode
                                                        ? 'bg-blue-500/20 text-blue-400'
                                                        : 'bg-blue-100 text-blue-600'
                                                        }`}>
                                                        默认
                                                    </span>
                                                )}
                                            </div>
                                            {template.description && (
                                                <div className={`text-sm mt-1 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                                                    {template.description}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center space-x-1">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    copyTemplateContent(template)
                                                }}
                                                className={`p-1.5 rounded transition-colors ${isDarkMode
                                                    ? 'hover:bg-white/10 text-white/70'
                                                    : 'hover:bg-gray-200 text-gray-600'
                                                    }`}
                                                title="复制内容"
                                            >
                                                {copiedTemplateId === template.id ? (
                                                    <Check size={14} className="text-green-500" />
                                                ) : (
                                                    <Copy size={14} />
                                                )}
                                            </button>
                                            {!template.isDefault && (
                                                <>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            startEditTemplate(template)
                                                        }}
                                                        className={`p-1.5 rounded transition-colors ${isDarkMode
                                                            ? 'hover:bg-white/10 text-white/70'
                                                            : 'hover:bg-gray-200 text-gray-600'
                                                            }`}
                                                        title="编辑模板"
                                                    >
                                                        <Edit size={14} />
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            onDeleteTemplate(template.id)
                                                        }}
                                                        className="p-1.5 rounded transition-colors text-red-400 hover:bg-red-500/20"
                                                        title="删除模板"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <div className={`text-sm p-3 rounded-lg ${isDarkMode
                                        ? 'bg-white/5 text-white/80'
                                        : 'bg-gray-100 text-gray-700'
                                        }`}>
                                        <div className="line-clamp-3">
                                            {template.content}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    )
} 