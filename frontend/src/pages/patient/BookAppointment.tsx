import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDataStore } from '../../store/dataStore'
import { useAppStore } from '../../store'
import { Avatar, Badge, Button, Input } from '../../components/ui'
import { cn, formatTime } from '../../lib/utils'
import type { Doctor } from '../../types'

const specialties = ['All', 'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Dermatology', 'Psychiatry']

function DoctorCard({ doctor, onSelect, selected }: { doctor: Doctor; onSelect: () => void; selected: boolean }) {
  return (
    <motion.div whileHover={{ y: -2 }} onClick={onSelect}
      className={cn('glass-card p-5 cursor-pointer transition-all', selected ? 'ring-2 ring-[#00C9A7]' : 'hover:shadow-lg')}>
      <div className="flex items-start gap-4">
        <Avatar name={doctor.name} size="lg" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-[var(--text)]">{doctor.name}</h3>
              <p className="text-sm text-[var(--muted)]">{doctor.specialty}</p>
            </div>
            <Badge variant={doctor.isAvailable ? 'success' : 'default'}>
              {doctor.isAvailable ? 'Available' : 'Busy'}
            </Badge>
          </div>
          <p className="text-xs text-[var(--muted)] mt-1">{doctor.qualification} · {doctor.experience} yrs exp</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-sm text-yellow-500 font-medium">★ {doctor.rating}</span>
            <span className="text-xs text-[var(--muted)]">({doctor.reviewCount} reviews)</span>
            <span className="text-xs font-semibold text-[#00C9A7]">${doctor.consultationFee}</span>
          </div>
          <p className="text-xs text-[var(--muted)] mt-2 line-clamp-2">{doctor.bio}</p>
        </div>
      </div>
    </motion.div>
  )
}

export default function BookAppointment() {
  const { doctors, addAppointment, getAvailableSlots, waitlist, addToWaitlist } = useDataStore()
  const { user } = useAppStore()
  const [step, setStep] = useState(1)
  const [specialty, setSpecialty] = useState('All')
  const [search, setSearch] = useState('')
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedSlot, setSelectedSlot] = useState('')
  const [appointmentType, setAppointmentType] = useState<'in-person' | 'video' | 'phone'>('in-person')
  const [reason, setReason] = useState('')
  const [booked, setBooked] = useState(false)
  const [loading, setLoading] = useState(false)
  const [joinWaitlist, setJoinWaitlist] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const filtered = doctors.filter(d =>
    (specialty === 'All' || d.specialty === specialty) &&
    (d.name.toLowerCase().includes(search.toLowerCase()) || d.specialty.toLowerCase().includes(search.toLowerCase()))
  )

  const slots = selectedDoctor && selectedDate ? getAvailableSlots(selectedDoctor.id, selectedDate) : []
  const hasAvailableSlots = slots.some(s => s.available)
  const minDate = new Date().toISOString().split('T')[0]
  const maxDate = new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0]

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3500) }

  const handleBook = async () => {
    if (!selectedDoctor || !selectedDate || !selectedSlot || !reason) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    addAppointment({
      patientId: user?.id || 'p1',
      patientName: user?.name || 'Alex Thompson',
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      doctorSpecialty: selectedDoctor.specialty,
      date: selectedDate,
      time: selectedSlot,
      duration: 30,
      status: 'scheduled',
      type: appointmentType,
      reason
    })
    setBooked(true)
    setLoading(false)
  }

  const handleJoinWaitlist = () => {
    if (!selectedDoctor || !selectedDate || !reason) return
    addToWaitlist({
      patientId: user?.id || 'p1',
      patientName: user?.name || 'Alex Thompson',
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      doctorSpecialty: selectedDoctor.specialty,
      date: selectedDate,
      reason
    })
    setJoinWaitlist(false)
    showToast('✓ Added to waitlist! AI will auto-book you when a slot opens.')
    setStep(1)
    setSelectedDoctor(null)
    setSelectedDate('')
    setReason('')
  }

  if (booked) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md mx-auto text-center py-16">
        <div className="glass-card p-10">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">✓</div>
          <h2 className="text-2xl font-bold text-[var(--text)] mb-2">Appointment Booked!</h2>
          <p className="text-[var(--muted)] mb-6">Your appointment with {selectedDoctor?.name} has been confirmed.</p>
          <div className="bg-[var(--bg)] rounded-xl p-4 text-left space-y-2 mb-6">
            <div className="flex justify-between text-sm"><span className="text-[var(--muted)]">Doctor</span><span className="font-medium text-[var(--text)]">{selectedDoctor?.name}</span></div>
            <div className="flex justify-between text-sm"><span className="text-[var(--muted)]">Date</span><span className="font-medium text-[var(--text)]">{selectedDate}</span></div>
            <div className="flex justify-between text-sm"><span className="text-[var(--muted)]">Time</span><span className="font-medium text-[var(--text)]">{formatTime(selectedSlot)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-[var(--muted)]">Type</span><span className="font-medium text-[var(--text)] capitalize">{appointmentType}</span></div>
          </div>
          <p className="text-xs text-[var(--muted)] mb-4">📧 Confirmation sent. Reminder 24hrs before.</p>
          <Button onClick={() => { setBooked(false); setStep(1); setSelectedDoctor(null); setSelectedSlot(''); setReason('') }} className="w-full justify-center">
            Book Another
          </Button>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="fixed top-4 right-4 z-50 bg-[#00C9A7] text-white px-4 py-3 rounded-lg shadow-lg text-sm font-medium">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-2">
          {['Select Doctor', 'Choose Slot', 'Confirm'].map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all', i + 1 <= step ? 'bg-[#00C9A7] text-white' : 'bg-[var(--border)] text-[var(--muted)]')}>
                {i + 1 < step ? '✓' : i + 1}
              </div>
              <span className={cn('text-sm font-medium hidden sm:block', i + 1 <= step ? 'text-[var(--text)]' : 'text-[var(--muted)]')}>{s}</span>
              {i < 2 && <div className={cn('flex-1 h-0.5 rounded', i + 1 < step ? 'bg-[#00C9A7]' : 'bg-[var(--border)]')} />}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <input placeholder="Search doctors..." value={search} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)} className="input-field flex-1" />
              <select value={specialty} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSpecialty(e.target.value)} className="input-field w-full sm:w-48">
                {specialties.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {filtered.map(doc => (
                <DoctorCard key={doc.id} doctor={doc} selected={selectedDoctor?.id === doc.id} onSelect={() => setSelectedDoctor(doc)} />
              ))}
              {filtered.length === 0 && (
                <div className="col-span-2 text-center py-12 text-[var(--muted)]">
                  <p className="text-4xl mb-2">🔍</p><p>No doctors found</p>
                </div>
              )}
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setStep(2)} disabled={!selectedDoctor}>Continue →</Button>
            </div>
          </motion.div>
        )}

        {step === 2 && selectedDoctor && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
            <div className="glass-card p-4 flex items-center gap-4">
              <Avatar name={selectedDoctor.name} size="md" />
              <div>
                <p className="font-semibold text-[var(--text)]">{selectedDoctor.name}</p>
                <p className="text-sm text-[var(--muted)]">{selectedDoctor.specialty} · ${selectedDoctor.consultationFee}/visit</p>
              </div>
              <Button variant="ghost" onClick={() => setStep(1)} className="ml-auto text-xs">Change</Button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="glass-card p-5">
                <h3 className="font-semibold text-[var(--text)] mb-4">Select Date</h3>
                <input type="date" min={minDate} max={maxDate} value={selectedDate}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setSelectedDate(e.target.value); setSelectedSlot('') }}
                  className="input-field" />
                <div className="mt-4">
                  <p className="text-sm font-medium text-[var(--text)] mb-3">Appointment Type</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['in-person', 'video', 'phone'] as const).map(type => (
                      <button key={type} onClick={() => setAppointmentType(type)}
                        className={cn('py-2 px-3 rounded-lg text-xs font-medium border transition-all capitalize', appointmentType === type ? 'border-[#00C9A7] bg-[#00C9A7]/10 text-[#00C9A7]' : 'border-[var(--border)] text-[var(--muted)]')}>
                        {type === 'in-person' ? '🏥' : type === 'video' ? '📹' : '📞'} {type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="glass-card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-[var(--text)]">Available Slots</h3>
                  {selectedDate && !hasAvailableSlots && (
                    <span className="text-xs text-red-500 font-medium">Fully booked</span>
                  )}
                </div>
                {!selectedDate ? (
                  <p className="text-sm text-[var(--muted)] text-center py-4">Select a date first</p>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      {slots.map(slot => (
                        <button key={slot.time} disabled={!slot.available} onClick={() => setSelectedSlot(slot.time)}
                          className={cn('py-2 px-2 rounded-lg text-xs font-medium transition-all relative', !slot.available ? 'bg-[var(--border)] text-[var(--muted)] cursor-not-allowed line-through' : selectedSlot === slot.time ? 'bg-[#00C9A7] text-white' : slot.freedByAI ? 'bg-[#00C9A7]/20 text-[#00C9A7] border border-[#00C9A7]/40' : 'bg-[var(--bg)] text-[var(--text)] hover:bg-[#00C9A7]/10 hover:text-[#00C9A7]')}>
                          {formatTime(slot.time)}
                          {slot.freedByAI && <span className="absolute -top-1 -right-1 text-[8px] bg-[#00C9A7] text-white rounded-full px-1">AI</span>}
                        </button>
                      ))}
                    </div>
                    {!hasAvailableSlots && (
                      <div className="mt-4 p-3 bg-[#00C9A7]/10 rounded-xl border border-[#00C9A7]/20">
                        <p className="text-xs font-semibold text-[#00C9A7] mb-1">🤖 AI Waitlist Available</p>
                        <p className="text-xs text-[var(--muted)] mb-2">No slots today. Join the AI waitlist — you'll be auto-booked when a slot opens.</p>
                        <Button size="sm" variant="outline" onClick={() => setJoinWaitlist(true)} className="w-full justify-center text-xs">
                          Join AI Waitlist
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="glass-card p-5">
              <h3 className="font-semibold text-[var(--text)] mb-3">Reason for Visit</h3>
              <textarea value={reason} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setReason(e.target.value)} rows={3}
                placeholder="Briefly describe your symptoms or reason for the appointment..."
                className="input-field resize-none" />
            </div>

            {/* Waitlist modal */}
            <AnimatePresence>
              {joinWaitlist && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
                  <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="glass-card p-6 max-w-sm w-full">
                    <h3 className="font-bold text-[var(--text)] mb-2">🤖 Join AI Waitlist</h3>
                    <p className="text-sm text-[var(--muted)] mb-4">
                      When a patient cancels or finishes early, our AI will automatically book you into the freed slot and notify you instantly.
                    </p>
                    {!reason && (
                      <textarea value={reason} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setReason(e.target.value)} rows={2}
                        placeholder="Reason for visit..." className="input-field resize-none mb-3 text-sm" />
                    )}
                    <div className="flex gap-3">
                      <Button variant="secondary" onClick={() => setJoinWaitlist(false)} className="flex-1 justify-center">Cancel</Button>
                      <Button onClick={handleJoinWaitlist} disabled={!reason} className="flex-1 justify-center">Join Waitlist</Button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={() => setStep(1)}>← Back</Button>
              <Button onClick={() => setStep(3)} disabled={!selectedDate || !selectedSlot || !reason}>Continue →</Button>
            </div>
          </motion.div>
        )}

        {step === 3 && selectedDoctor && (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="glass-card p-8 max-w-lg mx-auto">
              <h2 className="text-xl font-bold text-[var(--text)] mb-6">Confirm Appointment</h2>
              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-4 p-4 bg-[var(--bg)] rounded-xl">
                  <Avatar name={selectedDoctor.name} size="lg" />
                  <div>
                    <p className="font-semibold text-[var(--text)]">{selectedDoctor.name}</p>
                    <p className="text-sm text-[var(--muted)]">{selectedDoctor.specialty}</p>
                    <p className="text-sm font-semibold text-[#00C9A7] mt-1">${selectedDoctor.consultationFee}</p>
                  </div>
                </div>
                {[
                  { label: 'Date', value: selectedDate },
                  { label: 'Time', value: formatTime(selectedSlot) },
                  { label: 'Type', value: appointmentType },
                  { label: 'Reason', value: reason }
                ].map(item => (
                  <div key={item.label} className="flex justify-between py-2 border-b border-[var(--border)] last:border-0">
                    <span className="text-sm text-[var(--muted)]">{item.label}</span>
                    <span className="text-sm font-medium text-[var(--text)] capitalize max-w-xs text-right">{item.value}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(2)} className="flex-1 justify-center">← Back</Button>
                <Button onClick={handleBook} loading={loading} className="flex-1 justify-center">Confirm Booking ✓</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
