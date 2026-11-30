import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: '实验室 | River',
    description: '网页游戏、创意工具、算法演示、视觉效果与 AI 实验——自己动手做的小东西。',
}

export default function LabLayout({ children }: { children: React.ReactNode }) {
    return children
}
