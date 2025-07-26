'use client'

import { PROJECT_STATUS_CONFIG } from '../data/constants'

interface ProjectStatusBadgeProps {
    /** 状态ID */
    statusId?: string
    /** 是否显示描述 */
    showDescription?: boolean
    /** 自定义样式类名 */
    className?: string
}

/**
 * 项目状态徽章组件
 * 用于显示项目的当前状态
 */
export default function ProjectStatusBadge({
    statusId = 'active',
    showDescription = false,
    className = ''
}: ProjectStatusBadgeProps) {
    // 获取状态配置，如果不存在则使用默认状态
    const statusConfig = PROJECT_STATUS_CONFIG[statusId] || PROJECT_STATUS_CONFIG.active

    return (
        <div className={`inline-flex items-center ${className}`}>
            <span
                className={`inline-block px-2 py-1 text-xs rounded-full ${statusConfig.bgColor} ${statusConfig.color}`}
                title={showDescription ? statusConfig.description : undefined}
            >
                {statusConfig.label}
            </span>
            {showDescription && (
                <span className="text-xs text-gray-500 ml-2">
                    {statusConfig.description}
                </span>
            )}
        </div>
    )
} 