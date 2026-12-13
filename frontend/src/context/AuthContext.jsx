import { createContext, useCallback, useEffect, useState } from 'react'
import { authAPI } from '../services/api'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ecovision_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem('ecovision_token'))
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('ecovision_token')))

  const logout = useCallback(() => {
    localStorage.removeItem('ecovision_token')
    localStorage.removeItem('ecovision_user')
    setToken(null)
    setUser(null)
  }, [])

  const saveSession = useCallback((authData) => {
    localStorage.setItem('ecovision_token', authData.access_token)
    localStorage.setItem('ecovision_user', JSON.stringify(authData.user))
    setToken(authData.access_token)
    setUser(authData.user)
  }, [])

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('ecovision_token')) {
      setLoading(false)
      return null
    }
    try {
      const me = await authAPI.me()
      localStorage.setItem('ecovision_user', JSON.stringify(me))
      setUser(me)
      return me
    } catch {
      logout()
      return null
    } finally {
      setLoading(false)
    }
  }, [logout])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  useEffect(() => {
    const handleUnauthorized = () => logout()
    window.addEventListener('ecovision:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('ecovision:unauthorized', handleUnauthorized)
  }, [logout])

  const login = async (credentials) => {
    const data = await authAPI.login(credentials)
    saveSession(data)
    return data
  }

  const register = async (payload) => {
    const data = await authAPI.register(payload)
    saveSession(data)
    return data
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
