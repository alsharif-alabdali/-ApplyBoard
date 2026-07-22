import type { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  accent: string
  delay?: number
}

export function StatCard({ label, value, icon: Icon, accent, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.25, delay }}
      className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-card transition-shadow hover:shadow-card-hover dark:shadow-premium dark:hover:shadow-premium-hover"
    >
      <span className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-70 ${accent}`} />
      <div className="flex items-center gap-3.5">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-sm ${accent}`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-xs font-medium text-fg-subtle">{label}</div>
          <div className="text-xl font-bold tabular-nums text-fg">{value}</div>
        </div>
      </div>
    </motion.div>
  )
}
