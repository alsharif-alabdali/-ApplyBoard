export interface ColumnTheme {
  headerBg: string
  headerText: string
  dot: string
  accent: string
  badgeBg: string
}

const THEMES: Record<string, ColumnTheme> = {
  Researching: {
    headerBg: 'from-blue-50 to-blue-100/30 dark:from-blue-500/15 dark:to-blue-500/[0.03]',
    headerText: 'text-blue-700 dark:text-blue-300',
    dot: 'bg-blue-500',
    accent: '#3b82f6',
    badgeBg: 'bg-blue-100/80 dark:bg-blue-500/20',
  },
  Applied: {
    headerBg: 'from-orange-50 to-orange-100/30 dark:from-orange-500/15 dark:to-orange-500/[0.03]',
    headerText: 'text-orange-700 dark:text-orange-300',
    dot: 'bg-orange-500',
    accent: '#f97316',
    badgeBg: 'bg-orange-100/80 dark:bg-orange-500/20',
  },
  Interview: {
    headerBg: 'from-purple-50 to-purple-100/30 dark:from-purple-500/15 dark:to-purple-500/[0.03]',
    headerText: 'text-purple-700 dark:text-purple-300',
    dot: 'bg-purple-500',
    accent: '#a855f7',
    badgeBg: 'bg-purple-100/80 dark:bg-purple-500/20',
  },
  Offer: {
    headerBg: 'from-green-50 to-green-100/30 dark:from-green-500/15 dark:to-green-500/[0.03]',
    headerText: 'text-green-700 dark:text-green-300',
    dot: 'bg-green-500',
    accent: '#22c55e',
    badgeBg: 'bg-green-100/80 dark:bg-green-500/20',
  },
  Rejected: {
    headerBg: 'from-red-50 to-red-100/30 dark:from-red-500/15 dark:to-red-500/[0.03]',
    headerText: 'text-red-700 dark:text-red-300',
    dot: 'bg-red-500',
    accent: '#ef4444',
    badgeBg: 'bg-red-100/80 dark:bg-red-500/20',
  },
}

const DEFAULT_THEME: ColumnTheme = {
  headerBg: 'from-primary-50 to-primary-100/30 dark:from-primary-500/15 dark:to-primary-500/[0.03]',
  headerText: 'text-primary-700 dark:text-primary-300',
  dot: 'bg-primary-500',
  accent: '#6366f1',
  badgeBg: 'bg-primary-100/80 dark:bg-primary-500/20',
}

export function getColumnTheme(name: string): ColumnTheme {
  return THEMES[name] ?? DEFAULT_THEME
}
