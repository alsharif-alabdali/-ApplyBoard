import type { ColumnItem } from '../api/client'

export function initialsFor(company: string): string {
  const parts = company.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export function computeAvgResponseDays(columns: ColumnItem[]): number | null {
  const diffs: number[] = []
  for (const column of columns) {
    if (column.name === 'Applied') continue
    for (const card of column.cards) {
      const created = new Date(card.created_at).getTime()
      const updated = new Date(card.updated_at).getTime()
      if (updated > created) diffs.push((updated - created) / (1000 * 60 * 60 * 24))
    }
  }
  if (diffs.length === 0) return null
  return diffs.reduce((sum, d) => sum + d, 0) / diffs.length
}

export function formatDays(days: number | null): string {
  if (days === null) return '—'
  if (days < 1) return '<1d'
  return `${days.toFixed(1)}d`
}
