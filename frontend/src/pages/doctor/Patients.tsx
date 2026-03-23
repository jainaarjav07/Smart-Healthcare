import { useState } from 'react'
import { motion } from 'framer-motion'
import { mockPatients, mockAppointments, mockEHR } from '../../lib/mockData'
import { Avatar, Badge, Button } from '../../components/ui'
import { formatDate, cn } from '../../lib/utils'
import type { Patient } from '../../types'

export default function DoctorPatients() {
  const [selected, setSelected] = useState<Patient | null>(null)
  const [search, setSearch] = useState('')

  const filtered = mockPatients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase())
  )

  const patientAppts = selected ? mockAppointments.filter(a => a.patientId === selected.id) : []
  const patientEHR = selected ? mockEHR.filter(r => r.patientId === selected.id) : []

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--text)]">My Patients</h1>
        <span className="text-sm text-[var(--muted)]">{filtered.length} patients</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search patients..." className="input-field" />
          {filtered.map((patient, i) => (
            <motion.div key={patient.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              onClick={() => setSelected(patient)}
              className={cn('glass-card p-4 cursor-pointer transition-all hover:shadow-md', selected?.id === patient.id && 'ring-2 ring-[#00C9A7]')}>
              <div className="flex items-center gap-3">
                <Avatar name={patient.name} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[var(--text)] text-sm">{patient.name}</p>
                  <p className="text-xs text-[var(--muted)]">{patient.email}</p>
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {patient.chronicConditions.slice(0, 2).map(c => <Badge key={c} variant="warning" className="text-[10px]">{c}</Badge>)}
                  </div>
                </div>
                <span className="text-xs text-[var(--muted)]">{patient.bloodGroup}</span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="lg:col-span-2">
          {selected ? (
            <div className="space-y-4">
              <div className="glass-card p-6">
                <div className="flex items-start gap-4 mb-4">
                  <Avatar name={selected.name} size="xl" />
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-[var(--text)]">{selected.name}</h2>
                    <p className="text-[var(--muted)] text-sm">{selected.email} · {selected.phone}</p>
                    <p className="text-sm text-[var(--muted)]">DOB: {formatDate(selected.dob)} · Blood: {selected.bloodGroup}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selected.allergies.map(a => <Badge key={a} variant="error">⚠ {a}</Badge>)}
                      {selected.chronicConditions.map(c => <Badge key={c} variant="warning">{c}</Badge>)}
                    </div>
                  </div>
                  <Button size="sm" variant="outline">View Full EHR →</Button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[var(--bg)] rounded-xl p-3">
                    <p className="text-xs text-[var(--muted)]">Insurance</p>
                    <p className="font-semibold text-[var(--text)] text-sm">{selected.insuranceProvider}</p>
                  </div>
                  <div className="bg-[var(--bg)] rounded-xl p-3">
                    <p className="text-xs text-[var(--muted)]">Total Visits</p>
                    <p className="stat-number font-bold text-[var(--text)]">{patientAppts.length}</p>
                  </div>
                </div>
              </div>

              {patientEHR.length > 0 && (
                <div className="glass-card p-5">
                  <h3 className="font-semibold text-[var(--text)] mb-3">Recent Consultations</h3>
                  {patientEHR.map(record => (
                    <div key={record.id} className="bg-[var(--bg)] rounded-xl p-4">
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-semibold text-[var(--text)] text-sm">{record.diagnosis}</p>
                        <span className="text-xs text-[var(--muted)]">{formatDate(record.date)}</span>
                      </div>
                      <p className="text-xs text-[var(--muted)]">ICD-10: {record.icdCode}</p>
                      <p className="text-sm text-[var(--text)] mt-2">{record.notes}</p>
                    </div>
                  ))}
                </div>
              )}

              {patientAppts.length > 0 && (
                <div className="glass-card p-5">
                  <h3 className="font-semibold text-[var(--text)] mb-3">Appointment History</h3>
                  <div className="space-y-2">
                    {patientAppts.map(appt => (
                      <div key={appt.id} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                        <div>
                          <p className="text-sm font-medium text-[var(--text)]">{formatDate(appt.date)}</p>
                          <p className="text-xs text-[var(--muted)]">{appt.reason}</p>
                        </div>
                        <Badge variant={appt.status === 'completed' ? 'success' : appt.status === 'cancelled' ? 'error' : 'info'}>
                          {appt.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-card p-12 text-center text-[var(--muted)]">
              <p className="text-4xl mb-2">👈</p>
              <p>Select a patient to view their details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
