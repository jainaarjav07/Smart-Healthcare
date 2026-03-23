const express = require('express')
const { requireRole } = require('../middleware/auth')
const router = express.Router()

const doctors = [
  { id: 'd1', name: 'Dr. Sarah Mitchell', email: 'sarah.mitchell@medicore.com', role: 'doctor', specialty: 'Cardiology', qualification: 'MD, FACC', experience: 12, rating: 4.9, reviewCount: 284, consultationFee: 150, isAvailable: true, bio: 'Board-certified cardiologist specializing in preventive cardiology.', languages: ['English', 'Spanish'], hospital: 'MediCore General Hospital', department: 'Cardiology' },
  { id: 'd2', name: 'Dr. James Chen', email: 'james.chen@medicore.com', role: 'doctor', specialty: 'Neurology', qualification: 'MD, PhD', experience: 15, rating: 4.8, reviewCount: 312, consultationFee: 180, isAvailable: true, bio: 'Neurologist with expertise in epilepsy and stroke.', languages: ['English', 'Mandarin'], hospital: 'MediCore General Hospital', department: 'Neurology' },
  { id: 'd3', name: 'Dr. Priya Sharma', email: 'priya.sharma@medicore.com', role: 'doctor', specialty: 'Pediatrics', qualification: 'MD, FAAP', experience: 8, rating: 4.9, reviewCount: 198, consultationFee: 120, isAvailable: false, bio: 'Dedicated pediatrician focused on child development.', languages: ['English', 'Hindi'], hospital: 'MediCore General Hospital', department: 'Pediatrics' },
  { id: 'd4', name: 'Dr. Marcus Williams', email: 'marcus.williams@medicore.com', role: 'doctor', specialty: 'Orthopedics', qualification: 'MD, FAAOS', experience: 18, rating: 4.7, reviewCount: 421, consultationFee: 160, isAvailable: true, bio: 'Orthopedic surgeon specializing in sports medicine.', languages: ['English'], hospital: 'MediCore General Hospital', department: 'Orthopedics' }
]

// GET /api/doctors
router.get('/', (req, res) => {
  const { specialty, available, search, page = 1, limit = 20 } = req.query
  let filtered = [...doctors]
  if (specialty) filtered = filtered.filter(d => d.specialty === specialty)
  if (available !== undefined) filtered = filtered.filter(d => d.isAvailable === (available === 'true'))
  if (search) filtered = filtered.filter(d => d.name.toLowerCase().includes(search.toLowerCase()) || d.specialty.toLowerCase().includes(search.toLowerCase()))
  res.json({ data: filtered.slice((page - 1) * limit, page * limit), total: filtered.length })
})

// GET /api/doctors/:id
router.get('/:id', (req, res) => {
  const doctor = doctors.find(d => d.id === req.params.id)
  if (!doctor) return res.status(404).json({ error: 'Doctor not found' })
  res.json(doctor)
})

// PATCH /api/doctors/:id/availability
router.patch('/:id/availability', (req, res) => {
  const { role, id } = req.user
  if (role !== 'doctor' && role !== 'admin') return res.status(403).json({ error: 'Forbidden' })
  if (role === 'doctor' && id !== req.params.id) return res.status(403).json({ error: 'Forbidden' })
  const doctor = doctors.find(d => d.id === req.params.id)
  if (!doctor) return res.status(404).json({ error: 'Doctor not found' })
  doctor.isAvailable = req.body.isAvailable
  res.json(doctor)
})

module.exports = router
