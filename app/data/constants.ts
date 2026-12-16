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
 *
 * 选型原则:
 * - 大块柔和的形状,避免细碎纹理
 * - 主色收敛到一两种,且标题区(上半屏)不能过亮,否则白字一定糊
 *
 * 现在这四张都是实拍风景(来自 Wikimedia Commons,许可见 credits/backgrounds.md),
 * 用与之前同一套指标量过(标题区亮度 / 卡片区亮度 / 纹理):
 *   aurora-svolvaer  hero 10  card 50  纹理 19.8
 *   aurora-idaho     hero 33  card 48  纹理 16.3
 *   matterhorn-moon  hero 29  card 105 纹理 20.6
 *   sunset-sea       hero 91  card 42  纹理 14.3
 * 之前那批是游戏截图(Forza 水印)和重复图,已移到 assets/originals/bg/。
 */
export const getBackgroundImages = (basePath: string): BackgroundImage[] => [
    { name: `${basePath}/image/bg/aurora-svolvaer.webp`, label: '极光小镇' },
    { name: `${basePath}/image/bg/aurora-idaho.webp`, label: '极光' },
    { name: `${basePath}/image/bg/matterhorn-moon.webp`, label: '月下雪峰' },
    { name: `${basePath}/image/bg/sunset-sea.webp`, label: '落日海面' }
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
 * GitHub 用户名与联系邮箱配置
 */
export const GITHUB_USERNAME = 'HeShen-1'
export const CONTACT_EMAIL = 'raugust910@gmail.com'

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
        subtitle: '原创复盘与技术记录',
        icon: '📝',
        color: 'bg-blue-500/20',
        href: '/blog'
    },
    {
        title: '前端每日视觉',
        subtitle: '在线交互与动效 Demo',
        icon: '🎨',
        color: 'bg-emerald-500/20',
        href: 'https://visual.riverkits.com'
    },
    {
        title: '实验室',
        subtitle: '网页游戏与创意工具',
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
        title: '法律合规助手',
        subtitle: '把合同审查、条款问答和报告生成串成一条流程,面向中小企业与律所。',
        icon: '⚖️',
        color: 'bg-green-500/20',
        href: 'https://github.com/HeShen-1/AI-Powered-LegalComplianceAssistant'
    },
    {
        title: 'minicode',
        subtitle: '用 Go 写的终端编程助手:在自己的仓库里读代码、修 bug、跑测试,也能顺着一次任务看清 agent 怎么用工具。',
        icon: '🧭',
        color: 'bg-sky-500/20',
        href: 'https://github.com/HeShen-1/minicode'
    },
    {
        title: 'braid',
        subtitle: '企业级 Agent 工作流编排:JSON DSL 定义 DAG、人在回路审批、全链路审计、工具权限隔离。',
        icon: '🧵',
        color: 'bg-indigo-500/20',
        href: 'https://github.com/HeShen-1/braid'
    },
    {
        title: 'The Tech Ledger',
        subtitle: 'AI 资讯聚合与追踪,把每天的技术动态整理成一份可检索的账本。',
        icon: '📒',
        color: 'bg-emerald-500/20',
        href: 'https://github.com/HeShen-1/The-Tech-Ledger',
        demoUrl: 'https://the-tech-ledger.vercel.app/'
    },
    {
        title: '点阵鲸鱼壁纸',
        subtitle: '1,750 个 WebGL2 粒子组成的动态壁纸,带指针涡流与明暗双主题。',
        icon: '🐋',
        color: 'bg-blue-500/20',
        href: 'https://github.com/HeShen-1/deepseek-whale-wallpaper'
    },
    {
        title: 'PG 数据工作台',
        subtitle: 'PostgreSQL 原生工作台:可视化筛选、同库 join、计算列、透视表与保存视图。',
        icon: '🗄️',
        color: 'bg-cyan-500/20',
        href: 'https://github.com/HeShen-1/dsh-pg-grid'
    },
    {
        title: '生物医学知识图谱',
        subtitle: '整合 UniProt、STRING、ChEMBL、Open Targets、PubMed 五个公开数据源的统一查询与可视化。',
        icon: '🧬',
        color: 'bg-teal-500/20',
        href: 'https://github.com/HeShen-1/Biomed-Knowledge-Graph'
    },
    {
        title: 'ClawChat',
        subtitle: '基于 OpenClaw 架构的多渠道 AI Agent 基础设施。',
        icon: '🦀',
        color: 'bg-fuchsia-500/20',
        href: 'https://github.com/HeShen-1/ClawChat'
    },
    {
        title: 'Qwen3 TTS 音色克隆',
        subtitle: '集成语音上传、转写校对与音色克隆生成的 Web 应用。',
        icon: '🎙️',
        color: 'bg-purple-500/20',
        href: 'https://github.com/HeShen-1/Qwen3-TTS-Web-Application'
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
