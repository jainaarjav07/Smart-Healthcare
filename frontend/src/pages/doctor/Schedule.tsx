import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDataStore } from '../../store/dataStore'
import { useAppStore } from '../../store'
import { Badge, Avatar, Button } from '../../components/ui'
import { formatDate, formatTime, statusColors, cn } from '../../lib/utils'
import type { Appointment } from '../../types'

const days = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() + i)
  return d.toISOString().split('T')[0]
})

export default function DoctorSchedule() {
  const { user } = useAppStore()
  const { appointments, updateAppointment, cancelAppointment, completeAppointment, confirmAppointment,
          addEHR, runSlotOptimizer, optimizerEvents, waitlist, getAvailableSlots } = useDataStore()

  const doctorId = user?.id || 'd1'
  const [selectedDay, setSelectedDay] = useState(days[0])
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null)
  const [notes, setNotes] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [bp, setBp] = useState('')
  const [pulse, setPulse] = useState('')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'info' } | null>(null)
  const [showAIPanel, setShowAIPanel] = useState(false)

  const dayAppts = appointments
    .filter(a => a.doctorId === doctorId && a.date === selectedDay)
    .sort((a, b) => a.time.localeCompare(b.time))

  const todayWaitlist = waitlist.filter(w => w.doctorId === doctorId && w.date === selectedDay && !w.notified)
  const todayAIEvents = optimizerEvents.filter(e => e.doctorId === doctorId && e.date === selectedDay)
  const availableSlots = getAvailableSlots(doctorId, selectedDay).filter(s => s.available)

  const showToast = (msg: string, type: 'success' | 'info' = 'success') => {
    setToast({ msg, type }); setTimeout(() => setToast(null), 3500)
  }

  const handleSaveEHR = async () => {
    if (!selectedAppt) return
    setSaving(true)
    await new Promise(r => setTimeout(r, 600))
    updateAppointment(selectedAppt.id, { notes, diagnosis })
    if (diagnosis) {
      addEHR({
        patientId: selectedAppt.patientId,
        appointmentId: selectedAppt.id,
        doctorId,
        doctorName: user?.name || 'Dr. Sarah Mitchell',
        date: new Date().toISOString(),
        chiefComplaint: selectedAppt.reason,
        diagnosis,
        icdCode: '',
        notes,
        vitals: { bp: bp || '—', pulse: parseInt(pulse) || 0, temp: 98.6, weight: 0, height: 0, spo2: 98 },
        prescriptions: []
      })
    }
    setSaving(false)
    showToast('EHR saved successfully')
  }

  const handleComplete = (appt: Appointment) => {
    completeAppointment(appt.id)
    const events = runSlotOptimizer(doctorId, appt.date)
    if (events.length > 0) {
      showToast(`🤖 AI: ${events[0].message}`, 'info')
    } else {
      showToast('Appointment marked complete')
    }
    setSelectedAppt(null)
  }

  const handleRunOptimizer = () => {
    const events = runSlotOptimizer(doctorId, selectedDay)
    if (events.length > 0) {
      showToast(`🤖 AI ran: ${events.length} optimization(s) applied`, 'info')
    } else {
      showToast('🤖 AI: Schedule already optimal', 'info')
    }
  }

  return (
    <div className="max-w-6xl space-y-6">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className={cn('fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white max-w-sm', toast.type === 'info' ? 'bg-[#00C9A7]' : 'bg-green-500')}>
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Day selector */}
      <div className="glass-card p-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {days.map(day => {
            const d = new Date(day + 'T00:00:00')
            const count = appointments.filter(a => a.doctorId === doctorId && a.date === day && !['cancelled'].includes(a.status)).length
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

      {/* AI Optimizer Banner */}
      <div className="glass-card p-4 border border-[#00C9A7]/20 bg-[#00C9A7]/5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🤖</span>
            <div>
              <p className="font-semibold text-[var(--text)] text-sm">AI Schedule Optimizer</p>
              <p className="text-xs text-[var(--muted)]">
                {todayWaitlist.length > 0 ? `${todayWaitlist.length} patient(s) on waitlist · ${availableSlots.length} free slot(s)` : `${availableSlots.length} free slot(s) · ${todayAIEvents.length} optimization(s) today`}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setShowAIPanel(!showAIPanel)}>
              {showAIPanel ? 'Hide' : 'View'} AI Log
            </Button>
            <Button size="sm" onClick={handleRunOptimizer}>
              ⚡ Run Optimizer
            </Button>
          </div>
        </div>
        <AnimatePresence>
          {showAIPanel && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-3 pt-3 border-t border-[#00C9A7]/20">
              {todayAIEvents.length === 0 && todayWaitlist.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">No AI activity for this day yet.</p>
              ) : (
                <div className="space-y-2">
                  {todayWaitlist.map(w => (
                    <div key={w.id} className="text-xs bg-yellow-50 border border-yellow-200 rounded-lg p-2 flex items-center gap-2">
                      <span>⏳</span>
                      <span className="text-[var(--text)]"><strong>{w.patientName}</strong> is on waitlist for {w.date} — {w.reason}</span>
                    </div>
                  ))}
                  {todayAIEvents.map(ev => (
                    <div key={ev.id} className="text-xs bg-[#00C9A7]/10 border border-[#00C9A7]/20 rounded-lg p-2">
                      <span className="text-[var(--text)]">{ev.message}</span>
                      <span className="text-[var(--muted)] ml-2">{new Date(ev.timestamp).toLocaleTimeString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Appointments list */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[var(--text)]">
              {new Date(selectedDay + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h2>
            <span className="text-sm text-[var(--muted)]">{dayAppts.filter(a => a.status !== 'cancelled').length} appointments</span>
          </div>
          {dayAppts.length === 0 ? (
            <div className="glass-card p-12 text-center text-[var(--muted)]">
              <p className="text-4xl mb-2">📅</p><p>No appointments on this day</p>
            </div>
          ) : dayAppts.map((appt, i) => (
            <motion.div key={appt.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              onClick={() => { setSelectedAppt(appt); setNotes(appt.notes || ''); setDiagnosis(appt.diagnosis || ''); setBp(''); setPulse('') }}
              className={cn('glass-card p-5 cursor-pointer transition-all hover:shadow-lg', selectedAppt?.id === appt.id && 'ring-2 ring-[#00C9A7]', appt.status === 'cancelled' && 'opacity-50')}>
              <div className="flex items-center gap-4">
                <div className="text-center min-w-14">
                  <p className="text-sm font-bold text-[var(--text)]">{formatTime(appt.time)}</p>
                  <p className="text-xs text-[var(--muted)]">{appt.duration}min</p>
                </div>
                <div className="w-px h-10 bg-[var(--border)]" />
                <Avatar name={appt.patientName} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[var(--text)]">{appt.patientName}</p>
                  <p className="text-sm text-[var(--muted)] truncate">{appt.reason}</p>
                  {appt.notes?.includes('🤖') && <p className="text-xs text-[#00C9A7]">🤖 AI Optimized</p>}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={cn('badge', statusColors[appt.status])}>{appt.status}</span>
                  <span className="text-xs text-[var(--muted)]">{appt.type === 'in-person' ? '🏥' : appt.type === 'video' ? '📹' : '📞'}</span>
                </div>
              </div>
              {/* Quick action buttons */}
              {selectedAppt?.id === appt.id && !['completed', 'cancelled'].includes(appt.status) && (
                <div className="flex gap-2 mt-3 pt-3 border-t border-[var(--border)]">
                  {appt.status === 'scheduled' && (
                    <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); confirmAppointment(appt.id); showToast('Appointment confirmed') }} className="text-xs">✓ Confirm</Button>
                  )}
                  {appt.status === 'confirmed' && (
                    <Button size="sm" onClick={(e) => { e.stopPropagation(); updateAppointment(appt.id, { status: 'in-progress' }); showToast('Session started') }} className="text-xs">▶ Start</Button>
                  )}
                  {appt.status === 'in-progress' && (
                    <Button size="sm" onClick={(e) => { e.stopPropagation(); handleComplete(appt) }} className="text-xs bg-green-500">✓ Complete</Button>
                  )}
                  <Button size="sm" variant="danger" onClick={(e) => { e.stopPropagation(); cancelAppointment(appt.id); showToast('Appointment cancelled') }} className="text-xs ml-auto">Cancel</Button>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* EHR quick update panel */}
        <div className="glass-card p-5 h-fit sticky top-6">
          {selectedAppt && !['cancelled'].includes(selectedAppt.status) ? (
            <div>
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[var(--border)]">
                <Avatar name={selectedAppt.patientName} size="md" />
                <div>
                  <p className="font-semibold text-[var(--text)] text-sm">{selectedAppt.patientName}</p>
                  <p className="text-xs text-[var(--muted)]">{formatTime(selectedAppt.time)} · {selectedAppt.duration}min</p>
                  <span className={cn('badge text-xs mt-1', statusColors[selectedAppt.status])}>{selectedAppt.status}</span>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Diagnosis</label>
                  <input value={diagnosis} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDiagnosis(e.target.value)}
                    placeholder="Enter diagnosis..." className="input-field mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Clinical Notes</label>
                  <textarea value={notes} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)} rows={4}
                    placeholder="Enter consultation notes..." className="input-field mt-1 text-sm resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-[var(--muted)]">BP (mmHg)</label>
                    <input value={bp} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBp(e.target.value)} placeholder="120/80" className="input-field text-xs mt-1" />
                  </div>
                  <div>
                    <label className="text-xs text-[var(--muted)]">Pulse (bpm)</label>
                    <input value={pulse} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPulse(e.target.value)} placeholder="72" className="input-field text-xs mt-1" />
                  </div>
                </div>
                <Button onClick={handleSaveEHR} loading={saving} className="w-full justify-center text-sm">💾 Save EHR</Button>
                {!['completed', 'cancelled'].includes(selectedAppt.status) && (
                  <Button variant="outline" onClick={() => handleComplete(selectedAppt)} className="w-full justify-center text-sm">
                    ✓ Mark Complete + Run AI
                  </Button>
                )}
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
