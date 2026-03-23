import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '../../store'
import { useDataStore } from '../../store/dataStore'
import { StatCard, Badge, Avatar, Button } from '../../components/ui'
import { formatTime, statusColors, cn } from '../../lib/utils'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const weeklyData = [
  { day: 'Mon', patients: 18 }, { day: 'Tue', patients: 22 }, { day: 'Wed', patients: 19 },
  { day: 'Thu', patients: 25 }, { day: 'Fri', patients: 21 }, { day: 'Sat', patients: 12 }, { day: 'Sun', patients: 8 }
]

export default function DoctorDashboard() {
  const { user } = useAppStore()
  const { appointments, doctors, toggleDoctorAvailability, completeAppointment,
          confirmAppointment, updateAppointment, runSlotOptimizer, optimizerEvents, waitlist } = useDataStore()

  const doctorId = user?.id || 'd1'
  const doctor = doctors.find(d => d.id === doctorId) || doctors[0]
  const today = new Date().toISOString().split('T')[0]
  const todayAppts = appointments.filter(a => a.doctorId === doctorId && a.date === today)
    .sort((a, b) => a.time.localeCompare(b.time))

  const myWaitlist = waitlist.filter(w => w.doctorId === doctorId && !w.notified)
  const recentAIEvents = optimizerEvents.filter(e => e.doctorId === doctorId).slice(0, 5)

  const [toast, setToast] = useState<string | null>(null)
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const handleComplete = (apptId: string, date: string) => {
    completeAppointment(apptId)
    const events = runSlotOptimizer(doctorId, date)
    if (events.length > 0) showToast(`🤖 AI: ${events[0].message}`)
    else showToast('Appointment completed')
  }

  return (
    <div className="space-y-6 max-w-6xl">
      {toast && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="fixed top-4 right-4 z-50 bg-[#00C9A7] text-white px-4 py-3 rounded-lg shadow-lg text-sm font-medium max-w-sm">
          {toast}
        </motion.div>
      )}

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0A2540]/5 to-[#7C6FF7]/10 pointer-events-none" />
        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={doctor?.name || 'Doctor'} size="xl" />
            <div>
              <h1 className="text-2xl font-bold text-[var(--text)]">{user?.name || doctor?.name}</h1>
              <p className="text-[var(--muted)]">{doctor?.specialty} · {doctor?.hospital}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-yellow-500 text-sm">★ {doctor?.rating}</span>
                <span className="text-xs text-[var(--muted)]">({doctor?.reviewCount} reviews)</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[var(--muted)]">Availability:</span>
            <button onClick={() => { toggleDoctorAvailability(doctorId); showToast(doctor?.isAvailable ? 'Set to unavailable' : 'Set to available') }}
              className={cn('relative w-12 h-6 rounded-full transition-colors duration-300', doctor?.isAvailable ? 'bg-[#00C9A7]' : 'bg-gray-300')}>
              <span className={cn('absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-300', doctor?.isAvailable ? 'translate-x-7' : 'translate-x-1')} />
            </button>
            <Badge variant={doctor?.isAvailable ? 'success' : 'default'}>{doctor?.isAvailable ? 'Available' : 'Unavailable'}</Badge>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Today's Patients" value={todayAppts.filter(a => a.status !== 'cancelled').length} icon={<span className="text-xl">👥</span>} color="teal" delay={0.1} />
        <StatCard title="Completed Today" value={todayAppts.filter(a => a.status === 'completed').length} icon={<span className="text-xl">✅</span>} color="green" delay={0.2} />
        <StatCard title="Waitlisted" value={myWaitlist.length} icon={<span className="text-xl">⏳</span>} color="orange" delay={0.3} />
        <StatCard title="AI Optimizations" value={recentAIEvents.length} icon={<span className="text-xl">🤖</span>} color="purple" delay={0.4} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's queue */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-[var(--text)]">Today's Patient Queue</h2>
            <span className="text-xs text-[var(--muted)] bg-[var(--bg)] px-2 py-1 rounded-md">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>
          </div>
          <div className="space-y-3">
            {todayAppts.length === 0 ? (
              <div className="text-center py-8 text-[var(--muted)]">
                <p className="text-4xl mb-2">🎉</p>
                <p className="text-sm">No appointments today</p>
              </div>
            ) : todayAppts.map((appt, i) => (
              <motion.div key={appt.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                className={cn('flex items-center gap-4 p-4 rounded-xl bg-[var(--bg)] transition-colors group', appt.status === 'cancelled' && 'opacity-40')}>
                <div className="w-8 h-8 rounded-full bg-[#00C9A7]/10 text-[#00C9A7] flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {i + 1}
                </div>
                <Avatar name={appt.patientName} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[var(--text)] text-sm">{appt.patientName}</p>
                  <p className="text-xs text-[var(--muted)] truncate">{appt.reason}</p>
                  {appt.notes?.includes('🤖') && <p className="text-xs text-[#00C9A7]">🤖 AI slot</p>}
                </div>
                <div className="text-center flex-shrink-0">
                  <p className="text-xs font-medium text-[var(--text)]">{formatTime(appt.time)}</p>
                  <p className="text-xs text-[var(--muted)]">{appt.duration}min</p>
                </div>
                <span className={cn('badge flex-shrink-0', statusColors[appt.status])}>{appt.status}</span>
                {!['completed', 'cancelled'].includes(appt.status) && (
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    {appt.status === 'scheduled' && (
                      <Button size="sm" variant="outline" onClick={() => { confirmAppointment(appt.id); showToast('Confirmed') }} className="text-xs py-1">✓</Button>
                    )}
                    {appt.status === 'confirmed' && (
                      <Button size="sm" onClick={() => { updateAppointment(appt.id, { status: 'in-progress' }); showToast('Started') }} className="text-xs py-1">▶</Button>
                    )}
                    {appt.status === 'in-progress' && (
                      <Button size="sm" onClick={() => handleComplete(appt.id, appt.date)} className="text-xs py-1 bg-green-500">✓ Done</Button>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Weekly chart */}
          <div className="glass-card p-5">
            <h2 className="font-semibold text-[var(--text)] mb-3">Weekly Consultations</h2>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={weeklyData} barSize={16}>
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 11 }} />
                <Bar dataKey="patients" fill="#00C9A7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* AI Optimizer log */}
          <div className="glass-card p-5">
            <h2 className="font-semibold text-[var(--text)] mb-3 flex items-center gap-2">
              <span>🤖</span> AI Optimizer Log
            </h2>
            {recentAIEvents.length === 0 && myWaitlist.length === 0 ? (
              <p className="text-xs text-[var(--muted)] text-center py-3">No AI activity yet. Complete an appointment to trigger optimization.</p>
            ) : (
              <div className="space-y-2">
                {myWaitlist.slice(0, 2).map(w => (
                  <div key={w.id} className="text-xs bg-yellow-50 border border-yellow-200 rounded-lg p-2">
                    <span className="font-medium text-yellow-700">⏳ Waitlist:</span> <span className="text-[var(--text)]">{w.patientName} — {w.date}</span>
                  </div>
                ))}
                {recentAIEvents.map(ev => (
                  <div key={ev.id} className="text-xs bg-[#00C9A7]/10 border border-[#00C9A7]/20 rounded-lg p-2 text-[var(--text)]">
                    {ev.message}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
