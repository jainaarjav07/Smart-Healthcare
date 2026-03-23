import { motion } from 'framer-motion'
import { useAppStore } from '../../store'
import { StatCard, Badge, Avatar, Skeleton } from '../../components/ui'
import { mockAppointments, mockDoctors } from '../../lib/mockData'
import { formatDate, formatTime, statusColors, cn } from '../../lib/utils'
import { Link } from 'react-router-dom'

export default function PatientDashboard() {
  const { user } = useAppStore()
  const today = new Date().toISOString().split('T')[0]
  const upcomingAppts = mockAppointments.filter(a => a.patientId === 'p1' && a.status !== 'completed' && a.status !== 'cancelled')
  const nextAppt = upcomingAppts[0]
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Hero greeting */}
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
          {nextAppt && (
            <div className="bg-white/60 dark:bg-white/5 backdrop-blur-sm border border-[var(--border)] rounded-xl p-5 min-w-64">
              <p className="text-xs font-semibold text-[#00C9A7] uppercase tracking-wider mb-2">Next Appointment</p>
              <p className="font-semibold text-[var(--text)]">{nextAppt.doctorName}</p>
              <p className="text-sm text-[var(--muted)]">{nextAppt.doctorSpecialty}</p>
              <div className="flex items-center gap-2 mt-3">
                <span className="text-xs bg-[#00C9A7]/10 text-[#00C9A7] px-2 py-1 rounded-md font-medium">
                  {formatDate(nextAppt.date)}
                </span>
                <span className="text-xs bg-[var(--border)] text-[var(--muted)] px-2 py-1 rounded-md">
                  {formatTime(nextAppt.time)}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
                <span className="text-xs text-[var(--muted)]">Est. wait: ~12 min</span>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Visits" value={12} icon={<span className="text-xl">🏥</span>} color="teal" delay={0.1} />
        <StatCard title="Upcoming" value={upcomingAppts.length} icon={<span className="text-xl">📅</span>} color="blue" delay={0.2} />
        <StatCard title="Prescriptions" value={3} icon={<span className="text-xl">💊</span>} color="purple" delay={0.3} />
        <StatCard title="Lab Reports" value={5} icon={<span className="text-xl">🧪</span>} color="orange" delay={0.4} />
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
            ) : upcomingAppts.map((appt, i) => (
              <motion.div key={appt.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-[var(--bg)] hover:bg-[#00C9A7]/5 transition-colors">
                <Avatar name={appt.doctorName} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[var(--text)] text-sm">{appt.doctorName}</p>
                  <p className="text-xs text-[var(--muted)]">{appt.doctorSpecialty} · {appt.reason}</p>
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

        {/* Recommended doctors */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-[var(--text)]">Your Doctors</h2>
            <Link to="/patient/book-appointment" className="text-sm text-[#00C9A7] hover:underline">Find more →</Link>
          </div>
          <div className="space-y-3">
            {mockDoctors.slice(0, 4).map(doc => (
              <div key={doc.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[var(--bg)] transition-colors">
                <Avatar name={doc.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text)] truncate">{doc.name}</p>
                  <p className="text-xs text-[var(--muted)]">{doc.specialty}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-yellow-500">★ {doc.rating}</p>
                  <div className={cn('w-2 h-2 rounded-full ml-auto mt-1', doc.isAvailable ? 'bg-green-400' : 'bg-gray-300')} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Health summary */}
      <div className="glass-card p-6">
        <h2 className="font-semibold text-[var(--text)] mb-4">Health Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Blood Group', value: 'O+', icon: '🩸' },
            { label: 'Allergies', value: '2 known', icon: '⚠️' },
            { label: 'Conditions', value: '2 chronic', icon: '📋' },
            { label: 'Insurance', value: 'BlueCross', icon: '🛡️' }
          ].map(item => (
            <div key={item.label} className="bg-[var(--bg)] rounded-xl p-4 text-center">
              <span className="text-2xl">{item.icon}</span>
              <p className="stat-number font-bold text-[var(--text)] mt-2">{item.value}</p>
              <p className="text-xs text-[var(--muted)]">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
