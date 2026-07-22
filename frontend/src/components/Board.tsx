import { useCallback, useEffect, useState } from 'react'
import { DndContext, type DragEndEvent, PointerSensor, closestCorners, useSensor, useSensors } from '@dnd-kit/core'
import { AnimatePresence } from 'framer-motion'
import { Award, CalendarClock, Clock, Layers, Plus, SendHorizonal, TrendingUp, Users, XCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useWebSocket } from '../hooks/useWebSocket'
import {
  listBoards,
  listColumns,
  createColumn,
  updateColumn,
  deleteColumn,
  updateCard,
  getAnalytics,
  type AnalyticsData,
  type BoardItem,
  type ColumnItem,
  type CardItem,
} from '../api/client'
import { Column } from './Column'
import { CardPanel } from './CardPanel'
import { StatCard } from './ui/StatCard'
import { NotificationCard } from './ui/NotificationCard'
import { computeAvgResponseDays, formatDays } from '../lib/stats'

interface BoardProps {
  searchQuery: string
  reminders: CardItem[]
}

export function Board({ searchQuery, reminders }: BoardProps) {
  const { token } = useAuth()
  const [board, setBoard] = useState<BoardItem | null>(null)
  const [columns, setColumns] = useState<ColumnItem[]>([])
  const [stats, setStats] = useState<AnalyticsData | null>(null)
  const [activeCard, setActiveCard] = useState<CardItem | 'new' | null>(null)
  const [activeColumnId, setActiveColumnId] = useState<number | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const refresh = useCallback(async () => {
    if (!token) return
    const boards = await listBoards(token)
    const current = boards[0]
    if (!current) return
    setBoard(current)
    const cols = await listColumns(token, current.id)
    setColumns(cols)
    const analytics = await getAnalytics(token, current.id)
    setStats(analytics)
  }, [token])

  useEffect(() => {
    refresh()
  }, [refresh])

  useWebSocket(board?.id ?? null, () => {
    refresh()
  })

  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || !token) return

    const cardId = Number(String(active.id).replace('card-', ''))
    const overId = String(over.id)

    const sourceColumn = columns.find((col) => col.cards.some((c) => c.id === cardId))
    if (!sourceColumn) return

    let targetColumnId: number
    let targetPosition: number

    if (overId.startsWith('col-')) {
      targetColumnId = Number(overId.replace('col-', ''))
      const targetColumn = columns.find((col) => col.id === targetColumnId)
      if (!targetColumn) return
      targetPosition = targetColumn.cards.length
    } else {
      const overCardId = Number(overId.replace('card-', ''))
      const targetColumn = columns.find((col) => col.cards.some((c) => c.id === overCardId))
      if (!targetColumn) return
      targetColumnId = targetColumn.id
      targetPosition = targetColumn.cards.findIndex((c) => c.id === overCardId)
    }

    const currentPosition = sourceColumn.cards.findIndex((c) => c.id === cardId)
    if (targetColumnId === sourceColumn.id && targetPosition === currentPosition) return

    setColumns((prev) => {
      const next = prev.map((col) => ({ ...col, cards: [...col.cards] }))
      const src = next.find((col) => col.id === sourceColumn.id)!
      const idx = src.cards.findIndex((c) => c.id === cardId)
      const [moved] = src.cards.splice(idx, 1)
      const dst = next.find((col) => col.id === targetColumnId)!
      dst.cards.splice(targetPosition, 0, { ...moved, column_id: targetColumnId })
      return next
    })

    try {
      await updateCard(token, cardId, { column_id: targetColumnId, position: targetPosition })
    } finally {
      refresh()
    }
  }

  const moveCustomColumn = async (columnId: number, direction: -1 | 1) => {
    if (!token) return
    const customColumns = columns.filter((c) => !c.is_locked)
    const idx = customColumns.findIndex((c) => c.id === columnId)
    const swapIdx = idx + direction
    if (idx < 0 || swapIdx < 0 || swapIdx >= customColumns.length) return
    const a = customColumns[idx]
    const b = customColumns[swapIdx]
    await Promise.all([
      updateColumn(token, a.id, { position: b.position }),
      updateColumn(token, b.id, { position: a.position }),
    ])
    refresh()
  }

  if (!token || !board)
    return (
      <div className="flex items-center justify-center py-20 text-fg-subtle">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-line-strong border-t-primary-500" />
        <span className="ml-3 text-sm">Loading board…</span>
      </div>
    )

  const customColumns = columns.filter((c) => !c.is_locked)
  const byStatus = stats?.by_status ?? {}
  const avgResponseDays = computeAvgResponseDays(columns)

  const daysUntil = (deadline: string) => Math.ceil((new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 xl:grid-cols-8">
        <StatCard
          label="Total applications"
          value={stats?.total_applications ?? 0}
          icon={Layers}
          accent="from-primary-500 to-primary-600"
        />
        <StatCard label="Applied" value={byStatus['Applied'] ?? 0} icon={SendHorizonal} accent="from-sky-500 to-sky-600" delay={0.02} />
        <StatCard label="Interviews" value={byStatus['Interview'] ?? 0} icon={Users} accent="from-purple-500 to-purple-600" delay={0.04} />
        <StatCard label="Offers" value={byStatus['Offer'] ?? 0} icon={Award} accent="from-green-500 to-green-600" delay={0.06} />
        <StatCard label="Rejected" value={byStatus['Rejected'] ?? 0} icon={XCircle} accent="from-red-500 to-red-600" delay={0.08} />
        <StatCard
          label="Response rate"
          value={`${stats?.response_rate ?? 0}%`}
          icon={TrendingUp}
          accent="from-orange-500 to-orange-600"
          delay={0.1}
        />
        <StatCard label="Avg response time" value={formatDays(avgResponseDays)} icon={Clock} accent="from-cyan-500 to-cyan-600" delay={0.12} />
        <StatCard
          label="Upcoming deadlines"
          value={reminders.length}
          icon={CalendarClock}
          accent="from-pink-500 to-pink-600"
          delay={0.14}
        />
      </div>

      {reminders.length > 0 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {reminders.slice(0, 6).map((card, i) => {
            const remaining = card.deadline ? daysUntil(card.deadline) : null
            return (
              <div key={card.id} className="w-72 shrink-0">
                <NotificationCard
                  icon={CalendarClock}
                  title={card.company}
                  subtitle={card.role}
                  meta={remaining !== null && remaining <= 0 ? 'Due today' : `${remaining}d left`}
                  tone={remaining !== null && remaining <= 1 ? 'danger' : 'warning'}
                  delay={i * 0.03}
                  onClick={() => {
                    const col = columns.find((c) => c.cards.some((cc) => cc.id === card.id))
                    if (col) {
                      setActiveCard(card)
                      setActiveColumnId(col.id)
                    }
                  }}
                />
              </div>
            )
          })}
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-3">
          {columns.map((column) => {
            const customIndex = customColumns.findIndex((c) => c.id === column.id)
            return (
              <div key={column.id} className="min-w-[280px] max-w-[400px] flex-1 animate-fade-in-up">
                <Column
                  column={column}
                  searchQuery={searchQuery}
                  onCardClick={(card) => {
                    setActiveCard(card)
                    setActiveColumnId(column.id)
                  }}
                  onAddCard={() => {
                    setActiveCard('new')
                    setActiveColumnId(column.id)
                  }}
                  onRename={async (name) => {
                    await updateColumn(token, column.id, { name })
                    refresh()
                  }}
                  onDelete={async () => {
                    await deleteColumn(token, column.id)
                    refresh()
                  }}
                  onMoveLeft={() => moveCustomColumn(column.id, -1)}
                  onMoveRight={() => moveCustomColumn(column.id, 1)}
                  canMoveLeft={customIndex > 0}
                  canMoveRight={customIndex >= 0 && customIndex < customColumns.length - 1}
                />
              </div>
            )
          })}
          <div className="w-64 shrink-0">
            <button
              className="flex min-h-[60px] w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-line-strong p-3 text-sm font-medium text-fg-subtle transition hover:border-primary-300 hover:bg-primary-50/50 hover:text-primary-600 dark:hover:border-primary-500/40 dark:hover:bg-primary-500/10 dark:hover:text-primary-300"
              onClick={async () => {
                await createColumn(token, { board_id: board.id, name: 'New column' })
                refresh()
              }}
            >
              <Plus className="h-4 w-4" />
              Add column
            </button>
          </div>
        </div>
      </DndContext>

      <AnimatePresence>
        {activeCard && activeColumnId && (
          <CardPanel
            card={activeCard === 'new' ? null : activeCard}
            columnId={activeColumnId}
            columns={columns}
            onClose={() => setActiveCard(null)}
            onSaved={() => {
              setActiveCard(null)
              refresh()
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
