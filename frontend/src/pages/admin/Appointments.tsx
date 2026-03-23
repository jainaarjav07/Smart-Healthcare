import { useState } from 'react'
import { motion } from 'framer-motion'
import { mockAppointments } from '../../lib/mockData'
import { Badge, Button } from '../../components/ui'
import { formatDate, formatTime, statusColors, cn } from '../../lib/utils'

const statusFilters = ['all', 'scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled']

export default function AdminAppointments() {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const perPage = 10

  const filtered = mockAppointments.filter(a =>
    (filter === 'all' || a.status === filter) &&
    (a.patientName.toLowerCase().includes(search.toLowerCase()) ||
     a.doctorName.toLowerCase().includes(search.toLowerCase()))
  )

  const paginated = filtered.slice((page - 1) * perPage, page * perPage)
  const totalPages = Math.ceil(filtered.length / perPage)

  const exportCSV = () => {
    const headers = ['Patient', 'Doctor', 'Date', 'Time', 'Type', 'Status', 'Reason']
    const rows = filtered.map(a => [a.patientName, a.doctorName, a.date, a.time, a.type, a.status, a.reason])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url; link.download = 'appointments.csv'; link.click()
  }

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Appointment Management</h1>
          <p className="text-sm text-[var(--muted)]">{filtered.length} total appointments</p>
        </div>
        <Button variant="outline" onClick={exportCSV} icon={<span>📥</span>}>Export CSV</Button>
      </div>

      <div className="glass-card p-4 flex flex-col sm:flex-row gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by patient or doctor name..." className="input-field flex-1" />
        <div className="flex gap-2 flex-wrap">
          {statusFilters.map(s => (
            <button key={s} onClick={() => { setFilter(s); setPage(1) }}
              className={cn('px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all', filter === s ? 'bg-[#00C9A7] text-white' : 'bg-[var(--bg)] border border-[var(--border)] text-[var(--muted)] hover:border-[#00C9A7]/40')}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--bg)]">
              <tr>
                {['#', 'Patient', 'Doctor', 'Specialty', 'Date', 'Time', 'Type', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((appt, i) => (
                <motion.tr key={appt.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-t border-[var(--border)] hover:bg-[var(--bg)] transition-colors">
                  <td className="py-3 px-4 text-[var(--muted)] text-xs">{(page - 1) * perPage + i + 1}</td>
                  <td className="py-3 px-4 font-medium text-[var(--text)] whitespace-nowrap">{appt.patientName}</td>
                  <td className="py-3 px-4 text-[var(--muted)] whitespace-nowrap">{appt.doctorName}</td>
                  <td className="py-3 px-4 text-[var(--muted)]">{appt.doctorSpecialty}</td>
                  <td className="py-3 px-4 text-[var(--muted)] whitespace-nowrap">{formatDate(appt.date)}</td>
                  <td className="py-3 px-4 text-[var(--muted)]">{formatTime(appt.time)}</td>
                  <td className="py-3 px-4 capitalize text-[var(--muted)]">{appt.type}</td>
                  <td className="py-3 px-4"><span className={cn('badge', statusColors[appt.status])}>{appt.status}</span></td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1">
                      <button className="text-xs text-[#00C9A7] hover:underline">View</button>
                      {appt.status === 'scheduled' && <button className="text-xs text-red-500 hover:underline ml-2">Cancel</button>}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--border)]">
            <p className="text-xs text-[var(--muted)]">Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, filtered.length)} of {filtered.length}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</Button>
              <Button size="sm" variant="secondary" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
