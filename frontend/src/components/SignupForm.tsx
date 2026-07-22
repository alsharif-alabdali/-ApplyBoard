import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Lock, Mail, User } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { Button } from './ui/Button'

const inputClass =
  'w-full rounded-xl border border-line bg-surface-2 py-2.5 pl-10 pr-3 text-sm text-fg outline-none transition ' +
  'placeholder:text-fg-subtle focus:border-primary-400 focus:bg-surface focus:ring-4 focus:ring-primary-500/20'

export function SignupForm({ onSwitch }: { onSwitch: () => void }) {
  const { signup } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    setError(null)
    if (!email.trim() || !password) {
      setError('Email and password are required')
      return
    }
    setLoading(true)
    try {
      await signup({ email: email.trim(), password, name: name.trim() || undefined })
    } catch {
      setError('Could not create account — email may already be registered')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.98 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="relative z-10 w-full max-w-md rounded-2xl border border-line bg-surface/70 p-8 shadow-premium backdrop-blur-xl"
    >
      <div className="mb-7 text-center">
        <div className="mx-auto mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 text-lg font-bold text-white shadow-glow">
          A
        </div>
        <h1 className="text-2xl font-bold text-fg">Create your account</h1>
        <p className="mt-1 text-sm text-fg-muted">Start tracking your applications</p>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
          <input className={inputClass} placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
          <input className={inputClass} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
          <input
            className={inputClass}
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
        </div>
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <Button variant="primary" onClick={submit} loading={loading} className="mt-5 w-full py-2.5">
        Sign up
      </Button>
      <button onClick={onSwitch} className="mt-3 w-full text-center text-sm text-fg-muted transition hover:text-primary-400">
        Already have an account? <span className="font-medium">Log in</span>
      </button>
    </motion.div>
  )
}
