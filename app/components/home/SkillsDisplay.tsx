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
        { name: 'Terminal', icon: 'terminal.svg', url: 'https://en.wikipedia.org/wiki/Terminal_emulator', bgColor: 'bg-neutral-50/20' },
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
        <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.0 }}
        >
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                ⚡ skills
            </h2>
            <div className="bg-black/20 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                <div className="grid grid-cols-10 gap-4">
                    {skills.map((skill, index) => (
                        <motion.div
                            key={index}
                            className={`w-12 h-12 ${skill.bgColor} rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group`}
                            whileHover={{ scale: 1.1 }}
                            title={`点击访问 ${skill.name} 官网`}
                            onClick={() => handleSkillClick(skill.url)}
                        >
                            <Image
                                src={`${basePath}/image/svg/${skill.icon}`}
                                alt={skill.name}
                                width={32}
                                height={32}
                                className="w-8 h-8 group-hover:scale-110 transition-transform"
                                unoptimized
                            />
                        </motion.div>
                    ))}
                </div>
            </div>
        </motion.div>
    )
} 