import type { ReactNode } from 'react'

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function highlightMatch(text: string, query: string): ReactNode {
  const trimmed = query.trim()
  if (!trimmed) return text

  const parts = text.split(new RegExp(`(${escapeRegExp(trimmed)})`, 'gi'))
  if (parts.length === 1) return text

  return parts.map((part, i) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark key={i} className="rounded bg-primary-400/30 text-inherit ring-1 ring-primary-400/40">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  )
}
