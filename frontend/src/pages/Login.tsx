import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppStore } from '../store'
import { Button, Input } from '../components/ui'
import type { Role } from '../types'

const demoAccounts = [
  { role: 'patient' as Role, email: 'alex.thompson@email.com', name: 'Alex Thompson', id: 'p1' },
  { role: 'doctor' as Role, email: 'sarah.mitchell@medicore.com', name: 'Dr. Sarah Mitchell', id: 'd1' },
  { role: 'admin' as Role, email: 'admin@medicore.com', name: 'Admin User', id: 'admin1' }
]

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { setUser, setToken } = useAppStore()
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    await new Promise(r => setTimeout(r, 800))
    const account = demoAccounts.find(a => a.email === email)
    if (account && password === 'demo123') {
      setUser({ id: account.id, name: account.name, email: account.email, role: account.role, createdAt: new Date().toISOString() })
      setToken('demo-jwt-token-' + account.role)
      navigate(`/${account.role}/dashboard`)
    } else {
      setError('Invalid credentials. Use demo accounts below.')
    }
    setLoading(false)
  }

  const loginAs = (account: typeof demoAccounts[0]) => {
    setUser({ id: account.id, name: account.name, email: account.email, role: account.role, createdAt: new Date().toISOString() })
    setToken('demo-jwt-token-' + account.role)
    navigate(`/${account.role}/dashboard`)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00C9A7]/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#7C6FF7]/8 rounded-full blur-3xl" />
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00C9A7] to-[#0A2540] flex items-center justify-center text-white font-bold">M</div>
            <span className="font-bold text-2xl text-[var(--text)]" style={{ fontFamily: 'Plus Jakarta Sans' }}>MediCore</span>
          </Link>
          <h1 className="text-2xl font-bold text-[var(--text)]">Welcome back</h1>
          <p className="text-[var(--muted)] text-sm mt-1">Sign in to your account</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleLogin} className="space-y-4">
            <Input label="Email address" type="email" value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} placeholder="you@example.com" required />
            <Input label="Password" type="password" value={password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)} placeholder="••••••••" required />
            {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-md">{error}</p>}
            <Button type="submit" loading={loading} className="w-full justify-center py-3">Sign In</Button>
          </form>

          <div className="mt-6">
            <div className="relative flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-[var(--border)]" />
              <span className="text-xs text-[var(--muted)]">Quick demo access</span>
              <div className="flex-1 h-px bg-[var(--border)]" />
            </div>
            <div className="space-y-2">
              {demoAccounts.map(acc => (
                <button key={acc.role} onClick={() => loginAs(acc)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-md border border-[var(--border)] hover:border-[#00C9A7]/40 hover:bg-[#00C9A7]/5 transition-all text-left">
                  <span className="text-xl">{acc.role === 'patient' ? '🧑' : acc.role === 'doctor' ? '👨‍⚕️' : '⚙️'}</span>
                  <div>
                    <p className="text-sm font-medium text-[var(--text)]">{acc.name}</p>
                    <p className="text-xs text-[var(--muted)] capitalize">{acc.role} Portal</p>
                  </div>
                  <span className="ml-auto text-xs text-[#00C9A7]">→</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-sm text-[var(--muted)] mt-6">
          Don't have an account? <Link to="/signup" className="text-[#00C9A7] font-medium hover:underline">Sign up</Link>
        </p>
      </motion.div>
    </div>
  )
}
