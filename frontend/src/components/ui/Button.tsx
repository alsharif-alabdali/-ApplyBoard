import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { Loader2 } from 'lucide-react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  loading?: boolean
}

const base =
  'inline-flex items-center justify-center gap-1.5 rounded-xl text-sm font-medium transition-all duration-150 ' +
  'disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.015] active:scale-[0.97] focus-visible:outline-none ' +
  'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-400 dark:focus-visible:ring-offset-canvas'

const variants: Record<Variant, string> = {
  primary:
    'bg-gradient-to-b from-primary-500 to-primary-600 text-white shadow-soft hover:shadow-glow hover:from-primary-400 hover:to-primary-600',
  secondary: 'bg-surface text-fg border border-line shadow-soft hover:bg-surface-hover hover:border-line-strong',
  ghost: 'text-fg-muted hover:text-fg hover:bg-surface-hover',
  danger: 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', loading = false, disabled, className = '', children, ...props },
  ref,
) {
  return (
    <button ref={ref} className={`${base} ${variants[variant]} px-4 py-2 ${className}`} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
})
