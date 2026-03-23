import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDataStore } from '../../store/dataStore'
import { Avatar, Badge, Button, Input } from '../../components/ui'
import { cn } from '../../lib/utils'

const specialties = ['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Dermatology', 'Psychiatry', 'General Medicine', 'Oncology', 'Radiology']
const specialtyFilters = ['All', ...specialties]

export default function AdminDoctors() {
  const { doctors, addDoctor, updateDoctor, deleteDoctor, toggleDoctorAvailability } = useDataStore()
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const emptyForm = { name: '', email: '', specialty: 'Cardiology', qualification: '', experience: 0, consultationFee: 0, bio: '', hospital: 'MediCore General Hospital', department: 'Cardiology', phone: '', languages: 'English' }
  const [form, setForm] = useState(emptyForm)

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const filtered = doctors.filter(d =>
    (filter === 'All' || d.specialty === filter) &&
    (d.name.toLowerCase().includes(search.toLowerCase()) || d.specialty.toLowerCase().includes(search.toLowerCase()))
  )

  const handleAdd = () => {
    if (!form.name || !form.email || !form.specialty) { showToast('Name, email and specialty are required'); return }
    addDoctor({
      name: form.name, email: form.email, role: 'doctor',
      specialty: form.specialty, qualification: form.qualification,
      experience: Number(form.experience), rating: 4.5, reviewCount: 0,
      consultationFee: Number(form.consultationFee), isAvailable: true,
      bio: form.bio, languages: form.languages.split(',').map(l => l.trim()),
      hospital: form.hospital, department: form.department, phone: form.phone, avatar: ''
    })
    setShowAdd(false); setForm(emptyForm)
    showToast('Doctor added successfully')
  }

  const handleEdit = (id: string) => {
    const doc = doctors.find(d => d.id === id)
    if (!doc) return
    setForm({ name: doc.name, email: doc.email, specialty: doc.specialty, qualification: doc.qualification, experience: doc.experience, consultationFee: doc.consultationFee, bio: doc.bio, hospital: doc.hospital, department: doc.department, phone: doc.phone || '', languages: doc.languages.join(', ') })
    setEditId(id)
  }

  const handleUpdate = () => {
    if (!editId) return
    updateDoctor(editId, { name: form.name, email: form.email, specialty: form.specialty, qualification: form.qualification, experience: Number(form.experience), consultationFee: Number(form.consultationFee), bio: form.bio, hospital: form.hospital, department: form.department, phone: form.phone, languages: form.languages.split(',').map(l => l.trim()) })
    setEditId(null); setForm(emptyForm)
    showToast('Doctor updated successfully')
  }

  const DoctorForm = ({ onSubmit, onCancel, title }: { onSubmit: () => void; onCancel: () => void; title: string }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4 overflow-y-auto py-8">
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="glass-card p-6 w-full max-w-lg">
        <h2 className="text-lg font-bold text-[var(--text)] mb-4">{title}</h2>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-medium text-[var(--muted)]">Full Name *</label><input value={form.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, name: e.target.value }))} className="input-field mt-1 text-sm" placeholder="Dr. John Smith" /></div>
            <div><label className="text-xs font-medium text-[var(--muted)]">Email *</label><input type="email" value={form.email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, email: e.target.value }))} className="input-field mt-1 text-sm" placeholder="doctor@medicore.com" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-medium text-[var(--muted)]">Specialty *</label>
              <select value={form.specialty} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm(f => ({ ...f, specialty: e.target.value, department: e.target.value }))} className="input-field mt-1 text-sm">
                {specialties.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div><label className="text-xs font-medium text-[var(--muted)]">Qualification</label><input value={form.qualification} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, qualification: e.target.value }))} className="input-field mt-1 text-sm" placeholder="MD, FACC" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-medium text-[var(--muted)]">Experience (years)</label><input type="number" value={form.experience} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, experience: parseInt(e.target.value) || 0 }))} className="input-field mt-1 text-sm" min={0} /></div>
            <div><label className="text-xs font-medium text-[var(--muted)]">Consultation Fee ($)</label><input type="number" value={form.consultationFee} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, consultationFee: parseInt(e.target.value) || 0 }))} className="input-field mt-1 text-sm" min={0} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-medium text-[var(--muted)]">Phone</label><input value={form.phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, phone: e.target.value }))} className="input-field mt-1 text-sm" placeholder="+1-555-0000" /></div>
            <div><label className="text-xs font-medium text-[var(--muted)]">Languages (comma-sep)</label><input value={form.languages} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, languages: e.target.value }))} className="input-field mt-1 text-sm" placeholder="English, Spanish" /></div>
          </div>
          <div><label className="text-xs font-medium text-[var(--muted)]">Hospital</label><input value={form.hospital} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, hospital: e.target.value }))} className="input-field mt-1 text-sm" /></div>
          <div><label className="text-xs font-medium text-[var(--muted)]">Bio</label><textarea value={form.bio} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm(f => ({ ...f, bio: e.target.value }))} rows={2} className="input-field mt-1 text-sm resize-none" placeholder="Brief professional bio..." /></div>
        </div>
        <div className="flex gap-3 mt-5">
          <Button variant="secondary" onClick={onCancel} className="flex-1 justify-center">Cancel</Button>
          <Button onClick={onSubmit} className="flex-1 justify-center">{title.includes('Add') ? 'Add Doctor' : 'Save Changes'}</Button>
        </div>
      </motion.div>
    </motion.div>
  )

  return (
    <div className="max-w-7xl space-y-6">
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="fixed top-4 right-4 z-50 bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg text-sm font-medium">{toast}</motion.div>
        )}
        {showAdd && <DoctorForm title="Add New Doctor" onSubmit={handleAdd} onCancel={() => { setShowAdd(false); setForm(emptyForm) }} />}
        {editId && <DoctorForm title="Edit Doctor" onSubmit={handleUpdate} onCancel={() => { setEditId(null); setForm(emptyForm) }} />}
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Doctor Management</h1>
          <p className="text-sm text-[var(--muted)]">{filtered.length} doctors · {doctors.filter(d => d.isAvailable).length} available</p>
        </div>
        <Button onClick={() => setShowAdd(true)} icon={<span>+</span>}>Add Doctor</Button>
      </div>

      <div className="glass-card p-4 flex flex-col sm:flex-row gap-3">
        <input value={search} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)} placeholder="Search doctors..." className="input-field flex-1" />
        <div className="flex gap-2 flex-wrap">
          {specialtyFilters.slice(0, 7).map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={cn('px-3 py-1.5 rounded-md text-xs font-medium transition-all', filter === s ? 'bg-[#00C9A7] text-white' : 'bg-[var(--bg)] border border-[var(--border)] text-[var(--muted)] hover:border-[#00C9A7]/40')}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((doc, i) => (
          <motion.div key={doc.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="glass-card p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4 mb-4">
              <Avatar name={doc.name} size="lg" />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-[var(--text)]">{doc.name}</h3>
                    <p className="text-sm text-[var(--muted)]">{doc.specialty}</p>
                    <p className="text-xs text-[var(--muted)]">{doc.qualification} · {doc.experience} yrs</p>
                  </div>
                  <button onClick={() => { toggleDoctorAvailability(doc.id); showToast(`${doc.name} availability toggled`) }}
                    className={cn('relative w-10 h-5 rounded-full transition-colors flex-shrink-0', doc.isAvailable ? 'bg-[#00C9A7]' : 'bg-gray-300')}>
                    <span className={cn('absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform', doc.isAvailable ? 'translate-x-5' : 'translate-x-0.5')} />
                  </button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-[var(--bg)] rounded-lg p-2 text-center"><p className="stat-number text-sm font-bold text-[var(--text)]">★ {doc.rating}</p><p className="text-[10px] text-[var(--muted)]">Rating</p></div>
              <div className="bg-[var(--bg)] rounded-lg p-2 text-center"><p className="stat-number text-sm font-bold text-[var(--text)]">{doc.reviewCount}</p><p className="text-[10px] text-[var(--muted)]">Reviews</p></div>
              <div className="bg-[var(--bg)] rounded-lg p-2 text-center"><p className="stat-number text-sm font-bold text-[var(--text)]">${doc.consultationFee}</p><p className="text-[10px] text-[var(--muted)]">Fee</p></div>
            </div>
            <p className="text-xs text-[var(--muted)] mb-4 line-clamp-2">{doc.bio}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => handleEdit(doc.id)} className="flex-1 justify-center text-xs">✏️ Edit</Button>
              {confirmDelete === doc.id ? (
                <div className="flex gap-1 flex-1">
                  <Button size="sm" variant="danger" onClick={() => { deleteDoctor(doc.id); setConfirmDelete(null); showToast('Doctor removed') }} className="flex-1 justify-center text-xs">Confirm</Button>
                  <Button size="sm" variant="secondary" onClick={() => setConfirmDelete(null)} className="flex-1 justify-center text-xs">No</Button>
                </div>
              ) : (
                <Button size="sm" variant="secondary" onClick={() => setConfirmDelete(doc.id)} className="flex-1 justify-center text-xs">🗑 Remove</Button>
              )}
            </div>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 glass-card p-12 text-center text-[var(--muted)]">
            <p className="text-4xl mb-2">👨⚕️</p><p>No doctors found</p>
          </div>
        )}
      </div>
    </div>
  )
}
