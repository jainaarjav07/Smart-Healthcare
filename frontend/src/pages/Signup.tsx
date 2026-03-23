import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '../store'
import { Button, Input, Select } from '../components/ui'
import type { Role } from '../types'

const roles: { value: Role; label: string; icon: string; desc: string }[] = [
  { value: 'patient', label: 'Patient', icon: '🧑', desc: 'Book appointments, view records' },
  { value: 'doctor', label: 'Doctor', icon: '👨⚕️', desc: 'Manage schedule, update EHR' },
  { value: 'admin', label: 'Administrator', icon: '⚙️', desc: 'Full system access' }
]

export default function SignupPage() {
  const [step, setStep] = useState(1)
  const [role, setRole] = useState<Role | null>(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', specialty: '', hospital: '' })
  const [loading, setLoading] = useState(false)
  const { setUser, setToken } = useAppStore()
  const navigate = useNavigate()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))
    const user = { id: 'new-' + Date.now(), name: form.name, email: form.email, role: role!, createdAt: new Date().toISOString() }
    setUser(user)
    setToken('new-jwt-token-' + role)
    navigate(`/${role}/dashboard`)
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] px-4 py-12">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-[#7C6FF7]/8 rounded-full blur-3xl" />
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00C9A7] to-[#0A2540] flex items-center justify-center text-white font-bold">M</div>
            <span className="font-bold text-2xl text-[var(--text)]" style={{ fontFamily: 'Plus Jakarta Sans' }}>MediCore</span>
          </Link>
          <h1 className="text-2xl font-bold text-[var(--text)]">Create your account</h1>
          <div className="flex items-center justify-center gap-2 mt-3">
            {[1, 2].map(s => (
              <div key={s} className={`h-1.5 rounded-full transition-all duration-300 ${s <= step ? 'bg-[#00C9A7] w-8' : 'bg-[var(--border)] w-4'}`} />
            ))}
          </div>
        </div>

        <div className="glass-card p-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-lg font-semibold text-[var(--text)] mb-4">I am a...</h2>
                <div className="space-y-3">
                  {roles.map(r => (
                    <button key={r.value} onClick={() => setRole(r.value)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${role === r.value ? 'border-[#00C9A7] bg-[#00C9A7]/5' : 'border-[var(--border)] hover:border-[#00C9A7]/40'}`}>
                      <span className="text-2xl">{r.icon}</span>
                      <div>
                        <p className="font-semibold text-[var(--text)]">{r.label}</p>
                        <p className="text-xs text-[var(--muted)]">{r.desc}</p>
                      </div>
                      {role === r.value && <span className="ml-auto text-[#00C9A7]">✓</span>}
                    </button>
                  ))}
                </div>
                <Button onClick={() => setStep(2)} disabled={!role} className="w-full justify-center mt-6 py-3">Continue →</Button>
              </motion.div>
            )}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-lg font-semibold text-[var(--text)] mb-4">Your details</h2>
                <form onSubmit={handleSignup} className="space-y-4">
                  <Input label="Full Name" value={form.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, name: e.target.value }))} placeholder="John Doe" required />
                  <Input label="Email" type="email" value={form.email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" required />
                  <Input label="Password" type="password" value={form.password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Min. 8 characters" required />
                  <Input label="Phone" type="tel" value={form.phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+1-555-0000" />
                  {role === 'doctor' && (
                    <>
                      <Input label="Specialty" value={form.specialty} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, specialty: e.target.value }))} placeholder="e.g. Cardiology" required />
                      <Input label="Hospital / Clinic" value={form.hospital} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, hospital: e.target.value }))} placeholder="Hospital name" required />
                    </>
                  )}
                  <div className="flex gap-3 pt-2">
                    <Button type="button" variant="secondary" onClick={() => setStep(1)} className="flex-1 justify-center">← Back</Button>
                    <Button type="submit" loading={loading} className="flex-1 justify-center">Create Account</Button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="text-center text-sm text-[var(--muted)] mt-6">
          Already have an account? <Link to="/login" className="text-[#00C9A7] font-medium hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  )
}
