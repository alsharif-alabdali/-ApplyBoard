import type { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'

interface NotificationCardProps {
  icon: LucideIcon
  title: string
  subtitle: string
  meta?: string
  tone?: 'danger' | 'warning' | 'neutral'
  delay?: number
  onClick?: () => void
}

const TONES: Record<NonNullable<NotificationCardProps['tone']>, string> = {
  danger: 'bg-red-500/10 text-red-500 dark:bg-red-500/15 dark:text-red-400',
  warning: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  neutral: 'bg-primary-500/10 text-primary-600 dark:bg-primary-500/15 dark:text-primary-400',
}

export function NotificationCard({
  icon: Icon,
  title,
  subtitle,
  meta,
  tone = 'neutral',
  delay = 0,
  onClick,
}: NotificationCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
      onClick={onClick}
      className={`flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${TONES[tone]}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-fg">{title}</div>
        <div className="truncate text-xs text-fg-subtle">{subtitle}</div>
      </div>
      {meta && (
        <div className="shrink-0 rounded-full bg-surface-2 px-2 py-1 text-[11px] font-semibold text-fg-muted">
          {meta}
        </div>
      )}
    </motion.div>
  )
}
