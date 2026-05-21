import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Code2, 
  Menu, 
  X, 
  LogOut, 
  User, 
  LayoutDashboard, 
  FileSearch,
  Sparkles
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './Navbar.scss'

const Navbar = () => {
  const { user, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path) => location.pathname === path

  const handleLogout = async () => {
    await logout()
    navigate('/')
    setProfileOpen(false)
  }

  const navLinks = user
    ? [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/analyze', label: 'Analyze', icon: FileSearch },
      ]
    : []

  return (
    <motion.nav 
      className="navbar"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <div className="navbar__container">
        <Link to="/" className="navbar__brand">
          <div className="navbar__logo">
            <Code2 size={24} />
          </div>
          <span className="navbar__title">Resume<span className="gradient-text">Coder</span></span>
        </Link>

        <div className="navbar__links">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`navbar__link ${isActive(link.path) ? 'active' : ''}`}
            >
              <link.icon size={16} />
              {link.label}
            </Link>
          ))}
        </div>

        <div className="navbar__actions">
          {user ? (
            <div className="navbar__profile">
              <button 
                className="navbar__profile-btn"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={user.username} className="navbar__avatar" />
                ) : (
                  <div className="navbar__avatar-placeholder">
                    <User size={16} />
                  </div>
                )}
                <span className="navbar__username">{user.username}</span>
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    className="navbar__dropdown"
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="navbar__dropdown-header">
                      <span className="navbar__dropdown-name">{user.username}</span>
                      <span className="navbar__dropdown-email">{user.email}</span>
                    </div>
                    <div className="navbar__dropdown-divider" />
                    <button onClick={handleLogout} className="navbar__dropdown-item">
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="navbar__auth">
              <Link to="/login" className="navbar__login">Sign In</Link>
              <Link to="/register" className="btn-primary navbar__signup">
                <Sparkles size={16} />
                Get Started
              </Link>
            </div>
          )}
        </div>

        <button 
          className="navbar__mobile-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="navbar__mobile"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="navbar__mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                <link.icon size={18} />
                {link.label}
              </Link>
            ))}
            {user ? (
              <button onClick={handleLogout} className="navbar__mobile-link">
                <LogOut size={18} />
                Sign Out
              </button>
            ) : (
              <>
                <Link to="/login" className="navbar__mobile-link" onClick={() => setMobileOpen(false)}>
                  Sign In
                </Link>
                <Link to="/register" className="navbar__mobile-link" onClick={() => setMobileOpen(false)}>
                  Get Started
                </Link>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

export default Navbar
