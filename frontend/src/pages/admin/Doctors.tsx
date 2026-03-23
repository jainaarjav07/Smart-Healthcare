import { useState } from 'react'
import { motion } from 'framer-motion'
import { mockDoctors } from '../../lib/mockData'
import { Avatar, Badge, Button } from '../../components/ui'
import { cn } from '../../lib/utils'

const specialties = ['All', 'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Dermatology', 'Psychiatry']

export default function AdminDoctors() {
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')

  const filtered = mockDoctors.filter(d =>
    (filter === 'All' || d.specialty === filter) &&
    (d.name.toLowerCase().includes(search.toLowerCase()) || d.specialty.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Doctor Management</h1>
          <p className="text-sm text-[var(--muted)]">{filtered.length} doctors</p>
        </div>
        <Button icon={<span>+</span>}>Add Doctor</Button>
      </div>

      <div className="glass-card p-4 flex flex-col sm:flex-row gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search doctors..." className="input-field flex-1" />
        <div className="flex gap-2 flex-wrap">
          {specialties.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={cn('px-3 py-1.5 rounded-md text-xs font-medium transition-all', filter === s ? 'bg-[#00C9A7] text-white' : 'bg-[var(--bg)] border border-[var(--border)] text-[var(--muted)] hover:border-[#00C9A7]/40')}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((doc, i) => (
          <motion.div key={doc.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass-card p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4 mb-4">
              <Avatar name={doc.name} size="lg" />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-[var(--text)]">{doc.name}</h3>
                    <p className="text-sm text-[var(--muted)]">{doc.specialty}</p>
                  </div>
                  <Badge variant={doc.isAvailable ? 'success' : 'default'}>
                    {doc.isAvailable ? 'Active' : 'Off'}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--muted)] mt-1">{doc.qualification} · {doc.experience} yrs</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-[var(--bg)] rounded-lg p-2 text-center">
                <p className="stat-number text-sm font-bold text-[var(--text)]">★ {doc.rating}</p>
                <p className="text-[10px] text-[var(--muted)]">Rating</p>
              </div>
              <div className="bg-[var(--bg)] rounded-lg p-2 text-center">
                <p className="stat-number text-sm font-bold text-[var(--text)]">{doc.reviewCount}</p>
                <p className="text-[10px] text-[var(--muted)]">Reviews</p>
              </div>
              <div className="bg-[var(--bg)] rounded-lg p-2 text-center">
                <p className="stat-number text-sm font-bold text-[var(--text)]">${doc.consultationFee}</p>
                <p className="text-[10px] text-[var(--muted)]">Fee</p>
              </div>
            </div>
            <p className="text-xs text-[var(--muted)] mb-4 line-clamp-2">{doc.bio}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="flex-1 justify-center text-xs">View Profile</Button>
              <Button size="sm" variant="secondary" className="flex-1 justify-center text-xs">Schedule</Button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
