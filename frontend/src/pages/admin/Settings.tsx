import { useState } from 'react'
import { Button, Input } from '../../components/ui'

export default function AdminSettings() {
  const [saved, setSaved] = useState(false)
  const [settings, setSettings] = useState({
    hospitalName: 'MediCore General Hospital',
    email: 'admin@medicore.com',
    phone: '+1-555-0000',
    address: '123 Medical Center Drive, Healthcare City, HC 12345',
    appointmentDuration: '30',
    bufferTime: '10',
    maxDailyAppts: '20',
    reminderHours: '24',
    emailNotifications: true,
    smsNotifications: true,
    mlAlerts: true,
    capacityThreshold: '80'
  })

  const handleSave = async () => {
    await new Promise(r => setTimeout(r, 600))
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-[var(--text)]">System Settings</h1>

      {saved && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
          ✓ Settings saved successfully
        </div>
      )}

      <div className="glass-card p-6 space-y-4">
        <h2 className="font-semibold text-[var(--text)]">Hospital Information</h2>
        <Input label="Hospital Name" value={settings.hospitalName} onChange={e => setSettings(s => ({ ...s, hospitalName: e.target.value }))} />
        <div className="grid md:grid-cols-2 gap-4">
          <Input label="Admin Email" type="email" value={settings.email} onChange={e => setSettings(s => ({ ...s, email: e.target.value }))} />
          <Input label="Phone" value={settings.phone} onChange={e => setSettings(s => ({ ...s, phone: e.target.value }))} />
        </div>
        <Input label="Address" value={settings.address} onChange={e => setSettings(s => ({ ...s, address: e.target.value }))} />
      </div>

      <div className="glass-card p-6 space-y-4">
        <h2 className="font-semibold text-[var(--text)]">Scheduling Configuration</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Input label="Default Appointment Duration (min)" type="number" value={settings.appointmentDuration} onChange={e => setSettings(s => ({ ...s, appointmentDuration: e.target.value }))} />
          <Input label="Buffer Time Between Appointments (min)" type="number" value={settings.bufferTime} onChange={e => setSettings(s => ({ ...s, bufferTime: e.target.value }))} />
          <Input label="Max Daily Appointments per Doctor" type="number" value={settings.maxDailyAppts} onChange={e => setSettings(s => ({ ...s, maxDailyAppts: e.target.value }))} />
          <Input label="Reminder Lead Time (hours)" type="number" value={settings.reminderHours} onChange={e => setSettings(s => ({ ...s, reminderHours: e.target.value }))} />
        </div>
      </div>

      <div className="glass-card p-6 space-y-4">
        <h2 className="font-semibold text-[var(--text)]">Notifications & Alerts</h2>
        {[
          { key: 'emailNotifications', label: 'Email Notifications', desc: 'Send appointment reminders via email' },
          { key: 'smsNotifications', label: 'SMS Notifications', desc: 'Send appointment reminders via SMS' },
          { key: 'mlAlerts', label: 'ML Capacity Alerts', desc: 'Alert when predicted load exceeds threshold' }
        ].map(item => (
          <div key={item.key} className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-[var(--text)] text-sm">{item.label}</p>
              <p className="text-xs text-[var(--muted)]">{item.desc}</p>
            </div>
            <button onClick={() => setSettings(s => ({ ...s, [item.key]: !s[item.key as keyof typeof s] }))}
              className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${settings[item.key as keyof typeof settings] ? 'bg-[#00C9A7]' : 'bg-gray-300'}`}>
              <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-300 ${settings[item.key as keyof typeof settings] ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        ))}
        <Input label="Capacity Alert Threshold (%)" type="number" value={settings.capacityThreshold} onChange={e => setSettings(s => ({ ...s, capacityThreshold: e.target.value }))} />
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} className="px-8">Save Settings</Button>
      </div>
    </div>
  )
}
