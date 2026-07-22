import { createContext, useContext, useState, type ReactNode } from 'react'
import { login as apiLogin, signup as apiSignup } from '../api/client'

interface AuthUser {
  email: string
  name?: string | null
}

interface AuthContextValue {
  token: string | null
  user: AuthUser | null
  login: (payload: { email: string; password: string }) => Promise<void>
  signup: (payload: { email: string; password: string; name?: string }) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)

  const login = async (payload: { email: string; password: string }) => {
    const data = await apiLogin(payload)
    setToken(data.access_token)
    setUser({ email: data.email, name: data.name })
  }

  const signup = async (payload: { email: string; password: string; name?: string }) => {
    const data = await apiSignup(payload)
    setToken(data.access_token)
    setUser({ email: data.email, name: data.name })
  }

  const logout = () => {
    setToken(null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ token, user, login, signup, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
