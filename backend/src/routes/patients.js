const express = require('express')
const { requireRole } = require('../middleware/auth')
const router = express.Router()

const patients = [
  { id: 'p1', name: 'Alex Thompson', email: 'alex.thompson@email.com', role: 'patient', phone: '+1-555-1001', dob: '1990-05-15', bloodGroup: 'O+', allergies: ['Penicillin', 'Sulfa drugs'], chronicConditions: ['Hypertension', 'Type 2 Diabetes'], insuranceProvider: 'BlueCross BlueShield', insuranceId: 'BCB-2024-001' },
  { id: 'p2', name: 'Jennifer Walsh', email: 'jennifer.walsh@email.com', role: 'patient', phone: '+1-555-1003', dob: '1985-11-22', bloodGroup: 'A+', allergies: ['Latex'], chronicConditions: ['Asthma'], insuranceProvider: 'Aetna', insuranceId: 'AET-2024-002' },
  { id: 'p3', name: 'David Park', email: 'david.park@email.com', role: 'patient', phone: '+1-555-1005', dob: '1978-03-08', bloodGroup: 'B-', allergies: [], chronicConditions: ['Chronic Back Pain'], insuranceProvider: 'United Health', insuranceId: 'UH-2024-003' }
]

// GET /api/patients (admin/doctor only)
router.get('/', requireRole('admin', 'doctor'), (req, res) => {
  const { search, page = 1, limit = 20 } = req.query
  let filtered = [...patients]
  if (search) filtered = filtered.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.email.toLowerCase().includes(search.toLowerCase()))
  res.json({ data: filtered.slice((page - 1) * limit, page * limit), total: filtered.length })
})

// GET /api/patients/:id
router.get('/:id', (req, res) => {
  const { role, id } = req.user
  if (role === 'patient' && id !== req.params.id) return res.status(403).json({ error: 'Forbidden' })
  const patient = patients.find(p => p.id === req.params.id)
  if (!patient) return res.status(404).json({ error: 'Patient not found' })
  res.json(patient)
})

// PATCH /api/patients/:id
router.patch('/:id', (req, res) => {
  const { role, id } = req.user
  if (role === 'patient' && id !== req.params.id) return res.status(403).json({ error: 'Forbidden' })
  const idx = patients.findIndex(p => p.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Patient not found' })
  const { password, role: _, id: __, ...updates } = req.body
  patients[idx] = { ...patients[idx], ...updates, updatedAt: new Date().toISOString() }
  res.json(patients[idx])
})

module.exports = router
