import { useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Lock, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import type { ColumnItem, CardItem } from '../api/client'
import { Card } from './Card'
import { EmptyState } from './ui/EmptyState'
import { getColumnTheme } from '../lib/columnTheme'

interface ColumnProps {
  column: ColumnItem
  searchQuery: string
  onCardClick: (card: CardItem) => void
  onAddCard: () => void
  onRename: (name: string) => void
  onDelete: () => void
  onMoveLeft: () => void
  onMoveRight: () => void
  canMoveLeft: boolean
  canMoveRight: boolean
}

export function Column({
  column,
  searchQuery,
  onCardClick,
  onAddCard,
  onRename,
  onDelete,
  onMoveLeft,
  onMoveRight,
  canMoveLeft,
  canMoveRight,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: `col-${column.id}` })
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(column.name)
  const [menuOpen, setMenuOpen] = useState(false)
  const locked = column.is_locked
  const theme = getColumnTheme(column.name)

  const submitRename = () => {
    setEditing(false)
    if (name.trim() && name.trim() !== column.name) onRename(name.trim())
    else setName(column.name)
  }

  return (
    <div
      ref={setNodeRef}
      className={`group/col flex min-h-[420px] flex-col overflow-hidden rounded-2xl border bg-surface shadow-card transition-all duration-200 hover:shadow-card-hover dark:shadow-premium dark:hover:shadow-premium-hover ${
        isOver
          ? 'border-primary-300 ring-2 ring-primary-200 dark:border-primary-500/50 dark:ring-primary-500/20'
          : 'border-line'
      }`}
    >
      <div className={`relative flex items-center justify-between gap-1 border-b border-line bg-gradient-to-r px-4 py-3.5 ${theme.headerBg}`}>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className={`h-2 w-2 shrink-0 rounded-full shadow-[0_0_0_3px_rgba(255,255,255,0.5)] dark:shadow-[0_0_0_3px_rgba(0,0,0,0.3)] ${theme.dot}`} />
          {editing ? (
            <input
              autoFocus
              className="w-full rounded-lg bg-surface px-2 py-1 text-sm font-semibold text-fg shadow-sm outline-none ring-2 ring-primary-200"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={submitRename}
              onKeyDown={(e) => e.key === 'Enter' && submitRename()}
            />
          ) : (
            <div className={`truncate text-sm font-semibold ${theme.headerText}`} title={column.name}>
              {column.name}
            </div>
          )}
          <span className="shrink-0 rounded-full bg-surface/70 px-1.5 py-0.5 text-[11px] font-medium text-fg-muted dark:bg-black/20">
            {column.cards.length}
          </span>
        </div>

        <div className="relative shrink-0">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-md p-1 text-fg-subtle transition hover:bg-surface/60 hover:text-fg dark:hover:bg-black/20"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
          <AnimatePresence>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.12 }}
                  className="absolute right-0 z-30 mt-1.5 w-48 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-modal"
                >
                  {locked ? (
                    <div className="flex items-center gap-2 px-3 py-2 text-xs text-fg-subtle">
                      <Lock className="h-3.5 w-3.5" />
                      Default column
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setMenuOpen(false)
                          setEditing(true)
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm text-fg-muted hover:bg-surface-hover"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Rename
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false)
                          onMoveLeft()
                        }}
                        disabled={!canMoveLeft}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm text-fg-muted hover:bg-surface-hover disabled:opacity-40 disabled:hover:bg-transparent"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Move left
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false)
                          onMoveRight()
                        }}
                        disabled={!canMoveRight}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm text-fg-muted hover:bg-surface-hover disabled:opacity-40 disabled:hover:bg-transparent"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                        Move right
                      </button>
                      <div className="my-1 border-t border-line" />
                      <button
                        onClick={() => {
                          setMenuOpen(false)
                          onDelete()
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete column
                      </button>
                    </>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex-1 px-2.5 pb-2.5 pt-3">
        <SortableContext items={column.cards.map((card) => `card-${card.id}`)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2.5">
            {column.cards.map((card) => (
              <Card
                key={card.id}
                card={card}
                columnName={column.name}
                searchQuery={searchQuery}
                onClick={() => onCardClick(card)}
              />
            ))}
          </div>
        </SortableContext>
        {column.cards.length === 0 && <EmptyState onAction={onAddCard} />}
      </div>

      <div className="px-2.5 pb-2.5">
        <button
          onClick={onAddCard}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line-strong py-2 text-sm font-medium text-fg-muted transition hover:border-primary-300 hover:bg-primary-50/60 hover:text-primary-700 dark:hover:border-primary-500/40 dark:hover:bg-primary-500/10 dark:hover:text-primary-300"
        >
          <Plus className="h-4 w-4" />
          Add card
        </button>
      </div>
    </div>
  )
}
