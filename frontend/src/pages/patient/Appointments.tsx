import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDataStore } from '../../store/dataStore'
import { Avatar, Badge, Button } from '../../components/ui'
import { formatDate, formatTime, statusColors, cn } from '../../lib/utils'
import type { Appointment } from '../../types'

const statusFilters = ['all', 'scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled']

export default function PatientAppointments() {
  const { appointments, cancelAppointment, confirmAppointment } = useDataStore()
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState<Appointment | null>(null)
  const [cancelId, setCancelId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  // Show only current patient's appointments (p1 for demo)
  const myAppts = appointments.filter(a =>
    a.patientId === 'p1' && (filter === 'all' || a.status === filter)
  ).sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleCancel = (id: string) => {
    cancelAppointment(id, 'Cancelled by patient')
    setCancelId(null)
    setSelected(null)
    showToast('Appointment cancelled successfully')
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className={cn('fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white', toast.type === 'success' ? 'bg-green-500' : 'bg-red-500')}>
            {toast.type === 'success' ? '✓' : '✕'} {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">My Appointments</h1>
          <p className="text-sm text-[var(--muted)]">{myAppts.length} appointments</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {statusFilters.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={cn('px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all', filter === s ? 'bg-[#00C9A7] text-white' : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:border-[#00C9A7]/40')}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-3">
          {myAppts.length === 0 ? (
            <div className="glass-card p-12 text-center text-[var(--muted)]">
              <p className="text-4xl mb-3">📅</p>
              <p>No appointments found</p>
            </div>
          ) : myAppts.map((appt, i) => (
            <motion.div key={appt.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              onClick={() => setSelected(appt)}
              className={cn('glass-card p-5 cursor-pointer transition-all hover:shadow-lg', selected?.id === appt.id && 'ring-2 ring-[#00C9A7]')}>
              <div className="flex items-start gap-4">
                <Avatar name={appt.doctorName} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[var(--text)]">{appt.doctorName}</p>
                      <p className="text-sm text-[var(--muted)]">{appt.doctorSpecialty}</p>
                    </div>
                    <span className={cn('badge', statusColors[appt.status])}>{appt.status}</span>
                  </div>
                  <p className="text-sm text-[var(--muted)] mt-1 line-clamp-1">{appt.reason}</p>
                  {appt.notes?.includes('🤖') && (
                    <p className="text-xs text-[#00C9A7] mt-1 font-medium">🤖 AI Optimized slot</p>
                  )}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="text-xs bg-[var(--bg)] px-2 py-1 rounded-md text-[var(--muted)]">📅 {formatDate(appt.date)}</span>
                    <span className="text-xs bg-[var(--bg)] px-2 py-1 rounded-md text-[var(--muted)]">🕐 {formatTime(appt.time)}</span>
                    <span className="text-xs bg-[var(--bg)] px-2 py-1 rounded-md text-[var(--muted)] capitalize">
                      {appt.type === 'in-person' ? '🏥' : appt.type === 'video' ? '📹' : '📞'} {appt.type}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Detail panel */}
        <div className="glass-card p-5 h-fit sticky top-6">
          {selected ? (
            <div>
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[var(--border)]">
                <Avatar name={selected.doctorName} size="md" />
                <div>
                  <p className="font-semibold text-[var(--text)] text-sm">{selected.doctorName}</p>
                  <p className="text-xs text-[var(--muted)]">{selected.doctorSpecialty}</p>
                </div>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Date', value: formatDate(selected.date) },
                  { label: 'Time', value: formatTime(selected.time) },
                  { label: 'Duration', value: `${selected.duration} min` },
                  { label: 'Type', value: selected.type },
                  { label: 'Status', value: selected.status },
                  { label: 'Reason', value: selected.reason }
                ].map(item => (
                  <div key={item.label} className="flex justify-between py-1.5 border-b border-[var(--border)] last:border-0">
                    <span className="text-xs text-[var(--muted)]">{item.label}</span>
                    <span className="text-xs font-medium text-[var(--text)] capitalize text-right max-w-36">{item.value}</span>
                  </div>
                ))}
                {selected.notes && (
                  <div className="pt-2">
                    <p className="text-xs text-[var(--muted)] mb-1">Notes</p>
                    <p className="text-xs text-[var(--text)] bg-[var(--bg)] p-2 rounded-lg">{selected.notes}</p>
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-2">
                {selected.status === 'scheduled' && (
                  <Button onClick={() => confirmAppointment(selected.id)} className="w-full justify-center text-xs py-2">
                    ✓ Confirm Appointment
                  </Button>
                )}
                {['scheduled', 'confirmed'].includes(selected.status) && (
                  cancelId === selected.id ? (
                    <div className="space-y-2">
                      <p className="text-xs text-[var(--muted)] text-center">Are you sure?</p>
                      <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => setCancelId(null)} className="flex-1 justify-center text-xs py-2">No</Button>
                        <Button variant="danger" onClick={() => handleCancel(selected.id)} className="flex-1 justify-center text-xs py-2">Yes, Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <Button variant="danger" onClick={() => setCancelId(selected.id)} className="w-full justify-center text-xs py-2">
                      ✕ Cancel Appointment
                    </Button>
                  )
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-[var(--muted)]">
              <p className="text-3xl mb-2">👆</p>
              <p className="text-sm">Select an appointment to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
