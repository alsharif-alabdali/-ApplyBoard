import { Plus } from 'lucide-react'
import { motion } from 'framer-motion'

export function EmptyState({ onAction }: { onAction?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center"
    >
      <svg width="88" height="72" viewBox="0 0 88 72" fill="none" className="text-line-strong">
        <rect x="4" y="14" width="80" height="54" rx="10" className="fill-surface-2" />
        <rect x="4" y="14" width="80" height="54" rx="10" stroke="currentColor" strokeWidth="1.5" />
        <rect x="16" y="28" width="24" height="8" rx="4" fill="currentColor" />
        <rect x="16" y="42" width="36" height="8" rx="4" fill="currentColor" />
        <circle cx="64" cy="8" r="7" className="fill-primary-200 dark:fill-primary-500/25" />
        <path d="M64 5v6M61 8h6" stroke="white" strokeWidth="1.5" strokeLinecap="round" className="dark:stroke-primary-200" />
      </svg>
      <div>
        <p className="text-sm font-semibold text-fg-muted">No applications yet</p>
        <p className="mt-0.5 text-xs text-fg-subtle">Drag a card here or create a new application</p>
      </div>
      {onAction && (
        <button
          onClick={onAction}
          className="mt-1 inline-flex items-center gap-1.5 rounded-xl border border-dashed border-line-strong px-3 py-1.5 text-xs font-medium text-fg-muted transition hover:border-primary-300 hover:bg-primary-50/60 hover:text-primary-700 dark:hover:border-primary-500/40 dark:hover:bg-primary-500/10 dark:hover:text-primary-300"
        >
          <Plus className="h-3.5 w-3.5" />
          New application
        </button>
      )}
    </motion.div>
  )
}
