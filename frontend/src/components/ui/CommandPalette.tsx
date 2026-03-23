import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../../store'
import { cn } from '../../lib/utils'

const commands = [
  { id: 'patient-dashboard', label: 'Patient Dashboard', path: '/patient/dashboard', role: 'patient', icon: '🏠' },
  { id: 'book-appointment', label: 'Book Appointment', path: '/patient/book-appointment', role: 'patient', icon: '📅' },
  { id: 'my-records', label: 'My Health Records', path: '/patient/records', role: 'patient', icon: '📋' },
  { id: 'doctor-dashboard', label: 'Doctor Dashboard', path: '/doctor/dashboard', role: 'doctor', icon: '🏥' },
  { id: 'my-schedule', label: 'My Schedule', path: '/doctor/schedule', role: 'doctor', icon: '📆' },
  { id: 'admin-dashboard', label: 'Admin Dashboard', path: '/admin/dashboard', role: 'admin', icon: '⚙️' },
  { id: 'analytics', label: 'Analytics', path: '/admin/analytics', role: 'admin', icon: '📊' },
  { id: 'predictions', label: 'ML Predictions', path: '/admin/predictions', role: 'admin', icon: '🤖' },
]

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, user } = useAppStore()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = commands.filter(c =>
    (!user || c.role === user.role || user.role === 'admin') &&
    c.label.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setCommandPaletteOpen(true) }
      if (e.key === 'Escape') setCommandPaletteOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [setCommandPaletteOpen])

  useEffect(() => {
    if (commandPaletteOpen) { setQuery(''); setSelected(0); setTimeout(() => inputRef.current?.focus(), 50) }
  }, [commandPaletteOpen])

  const handleSelect = (path: string) => {
    navigate(path)
    setCommandPaletteOpen(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, filtered.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)) }
    if (e.key === 'Enter' && filtered[selected]) handleSelect(filtered[selected].path)
  }

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] bg-black/40 backdrop-blur-sm"
          onClick={() => setCommandPaletteOpen(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: -20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
            className="glass-card w-full max-w-lg mx-4 overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)]">
              <span className="text-[var(--muted)]">⌘</span>
              <input ref={inputRef} value={query} onChange={e => { setQuery(e.target.value); setSelected(0) }}
                onKeyDown={handleKeyDown} placeholder="Search pages, actions..."
                className="flex-1 bg-transparent outline-none text-[var(--text)] placeholder-[var(--muted)] text-sm" />
              <kbd className="text-xs text-[var(--muted)] bg-[var(--border)] px-1.5 py-0.5 rounded">ESC</kbd>
            </div>
            <div className="max-h-64 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="text-center text-[var(--muted)] text-sm py-8">No results found</p>
              ) : filtered.map((cmd, i) => (
                <button key={cmd.id} onClick={() => handleSelect(cmd.path)}
                  className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors text-left', i === selected ? 'bg-[#00C9A7]/10 text-[#00C9A7]' : 'text-[var(--text)] hover:bg-[var(--border)]')}>
                  <span>{cmd.icon}</span>
                  <span>{cmd.label}</span>
                  <span className="ml-auto text-xs text-[var(--muted)] capitalize">{cmd.role}</span>
                </button>
              ))}
            </div>
            <div className="px-4 py-2 border-t border-[var(--border)] flex items-center gap-4 text-xs text-[var(--muted)]">
              <span>↑↓ navigate</span><span>↵ select</span><span>ESC close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
