import { motion } from 'framer-motion'

interface SkillsSectionProps {
    skills: string[]
}

/**
 * 技能标签展示组件
 * 显示技能标签列表，包含鼠标悬停动态效果
 */
export default function SkillsSection({ skills }: SkillsSectionProps) {
    /**
     * 技能标签颜色配置
     * 根据技能类型提供不同的主题色彩
     */
    const getSkillColor = (skill: string) => {
        const skillLower = skill.toLowerCase()

        // 编程语言类
        if (['javascript', 'js', 'typescript', 'ts', 'python', 'java', 'c++', 'go', 'rust'].includes(skillLower)) {
            return 'from-blue-500/30 to-cyan-500/30 hover:from-blue-500/50 hover:to-cyan-500/50'
        }
        // 前端框架类
        if (['react', 'vue', 'angular', 'next.js', 'nuxt.js', '前端', '全栈'].includes(skillLower)) {
            return 'from-green-500/30 to-emerald-500/30 hover:from-green-500/50 hover:to-emerald-500/50'
        }
        // 后端技术类
        if (['spring boot', 'django', 'flask', 'node.js', 'express', '后端'].includes(skillLower)) {
            return 'from-purple-500/30 to-violet-500/30 hover:from-purple-500/50 hover:to-violet-500/50'
        }
        // 数据库类
        if (['mysql', 'postgresql', 'mongodb', 'redis', '数据库'].includes(skillLower)) {
            return 'from-orange-500/30 to-red-500/30 hover:from-orange-500/50 hover:to-red-500/50'
        }
        // AI/ML类
        if (['ai', 'ml', 'dl', 'tensorflow', 'pytorch', 'machine learning', 'deep learning', '算法', '人工智能'].includes(skillLower)) {
            return 'from-pink-500/30 to-rose-500/30 hover:from-pink-500/50 hover:to-rose-500/50'
        }
        // 系统/工具类
        if (['linux', 'docker', 'kubernetes', 'git', 'devops', '运维'].includes(skillLower)) {
            return 'from-gray-500/30 to-slate-500/30 hover:from-gray-500/50 hover:to-slate-500/50'
        }
        // 兴趣爱好类
        if (['音乐', '摄影', '写作', '游戏', '旅行', '阅读'].includes(skillLower)) {
            return 'from-emerald-400/30 to-amber-500/30 hover:from-yellow-200/50 hover:to-amber-500/50'
        }
        // 特殊颜色处理
        if (skillLower === 'blue') {
            return 'from-sky-500/30 to-blue-600/30 hover:from-sky-500/50 hover:to-blue-600/50'
        }

        // 默认颜色
        return 'from-white/10 to-white/20 hover:from-white/20 hover:to-white/30'
    }

    /**
     * 获取技能图标
     * 根据技能类型返回对应的emoji图标
     */
    const getSkillIcon = (skill: string) => {
        const skillLower = skill.toLowerCase()

        if (['javascript', 'js'].includes(skillLower)) return '🟨'
        if (['typescript', 'ts'].includes(skillLower)) return '🔷'
        if (skillLower === 'python') return '🐍'
        if (skillLower === 'java') return '☕'
        if (['react', 'vue', 'angular'].includes(skillLower)) return '⚛️'
        if (['mysql', 'postgresql', 'mongodb'].includes(skillLower)) return '🗄️'
        if (skillLower === 'redis') return '🔴'
        if (['ai', 'ml', 'dl', '算法'].includes(skillLower)) return '🤖'
        if (skillLower === 'linux') return '🐧'
        if (skillLower === 'docker') return '🐳'
        if (['git', 'github'].includes(skillLower)) return '📚'
        if (skillLower === '音乐') return '🎵'
        if (skillLower === '摄影') return '📸'
        if (skillLower === '写作') return '✍️'
        if (skillLower === '全栈') return '🚀'
        if (skillLower === 'blue') return '💙'

        return '⭐' // 默认图标
    }

    return (
        <div className="bg-black/20 backdrop-blur-md rounded-2xl p-6 border border-white/10">
            <div className="flex flex-wrap gap-3">
                {skills.map((skill, index) => (
                    <motion.div
                        key={skill}
                        initial={{
                            opacity: 0,
                            scale: 0.8,
                            y: 20
                        }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            y: 0
                        }}
                        transition={{
                            duration: 0.4,
                            delay: index * 0.1,
                            type: "spring",
                            stiffness: 200,
                            damping: 20
                        }}
                        whileHover={{
                            scale: 1.1,
                            y: -2,
                            transition: {
                                duration: 0.2,
                                type: "spring",
                                stiffness: 400,
                                damping: 10
                            }
                        }}
                        whileTap={{
                            scale: 0.95,
                            transition: { duration: 0.1 }
                        }}
                        className={`
                            px-4 py-2 
                            bg-gradient-to-r ${getSkillColor(skill)}
                            text-white/90 
                            rounded-full 
                            text-sm font-medium
                            cursor-pointer
                            backdrop-blur-sm
                            border border-white/10
                            hover:border-white/30
                            hover:shadow-lg hover:shadow-white/10
                            transition-all duration-300
                            flex items-center gap-1.5
                            group
                        `}
                    >
                        {/* 技能图标 */}
                        <motion.span
                            className="text-xs"
                            whileHover={{
                                rotate: [0, -10, 10, 0],
                                transition: { duration: 0.4 }
                            }}
                        >
                            {getSkillIcon(skill)}
                        </motion.span>

                        {/* 技能名称 */}
                        <span className="group-hover:text-white transition-colors duration-200">
                            {skill}
                        </span>

                        {/* 悬停时显示的装饰点 */}
                        <motion.div
                            className="w-1.5 h-1.5 bg-white/60 rounded-full opacity-0 group-hover:opacity-100"
                            initial={{ scale: 0 }}
                            whileHover={{
                                scale: 1,
                                transition: { delay: 0.1 }
                            }}
                        />
                    </motion.div>
                ))}
            </div>

            {/* 添加技能提示文字 */}
            {skills.length === 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-white/50 text-sm text-center py-4"
                >
                    暂无技能标签
                </motion.div>
            )}
        </div>
    )
} 