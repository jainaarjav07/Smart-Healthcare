import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { useAppStore } from '../store'

const features = [
  { icon: '🗓️', title: 'Smart Scheduling', desc: 'AI-powered appointment booking with real-time availability and conflict detection.' },
  { icon: '📋', title: 'Electronic Health Records', desc: 'Comprehensive EHR with ICD-10 coding, prescriptions, and full audit trails.' },
  { icon: '🤖', title: 'ML Demand Prediction', desc: 'Forecast patient load with 94% accuracy using Prophet-based time series models.' },
  { icon: '⚡', title: 'Real-time Coordination', desc: 'WebSocket-powered live queue tracking and instant staff notifications.' },
  { icon: '🔒', title: 'HIPAA Compliant', desc: 'End-to-end encryption, role-based access control, and complete audit logging.' },
  { icon: '📊', title: 'Advanced Analytics', desc: 'Department-wise performance metrics, doctor leaderboards, and trend analysis.' }
]

const stats = [
  { value: '50K+', label: 'Patients Served' },
  { value: '500+', label: 'Healthcare Providers' },
  { value: '99.9%', label: 'Uptime SLA' },
  { value: '94%', label: 'Prediction Accuracy' }
]

const testimonials = [
  { name: 'Dr. Sarah Mitchell', role: 'Cardiologist, MediCore General', text: 'MediCore has transformed how I manage my patient schedule. The EHR system is intuitive and the ML predictions help us prepare for busy periods.', rating: 5 },
  { name: 'Alex Thompson', role: 'Patient', text: 'Booking appointments is so easy now. I can see real-time wait times and get reminders. The digital prescriptions are incredibly convenient.', rating: 5 },
  { name: 'Dr. James Chen', role: 'Neurologist', text: 'The analytics dashboard gives me insights I never had before. Patient outcomes have improved significantly since we adopted MediCore.', rating: 5 }
]

function AnimatedSection({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className={className}>
      {children}
    </motion.div>
  )
}

export default function LandingPage() {
  const { toggleTheme, theme } = useAppStore()

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 backdrop-blur-md bg-[var(--bg)]/80 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00C9A7] to-[#0A2540] flex items-center justify-center text-white font-bold text-sm">M</div>
          <span className="font-bold text-xl text-[var(--text)]" style={{ fontFamily: 'Plus Jakarta Sans' }}>MediCore</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-[var(--muted)]">
          <a href="#features" className="hover:text-[#00C9A7] transition-colors">Features</a>
          <a href="#stats" className="hover:text-[#00C9A7] transition-colors">Stats</a>
          <a href="#testimonials" className="hover:text-[#00C9A7] transition-colors">Testimonials</a>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleTheme} className="p-2 rounded-md hover:bg-[var(--border)] transition-colors text-[var(--muted)]">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <Link to="/login" className="px-4 py-2 text-sm font-medium text-[var(--text)] hover:text-[#00C9A7] transition-colors">Sign In</Link>
          <Link to="/signup" className="gradient-btn px-4 py-2 text-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-[#00C9A7]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#7C6FF7]/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-5xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium bg-[#00C9A7]/10 text-[#00C9A7] border border-[#00C9A7]/20 mb-6">
              ✨ Now with ML-powered demand forecasting
            </span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
            className="text-5xl md:text-7xl font-extrabold text-[var(--text)] mb-6 leading-tight" style={{ fontFamily: 'Plus Jakarta Sans' }}>
            Healthcare Management<br />
            <span className="bg-gradient-to-r from-[#00C9A7] to-[#7C6FF7] bg-clip-text text-transparent">Reimagined</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}
            className="text-xl text-[var(--muted)] mb-10 max-w-2xl mx-auto leading-relaxed">
            A unified platform for patients, doctors, and administrators. Smart scheduling, comprehensive EHR, and AI-powered insights — all in one place.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup" className="gradient-btn px-8 py-3.5 text-base font-semibold">
              Start Free Trial →
            </Link>
            <Link to="/login" className="px-8 py-3.5 text-base font-medium border border-[var(--border)] rounded-md text-[var(--text)] hover:border-[#00C9A7]/40 transition-colors">
              View Demo
            </Link>
          </motion.div>
        </div>

        {/* Hero dashboard preview */}
        <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8 }}
          className="max-w-5xl mx-auto mt-16 relative">
          <div className="glass-card p-6 overflow-hidden">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[{ label: 'Total Patients', value: '3,847', color: 'teal' }, { label: 'Active Doctors', value: '42', color: 'blue' }, { label: 'Today\'s Appts', value: '127', color: 'purple' }, { label: 'Occupancy', value: '78%', color: 'orange' }].map(s => (
                <div key={s.label} className="bg-[var(--bg)] rounded-xl p-4">
                  <p className="text-xs text-[var(--muted)] mb-1">{s.label}</p>
                  <p className="stat-number text-2xl font-bold text-[var(--text)]">{s.value}</p>
                </div>
              ))}
            </div>
            <div className="h-32 bg-gradient-to-r from-[#00C9A7]/20 via-[#7C6FF7]/20 to-[#0A2540]/20 rounded-xl flex items-center justify-center">
              <p className="text-[var(--muted)] text-sm">📊 Live Analytics Dashboard</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-16 px-6 border-y border-[var(--border)]">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <AnimatedSection key={s.label} className="text-center">
              <div className="stat-number text-4xl font-bold text-[#00C9A7] mb-2">{s.value}</div>
              <p className="text-sm text-[var(--muted)]">{s.label}</p>
            </AnimatedSection>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[var(--text)] mb-4" style={{ fontFamily: 'Plus Jakarta Sans' }}>Everything you need</h2>
            <p className="text-[var(--muted)] text-lg max-w-2xl mx-auto">A complete healthcare management ecosystem built for modern medical practices.</p>
          </AnimatedSection>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <AnimatedSection key={f.title}>
                <motion.div whileHover={{ y: -4 }} className="glass-card p-6 h-full">
                  <div className="text-3xl mb-4">{f.icon}</div>
                  <h3 className="text-lg font-semibold text-[var(--text)] mb-2">{f.title}</h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">{f.desc}</p>
                </motion.div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6 bg-gradient-to-b from-transparent to-[#00C9A7]/5">
        <div className="max-w-6xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[var(--text)] mb-4" style={{ fontFamily: 'Plus Jakarta Sans' }}>Trusted by healthcare professionals</h2>
          </AnimatedSection>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <AnimatedSection key={t.name}>
                <div className="glass-card p-6 h-full flex flex-col">
                  <div className="flex mb-3">
                    {Array.from({ length: t.rating }).map((_, j) => <span key={j} className="text-yellow-400">★</span>)}
                  </div>
                  <p className="text-sm text-[var(--muted)] leading-relaxed flex-1 mb-4">"{t.text}"</p>
                  <div>
                    <p className="font-semibold text-[var(--text)] text-sm">{t.name}</p>
                    <p className="text-xs text-[var(--muted)]">{t.role}</p>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <AnimatedSection>
          <div className="max-w-3xl mx-auto text-center glass-card p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#00C9A7]/10 to-[#7C6FF7]/10 pointer-events-none" />
            <h2 className="text-4xl font-bold text-[var(--text)] mb-4 relative" style={{ fontFamily: 'Plus Jakarta Sans' }}>Ready to transform your practice?</h2>
            <p className="text-[var(--muted)] mb-8 relative">Join 500+ healthcare providers already using MediCore.</p>
            <Link to="/signup" className="gradient-btn px-10 py-4 text-lg font-semibold inline-block relative">
              Get Started Free →
            </Link>
          </div>
        </AnimatedSection>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] py-8 px-6 text-center text-sm text-[var(--muted)]">
        <p>© 2024 MediCore. Built with ❤️ for better healthcare.</p>
      </footer>
    </div>
  )
}
