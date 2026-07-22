import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from './hooks/useAuth'
import { listDeadlineReminders, type CardItem } from './api/client'
import { LoginForm } from './components/LoginForm'
import { SignupForm } from './components/SignupForm'
import { Board } from './components/Board'
import { AnalyticsView } from './components/AnalyticsView'
import { CalendarView } from './components/CalendarView'
import { RemindersView } from './components/RemindersView'
import { SettingsView } from './components/SettingsView'
import { Sidebar } from './components/Sidebar'
import { TopHeader } from './components/TopHeader'
import type { ViewKey } from './types'

export default function App() {
  const { token, user, logout } = useAuth()
  const [authView, setAuthView] = useState<'login' | 'signup'>('login')
  const [view, setView] = useState<ViewKey>('board')
  const [reminders, setReminders] = useState<CardItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const displayName = user?.name?.trim() || user?.email?.split('@')[0] || ''
  const initial = displayName.charAt(0).toUpperCase() || '?'

  useEffect(() => {
    if (!token) return
    listDeadlineReminders(token).then((res) => setReminders(res.cards))
  }, [token])

  if (!token) {
    return (
      <div
        className="dark relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas p-6"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 1200px 600px at 10% -10%, rgba(99, 102, 241, 0.1), transparent), ' +
            'radial-gradient(ellipse 900px 500px at 100% 10%, rgba(56, 189, 248, 0.07), transparent), ' +
            'radial-gradient(ellipse 800px 500px at 20% 110%, rgba(168, 85, 247, 0.06), transparent)',
        }}
      >
        <AnimatePresence mode="wait">
          {authView === 'login' ? (
            <LoginForm key="login" onSwitch={() => setAuthView('signup')} />
          ) : (
            <SignupForm key="signup" onSwitch={() => setAuthView('login')} />
          )}
        </AnimatePresence>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      <aside className="hidden w-64 shrink-0 md:block">
        <Sidebar
          view={view}
          onNavigate={setView}
          displayName={displayName}
          email={user?.email ?? ''}
          initial={initial}
          reminderCount={reminders.length}
          onLogout={logout}
        />
      </aside>

      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-overlay md:hidden"
              onClick={() => setMobileNavOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 w-72 shadow-2xl md:hidden"
            >
              <Sidebar
                view={view}
                onNavigate={(v) => {
                  setView(v)
                  setMobileNavOpen(false)
                }}
                displayName={displayName}
                email={user?.email ?? ''}
                initial={initial}
                reminderCount={reminders.length}
                onLogout={logout}
                onClose={() => setMobileNavOpen(false)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          displayName={displayName}
          initial={initial}
          reminders={reminders}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {view === 'board' && <Board searchQuery={searchQuery} reminders={reminders} />}
              {view === 'analytics' && <AnalyticsView />}
              {view === 'calendar' && <CalendarView />}
              {view === 'reminders' && <RemindersView />}
              {view === 'settings' && <SettingsView />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
