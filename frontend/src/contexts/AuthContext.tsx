import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { login as loginService, logout as logoutService, getCurrentUser } from '@/services/auth.service'
import type { User } from '@/types'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  isAdmin: boolean
  isTeacher: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  isAdmin: false,
  isTeacher: false,
  login: async () => {},
  logout: () => {},
  refreshUser: async () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      setIsLoading(false)
      return
    }
    try {
      const cached = localStorage.getItem('user')
      if (cached) {
        setUser(JSON.parse(cached))
      }
      const userData = await getCurrentUser()
      setUser(userData)
    } catch {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  const login = useCallback(async (username: string, password: string) => {
    await loginService(username, password)
    const userData = await getCurrentUser()
    setUser(userData)
  }, [])

  const logout = useCallback(() => {
    logoutService()
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    const userData = await getCurrentUser()
    setUser(userData)
  }, [])

  const value = useMemo(() => ({
    user,
    isAuthenticated: !!user && !!localStorage.getItem('access_token'),
    isLoading,
    isAdmin: user?.role === 'admin',
    isTeacher: user?.role === 'teacher' || user?.role === 'admin',
    login,
    logout,
    refreshUser,
  }), [user, isLoading, login, logout, refreshUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
