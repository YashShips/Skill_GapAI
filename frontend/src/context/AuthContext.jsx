import { createContext, useState, useEffect, useContext } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
})

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const { data } = await api.get('/auth/me')
      if (data.success) {
        setUser(data.user)
      }
    } catch (error) {
      // Not authenticated, that's fine
    } finally {
      setLoading(false)
    }
  }

  const register = async (username, email, password) => {
    try {
      const { data } = await api.post('/auth/register', { username, email, password })
      if (data.success) {
        setUser(data.user)
        toast.success('Account created successfully!')
        return { success: true }
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed'
      toast.error(message)
      return { success: false, message }
    }
  }

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password })
      if (data.success) {
        setUser(data.user)
        toast.success('Welcome back!')
        return { success: true }
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed'
      toast.error(message)
      return { success: false, message }
    }
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
      setUser(null)
      toast.success('Logged out successfully')
    } catch (error) {
      toast.error('Logout failed')
    }
  }

  const loginWithGoogle = () => {
    window.location.href = `${API_URL}/auth/google`
  }

  return (
    <AuthContext.Provider value={{ user, loading, checkAuth, register, login, logout, loginWithGoogle }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

export default AuthContext
