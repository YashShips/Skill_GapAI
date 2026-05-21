import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Mail, Lock, ArrowRight, Code2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './Auth.scss'

const Register = () => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { register, loginWithGoogle } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      return
    }
    setLoading(true)
    const result = await register(username, email, password)
    setLoading(false)
    if (result.success) navigate('/dashboard')
  }

  return (
    <div className="auth">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="auth__card"
      >
        <div className="auth__header">
          <div className="auth__logo">
            <Code2 size={24} />
          </div>
          <h1 className="auth__title">Create Account</h1>
          <p className="auth__subtitle">Start your interview preparation journey</p>
        </div>

        <button onClick={loginWithGoogle} className="btn-google auth__google">
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"/>
            <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"/>
            <path fill="#FBBC05" d="M3.964 10.71c-.18-.54-.282-1.116-.282-1.71s.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z"/>
            <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
          </svg>
          Continue with Google
        </button>

        <div className="auth__divider">
          <span>or sign up with email</span>
        </div>

        <form onSubmit={handleSubmit} className="auth__form">
          <div className="auth__field">
            <label className="auth__label">Username</label>
            <div className="auth__input-wrapper">
              <User size={18} className="auth__input-icon" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="johndoe"
                className="input-field auth__input"
                required
                minLength={3}
              />
            </div>
          </div>

          <div className="auth__field">
            <label className="auth__label">Email</label>
            <div className="auth__input-wrapper">
              <Mail size={18} className="auth__input-icon" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field auth__input"
                required
              />
            </div>
          </div>

          <div className="auth__field">
            <label className="auth__label">Password</label>
            <div className="auth__input-wrapper">
              <Lock size={18} className="auth__input-icon" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="input-field auth__input"
                required
                minLength={6}
              />
            </div>
          </div>

          <div className="auth__field">
            <label className="auth__label">Confirm Password</label>
            <div className="auth__input-wrapper">
              <Lock size={18} className="auth__input-icon" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat your password"
                className="input-field auth__input"
                required
              />
            </div>
            {confirmPassword && password !== confirmPassword && (
              <span className="auth__error">Passwords do not match</span>
            )}
          </div>

          <button 
            type="submit" 
            className="btn-primary auth__submit" 
            disabled={loading || password !== confirmPassword}
          >
            {loading ? <div className="spinner" /> : <>
              Create Account <ArrowRight size={18} />
            </>}
          </button>
        </form>

        <p className="auth__footer">
          Already have an account?{' '}
          <Link to="/login" className="auth__link">Sign in</Link>
        </p>
      </motion.div>
    </div>
  )
}

export default Register
