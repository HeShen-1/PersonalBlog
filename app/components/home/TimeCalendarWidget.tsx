'use client'

import { useState } from 'react'
import TimeDisplay from './TimeDisplay'

/**
 * 时间挂件容器(右上角浮动)
 * 农历日历已移除,只保留时间/日期显示。
 */
export default function TimeCalendarWidget() {
    const [isExpanded, setIsExpanded] = useState(true)

    return (
        <div className="fixed top-24 right-6 z-40">
            <TimeDisplay
                isExpanded={isExpanded}
                onToggle={() => setIsExpanded(!isExpanded)}
            />
        </div>
    )
}
