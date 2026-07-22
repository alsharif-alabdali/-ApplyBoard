import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, FileText, Link2, MapPin, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import type { CardItem } from '../api/client'
import { getColumnTheme } from '../lib/columnTheme'
import { highlightMatch } from '../lib/highlight'
import { timeAgo } from '../lib/time'
import { CompanyAvatar } from './ui/CompanyAvatar'

function isDeadlineSoon(deadline: string | null): boolean {
  if (!deadline) return false
  const diffDays = (new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  return diffDays <= 3
}

function isRecent(createdAt: string): boolean {
  const diffHours = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60)
  return diffHours <= 48
}

interface CardProps {
  card: CardItem
  columnName: string
  searchQuery: string
  onClick: () => void
}

export function Card({ card, columnName, searchQuery, onClick }: CardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `card-${card.id}`,
  })
  const theme = getColumnTheme(columnName)

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const soon = isDeadlineSoon(card.deadline)
  const recent = isRecent(card.created_at)
  const query = searchQuery.trim().toLowerCase()
  const matchesSearch =
    !query ||
    card.company.toLowerCase().includes(query) ||
    card.role.toLowerCase().includes(query) ||
    (card.location ?? '').toLowerCase().includes(query) ||
    (card.notes ?? '').toLowerCase().includes(query)

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`group cursor-pointer rounded-2xl border bg-surface shadow-card transition-[box-shadow,transform,opacity,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-card-hover dark:shadow-premium dark:hover:shadow-premium-hover ${
        isDragging
          ? 'scale-[1.02] rotate-1 opacity-60 ring-2 ring-primary-400/60'
          : 'opacity-100'
      } ${
        query && !matchesSearch
          ? 'border-line opacity-40'
          : query && matchesSearch
            ? 'border-primary-300 ring-1 ring-primary-300/60 dark:border-primary-500/40 dark:ring-primary-500/30'
            : 'border-line'
      }`}
    >
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="p-3.5"
      >
        <div className="flex items-start gap-2.5">
          <CompanyAvatar company={card.company} accentColor={theme.accent} size={34} />
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold text-fg">
              {highlightMatch(card.company, searchQuery)}
            </div>
            <div className="truncate text-sm text-fg-muted">
              {highlightMatch(card.role, searchQuery)}
            </div>
          </div>
          <div className="shrink-0 text-right">
            {recent ? (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-primary-50 px-1.5 py-0.5 text-[10px] font-semibold text-primary-600 dark:bg-primary-500/10 dark:text-primary-300">
                <Sparkles className="h-2.5 w-2.5" />
                New
              </span>
            ) : (
              <span className="text-[11px] text-fg-subtle">{timeAgo(card.updated_at)}</span>
            )}
          </div>
        </div>

        {(card.location || card.job_url || card.notes) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-subtle">
            {card.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {highlightMatch(card.location, searchQuery)}
              </span>
            )}
            {card.job_url && (
              <span className="flex items-center gap-1 transition group-hover:text-primary-500">
                <Link2 className="h-3.5 w-3.5" />
                Link
              </span>
            )}
            {card.notes && (
              <span className="flex items-center gap-1">
                <FileText className="h-3.5 w-3.5" />
                Notes
              </span>
            )}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex items-center rounded-full px-2 py-1 text-[11px] font-medium ${theme.badgeBg} ${theme.headerText}`}>
            {columnName}
          </span>
          {card.deadline && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium ${
                soon
                  ? 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'
                  : 'bg-surface-2 text-fg-muted'
              }`}
            >
              <Calendar className="h-3 w-3" />
              {card.deadline}
            </span>
          )}
        </div>
      </motion.div>
    </div>
  )
}
