'use client'

import TimeDisplay from './TimeDisplay'

/**
 * 时间挂件容器(右上角浮动)。
 * 只保留时钟,不再有卡片外框与折叠状态。
 * 窄屏隐藏:手机上它会压在个人信息卡上,而状态栏本来就有时间。
 */
export default function TimeCalendarWidget() {
    return (
        <div className="fixed right-6 top-24 z-40 hidden sm:block">
            <TimeDisplay />
        </div>
    )
}
