import { motion } from 'framer-motion'
import Image from 'next/image'

interface SkillsDisplayProps {
    basePath?: string
}

/**
 * 技能图标配置接口
 */
interface SkillConfig {
    name: string
    icon: string
    url: string
    bgColor: string
}

/**
 * 技能图标展示组件
 * 显示各种技术栈图标网格
 */
export default function SkillsDisplay({ basePath = '' }: SkillsDisplayProps) {
    /**
     * 技能图标配置数组
     * 包含每个技能的名称、图标路径、官方网址和背景颜色
     */
    const skills: SkillConfig[] = [
        { name: 'SpringBoot', icon: 'springboot.svg', url: 'https://spring.io/projects/spring-boot', bgColor: 'bg-green-500/20' },
        { name: 'Docker', icon: 'Docker.svg', url: 'https://www.docker.com/', bgColor: 'bg-sky-600/20' },
        { name: 'IntelliJ IDEA', icon: 'Idea.svg', url: 'https://www.jetbrains.com/idea/', bgColor: 'bg-indigo-500/20' },
        { name: 'Java', icon: 'java.svg', url: 'https://www.oracle.com/java/', bgColor: 'bg-stone-300/20' },
        { name: 'Linux', icon: 'linux.svg', url: 'https://www.linux.org/', bgColor: 'bg-amber-400/20' },
        { name: 'MySQL', icon: 'mysql.svg', url: 'https://www.mysql.com/', bgColor: 'bg-blue-500/20' },
        { name: 'Ollama', icon: 'ollama.svg', url: 'https://ollama.com/', bgColor: 'bg-slate-50/20' },
        { name: 'Python', icon: 'Python.svg', url: 'https://www.python.org/', bgColor: 'bg-blue-500/20' },
        { name: 'PyTorch', icon: 'Pytorch.svg', url: 'https://pytorch.org/', bgColor: 'bg-red-500/20' },
        { name: 'TensorFlow', icon: 'TensorFlow.svg', url: 'https://www.tensorflow.org/', bgColor: 'bg-green-500/20' },
        { name: 'LeetCode', icon: 'leetcode.svg', url: 'https://leetcode.com/', bgColor: 'bg-neutral-50/20' },
        { name: 'VSCode', icon: 'vscode.svg', url: 'https://code.visualstudio.com/', bgColor: 'bg-blue-400/20' },
        { name: 'TypeScript', icon: 'ts.svg', url: 'https://www.typescriptlang.org/', bgColor: 'bg-cyan-300/20' },
        { name: 'React', icon: 'React.svg', url: 'https://react.dev/', bgColor: 'bg-cyan-400/20' },
        { name: 'Git', icon: 'git.svg', url: 'https://git-scm.com/', bgColor: 'bg-orange-500/20' },
        { name: 'GitHub', icon: 'github.svg', url: 'https://github.com/', bgColor: 'bg-slate-500/20' },
        { name: 'JavaScript', icon: 'javascript.svg', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', bgColor: 'bg-yellow-400/20' },
        { name: 'Vue', icon: 'vue.svg', url: 'https://vuejs.org/', bgColor: 'bg-emerald-400/20' },
        { name: 'Node.js', icon: 'node.svg', url: 'https://nodejs.org/', bgColor: 'bg-green-400/20' },
        { name: 'Redis', icon: 'redis.svg', url: 'https://redis.io/', bgColor: 'bg-red-600/20' }
    ]

    /**
     * 处理技能图标点击事件
     * 在新标签页中打开官方网址
     */
    const handleSkillClick = (url: string) => {
        window.open(url, '_blank', 'noopener,noreferrer')
    }
    return (
        <motion.section
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="space-y-4"
        >
            <h2 className="text-sm font-medium uppercase tracking-widest text-white/40">
                技术栈
            </h2>
            <div className="glass-soft p-4 sm:p-6">
                <div className="grid grid-cols-5 gap-3 sm:grid-cols-7 md:grid-cols-10 sm:gap-4">
                    {skills.map((skill) => (
                        <button
                            key={skill.name}
                            type="button"
                            className={`mx-auto flex h-11 w-11 sm:h-12 sm:w-12 ${skill.bgColor} items-center justify-center rounded-xl transition-transform duration-200 hover:scale-110 active:scale-95 group`}
                            title={`访问 ${skill.name} 官网`}
                            aria-label={`访问 ${skill.name} 官网`}
                            onClick={() => handleSkillClick(skill.url)}
                        >
                            <Image
                                src={`${basePath}/image/svg/${skill.icon}`}
                                alt={skill.name}
                                width={28}
                                height={28}
                                className="h-7 w-7 transition-transform group-hover:scale-110 sm:h-8 sm:w-8"
                                unoptimized
                            />
                        </button>
                    ))}
                </div>
            </div>
        </motion.section>
    )
} 