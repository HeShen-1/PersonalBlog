import { motion } from 'framer-motion'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import { SiteConfig } from '../../types/profile'

interface SitesSectionProps {
    sites: SiteConfig[]
}

/**
 * 站点矩阵入口(博客 / 前端每日视觉 / 实验室)
 */
export default function SitesSection({ sites }: SitesSectionProps) {
    return (
        <motion.section
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="space-y-4"
        >
            <h2 className="text-sm font-medium uppercase tracking-widest text-white/40">
                站点
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                {sites.map((site) => {
                    const external = /^https?:\/\//.test(site.href)
                    const cardBody = (
                        <div className="glass-soft group flex h-full items-start gap-3.5 p-4 transition-transform duration-200 hover:-translate-y-0.5 sm:p-5">
                            <span className="text-2xl leading-none" aria-hidden="true">
                                {site.icon}
                            </span>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                    <h3 className="text-sm font-semibold text-white transition-colors group-hover:text-emerald-300 sm:text-base">
                                        {site.title}
                                    </h3>
                                    {external && (
                                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-white/35 transition-colors group-hover:text-emerald-300" />
                                    )}
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-white/55">
                                    {site.subtitle}
                                </p>
                            </div>
                        </div>
                    )

                    if (external) {
                        return (
                            <a
                                key={site.title}
                                href={site.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block h-full"
                            >
                                {cardBody}
                            </a>
                        )
                    }

                    return (
                        <Link key={site.title} href={site.href} prefetch={false} className="block h-full">
                            {cardBody}
                        </Link>
                    )
                })}
            </div>
        </motion.section>
    )
}
