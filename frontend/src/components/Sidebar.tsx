import { motion } from 'framer-motion'
import { BarChart3, Bell, CalendarDays, KanbanSquare, LogOut, Settings as SettingsIcon, X } from 'lucide-react'
import type { ViewKey } from '../types'

const NAV_ITEMS: { key: ViewKey; label: string; icon: typeof KanbanSquare }[] = [
  { key: 'board', label: 'Board', icon: KanbanSquare },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'calendar', label: 'Calendar', icon: CalendarDays },
  { key: 'reminders', label: 'Reminders', icon: Bell },
  { key: 'settings', label: 'Settings', icon: SettingsIcon },
]

interface SidebarProps {
  view: ViewKey
  onNavigate: (view: ViewKey) => void
  displayName: string
  email: string
  initial: string
  reminderCount: number
  onLogout: () => void
  onClose?: () => void
}

export function Sidebar({ view, onNavigate, displayName, email, initial, reminderCount, onLogout, onClose }: SidebarProps) {
  return (
    <div className="flex h-full w-full flex-col border-r border-line bg-surface">
      <div className="flex items-center justify-between gap-2.5 px-5 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 font-bold text-white shadow-glow transition-transform hover:scale-105">
            A
          </div>
          <span className="text-base font-bold text-fg">ApplyBoard</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="rounded-lg p-1.5 text-fg-subtle hover:bg-surface-hover hover:text-fg md:hidden">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = view === item.key
          return (
            <button
              key={item.key}
              onClick={() => onNavigate(item.key)}
              className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                active ? 'text-primary-600 dark:text-white' : 'text-fg-muted hover:translate-x-0.5 hover:bg-surface-hover hover:text-fg'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-primary-500/15 ring-1 ring-primary-400/30 dark:bg-primary-500/20"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
              <Icon className="relative h-[18px] w-[18px] shrink-0" />
              <span className="relative">{item.label}</span>
              {item.key === 'reminders' && reminderCount > 0 && (
                <span className="relative ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-semibold text-white">
                  {reminderCount}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="border-t border-line p-3">
        <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-500/15 text-sm font-semibold text-primary-600 dark:bg-primary-500/20 dark:text-primary-300">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-fg">{displayName}</div>
            <div className="truncate text-xs text-fg-muted">{email}</div>
          </div>
          <button
            onClick={onLogout}
            title="Logout"
            className="shrink-0 rounded-lg p-1.5 text-fg-subtle transition hover:bg-surface-hover hover:text-fg"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
