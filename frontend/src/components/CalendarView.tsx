import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { listBoards, listColumns, type CardItem, type ColumnItem } from '../api/client'
import { getColumnTheme } from '../lib/columnTheme'

function toKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function CalendarView() {
  const { token } = useAuth()
  const [columns, setColumns] = useState<ColumnItem[]>([])
  const [cursor, setCursor] = useState(() => new Date())
  const [selectedDay, setSelectedDay] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    ;(async () => {
      const boards = await listBoards(token)
      if (!boards[0]) return
      const cols = await listColumns(token, boards[0].id)
      setColumns(cols)
    })()
  }, [token])

  const cardsByDay = useMemo(() => {
    const map = new Map<string, { card: CardItem; columnName: string }[]>()
    for (const column of columns) {
      for (const card of column.cards) {
        if (!card.deadline) continue
        const list = map.get(card.deadline) ?? []
        list.push({ card, columnName: column.name })
        map.set(card.deadline, list)
      }
    }
    return map
  }, [columns])

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const startOffset = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (Date | null)[] = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ]

  const monthLabel = cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const selectedItems = selectedDay ? cardsByDay.get(selectedDay) ?? [] : []

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-primary-500" />
          <h2 className="text-base font-semibold text-fg">{monthLabel}</h2>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="rounded-lg p-1.5 text-fg-muted transition hover:bg-surface-hover"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setCursor(new Date())}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-fg-muted transition hover:bg-surface-hover"
          >
            Today
          </button>
          <button
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="rounded-lg p-1.5 text-fg-muted transition hover:bg-surface-hover"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-fg-subtle">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-1.5">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((date, idx) => {
            if (!date) return <div key={idx} />
            const key = toKey(date)
            const items = cardsByDay.get(key) ?? []
            const isToday = toKey(new Date()) === key
            const isSelected = selectedDay === key
            return (
              <button
                key={idx}
                onClick={() => setSelectedDay(items.length ? key : null)}
                className={`flex h-16 flex-col items-center justify-start gap-1 rounded-xl border p-1.5 text-sm transition ${
                  isSelected
                    ? 'border-primary-300 bg-primary-50 dark:border-primary-500/40 dark:bg-primary-500/10'
                    : 'border-transparent hover:bg-surface-hover'
                } ${isToday ? 'font-bold text-primary-600 dark:text-primary-400' : 'text-fg-muted'}`}
              >
                {date.getDate()}
                {items.length > 0 && (
                  <div className="flex gap-0.5">
                    {items.slice(0, 3).map((item, i) => (
                      <span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: getColumnTheme(item.columnName).accent }}
                      />
                    ))}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {selectedDay && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-line bg-surface p-4 shadow-card"
        >
          <h3 className="mb-3 text-sm font-semibold text-fg">Due on {selectedDay}</h3>
          <div className="space-y-2">
            {selectedItems.map(({ card, columnName }) => {
              const theme = getColumnTheme(columnName)
              return (
                <div key={card.id} className="flex items-center justify-between rounded-xl bg-surface-2 px-3 py-2">
                  <div>
                    <div className="text-sm font-medium text-fg">{card.company}</div>
                    <div className="text-xs text-fg-subtle">{card.role}</div>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${theme.badgeBg} ${theme.headerText}`}>
                    {columnName}
                  </span>
                </div>
              )
            })}
          </div>
        </motion.div>
      )}
    </div>
  )
}
