import { useEffect, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarChart3 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { getAnalytics, listBoards, type AnalyticsData } from '../api/client'
import { getColumnTheme } from '../lib/columnTheme'

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="rounded-2xl border border-line bg-surface p-5 shadow-card"
    >
      <div className="mb-3 text-sm font-semibold text-fg">{title}</div>
      {children}
    </motion.div>
  )
}

export function AnalyticsView() {
  const { token } = useAuth()
  const [data, setData] = useState<AnalyticsData | null>(null)

  useEffect(() => {
    if (!token) return
    ;(async () => {
      const boards = await listBoards(token)
      if (!boards[0]) return
      const analytics = await getAnalytics(token, boards[0].id)
      setData(analytics)
    })()
  }, [token])

  if (!data) return <div className="p-6 text-fg-muted">Loading analytics...</div>

  const gridStroke = 'var(--color-line)'
  const axisColor = 'var(--color-fg-subtle)'
  const tooltipStyle = {
    borderRadius: 12,
    border: '1px solid var(--color-line)',
    background: 'var(--color-surface)',
    color: 'var(--color-fg)',
    boxShadow: '0 8px 24px -8px rgb(15 23 42 / 0.15)',
    fontSize: 13,
  }

  const statusData = Object.entries(data.by_status).map(([name, value]) => ({
    name,
    value,
    color: getColumnTheme(name).accent,
  }))
  const weeklyData = Object.entries(data.applications_per_week).map(([week, count]) => ({ week, count }))

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 gap-4 rounded-2xl border border-line bg-gradient-to-br from-primary-600 to-primary-800 p-5 text-white shadow-card md:col-span-2 md:grid-cols-4"
      >
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-primary-100">
            <BarChart3 className="h-3.5 w-3.5" />
            Total applications
          </div>
          <div className="mt-1 text-3xl font-bold">{data.total_applications}</div>
        </div>
        <div>
          <div className="text-xs font-medium text-primary-100">Response rate</div>
          <div className="mt-1 text-3xl font-bold">{data.response_rate}%</div>
        </div>
        <div>
          <div className="text-xs font-medium text-primary-100">Active statuses</div>
          <div className="mt-1 text-3xl font-bold">{statusData.length}</div>
        </div>
        <div>
          <div className="text-xs font-medium text-primary-100">Weeks tracked</div>
          <div className="mt-1 text-3xl font-bold">{weeklyData.length}</div>
        </div>
      </motion.div>

      <ChartCard title="Applications by status">
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
              {statusData.map((entry, index) => (
                <Cell key={index} fill={entry.color} stroke="var(--color-surface)" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
          {statusData.map((entry) => (
            <div key={entry.name} className="flex items-center gap-1.5 text-xs text-fg-muted">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}
            </div>
          ))}
        </div>
      </ChartCard>

      <ChartCard title="Applications by status (breakdown)">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={statusData}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: axisColor }} axisLine={{ stroke: gridStroke }} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: 'var(--color-surface-2)' }} contentStyle={tooltipStyle} />
            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {statusData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Applications per week">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
            <XAxis dataKey="week" tick={{ fontSize: 12, fill: axisColor }} axisLine={{ stroke: gridStroke }} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4, fill: '#6366f1' }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}
