import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CalendarClock, Menu, Moon, PartyPopper, Search, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import type { CardItem } from '../api/client'
import { NotificationCard } from './ui/NotificationCard'

interface TopHeaderProps {
  displayName: string
  initial: string
  reminders: CardItem[]
  searchQuery: string
  onSearchChange: (value: string) => void
  onOpenMobileNav: () => void
}

export function TopHeader({ displayName, initial, reminders, searchQuery, onSearchChange, onOpenMobileNav }: TopHeaderProps) {
  const { theme, toggleTheme } = useTheme()
  const [notifOpen, setNotifOpen] = useState(false)

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/80 backdrop-blur-lg">
      <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
        <button
          onClick={onOpenMobileNav}
          className="rounded-lg p-2 text-fg-muted hover:bg-surface-hover md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden shrink-0 sm:block">
          <p className="text-sm font-semibold text-fg">Welcome back, {displayName} 👋</p>
        </div>

        <div className="relative ml-auto flex-1 sm:ml-6 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
          <input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search company, role, location, notes…"
            className="w-full rounded-xl border border-line bg-surface-2 py-2 pl-10 pr-3 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary-400 focus:bg-surface focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-500/20"
          />
        </div>

        <button
          onClick={toggleTheme}
          title="Toggle theme"
          className="shrink-0 rounded-xl p-2 text-fg-muted transition hover:bg-surface-hover"
        >
          {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>

        <div className="relative shrink-0">
          <button
            onClick={() => setNotifOpen((v) => !v)}
            className="relative rounded-xl p-2 text-fg-muted transition hover:bg-surface-hover"
          >
            <Bell className="h-[18px] w-[18px]" />
            {reminders.length > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                {reminders.length}
              </span>
            )}
          </button>
          <AnimatePresence>
            {notifOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-2xl border border-line bg-surface shadow-modal"
                >
                  <div className="border-b border-line px-4 py-3 text-sm font-semibold text-fg">
                    Upcoming deadlines
                  </div>
                  <div className="max-h-80 space-y-2 overflow-y-auto p-2">
                    {reminders.length === 0 ? (
                      <div className="flex flex-col items-center gap-1.5 px-4 py-8 text-center">
                        <PartyPopper className="h-5 w-5 text-fg-subtle" />
                        <span className="text-sm text-fg-muted">You're all caught up</span>
                      </div>
                    ) : (
                      reminders.map((card) => (
                        <NotificationCard
                          key={card.id}
                          icon={CalendarClock}
                          title={card.company}
                          subtitle={card.role}
                          meta={card.deadline ?? undefined}
                          tone="danger"
                        />
                      ))
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-400 to-primary-600 text-sm font-semibold text-white shadow-soft">
          {initial}
        </div>
      </div>
    </header>
  )
}
