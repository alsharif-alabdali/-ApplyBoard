import { Mail, Moon, Sun, User } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { useAuth } from '../hooks/useAuth'

export function SettingsView() {
  const { theme, toggleTheme } = useTheme()
  const { user } = useAuth()
  const displayName = user?.name?.trim() || user?.email?.split('@')[0] || ''

  return (
    <div className="max-w-2xl space-y-5">
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <h2 className="mb-4 text-sm font-semibold text-fg">Account</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3 rounded-xl bg-surface-2 px-3.5 py-3">
            <User className="h-4 w-4 shrink-0 text-fg-subtle" />
            <div>
              <div className="text-xs text-fg-subtle">Name</div>
              <div className="text-sm font-medium text-fg">{displayName || 'Not set'}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-surface-2 px-3.5 py-3">
            <Mail className="h-4 w-4 shrink-0 text-fg-subtle" />
            <div>
              <div className="text-xs text-fg-subtle">Email</div>
              <div className="text-sm font-medium text-fg">{user?.email}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <h2 className="mb-4 text-sm font-semibold text-fg">Appearance</h2>
        <div className="flex items-center justify-between rounded-xl bg-surface-2 px-3.5 py-3">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? (
              <Moon className="h-4 w-4 shrink-0 text-fg-subtle" />
            ) : (
              <Sun className="h-4 w-4 shrink-0 text-fg-subtle" />
            )}
            <div>
              <div className="text-sm font-medium text-fg">Theme</div>
              <div className="text-xs text-fg-subtle capitalize">Currently using {theme} mode</div>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className="relative h-7 w-12 shrink-0 rounded-full bg-slate-200 transition-colors dark:bg-primary-600"
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  )
}
