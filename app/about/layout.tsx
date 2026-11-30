import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: '关于 | River',
    description: 'River 的个人资料:技术栈、经历与联系方式。',
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
    return children
}
