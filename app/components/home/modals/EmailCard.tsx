import { motion } from 'framer-motion'
import { Mail, X } from 'lucide-react'
import { CONTACT_EMAIL } from '../../../data/constants'

interface EmailCardProps {
    onClose: () => void
    onCopy: () => void
}

/**
 * 邮箱卡片弹窗组件
 * 显示 Gmail 联系地址、一键复制与直达写信入口
 */
export default function EmailCard({ onClose, onCopy }: EmailCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            onClick={onClose}
        >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="glass-strong glass-radius-lg relative mx-4 w-full max-w-md p-8"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="关闭弹窗"
                    className="absolute right-4 top-4 rounded-full bg-white/10 p-2 transition-colors duration-200 hover:bg-white/20"
                >
                    <X size={16} className="text-white" />
                </button>

                <div className="mb-6 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15">
                        <Mail size={26} className="text-emerald-300" />
                    </div>
                    <h3 className="mb-1.5 text-xl font-bold text-white">联系我</h3>
                    <p className="text-sm text-white/60">技术交流、项目合作或打个招呼</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="text-xs text-white/55">Gmail 邮箱</span>
                        <div className="flex items-center gap-2">
                            <a
                                href={`mailto:${CONTACT_EMAIL}`}
                                className="rounded-lg bg-white/10 px-3 py-1 text-xs text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                            >
                                写邮件
                            </a>
                            <button
                                type="button"
                                onClick={onCopy}
                                className="rounded-lg bg-emerald-400/20 px-3 py-1 text-xs text-emerald-200 transition-colors hover:bg-emerald-400/30"
                            >
                                复制
                            </button>
                        </div>
                    </div>
                    <div className="break-all font-mono text-base text-white">
                        {CONTACT_EMAIL}
                    </div>
                </div>
            </motion.div>
        </motion.div>
    )
}
