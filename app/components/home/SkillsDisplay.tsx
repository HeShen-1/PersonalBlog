import { motion } from 'framer-motion'
import Image from 'next/image'

interface SkillsDisplayProps {
    basePath?: string
}

/**
 * 技能图标展示组件
 * 显示各种技术栈图标网格
 */
export default function SkillsDisplay({ basePath = '' }: SkillsDisplayProps) {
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

                    {/* springboot - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="SpringBoot"
                    >
                        <Image
                            src={`${basePath}/image/svg/springboot.svg`}
                            alt="SpringBoot"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Docker - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-sky-600/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Docker"
                    >
                        <Image
                            src={`${basePath}/image/svg/Docker.svg`}
                            alt="Docker"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Idea - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-indigo-500/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Idea"
                    >
                        <Image
                            src={`${basePath}/image/svg/Idea.svg`}
                            alt="Idea"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Java - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-stone-300/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Java"
                    >
                        <Image
                            src={`${basePath}/image/svg/java.svg`}
                            alt="Java"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Linux - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-amber-400/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Linux"
                    >
                        <Image
                            src={`${basePath}/image/svg/linux.svg`}
                            alt="Linux"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* MySQL - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="MySQL"
                    >
                        <Image
                            src={`${basePath}/image/svg/mysql.svg`}
                            alt="MySQL"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Ollama - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-sky-50/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Ollama"
                    >
                        <Image
                            src={`${basePath}/image/svg/ollama.svg`}
                            alt="Ollama"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Python - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Python"
                    >
                        <Image
                            src={`${basePath}/image/svg/Python.svg`}
                            alt="Python"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Pytorch - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Pytorch"
                    >
                        <Image
                            src={`${basePath}/image/svg/Pytorch.svg`}
                            alt="Pytorch"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Tensorflow - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Tensorflow"
                    >
                        <Image
                            src={`${basePath}/image/svg/TensorFlow.svg`}
                            alt="Tensorflow"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Terminal - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-neutral-50/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Terminal"
                    >
                        <Image
                            src={`${basePath}/image/svg/terminal.svg`}
                            alt="Terminal"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* VSCode - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-blue-400/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="VSCode"
                    >
                        <Image
                            src={`${basePath}/image/svg/vscode.svg`}
                            alt="VSCode"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* TypeScript - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-cyan-300/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="TypeScript"
                    >
                        <Image
                            src={`${basePath}/image/svg/ts.svg`}
                            alt="TypeScript"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* React - SVG 图标组件 */}
                    <motion.div
                        className="w-12 h-12 bg-cyan-400/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="React"
                    >
                        <Image
                            src={`${basePath}/image/svg/React.svg`}
                            alt="React"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Git - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Git"
                    >
                        <Image
                            src={`${basePath}/image/svg/git.svg`}
                            alt="Git"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* GitHub - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-slate-500/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="GitHub"
                    >
                        <Image
                            src={`${basePath}/image/svg/github.svg`}
                            alt="GitHub"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* JavaScript - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-yellow-400/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="JavaScript"
                    >
                        <Image
                            src={`${basePath}/image/svg/javascript.svg`}
                            alt="JavaScript"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Vue - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-emerald-400/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Vue"
                    >
                        <Image
                            src={`${basePath}/image/svg/vue.svg`}
                            alt="Vue"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Node.js - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-green-400/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Node.js"
                    >
                        <Image
                            src={`${basePath}/image/svg/node.svg`}
                            alt="Node.js"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                    {/* Redis - SVG 图标 */}
                    <motion.div
                        className="w-12 h-12 bg-red-600/20 rounded-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer group"
                        whileHover={{ scale: 1.1 }}
                        title="Redis"
                    >
                        <Image
                            src={`${basePath}/image/svg/redis.svg`}
                            alt="Redis"
                            width={48}
                            height={48}
                            className="w-8 h-8 group-hover:scale-110 transition-transform"
                        />
                    </motion.div>

                </div>
            </div>
        </motion.div>
    )
} 