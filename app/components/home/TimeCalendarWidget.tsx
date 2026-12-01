'use client'

import TimeDisplay from './TimeDisplay'

/**
 * 时间挂件容器(右上角浮动)。
 * 只保留时钟,不再有卡片外框与折叠状态。
 */
export default function TimeCalendarWidget() {
    return (
        <div className="fixed right-4 top-[4.75rem] z-40 sm:right-6 sm:top-24">
            <TimeDisplay />
        </div>
    )
}
