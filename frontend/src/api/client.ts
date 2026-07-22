const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export interface CardItem {
  id: number
  column_id: number
  company: string
  role: string
  location: string | null
  deadline: string | null
  job_url: string | null
  notes: string | null
  position: number
  created_at: string
  updated_at: string
}

export interface ColumnItem {
  id: number
  board_id: number
  name: string
  position: number
  is_locked: boolean
  created_at: string
  cards: CardItem[]
}

export interface BoardItem {
  id: number
  user_id: number
  name: string
  created_at: string
  columns: ColumnItem[]
}

export interface AnalyticsData {
  total_applications: number
  by_status: Record<string, number>
  response_rate: number
  applications_per_week: Record<string, number>
}

export interface UserRead {
  id: number
  email: string
  name: string | null
  created_at: string
}

export interface AuthToken {
  access_token: string
  token_type: string
  email: string
  name: string | null
}

export interface CardInput {
  company: string
  role: string
  location?: string | null
  deadline?: string | null
  job_url?: string | null
  notes?: string | null
  column_id?: number
  position?: number
}

async function request<T>(path: string, token?: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })

  if (!res.ok) {
    throw new Error(await res.text())
  }
  if (res.status === 204) {
    return undefined as T
  }
  return res.json() as Promise<T>
}

export async function signup(payload: { email: string; password: string; name?: string }) {
  return request<AuthToken>('/auth/signup', undefined, { method: 'POST', body: JSON.stringify(payload) })
}

export async function login(payload: { email: string; password: string }) {
  return request<AuthToken>('/auth/login', undefined, { method: 'POST', body: JSON.stringify(payload) })
}

export async function getMe(token: string) {
  return request<UserRead>('/auth/me', token)
}

export async function listBoards(token: string) {
  return request<BoardItem[]>('/boards/me', token)
}

export async function listColumns(token: string, boardId: number) {
  return request<ColumnItem[]>(`/boards/${boardId}/columns`, token)
}

export async function createColumn(token: string, payload: { board_id: number; name: string; position?: number }) {
  return request<ColumnItem>('/boards/columns', token, { method: 'POST', body: JSON.stringify(payload) })
}

export async function updateColumn(token: string, columnId: number, payload: { name?: string; position?: number }) {
  return request<ColumnItem>(`/boards/columns/${columnId}`, token, { method: 'PATCH', body: JSON.stringify(payload) })
}

export async function deleteColumn(token: string, columnId: number) {
  return request<void>(`/boards/columns/${columnId}`, token, { method: 'DELETE' })
}

export async function createCard(token: string, payload: CardInput & { column_id: number }) {
  return request<CardItem>('/cards', token, { method: 'POST', body: JSON.stringify(payload) })
}

export async function updateCard(token: string, cardId: number, payload: Partial<CardInput>) {
  return request<CardItem>(`/cards/${cardId}`, token, { method: 'PATCH', body: JSON.stringify(payload) })
}

export async function deleteCard(token: string, cardId: number) {
  return request<void>(`/cards/${cardId}`, token, { method: 'DELETE' })
}

export async function listDeadlineReminders(token: string) {
  return request<{ cards: CardItem[] }>('/deadline-reminders', token)
}

export async function getAnalytics(token: string, boardId: number) {
  return request<AnalyticsData>(`/analytics/${boardId}`, token)
}
