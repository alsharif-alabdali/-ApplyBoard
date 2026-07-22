import { useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  Briefcase,
  Building2,
  Calendar,
  Check,
  Clock,
  Link2,
  type LucideIcon,
  MapPin,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { createCard, updateCard, deleteCard, type CardItem, type ColumnItem } from '../api/client'
import { CompanyAvatar } from './ui/CompanyAvatar'
import { Button } from './ui/Button'
import { getColumnTheme } from '../lib/columnTheme'

interface CardPanelProps {
  card: CardItem | null
  columnId: number
  columns: ColumnItem[]
  onClose: () => void
  onSaved: () => void
}

const inputClass =
  'w-full rounded-xl border border-line bg-surface-2 py-2.5 pl-10 pr-3 text-sm text-fg outline-none transition ' +
  'focus:border-primary-400 focus:bg-surface focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-500/20'

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function Field({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" />
      <div className="min-w-0 flex-1">
        <div className="text-xs font-medium text-fg-subtle">{label}</div>
        <div className="mt-0.5 text-sm text-fg">{children}</div>
      </div>
    </div>
  )
}

export function CardPanel({ card, columnId, columns, onClose, onSaved }: CardPanelProps) {
  const { token } = useAuth()
  const [editing, setEditing] = useState(card === null)
  const [company, setCompany] = useState(card?.company ?? '')
  const [role, setRole] = useState(card?.role ?? '')
  const [location, setLocation] = useState(card?.location ?? '')
  const [deadline, setDeadline] = useState(card?.deadline ?? '')
  const [jobUrl, setJobUrl] = useState(card?.job_url ?? '')
  const [notes, setNotes] = useState(card?.notes ?? '')
  const [saving, setSaving] = useState(false)

  if (!token) return null

  const currentColumn = columns.find((c) => c.id === (card?.column_id ?? columnId))
  const theme = getColumnTheme(currentColumn?.name ?? '')

  const submit = async () => {
    if (!company.trim() || !role.trim()) return
    setSaving(true)
    try {
      const payload = {
        company: company.trim(),
        role: role.trim(),
        location: location.trim() || null,
        deadline: deadline || null,
        job_url: jobUrl.trim() || null,
        notes: notes.trim() || null,
      }
      if (card) {
        await updateCard(token, card.id, payload)
        setEditing(false)
        onSaved()
      } else {
        await createCard(token, { ...payload, column_id: columnId })
        onSaved()
      }
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!card) return
    setSaving(true)
    try {
      await deleteCard(token, card.id)
      onSaved()
    } finally {
      setSaving(false)
    }
  }

  const moveToColumn = async (targetColumnId: number) => {
    if (!card || targetColumnId === card.column_id) return
    const target = columns.find((c) => c.id === targetColumnId)
    if (!target) return
    setSaving(true)
    try {
      await updateCard(token, card.id, { column_id: targetColumnId, position: target.cards.length })
      onSaved()
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-overlay backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-surface shadow-panel"
      >
        <div className={`flex items-center justify-between gap-3 border-b border-line bg-gradient-to-r px-5 py-4 ${theme.headerBg}`}>
          <div className="flex min-w-0 items-center gap-3">
            {company && <CompanyAvatar company={company} accentColor={theme.accent} size={40} />}
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-fg">
                {card ? company || 'Application' : 'New application'}
              </h2>
              {card && (
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${theme.badgeBg} ${theme.headerText}`}>
                  {currentColumn?.name}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 rounded-lg p-1.5 text-fg-subtle transition hover:bg-black/5 hover:text-fg dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-2">
          {editing ? (
            <div className="space-y-3 py-3">
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
                <input className={inputClass} placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
              <div className="relative">
                <Briefcase className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
                <input className={inputClass} placeholder="Role" value={role} onChange={(e) => setRole(e.target.value)} />
              </div>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
                <input
                  className={inputClass}
                  placeholder="Location"
                  value={location ?? ''}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
                <input
                  className={`${inputClass} dark:[color-scheme:dark]`}
                  type="date"
                  value={deadline ?? ''}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>
              <div className="relative">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
                <input
                  className={inputClass}
                  placeholder="Job URL"
                  value={jobUrl ?? ''}
                  onChange={(e) => setJobUrl(e.target.value)}
                />
              </div>
              <textarea
                className="w-full rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary-400 focus:bg-surface focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-500/20"
                placeholder="Notes"
                rows={4}
                value={notes ?? ''}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          ) : (
            <div className="divide-y divide-line">
              <Field icon={Briefcase} label="Role">
                {role}
              </Field>
              {location && (
                <Field icon={MapPin} label="Location">
                  {location}
                </Field>
              )}
              {deadline && (
                <Field icon={Calendar} label="Deadline">
                  {deadline}
                </Field>
              )}
              {jobUrl && (
                <Field icon={Link2} label="Job URL">
                  <a
                    href={jobUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-primary-600 hover:underline dark:text-primary-400"
                  >
                    {jobUrl}
                  </a>
                </Field>
              )}
              {notes && (
                <Field icon={Pencil} label="Notes">
                  <p className="whitespace-pre-wrap">{notes}</p>
                </Field>
              )}
              {card && (
                <>
                  <Field icon={Clock} label="Created">
                    {formatDateTime(card.created_at)}
                  </Field>
                  <Field icon={Clock} label="Updated">
                    {formatDateTime(card.updated_at)}
                  </Field>
                  <div className="py-3">
                    <div className="mb-1.5 text-xs font-medium text-fg-subtle">Move to column</div>
                    <select
                      value={card.column_id}
                      onChange={(e) => moveToColumn(Number(e.target.value))}
                      disabled={saving}
                      className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-sm text-fg outline-none transition focus:border-primary-400 focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-500/20"
                    >
                      {columns.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-line px-5 py-4">
          <div>
            {card && !editing && (
              <Button variant="danger" onClick={remove} disabled={saving} className="px-2.5">
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            {editing ? (
              <>
                {card && (
                  <Button variant="secondary" onClick={() => setEditing(false)} disabled={saving}>
                    Cancel
                  </Button>
                )}
                <Button variant="primary" onClick={submit} loading={saving}>
                  <Check className="h-4 w-4" />
                  Save
                </Button>
              </>
            ) : (
              <>
                <Button variant="secondary" onClick={onClose}>
                  Close
                </Button>
                <Button variant="primary" onClick={() => setEditing(true)}>
                  <Pencil className="h-4 w-4" />
                  Edit
                </Button>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </>
  )
}
