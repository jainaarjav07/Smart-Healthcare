import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDataStore } from '../../store/dataStore'
import { Badge, Button } from '../../components/ui'
import { formatDate, formatTime, statusColors, cn } from '../../lib/utils'
import type { Appointment } from '../../types'

const statusFilters = ['all', 'scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled']

export default function AdminAppointments() {
  const { appointments, doctors, patients, cancelAppointment, confirmAppointment,
          completeAppointment, deleteAppointment, addAppointment, updateAppointment } = useDataStore()

  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showAdd, setShowAdd] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const [form, setForm] = useState({
    patientId: '', doctorId: '', date: '', time: '', type: 'in-person' as const, reason: '', duration: 30
  })

  const perPage = 12
  const filtered = appointments.filter(a =>
    (filter === 'all' || a.status === filter) &&
    (a.patientName.toLowerCase().includes(search.toLowerCase()) ||
     a.doctorName.toLowerCase().includes(search.toLowerCase()) ||
     a.doctorSpecialty.toLowerCase().includes(search.toLowerCase()))
  ).sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const paginated = filtered.slice((page - 1) * perPage, page * perPage)
  const totalPages = Math.ceil(filtered.length / perPage)

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type }); setTimeout(() => setToast(null), 3000)
  }

  const handleAdd = () => {
    const patient = patients.find(p => p.id === form.patientId)
    const doctor = doctors.find(d => d.id === form.doctorId)
    if (!patient || !doctor || !form.date || !form.time || !form.reason) {
      showToast('Please fill all required fields', 'error'); return
    }
    // Check conflict
    const conflict = appointments.find(a =>
      a.doctorId === form.doctorId && a.date === form.date && a.time === form.time &&
      !['cancelled', 'no-show'].includes(a.status)
    )
    if (conflict) { showToast('That time slot is already booked', 'error'); return }

    addAppointment({
      patientId: patient.id, patientName: patient.name,
      doctorId: doctor.id, doctorName: doctor.name, doctorSpecialty: doctor.specialty,
      date: form.date, time: form.time, duration: form.duration,
      status: 'scheduled', type: form.type, reason: form.reason
    })
    setShowAdd(false)
    setForm({ patientId: '', doctorId: '', date: '', time: '', type: 'in-person', reason: '', duration: 30 })
    showToast('Appointment added successfully')
  }

  const exportCSV = () => {
    const headers = ['Patient', 'Doctor', 'Specialty', 'Date', 'Time', 'Type', 'Status', 'Reason']
    const rows = filtered.map(a => [a.patientName, a.doctorName, a.doctorSpecialty, a.date, a.time, a.type, a.status, `"${a.reason}"`])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a'); link.href = url; link.download = 'appointments.csv'; link.click()
  }

  return (
    <div className="max-w-7xl space-y-6">
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className={cn('fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white', toast.type === 'success' ? 'bg-green-500' : 'bg-red-500')}>
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Appointment Management</h1>
          <p className="text-sm text-[var(--muted)]">{filtered.length} total · {appointments.filter(a => a.status === 'scheduled').length} pending</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCSV} icon={<span>📥</span>}>Export CSV</Button>
          <Button onClick={() => setShowAdd(true)} icon={<span>+</span>}>Add Appointment</Button>
        </div>
      </div>

      {/* Add Appointment Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} className="glass-card p-6 w-full max-w-lg">
              <h2 className="text-lg font-bold text-[var(--text)] mb-4">Add New Appointment</h2>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-[var(--muted)]">Patient *</label>
                    <select value={form.patientId} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm(f => ({ ...f, patientId: e.target.value }))} className="input-field mt-1 text-sm">
                      <option value="">Select patient</option>
                      {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--muted)]">Doctor *</label>
                    <select value={form.doctorId} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm(f => ({ ...f, doctorId: e.target.value }))} className="input-field mt-1 text-sm">
                      <option value="">Select doctor</option>
                      {doctors.map(d => <option key={d.id} value={d.id}>{d.name} ({d.specialty})</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-[var(--muted)]">Date *</label>
                    <input type="date" value={form.date} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, date: e.target.value }))} className="input-field mt-1 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--muted)]">Time *</label>
                    <select value={form.time} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm(f => ({ ...f, time: e.target.value }))} className="input-field mt-1 text-sm">
                      <option value="">Select time</option>
                      {['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00','14:00','14:30','15:00','15:30','16:00','16:30','17:00'].map(t => (
                        <option key={t} value={t}>{formatTime(t)}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-[var(--muted)]">Type</label>
                    <select value={form.type} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm(f => ({ ...f, type: e.target.value as any }))} className="input-field mt-1 text-sm">
                      <option value="in-person">In-Person</option>
                      <option value="video">Video</option>
                      <option value="phone">Phone</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--muted)]">Duration (min)</label>
                    <input type="number" value={form.duration} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, duration: parseInt(e.target.value) }))} className="input-field mt-1 text-sm" min={15} max={120} step={15} />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--muted)]">Reason *</label>
                  <textarea value={form.reason} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm(f => ({ ...f, reason: e.target.value }))} rows={2} placeholder="Reason for appointment..." className="input-field mt-1 text-sm resize-none" />
                </div>
              </div>
              <div className="flex gap-3 mt-5">
                <Button variant="secondary" onClick={() => setShowAdd(false)} className="flex-1 justify-center">Cancel</Button>
                <Button onClick={handleAdd} className="flex-1 justify-center">Add Appointment</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass-card p-4 flex flex-col sm:flex-row gap-3">
        <input value={search} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
          placeholder="Search by patient, doctor, or specialty..." className="input-field flex-1" />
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
                {['Patient', 'Doctor', 'Date & Time', 'Type', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((appt, i) => (
                <motion.tr key={appt.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                  className="border-t border-[var(--border)] hover:bg-[var(--bg)] transition-colors">
                  <td className="py-3 px-4 font-medium text-[var(--text)] whitespace-nowrap">{appt.patientName}</td>
                  <td className="py-3 px-4">
                    <p className="text-[var(--text)] whitespace-nowrap">{appt.doctorName}</p>
                    <p className="text-xs text-[var(--muted)]">{appt.doctorSpecialty}</p>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="text-[var(--text)]">{formatDate(appt.date)}</p>
                    <p className="text-xs text-[var(--muted)]">{formatTime(appt.time)} · {appt.duration}min</p>
                  </td>
                  <td className="py-3 px-4 capitalize text-[var(--muted)]">{appt.type}</td>
                  <td className="py-3 px-4"><span className={cn('badge', statusColors[appt.status])}>{appt.status}</span></td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1 flex-wrap">
                      {appt.status === 'scheduled' && (
                        <button onClick={() => { confirmAppointment(appt.id); showToast('Confirmed') }} className="text-xs text-[#00C9A7] hover:underline">Confirm</button>
                      )}
                      {appt.status === 'in-progress' && (
                        <button onClick={() => { completeAppointment(appt.id); showToast('Completed') }} className="text-xs text-green-600 hover:underline">Complete</button>
                      )}
                      {!['completed', 'cancelled'].includes(appt.status) && (
                        <button onClick={() => { cancelAppointment(appt.id); showToast('Cancelled') }} className="text-xs text-red-500 hover:underline ml-1">Cancel</button>
                      )}
                      {confirmDelete === appt.id ? (
                        <span className="flex gap-1">
                          <button onClick={() => { deleteAppointment(appt.id); setConfirmDelete(null); showToast('Deleted') }} className="text-xs text-red-600 font-bold hover:underline">Delete?</button>
                          <button onClick={() => setConfirmDelete(null)} className="text-xs text-[var(--muted)] hover:underline">No</button>
                        </span>
                      ) : (
                        <button onClick={() => setConfirmDelete(appt.id)} className="text-xs text-[var(--muted)] hover:text-red-500 ml-1">🗑</button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
              {paginated.length === 0 && (
                <tr><td colSpan={6} className="py-12 text-center text-[var(--muted)]">No appointments found</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--border)]">
            <p className="text-xs text-[var(--muted)]">Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, filtered.length)} of {filtered.length}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</Button>
              <span className="text-xs text-[var(--muted)] self-center">{page}/{totalPages}</span>
              <Button size="sm" variant="secondary" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
