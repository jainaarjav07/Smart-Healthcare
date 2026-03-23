import { useState } from 'react'
import { motion } from 'framer-motion'
import { mockEHR, mockPatients } from '../../lib/mockData'
import { Badge, Avatar } from '../../components/ui'
import { formatDate } from '../../lib/utils'

export default function PatientRecords() {
  const [activeTab, setActiveTab] = useState<'records' | 'prescriptions' | 'vitals'>('records')
  const patient = mockPatients[0]
  const records = mockEHR.filter(r => r.patientId === 'p1')

  return (
    <div className="max-w-5xl space-y-6">
      <div className="glass-card p-6">
        <div className="flex items-start gap-5">
          <Avatar name={patient.name} size="xl" />
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-[var(--text)]">{patient.name}</h1>
            <p className="text-[var(--muted)] text-sm">DOB: {formatDate(patient.dob)} · Blood: {patient.bloodGroup}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {patient.chronicConditions.map(c => <Badge key={c} variant="warning">{c}</Badge>)}
              {patient.allergies.map(a => <Badge key={a} variant="error">⚠ {a}</Badge>)}
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-[var(--muted)]">Insurance</p>
            <p className="font-semibold text-[var(--text)] text-sm">{patient.insuranceProvider}</p>
            <p className="text-xs text-[var(--muted)]">{patient.insuranceId}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {(['records', 'prescriptions', 'vitals'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-all ${activeTab === tab ? 'bg-[#00C9A7] text-white' : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:border-[#00C9A7]/40'}`}>
            {tab === 'records' ? '📋' : tab === 'prescriptions' ? '💊' : '📊'} {tab}
          </button>
        ))}
      </div>

      {activeTab === 'records' && (
        <div className="space-y-4">
          {records.length === 0 ? (
            <div className="glass-card p-12 text-center text-[var(--muted)]">
              <p className="text-4xl mb-2">📋</p><p>No health records found</p>
            </div>
          ) : records.map((record, i) => (
            <motion.div key={record.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="glass-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-[var(--text)]">{record.diagnosis}</h3>
                  <p className="text-sm text-[var(--muted)]">ICD-10: {record.icdCode} · {record.doctorName}</p>
                  <p className="text-xs text-[var(--muted)] mt-1">{formatDate(record.date)}</p>
                </div>
                <Badge variant="info">Consultation</Badge>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2">Chief Complaint</p>
                  <p className="text-sm text-[var(--text)]">{record.chiefComplaint}</p>
                  <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mt-3 mb-2">Doctor's Notes</p>
                  <p className="text-sm text-[var(--text)]">{record.notes}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2">Vitals</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'BP', value: record.vitals.bp },
                      { label: 'Pulse', value: `${record.vitals.pulse} bpm` },
                      { label: 'Temp', value: `${record.vitals.temp}°F` },
                      { label: 'Weight', value: `${record.vitals.weight} kg` },
                      { label: 'SpO2', value: `${record.vitals.spo2}%` },
                      { label: 'Height', value: `${record.vitals.height} cm` }
                    ].map(v => (
                      <div key={v.label} className="bg-[var(--bg)] rounded-lg p-2 text-center">
                        <p className="stat-number text-sm font-bold text-[var(--text)]">{v.value}</p>
                        <p className="text-[10px] text-[var(--muted)]">{v.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {record.prescriptions.length > 0 && (
                <div className="mt-4 pt-4 border-t border-[var(--border)]">
                  <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-3">Prescriptions</p>
                  <div className="space-y-2">
                    {record.prescriptions.map(rx => (
                      <div key={rx.id} className="flex items-start gap-3 bg-[var(--bg)] p-3 rounded-lg">
                        <span className="text-lg">💊</span>
                        <div>
                          <p className="text-sm font-semibold text-[var(--text)]">{rx.medication} <span className="font-normal text-[var(--muted)]">{rx.dosage}</span></p>
                          <p className="text-xs text-[var(--muted)]">{rx.frequency} · {rx.duration}</p>
                          <p className="text-xs text-[var(--muted)] italic mt-0.5">{rx.instructions}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {record.followUpDate && (
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <span className="text-[#00C9A7]">📅</span>
                  <span className="text-[var(--muted)]">Follow-up: <span className="font-medium text-[var(--text)]">{formatDate(record.followUpDate)}</span></span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {activeTab === 'prescriptions' && (
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Active Prescriptions</h2>
          <div className="space-y-3">
            {records.flatMap(r => r.prescriptions).map(rx => (
              <div key={rx.id} className="flex items-start gap-4 p-4 bg-[var(--bg)] rounded-xl">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-xl">💊</div>
                <div className="flex-1">
                  <p className="font-semibold text-[var(--text)]">{rx.medication}</p>
                  <p className="text-sm text-[var(--muted)]">{rx.dosage} · {rx.frequency}</p>
                  <p className="text-xs text-[var(--muted)] mt-1">{rx.instructions}</p>
                </div>
                <div className="text-right">
                  <Badge variant="success">Active</Badge>
                  <p className="text-xs text-[var(--muted)] mt-1">{rx.duration}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'vitals' && (
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Latest Vitals</h2>
          {records[0] && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { label: 'Blood Pressure', value: records[0].vitals.bp, unit: 'mmHg', icon: '❤️', status: 'warning' },
                { label: 'Heart Rate', value: records[0].vitals.pulse, unit: 'bpm', icon: '💓', status: 'success' },
                { label: 'Temperature', value: records[0].vitals.temp, unit: '°F', icon: '🌡️', status: 'success' },
                { label: 'Weight', value: records[0].vitals.weight, unit: 'kg', icon: '⚖️', status: 'success' },
                { label: 'SpO2', value: records[0].vitals.spo2, unit: '%', icon: '🫁', status: 'success' },
                { label: 'Height', value: records[0].vitals.height, unit: 'cm', icon: '📏', status: 'info' }
              ].map(v => (
                <div key={v.label} className="bg-[var(--bg)] rounded-xl p-5 text-center">
                  <span className="text-3xl">{v.icon}</span>
                  <p className="stat-number text-2xl font-bold text-[var(--text)] mt-2">{v.value}</p>
                  <p className="text-xs text-[var(--muted)]">{v.unit}</p>
                  <p className="text-xs font-medium text-[var(--muted)] mt-1">{v.label}</p>
                  <Badge variant={v.status as any} className="mt-2">
                    {v.status === 'warning' ? 'Elevated' : v.status === 'success' ? 'Normal' : 'Recorded'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
