import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: '项目 | River',
    description: '正在开发的 AI 与后端项目:智能法律助手、多模态文档问答、ClawChat、Qwen3-TTS。',
}

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
    return children
}
