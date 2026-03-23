import { motion } from 'framer-motion'
import { StatCard, Badge } from '../../components/ui'
import { useDataStore } from '../../store/dataStore'
import { mockAnalytics } from '../../lib/mockData'
import { statusColors, cn } from '../../lib/utils'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts'

export default function AdminDashboard() {
  const { appointments, doctors, patients, optimizerEvents, waitlist } = useDataStore()
  const a = mockAnalytics
  const today = new Date().toISOString().split('T')[0]
  const todayAppts = appointments.filter(ap => ap.date === today)
  const recentAppts = [...appointments].sort((a,b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)
  const pendingCount = appointments.filter(a => a.status === 'scheduled').length
  const completedToday = todayAppts.filter(a => a.status === 'completed').length

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Patients" value={patients.length} change={12} icon={<span className="text-xl">👥</span>} color="teal" delay={0.1} />
        <StatCard title="Active Doctors" value={doctors.filter(d => d.isAvailable).length} change={5} icon={<span className="text-xl">👨⚕️</span>} color="blue" delay={0.2} />
        <StatCard title="Today's Appointments" value={todayAppts.length} change={8} icon={<span className="text-xl">📅</span>} color="purple" delay={0.3} />
        <StatCard title="Pending Confirmation" value={pendingCount} icon={<span className="text-xl">⏳</span>} color="orange" delay={0.4} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Completed Today" value={completedToday} icon={<span className="text-xl">✅</span>} color="green" delay={0.1} />
        <StatCard title="Avg Wait Time" value={a.avgWaitTime} suffix=" min" icon={<span className="text-xl">⏱️</span>} color="blue" delay={0.2} />
        <StatCard title="AI Optimizations" value={optimizerEvents.length} icon={<span className="text-xl">🤖</span>} color="teal" delay={0.3} />
        <StatCard title="Waitlisted" value={waitlist.filter(w => !w.notified).length} icon={<span className="text-xl">📋</span>} color="purple" delay={0.4} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Weekly chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Weekly Appointment Trends</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={a.weeklyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="appointments" fill="#00C9A7" radius={[4, 4, 0, 0]} name="Scheduled" />
              <Bar dataKey="completed" fill="#7C6FF7" radius={[4, 4, 0, 0]} name="Completed" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Department load */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Department Load</h2>
          <div className="space-y-3">
            {a.departmentLoad.map((dept, i) => {
              const pct = Math.round((dept.load / dept.capacity) * 100)
              return (
                <div key={dept.department}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[var(--text)] font-medium">{dept.department}</span>
                    <span className={cn('font-semibold', pct > 85 ? 'text-red-500' : pct > 70 ? 'text-yellow-500' : 'text-green-500')}>{pct}%</span>
                  </div>
                  <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ delay: i * 0.1, duration: 0.8 }}
                      className={cn('h-full rounded-full', pct > 85 ? 'bg-red-400' : pct > 70 ? 'bg-yellow-400' : 'bg-[#00C9A7]')} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Peak hours */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Peak Hours Today</h2>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={a.peakHours}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="hour" tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="load" stroke="#00C9A7" strokeWidth={2} dot={{ fill: '#00C9A7', r: 3 }} name="Load %" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Doctor leaderboard */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Doctor Performance</h2>
          <div className="space-y-3">
            {doctors.slice(0, 5).map((doc, i) => (
              <div key={doc.id} className="flex items-center gap-3">
                <span className={cn('w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold', i === 0 ? 'bg-yellow-100 text-yellow-600' : i === 1 ? 'bg-gray-100 text-gray-600' : i === 2 ? 'bg-orange-100 text-orange-600' : 'bg-[var(--bg)] text-[var(--muted)]')}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text)] truncate">{doc.name}</p>
                  <p className="text-xs text-[var(--muted)]">{doc.specialty}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-yellow-500">★ {doc.rating}</p>
                  <p className="text-xs text-[var(--muted)]">{doc.reviewCount} reviews</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent appointments */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-[var(--text)]">Recent Appointments</h2>
          <a href="/admin/appointments" className="text-sm text-[#00C9A7] hover:underline">View all →</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                {['Patient', 'Doctor', 'Date & Time', 'Type', 'Status'].map(h => (
                  <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentAppts.map(appt => (
                <tr key={appt.id} className="border-b border-[var(--border)] hover:bg-[var(--bg)] transition-colors">
                  <td className="py-3 px-3 font-medium text-[var(--text)]">{appt.patientName}</td>
                  <td className="py-3 px-3 text-[var(--muted)]">{appt.doctorName}</td>
                  <td className="py-3 px-3 text-[var(--muted)]">{appt.date} {appt.time}</td>
                  <td className="py-3 px-3 capitalize text-[var(--muted)]">{appt.type}</td>
                  <td className="py-3 px-3"><span className={cn('badge', statusColors[appt.status])}>{appt.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System alerts */}
      <div className="glass-card p-6">
        <h2 className="font-semibold text-[var(--text)] mb-4">System Alerts</h2>
        <div className="space-y-2">
          {[
            { level: 'error', msg: 'Cardiology department at 89% capacity — approaching critical threshold', time: '10 min ago' },
            { level: 'warning', msg: 'Predicted peak load tomorrow 10AM-12PM: 92% occupancy across all departments', time: '1 hr ago' },
            { level: 'info', msg: 'Weekly forecast report generated and ready for download', time: '3 hrs ago' }
          ].map((alert, i) => (
            <div key={i} className={cn('flex items-start gap-3 p-3 rounded-lg text-sm border', alert.level === 'error' ? 'bg-red-50 border-red-200' : alert.level === 'warning' ? 'bg-yellow-50 border-yellow-200' : 'bg-blue-50 border-blue-200')}>
              <span>{alert.level === 'error' ? '🚨' : alert.level === 'warning' ? '⚠️' : 'ℹ️'}</span>
              <span className="flex-1 text-[var(--text)]">{alert.msg}</span>
              <span className="text-xs text-[var(--muted)] whitespace-nowrap">{alert.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
