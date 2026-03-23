import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '../../store'
import { StatCard, Badge, Avatar, Button } from '../../components/ui'
import { mockAppointments, mockDoctors } from '../../lib/mockData'
import { formatTime, statusColors, cn } from '../../lib/utils'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const weeklyData = [
  { day: 'Mon', patients: 18 }, { day: 'Tue', patients: 22 }, { day: 'Wed', patients: 19 },
  { day: 'Thu', patients: 25 }, { day: 'Fri', patients: 21 }, { day: 'Sat', patients: 12 }, { day: 'Sun', patients: 8 }
]

export default function DoctorDashboard() {
  const { user } = useAppStore()
  const [isAvailable, setIsAvailable] = useState(true)
  const today = new Date().toISOString().split('T')[0]
  const todayAppts = mockAppointments.filter(a => a.doctorId === 'd1' && a.date === today)
  const doctor = mockDoctors[0]

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0A2540]/5 to-[#7C6FF7]/10 pointer-events-none" />
        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={doctor.name} size="xl" />
            <div>
              <h1 className="text-2xl font-bold text-[var(--text)]">{user?.name || doctor.name}</h1>
              <p className="text-[var(--muted)]">{doctor.specialty} · {doctor.hospital}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-yellow-500 text-sm">★ {doctor.rating}</span>
                <span className="text-xs text-[var(--muted)]">({doctor.reviewCount} reviews)</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[var(--muted)]">Availability:</span>
            <button onClick={() => setIsAvailable(!isAvailable)}
              className={cn('relative w-12 h-6 rounded-full transition-colors duration-300', isAvailable ? 'bg-[#00C9A7]' : 'bg-gray-300')}>
              <span className={cn('absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-300', isAvailable ? 'translate-x-7' : 'translate-x-1')} />
            </button>
            <Badge variant={isAvailable ? 'success' : 'default'}>{isAvailable ? 'Available' : 'Unavailable'}</Badge>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Today's Patients" value={todayAppts.length} icon={<span className="text-xl">👥</span>} color="teal" delay={0.1} />
        <StatCard title="Completed" value={todayAppts.filter(a => a.status === 'completed').length} icon={<span className="text-xl">✅</span>} color="green" delay={0.2} />
        <StatCard title="Avg Rating" value="4.9" icon={<span className="text-xl">⭐</span>} color="orange" delay={0.3} />
        <StatCard title="This Week" value={125} icon={<span className="text-xl">📊</span>} color="purple" delay={0.4} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's queue */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-[var(--text)]">Today's Patient Queue</h2>
            <span className="text-xs text-[var(--muted)] bg-[var(--bg)] px-2 py-1 rounded-md">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
          </div>
          <div className="space-y-3">
            {todayAppts.length === 0 ? (
              <div className="text-center py-8 text-[var(--muted)]">
                <p className="text-4xl mb-2">🎉</p>
                <p className="text-sm">No appointments scheduled for today</p>
              </div>
            ) : todayAppts.map((appt, i) => (
              <motion.div key={appt.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-[var(--bg)] hover:bg-[#00C9A7]/5 transition-colors group">
                <div className="w-8 h-8 rounded-full bg-[#00C9A7]/10 text-[#00C9A7] flex items-center justify-center text-sm font-bold">
                  {i + 1}
                </div>
                <Avatar name={appt.patientName} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[var(--text)] text-sm">{appt.patientName}</p>
                  <p className="text-xs text-[var(--muted)] truncate">{appt.reason}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs font-medium text-[var(--text)]">{formatTime(appt.time)}</p>
                  <p className="text-xs text-[var(--muted)]">{appt.duration}min</p>
                </div>
                <span className={cn('badge', statusColors[appt.status])}>{appt.status}</span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="sm" variant="outline" className="text-xs py-1">View EHR</Button>
                  {appt.status === 'confirmed' && <Button size="sm" className="text-xs py-1">Start</Button>}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Weekly chart */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Weekly Consultations</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyData} barSize={20}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="patients" fill="#00C9A7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="bg-[var(--bg)] rounded-xl p-3 text-center">
              <p className="stat-number text-xl font-bold text-[var(--text)]">125</p>
              <p className="text-xs text-[var(--muted)]">This week</p>
            </div>
            <div className="bg-[var(--bg)] rounded-xl p-3 text-center">
              <p className="stat-number text-xl font-bold text-[var(--text)]">28min</p>
              <p className="text-xs text-[var(--muted)]">Avg duration</p>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="glass-card p-6">
        <h2 className="font-semibold text-[var(--text)] mb-4">Notifications</h2>
        <div className="space-y-2">
          {[
            { type: 'urgent', msg: 'Patient Alex Thompson has elevated BP readings — review recommended', time: '5 min ago' },
            { type: 'info', msg: 'New appointment booked: Jennifer Walsh at 3:00 PM tomorrow', time: '1 hr ago' },
            { type: 'success', msg: 'Lab results received for David Park — all values normal', time: '2 hrs ago' }
          ].map((n, i) => (
            <div key={i} className={cn('flex items-start gap-3 p-3 rounded-lg text-sm', n.type === 'urgent' ? 'bg-red-50 border border-red-200' : n.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-blue-50 border border-blue-200')}>
              <span>{n.type === 'urgent' ? '🚨' : n.type === 'success' ? '✅' : 'ℹ️'}</span>
              <span className="flex-1 text-[var(--text)]">{n.msg}</span>
              <span className="text-xs text-[var(--muted)] whitespace-nowrap">{n.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
