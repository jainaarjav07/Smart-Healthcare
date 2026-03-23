import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '../../store'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui'

interface NavItem { label: string; path: string; icon: string; badge?: number }

const patientNav: NavItem[] = [
  { label: 'Dashboard', path: '/patient/dashboard', icon: '🏠' },
  { label: 'Book Appointment', path: '/patient/book-appointment', icon: '📅' },
  { label: 'My Appointments', path: '/patient/appointments', icon: '📋' },
  { label: 'Health Records', path: '/patient/records', icon: '🗂️' },
  { label: 'Profile', path: '/patient/profile', icon: '👤' }
]

const doctorNav: NavItem[] = [
  { label: 'Dashboard', path: '/doctor/dashboard', icon: '🏥' },
  { label: 'My Schedule', path: '/doctor/schedule', icon: '📆' },
  { label: 'Patients', path: '/doctor/patients', icon: '👥' }
]

const adminNav: NavItem[] = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: '⚙️' },
  { label: 'Appointments', path: '/admin/appointments', icon: '📅' },
  { label: 'Doctors', path: '/admin/doctors', icon: '👨‍⚕️' },
  { label: 'Analytics', path: '/admin/analytics', icon: '📊' },
  { label: 'ML Predictions', path: '/admin/predictions', icon: '🤖' },
  { label: 'Settings', path: '/admin/settings', icon: '🔧' }
]

export function Sidebar() {
  const { user, sidebarOpen, setSidebarOpen, toggleTheme, theme, logout, setCommandPaletteOpen, notifications } = useAppStore()
  const navigate = useNavigate()
  const [showUserMenu, setShowUserMenu] = useState(false)

  const navItems = user?.role === 'patient' ? patientNav : user?.role === 'doctor' ? doctorNav : adminNav
  const unreadCount = notifications.filter(n => !n.read).length

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 240 : 0, opacity: sidebarOpen ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className={cn('fixed left-0 top-0 h-full z-30 overflow-hidden lg:relative lg:opacity-100', sidebarOpen ? 'lg:w-60' : 'lg:w-0')}
      >
        <div className="w-60 h-full flex flex-col glass-card rounded-none border-r border-[var(--border)] bg-[var(--card)]">
          {/* Logo */}
          <div className="flex items-center gap-3 px-5 py-5 border-b border-[var(--border)]">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00C9A7] to-[#0A2540] flex items-center justify-center text-white font-bold text-sm">M</div>
            <span className="font-bold text-lg text-[var(--text)]" style={{ fontFamily: 'Plus Jakarta Sans' }}>MediCore</span>
          </div>

          {/* Command palette hint */}
          <button onClick={() => setCommandPaletteOpen(true)}
            className="mx-3 mt-3 flex items-center gap-2 px-3 py-2 rounded-md text-xs text-[var(--muted)] border border-[var(--border)] hover:border-[#00C9A7]/40 transition-colors">
            <span>🔍</span><span className="flex-1 text-left">Quick search...</span>
            <kbd className="bg-[var(--border)] px-1.5 py-0.5 rounded text-[10px]">⌘K</kbd>
          </button>

          {/* Nav */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            <p className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider px-3 mb-2">
              {user?.role === 'patient' ? 'Patient Portal' : user?.role === 'doctor' ? 'Doctor Portal' : 'Admin Center'}
            </p>
            {navItems.map(item => (
              <NavLink key={item.path} to={item.path}
                className={({ isActive }) => cn('sidebar-item', isActive && 'active')}>
                <span className="text-base">{item.icon}</span>
                <span>{item.label}</span>
                {item.badge && <span className="ml-auto bg-[#00C9A7] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{item.badge}</span>}
              </NavLink>
            ))}
          </nav>

          {/* Bottom */}
          <div className="px-3 py-4 border-t border-[var(--border)] space-y-2">
            <button onClick={toggleTheme} className="sidebar-item w-full">
              <span>{theme === 'light' ? '🌙' : '☀️'}</span>
              <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
            </button>
            {unreadCount > 0 && (
              <div className="sidebar-item">
                <span>🔔</span><span>Notifications</span>
                <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{unreadCount}</span>
              </div>
            )}
            <div className="relative">
              <button onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-[var(--border)] transition-colors">
                <Avatar name={user?.name || 'User'} size="sm" />
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium text-[var(--text)] truncate">{user?.name}</p>
                  <p className="text-xs text-[var(--muted)] capitalize">{user?.role}</p>
                </div>
                <span className="text-[var(--muted)] text-xs">⋮</span>
              </button>
              <AnimatePresence>
                {showUserMenu && (
                  <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }}
                    className="absolute bottom-full left-0 right-0 mb-1 glass-card p-1 z-10">
                    <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-md transition-colors">
                      🚪 Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  )
}

export function TopBar({ title }: { title: string }) {
  const { setSidebarOpen, sidebarOpen, notifications } = useAppStore()
  const unread = notifications.filter(n => !n.read).length

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-[var(--border)] bg-[var(--card)] backdrop-blur-md sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-md hover:bg-[var(--border)] transition-colors text-[var(--muted)]">
          ☰
        </button>
        <h1 className="text-lg font-semibold text-[var(--text)]">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-md hover:bg-[var(--border)] transition-colors text-[var(--muted)]">
          🔔
          {unread > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />}
        </button>
      </div>
    </header>
  )
}
