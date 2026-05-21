import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const AuthCallback = () => {
  const navigate = useNavigate()
  const { checkAuth } = useAuth()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('success') === 'true') {
      checkAuth().then(() => {
        navigate('/dashboard')
      })
    } else {
      navigate('/login')
    }
  }, [navigate, checkAuth])

  return (
    <div className="loading-screen">
      <div className="spinner" />
      <p style={{ marginTop: 16, color: 'var(--text-secondary)' }}>Authenticating...</p>
    </div>
  )
}

export default AuthCallback
