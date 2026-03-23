import { motion } from 'framer-motion'
import { mockAnalytics, mockDoctors } from '../../lib/mockData'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts'

const monthlyData = [
  { month: 'Jul', patients: 2840, revenue: 142000 }, { month: 'Aug', patients: 3120, revenue: 156000 },
  { month: 'Sep', patients: 2980, revenue: 149000 }, { month: 'Oct', patients: 3450, revenue: 172500 },
  { month: 'Nov', patients: 3680, revenue: 184000 }, { month: 'Dec', patients: 3847, revenue: 192350 }
]

const satisfactionData = [
  { subject: 'Wait Time', A: 78 }, { subject: 'Staff', A: 92 }, { subject: 'Cleanliness', A: 95 },
  { subject: 'Communication', A: 88 }, { subject: 'Treatment', A: 94 }, { subject: 'Overall', A: 90 }
]

export default function AdminAnalytics() {
  const a = mockAnalytics

  return (
    <div className="max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">Analytics & Insights</h1>
        <p className="text-sm text-[var(--muted)]">Comprehensive performance metrics and trends</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Patient growth */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Patient Volume (6 months)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="patientGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00C9A7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00C9A7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="patients" stroke="#00C9A7" strokeWidth={2} fill="url(#patientGrad)" name="Patients" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Revenue Trend (6 months)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C6FF7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7C6FF7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`$${v.toLocaleString()}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#7C6FF7" strokeWidth={2} fill="url(#revenueGrad)" name="Revenue" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Department comparison */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Department Capacity Utilization</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={a.departmentLoad} layout="vertical" barSize={16}>
              <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} domain={[0, 100]} tickFormatter={v => `${v}%`} />
              <YAxis type="category" dataKey="department" tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`${v}%`, 'Load']} />
              <Bar dataKey="load" fill="#00C9A7" radius={[0, 4, 4, 0]} name="Load %" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Patient satisfaction radar */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Patient Satisfaction Scores</h2>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={satisfactionData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: 'var(--muted)' }} />
              <Radar name="Score" dataKey="A" stroke="#00C9A7" fill="#00C9A7" fillOpacity={0.2} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Doctor performance table */}
      <div className="glass-card p-6">
        <h2 className="font-semibold text-[var(--text)] mb-4">Doctor Performance Leaderboard</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                {['Rank', 'Doctor', 'Specialty', 'Patients/Week', 'Avg Rating', 'Reviews', 'Fee', 'Status'].map(h => (
                  <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mockDoctors.sort((a, b) => b.rating - a.rating).map((doc, i) => (
                <motion.tr key={doc.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                  className="border-b border-[var(--border)] hover:bg-[var(--bg)] transition-colors">
                  <td className="py-3 px-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-100 text-yellow-600' : i === 1 ? 'bg-gray-100 text-gray-600' : i === 2 ? 'bg-orange-100 text-orange-600' : 'bg-[var(--bg)] text-[var(--muted)]'}`}>
                      {i + 1}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-medium text-[var(--text)]">{doc.name}</td>
                  <td className="py-3 px-3 text-[var(--muted)]">{doc.specialty}</td>
                  <td className="py-3 px-3 stat-number font-semibold text-[var(--text)]">{Math.floor(Math.random() * 30) + 15}</td>
                  <td className="py-3 px-3 text-yellow-500 font-semibold">★ {doc.rating}</td>
                  <td className="py-3 px-3 text-[var(--muted)]">{doc.reviewCount}</td>
                  <td className="py-3 px-3 text-[var(--text)] font-medium">${doc.consultationFee}</td>
                  <td className="py-3 px-3">
                    <span className={`badge ${doc.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {doc.isAvailable ? 'Active' : 'Off Duty'}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
