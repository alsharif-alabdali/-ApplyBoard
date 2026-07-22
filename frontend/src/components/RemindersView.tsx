import { useEffect, useState } from 'react'
import { CalendarClock, PartyPopper } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { listDeadlineReminders, type CardItem } from '../api/client'
import { NotificationCard } from './ui/NotificationCard'
import { StatCard } from './ui/StatCard'

function daysUntil(deadline: string): number {
  return Math.ceil((new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
}

export function RemindersView() {
  const { token } = useAuth()
  const [cards, setCards] = useState<CardItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) return
    listDeadlineReminders(token).then((res) => {
      setCards(res.cards)
      setLoading(false)
    })
  }, [token])

  if (loading) return <div className="p-6 text-fg-muted">Loading reminders…</div>

  return (
    <div className="space-y-5">
      <div className="max-w-xs">
        <StatCard label="Due within 3 days" value={cards.length} icon={CalendarClock} accent="from-red-500 to-orange-500" />
      </div>

      {cards.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-surface py-16 text-center shadow-card">
          <PartyPopper className="h-10 w-10 text-fg-subtle" />
          <p className="text-sm font-medium text-fg-muted">Nothing due soon</p>
          <p className="text-xs text-fg-subtle">You're all caught up on deadlines</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, i) => {
            const remaining = card.deadline ? daysUntil(card.deadline) : null
            return (
              <NotificationCard
                key={card.id}
                icon={CalendarClock}
                title={card.company}
                subtitle={card.role}
                meta={remaining !== null && remaining <= 0 ? 'Due today' : `${remaining}d left`}
                tone={remaining !== null && remaining <= 1 ? 'danger' : 'warning'}
                delay={i * 0.03}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
