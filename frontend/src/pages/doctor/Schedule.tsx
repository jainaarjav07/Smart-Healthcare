import { useState } from 'react'
import { motion } from 'framer-motion'
import { mockAppointments } from '../../lib/mockData'
import { Badge, Avatar, Button } from '../../components/ui'
import { formatDate, formatTime, statusColors, cn } from '../../lib/utils'
import type { Appointment } from '../../types'

const days = Array.from({ length: 7 }, (_, i) => {
  const d = new Date()
  d.setDate(d.getDate() + i)
  return d.toISOString().split('T')[0]
})

export default function DoctorSchedule() {
  const [selectedDay, setSelectedDay] = useState(days[0])
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null)
  const [notes, setNotes] = useState('')
  const [diagnosis, setDiagnosis] = useState('')

  const dayAppts = mockAppointments.filter(a => a.doctorId === 'd1' && a.date === selectedDay)

  return (
    <div className="max-w-6xl space-y-6">
      {/* Day selector */}
      <div className="glass-card p-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {days.map(day => {
            const d = new Date(day)
            const count = mockAppointments.filter(a => a.doctorId === 'd1' && a.date === day).length
            return (
              <button key={day} onClick={() => setSelectedDay(day)}
                className={cn('flex-shrink-0 flex flex-col items-center px-4 py-3 rounded-xl transition-all min-w-16', selectedDay === day ? 'bg-[#00C9A7] text-white' : 'bg-[var(--bg)] text-[var(--muted)] hover:bg-[#00C9A7]/10')}>
                <span className="text-xs font-medium">{d.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                <span className="text-xl font-bold">{d.getDate()}</span>
                {count > 0 && <span className={cn('text-xs mt-1 px-1.5 py-0.5 rounded-full', selectedDay === day ? 'bg-white/20' : 'bg-[#00C9A7]/10 text-[#00C9A7]')}>{count}</span>}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Appointments list */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[var(--text)]">
              {new Date(selectedDay).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h2>
            <span className="text-sm text-[var(--muted)]">{dayAppts.length} appointments</span>
          </div>
          {dayAppts.length === 0 ? (
            <div className="glass-card p-12 text-center text-[var(--muted)]">
              <p className="text-4xl mb-2">📅</p>
              <p>No appointments on this day</p>
            </div>
          ) : dayAppts.map((appt, i) => (
            <motion.div key={appt.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              onClick={() => { setSelectedAppt(appt); setNotes(appt.notes || ''); setDiagnosis(appt.diagnosis || '') }}
              className={cn('glass-card p-5 cursor-pointer transition-all hover:shadow-lg', selectedAppt?.id === appt.id && 'ring-2 ring-[#00C9A7]')}>
              <div className="flex items-center gap-4">
                <div className="text-center min-w-12">
                  <p className="text-sm font-bold text-[var(--text)]">{formatTime(appt.time)}</p>
                  <p className="text-xs text-[var(--muted)]">{appt.duration}min</p>
                </div>
                <div className="w-px h-10 bg-[var(--border)]" />
                <Avatar name={appt.patientName} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[var(--text)]">{appt.patientName}</p>
                  <p className="text-sm text-[var(--muted)] truncate">{appt.reason}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn('badge', statusColors[appt.status])}>{appt.status}</span>
                  <span className="text-xs text-[var(--muted)] capitalize">{appt.type === 'in-person' ? '🏥' : appt.type === 'video' ? '📹' : '📞'}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* EHR quick update panel */}
        <div className="glass-card p-5 h-fit sticky top-6">
          {selectedAppt ? (
            <div>
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[var(--border)]">
                <Avatar name={selectedAppt.patientName} size="md" />
                <div>
                  <p className="font-semibold text-[var(--text)] text-sm">{selectedAppt.patientName}</p>
                  <p className="text-xs text-[var(--muted)]">{formatTime(selectedAppt.time)} · {selectedAppt.duration}min</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Diagnosis</label>
                  <input value={diagnosis} onChange={e => setDiagnosis(e.target.value)}
                    placeholder="Enter diagnosis..." className="input-field mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Clinical Notes</label>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={4}
                    placeholder="Enter consultation notes..." className="input-field mt-1 text-sm resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-[var(--muted)]">BP</label>
                    <input placeholder="120/80" className="input-field text-xs mt-1" />
                  </div>
                  <div>
                    <label className="text-xs text-[var(--muted)]">Pulse</label>
                    <input placeholder="72 bpm" className="input-field text-xs mt-1" />
                  </div>
                </div>
                <Button className="w-full justify-center text-sm">💾 Save EHR Update</Button>
                <Button variant="outline" className="w-full justify-center text-sm">💊 Add Prescription</Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-[var(--muted)]">
              <p className="text-3xl mb-2">👆</p>
              <p className="text-sm">Select an appointment to update EHR</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
