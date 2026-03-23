import { useState } from 'react'
import { motion } from 'framer-motion'
import { mockPatients } from '../../lib/mockData'
import { Button, Input, Badge, Avatar } from '../../components/ui'

export default function PatientProfile() {
  const [patient, setPatient] = useState(mockPatients[0])
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    await new Promise(r => setTimeout(r, 600))
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="max-w-3xl space-y-6">
      {saved && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
          ✓ Profile updated successfully
        </motion.div>
      )}

      <div className="glass-card p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <Avatar name={patient.name} size="xl" />
            <div>
              <h1 className="text-2xl font-bold text-[var(--text)]">{patient.name}</h1>
              <p className="text-[var(--muted)] text-sm">{patient.email}</p>
              <Badge variant="info" className="mt-1">Patient</Badge>
            </div>
          </div>
          <Button variant={editing ? 'secondary' : 'outline'} onClick={() => setEditing(!editing)}>
            {editing ? 'Cancel' : '✏️ Edit Profile'}
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <Input label="Full Name" value={patient.name} disabled={!editing}
            onChange={e => setPatient(p => ({ ...p, name: e.target.value }))} />
          <Input label="Email" type="email" value={patient.email} disabled={!editing}
            onChange={e => setPatient(p => ({ ...p, email: e.target.value }))} />
          <Input label="Phone" value={patient.phone || ''} disabled={!editing}
            onChange={e => setPatient(p => ({ ...p, phone: e.target.value }))} />
          <Input label="Date of Birth" type="date" value={patient.dob} disabled={!editing}
            onChange={e => setPatient(p => ({ ...p, dob: e.target.value }))} />
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[var(--text)]">Blood Group</label>
            <select value={patient.bloodGroup} disabled={!editing}
              onChange={e => setPatient(p => ({ ...p, bloodGroup: e.target.value }))}
              className="input-field">
              {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => <option key={bg}>{bg}</option>)}
            </select>
          </div>
        </div>

        {editing && (
          <div className="mt-4 flex justify-end">
            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        )}
      </div>

      <div className="glass-card p-6">
        <h2 className="font-semibold text-[var(--text)] mb-4">Medical Information</h2>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-[var(--text)] mb-2">Allergies</p>
            <div className="flex flex-wrap gap-2">
              {patient.allergies.map(a => <Badge key={a} variant="error">⚠ {a}</Badge>)}
              {patient.allergies.length === 0 && <p className="text-sm text-[var(--muted)]">No known allergies</p>}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--text)] mb-2">Chronic Conditions</p>
            <div className="flex flex-wrap gap-2">
              {patient.chronicConditions.map(c => <Badge key={c} variant="warning">{c}</Badge>)}
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <h2 className="font-semibold text-[var(--text)] mb-4">Insurance Information</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-[var(--bg)] rounded-xl p-4">
            <p className="text-xs text-[var(--muted)] mb-1">Provider</p>
            <p className="font-semibold text-[var(--text)]">{patient.insuranceProvider}</p>
          </div>
          <div className="bg-[var(--bg)] rounded-xl p-4">
            <p className="text-xs text-[var(--muted)] mb-1">Policy ID</p>
            <p className="font-semibold text-[var(--text)] font-mono">{patient.insuranceId}</p>
          </div>
        </div>
      </div>

      {patient.emergencyContact && (
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Emergency Contact</h2>
          <div className="flex items-center gap-4 bg-[var(--bg)] rounded-xl p-4">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-xl">🚨</div>
            <div>
              <p className="font-semibold text-[var(--text)]">{patient.emergencyContact.name}</p>
              <p className="text-sm text-[var(--muted)]">{patient.emergencyContact.relation} · {patient.emergencyContact.phone}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
