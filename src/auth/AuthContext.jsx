import { createContext, useContext, useMemo, useState } from 'react'
import { resolveDemoUser } from './roles'

const STORAGE_KEY = 'rightmeal_session'

const AuthContext = createContext(null)

function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadSession())

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loginWithRole(roleId) {
        const next = resolveDemoUser(roleId)
        if (!next) return false
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        setUser(next)
        return true
      },
      loginWithEmail(email) {
        const next = resolveDemoUser(email)
        if (!next) return false
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        setUser(next)
        return true
      },
      logout() {
        localStorage.removeItem(STORAGE_KEY)
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
