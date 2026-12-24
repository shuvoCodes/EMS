import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { getMe, login as loginRequest } from '../api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('edu_expert_access_token')
    if (!token) {
      setLoading(false)
      return
    }
    getMe()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('edu_expert_access_token')
        localStorage.removeItem('edu_expert_refresh_token')
      })
      .finally(() => setLoading(false))
  }, [])

  const login = async (username, password) => {
    const response = await loginRequest(username, password)
    localStorage.setItem('edu_expert_access_token', response.access_token)
    localStorage.setItem('edu_expert_refresh_token', response.refresh_token)
    setUser(response.user)
    toast.success(`Welcome, ${response.user.full_name}`)
    navigate('/dashboard')
  }

  const logout = () => {
    localStorage.removeItem('edu_expert_access_token')
    localStorage.removeItem('edu_expert_refresh_token')
    setUser(null)
    navigate('/login')
  }

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
