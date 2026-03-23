import { motion } from 'framer-motion'
import { useAppStore } from '../../store'
import { useDataStore } from '../../store/dataStore'
import { StatCard, Badge, Avatar } from '../../components/ui'
import { formatDate, formatTime, statusColors, cn } from '../../lib/utils'
import { Link } from 'react-router-dom'

export default function PatientDashboard() {
  const { user } = useAppStore()
  const { appointments, doctors, optimizerEvents } = useDataStore()

  const myAppts = appointments.filter(a => a.patientId === (user?.id || 'p1'))
  const upcomingAppts = myAppts.filter(a => !['completed', 'cancelled'].includes(a.status))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const nextAppt = upcomingAppts[0]
  const completedCount = myAppts.filter(a => a.status === 'completed').length

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const recentAIEvents = optimizerEvents.slice(0, 3)

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#00C9A7]/10 to-[#7C6FF7]/10 pointer-events-none" />
        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-[var(--muted)] text-sm mb-1">{greeting} 👋</p>
            <h1 className="text-3xl font-bold text-[var(--text)] mb-2" style={{ fontFamily: 'Plus Jakarta Sans' }}>
              {user?.name || 'Alex Thompson'}
            </h1>
            <p className="text-[var(--muted)]">Here's your health overview for today.</p>
          </div>
          {nextAppt ? (
            <div className="bg-white/60 dark:bg-white/5 backdrop-blur-sm border border-[var(--border)] rounded-xl p-5 min-w-64">
              <p className="text-xs font-semibold text-[#00C9A7] uppercase tracking-wider mb-2">Next Appointment</p>
              <p className="font-semibold text-[var(--text)]">{nextAppt.doctorName}</p>
              <p className="text-sm text-[var(--muted)]">{nextAppt.doctorSpecialty}</p>
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <span className="text-xs bg-[#00C9A7]/10 text-[#00C9A7] px-2 py-1 rounded-md font-medium">{formatDate(nextAppt.date)}</span>
                <span className="text-xs bg-[var(--border)] text-[var(--muted)] px-2 py-1 rounded-md">{formatTime(nextAppt.time)}</span>
              </div>
              {nextAppt.notes?.includes('🤖') && (
                <p className="text-xs text-[#00C9A7] mt-2 font-medium">🤖 AI Optimized slot</p>
              )}
            </div>
          ) : (
            <Link to="/patient/book-appointment"
              className="gradient-btn px-6 py-3 text-sm font-semibold">
              + Book Appointment
            </Link>
          )}
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Visits" value={myAppts.length} icon={<span className="text-xl">🏥</span>} color="teal" delay={0.1} />
        <StatCard title="Upcoming" value={upcomingAppts.length} icon={<span className="text-xl">📅</span>} color="blue" delay={0.2} />
        <StatCard title="Completed" value={completedCount} icon={<span className="text-xl">✅</span>} color="green" delay={0.3} />
        <StatCard title="Doctors" value={doctors.length} icon={<span className="text-xl">👨‍⚕️</span>} color="purple" delay={0.4} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upcoming appointments */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-[var(--text)]">Upcoming Appointments</h2>
            <Link to="/patient/appointments" className="text-sm text-[#00C9A7] hover:underline">View all →</Link>
          </div>
          <div className="space-y-3">
            {upcomingAppts.length === 0 ? (
              <div className="text-center py-8 text-[var(--muted)]">
                <p className="text-4xl mb-2">📅</p>
                <p className="text-sm">No upcoming appointments</p>
                <Link to="/patient/book-appointment" className="text-[#00C9A7] text-sm hover:underline mt-1 inline-block">Book one now →</Link>
              </div>
            ) : upcomingAppts.slice(0, 4).map((appt, i) => (
              <motion.div key={appt.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-[var(--bg)] hover:bg-[#00C9A7]/5 transition-colors">
                <Avatar name={appt.doctorName} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[var(--text)] text-sm">{appt.doctorName}</p>
                  <p className="text-xs text-[var(--muted)] truncate">{appt.reason}</p>
                  {appt.notes?.includes('🤖') && <p className="text-xs text-[#00C9A7]">🤖 AI slot</p>}
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-[var(--text)]">{formatDate(appt.date)}</p>
                  <p className="text-xs text-[var(--muted)]">{formatTime(appt.time)}</p>
                </div>
                <Badge variant={appt.status === 'confirmed' ? 'success' : appt.status === 'scheduled' ? 'info' : 'warning'}>
                  {appt.status}
                </Badge>
              </motion.div>
            ))}
          </div>
          <Link to="/patient/book-appointment"
            className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-[var(--border)] text-sm text-[var(--muted)] hover:border-[#00C9A7]/40 hover:text-[#00C9A7] transition-all">
            + Book New Appointment
          </Link>
        </div>

        {/* Doctors + AI events */}
        <div className="space-y-4">
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-[var(--text)]">Available Doctors</h2>
              <Link to="/patient/book-appointment" className="text-sm text-[#00C9A7] hover:underline">Book →</Link>
            </div>
            <div className="space-y-3">
              {doctors.filter(d => d.isAvailable).slice(0, 4).map(doc => (
                <div key={doc.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--bg)] transition-colors">
                  <Avatar name={doc.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--text)] truncate">{doc.name}</p>
                    <p className="text-xs text-[var(--muted)]">{doc.specialty}</p>
                  </div>
                  <span className="text-xs text-yellow-500">★ {doc.rating}</span>
                </div>
              ))}
            </div>
          </div>

          {recentAIEvents.length > 0 && (
            <div className="glass-card p-5">
              <h2 className="font-semibold text-[var(--text)] mb-3 flex items-center gap-2">
                <span>🤖</span> AI Optimizer Activity
              </h2>
              <div className="space-y-2">
                {recentAIEvents.map(ev => (
                  <div key={ev.id} className="text-xs bg-[#00C9A7]/10 border border-[#00C9A7]/20 rounded-lg p-2 text-[var(--text)]">
                    {ev.message}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
