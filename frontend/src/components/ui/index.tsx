import { cn } from '../../lib/utils'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

interface StatCardProps {
  title: string
  value: number | string
  suffix?: string
  prefix?: string
  change?: number
  icon: React.ReactNode
  color?: string
  delay?: number
}

export function StatCard({ title, value, suffix = '', prefix = '', change, icon, color = 'teal', delay = 0 }: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0)
  const numericValue = typeof value === 'number' ? value : parseInt(value as string) || 0

  useEffect(() => {
    let start = 0
    const duration = 1200
    const step = (timestamp: number) => {
      if (!start) start = timestamp
      const progress = Math.min((timestamp - start) / duration, 1)
      setDisplayValue(Math.floor(progress * numericValue))
      if (progress < 1) requestAnimationFrame(step)
    }
    const timer = setTimeout(() => requestAnimationFrame(step), delay * 1000)
    return () => clearTimeout(timer)
  }, [numericValue, delay])

  const colorMap: Record<string, string> = {
    teal: 'from-teal-400/20 to-teal-600/10 text-teal-600',
    blue: 'from-blue-400/20 to-blue-600/10 text-blue-600',
    purple: 'from-purple-400/20 to-purple-600/10 text-purple-600',
    orange: 'from-orange-400/20 to-orange-600/10 text-orange-600',
    green: 'from-green-400/20 to-green-600/10 text-green-600',
    red: 'from-red-400/20 to-red-600/10 text-red-600'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="glass-card p-6 hover:shadow-lg transition-shadow duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn('p-3 rounded-xl bg-gradient-to-br', colorMap[color])}>
          {icon}
        </div>
        {change !== undefined && (
          <span className={cn('text-xs font-medium px-2 py-1 rounded-full', change >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
          </span>
        )}
      </div>
      <div className="stat-number text-3xl font-bold text-[var(--text)] mb-1">
        {prefix}{typeof value === 'number' ? displayValue.toLocaleString() : value}{suffix}
      </div>
      <p className="text-sm text-[var(--muted)]">{title}</p>
    </motion.div>
  )
}

interface SkeletonProps { className?: string; lines?: number }
export function Skeleton({ className, lines = 1 }: SkeletonProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={cn('skeleton h-4 rounded', i === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full')} />
      ))}
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className="skeleton w-12 h-12 rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-3 w-1/3" />
        </div>
      </div>
      <div className="skeleton h-8 w-2/3" />
      <div className="skeleton h-3 w-1/2" />
    </div>
  )
}

interface BadgeProps { children: React.ReactNode; variant?: 'default' | 'success' | 'warning' | 'error' | 'info'; className?: string }
export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700',
    error: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700'
  }
  return <span className={cn('badge', variants[variant], className)}>{children}</span>
}

interface AvatarProps { name: string; src?: string; size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }
export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-xl' }
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  const colors = ['from-teal-400 to-teal-600', 'from-blue-400 to-blue-600', 'from-purple-400 to-purple-600', 'from-orange-400 to-orange-600']
  const colorIdx = name.charCodeAt(0) % colors.length

  return (
    <div className={cn('rounded-full flex items-center justify-center font-semibold text-white bg-gradient-to-br flex-shrink-0', sizes[size], colors[colorIdx], className)}>
      {src ? <img src={src} alt={name} className="w-full h-full rounded-full object-cover" /> : initials}
    </div>
  )
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: React.ReactNode
}
export function Button({ children, variant = 'primary', size = 'md', loading, icon, className, disabled, ...props }: ButtonProps) {
  const variants = {
    primary: 'gradient-btn text-white',
    secondary: 'bg-[var(--card)] border border-[var(--border)] text-[var(--text)] hover:bg-opacity-80',
    ghost: 'text-[var(--muted)] hover:bg-[var(--border)] hover:text-[var(--text)]',
    danger: 'bg-red-500 text-white hover:bg-red-600',
    outline: 'border border-[#00C9A7] text-[#00C9A7] hover:bg-[#00C9A7]/10'
  }
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' }
  return (
    <button
      className={cn('inline-flex items-center gap-2 font-medium rounded-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed', variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : icon}
      {children}
    </button>
  )
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}
export function Input({ label, error, icon, className, ...props }: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="text-sm font-medium text-[var(--text)]">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]">{icon}</span>}
        <input className={cn('input-field', icon ? 'pl-10' : undefined, error ? 'border-red-400' : undefined, className)} {...props} />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}

export function Select({ label, error, children, className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="text-sm font-medium text-[var(--text)]">{label}</label>}
      <select className={cn('input-field', error && 'border-red-400', className)} {...props}>{children}</select>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}

export function Toast({ message, type = 'info', onClose }: { message: string; type?: 'success' | 'error' | 'warning' | 'info'; onClose: () => void }) {
  const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' }
  const colors = { success: 'border-green-400 bg-green-50', error: 'border-red-400 bg-red-50', warning: 'border-yellow-400 bg-yellow-50', info: 'border-blue-400 bg-blue-50' }
  useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t) }, [onClose])
  return (
    <motion.div initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 100 }}
      className={cn('flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg text-sm font-medium', colors[type])}>
      <span>{icons[type]}</span>
      <span className="text-[var(--text)]">{message}</span>
      <button onClick={onClose} className="ml-auto text-[var(--muted)] hover:text-[var(--text)]">✕</button>
    </motion.div>
  )
}
