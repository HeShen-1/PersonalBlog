import { BackgroundImage, BlurLevel, SocialLink, SiteConfig, ProjectConfig } from '../types/profile'
import { Github, Mail, Gift } from 'lucide-react'

/**
 * 项目状态配置
 */
export interface ProjectStatus {
    id: string
    label: string
    color: string
    bgColor: string
    description: string
}

/**
 * 项目状态列表
 */
export const PROJECT_STATUS_CONFIG: Record<string, ProjectStatus> = {
    active: {
        id: 'active',
        label: '活跃开发中',
        color: 'text-green-400',
        bgColor: 'bg-green-500/20',
        description: '正在积极开发和维护的项目'
    },
    maintained: {
        id: 'maintained',
        label: '维护中',
        color: 'text-blue-400',
        bgColor: 'bg-blue-500/20',
        description: '定期维护，偶尔更新的项目'
    },
    completed: {
        id: 'completed',
        label: '已完成',
        color: 'text-purple-400',
        bgColor: 'bg-purple-500/20',
        description: '开发已经完成的项目'
    },
    archived: {
        id: 'archived',
        label: '已归档',
        color: 'text-gray-400',
        bgColor: 'bg-gray-500/20',
        description: '不再维护的项目'
    },
    experimental: {
        id: 'experimental',
        label: '实验性',
        color: 'text-yellow-400',
        bgColor: 'bg-yellow-500/20',
        description: '实验性功能，可能不稳定'
    },
    planning: {
        id: 'planning',
        label: '规划中',
        color: 'text-orange-400',
        bgColor: 'bg-orange-500/20',
        description: '正在规划中的项目'
    }
}

/**
 * 技能建议列表
 * 用于技能标签的自动补全和推荐
 */
export const SKILL_SUGGESTIONS = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin',
    'React', 'Vue', 'Angular', 'Next.js', 'Nuxt.js', 'Svelte', 'HTML', 'CSS', 'Sass', 'Tailwind CSS', 'Bootstrap',
    'Node.js', 'Express', 'Spring Boot', 'Django', 'Flask', 'Laravel', 'ASP.NET', 'GraphQL', 'REST API',
    'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'SQLite', 'Oracle', 'SQL Server',
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Git', 'GitHub', 'GitLab', 'Jenkins', 'CI/CD',
    'React Native', 'Flutter', 'iOS', 'Android', 'Xamarin',
    'UI/UX', 'Figma', 'Photoshop', 'Illustrator', 'Sketch', 'Blender', '3D建模', 'After Effects',
    'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Data Science', 'AI', 'NLP', 'Computer Vision',
    'Linux', 'Windows', 'macOS', 'DevOps', 'Microservices', 'Blockchain', 'Web3', 'Gaming', '音乐', '摄影', '写作'
]

/**
 * 获取背景图片配置
 * 包含图片路径和显示标签
 */
export const getBackgroundImages = (basePath: string): BackgroundImage[] => [
    { name: `${basePath}/image/bg/dusk.webp`, label: '黄昏' },
    { name: `${basePath}/image/bg/night.webp`, label: '夜景' },
    { name: `${basePath}/image/bg/aurora.webp`, label: '极光1' },
    { name: `${basePath}/image/bg/afterglow.webp`, label: '余晖' },
    { name: `${basePath}/image/bg/seacompressed.webp`, label: '海景' },
    { name: `${basePath}/image/bg/lights.webp`, label: '极光2' },
    { name: `${basePath}/image/bg/aoyama-hara-not-old.webp`, label: '雪原' },
    { name: `${basePath}/image/bg/zengjiayan.webp`, label: '曾家岩' }
]

/**
 * 背景模糊等级配置
 * 提供不同程度的背景模糊效果
 */
export const BLUR_LEVELS: BlurLevel[] = [
    { level: 0, label: '无模糊', blur: 'backdrop-blur-none' },
    { level: 1, label: '轻微', blur: 'backdrop-blur-sm' },
    { level: 2, label: '适中', blur: 'backdrop-blur-md' },
    { level: 3, label: '强烈', blur: 'backdrop-blur-lg' }
]

/**
 * GitHub 用户名配置
 */
export const GITHUB_USERNAME = 'HeShen-1'

/**
 * 获取社交链接配置
 * 包含 GitHub、邮箱、赞赏码等链接
 */
export const getSocialLinks = (
    setShowEmailCard: (show: boolean) => void,
    setShowPraiseCode: (show: boolean) => void
): SocialLink[] => [
    { icon: Github, href: `https://github.com/${GITHUB_USERNAME}`, label: 'GitHub', type: 'link' },
    { icon: Mail, onClick: () => setShowEmailCard(true), label: 'Email', type: 'button' },
    { icon: Gift, onClick: () => setShowPraiseCode(true), label: '赞赏码', type: 'button' }
]

/**
 * 个人站点配置
 * 包含博客、实验室等站点链接
 */
export const SITE_CONFIGS: SiteConfig[] = [
    {
        title: '博客',
        subtitle: '记录技术日常',
        icon: '📝',
        color: 'bg-blue-500/20',
        href: '/blog'
    },
    {
        title: '实验室',
        subtitle: '收集有趣的作品',
        icon: '🔩',
        color: 'bg-pink-500/20',
        href: '/lab'
    }
]

/**
 * 项目展示配置
 * 包含个人项目的展示信息
 */
export const PROJECT_CONFIGS: ProjectConfig[] = [
    {
        title: '智能法律助手',
        subtitle: '基于 Spring AI + RAG + Agent 的法律合规智能审查系统。',
        icon: '⚖️',
        color: 'bg-green-500/20',
        href: 'https://github.com/HeShen-1/AI-Powered-LegalComplianceAssistant',
        status: 'active'
    },
    {
        title: '多模态文档问答',
        subtitle: '支持文档上传、检索增强与引用回答的多模态 DocQA 系统。',
        icon: '📄',
        color: 'bg-blue-500/20',
        href: 'https://github.com/HeShen-1/multimodal-docqa',
        status: 'active'
    },
    {
        title: 'ClawChat',
        subtitle: '基于 OpenClaw 的多渠道 AI Agent 基础设施，支持多模型接入与长期记忆。',
        icon: '🦀',
        color: 'bg-fuchsia-500/20',
        href: 'https://github.com/HeShen-1/ClawChat',
        status: 'active'
    },
    {
        title: 'Qwen3 TTS Web 应用',
        subtitle: '集成语音上传、转写校对与音色克隆生成的 Qwen3-TTS Web 应用。',
        icon: '🎙️',
        color: 'bg-cyan-500/20',
        href: 'https://github.com/HeShen-1/Qwen3-TTS-Web-Application',
        status: 'active'
    },
    {
        title: '栅格地图编辑器',
        subtitle: '基于栅格地图的寻路算法可视化仿真平台',
        icon: '🗺️',
        color: 'bg-blue-500/20',
        href: 'https://github.com/HeShen-1/GridMapEditor',
        status: 'active'
    },
    {
        title: 'AI工具',
        subtitle: '基于 Streamlit 和 LangChain 构建的 AI 工具集合。',
        icon: '🤖',
        color: 'bg-pink-500/20',
        href: 'https://github.com/HeShen-1/LangChain',
        demoUrl: 'https://xiweibing-bot.streamlit.app/',
        status: 'maintained'
    },
    {
        title: 'The Tech Ledger',
        subtitle: '技术账本 — 记录与追踪技术学习、工具链与实践的知识管理平台。',
        icon: '📒',
        color: 'bg-emerald-500/20',
        href: 'https://github.com/HeShen-1/The-Tech-Ledger',
        demoUrl: 'https://the-tech-ledger.vercel.app/',
        status: 'active'
    },
    {
        title: '多智能体科研助手',
        subtitle: '基于 CrewAI 的多智能体系统，用于自动化生成结构化研究报告。',
        icon: '🔬',
        color: 'bg-purple-500/20',
        href: 'https://github.com/HeShen-1/Multi-agent-scientific-research-assistant',
        status: 'maintained'
    },
    {
        title: '矿井水颜色检测',
        subtitle: '基于计算机视觉的矿井水质颜色检测系统。',
        icon: '🧪',
        color: 'bg-cyan-500/20',
        href: 'https://github.com/HeShen-1/ColorDetectionOfMineWater',
        status: 'completed'
    }
]

/**
 * 默认个人信息配置
 */
export const getDefaultProfile = (basePath: string) => ({
    name: 'River',
    title: 'Carpe Diem.',
    location: 'China',
    bio: '月下人独立。来去去，不见归鸿影。',
    skills: ['DL', 'blue', '全栈', 'linux', '音乐'],
    avatar: `${basePath}/image/pic-256.webp`
})

/**
 * 默认时间线数据
 */
export const DEFAULT_TIMELINE = [
    { event: '敬请期待', date: '2026.7' },
    { event: '重庆理工大学', date: '2022.9-2026.6' }
]

/**
 * 月份名称常量
 */
export const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
]

/**
 * 星期缩写常量
 */
export const WEEK_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
