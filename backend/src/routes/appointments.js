const express = require('express')
const { v4: uuidv4 } = require('uuid')
const { requireRole } = require('../middleware/auth')
const router = express.Router()

// Mock data store
let appointments = [
  { id: 'a1', patientId: 'p1', patientName: 'Alex Thompson', doctorId: 'd1', doctorName: 'Dr. Sarah Mitchell', doctorSpecialty: 'Cardiology', date: new Date().toISOString().split('T')[0], time: '09:00', duration: 30, status: 'confirmed', type: 'in-person', reason: 'Annual cardiac checkup', createdAt: new Date().toISOString() },
  { id: 'a2', patientId: 'p2', patientName: 'Jennifer Walsh', doctorId: 'd1', doctorName: 'Dr. Sarah Mitchell', doctorSpecialty: 'Cardiology', date: new Date().toISOString().split('T')[0], time: '10:00', duration: 30, status: 'in-progress', type: 'in-person', reason: 'Follow-up hypertension', createdAt: new Date().toISOString() }
]

// GET /api/appointments
router.get('/', (req, res) => {
  const { role, id } = req.user
  const { status, date, doctorId, patientId, page = 1, limit = 20 } = req.query
  let filtered = [...appointments]
  if (role === 'patient') filtered = filtered.filter(a => a.patientId === id)
  else if (role === 'doctor') filtered = filtered.filter(a => a.doctorId === id)
  if (status) filtered = filtered.filter(a => a.status === status)
  if (date) filtered = filtered.filter(a => a.date === date)
  if (doctorId) filtered = filtered.filter(a => a.doctorId === doctorId)
  if (patientId) filtered = filtered.filter(a => a.patientId === patientId)
  const total = filtered.length
  const paginated = filtered.slice((page - 1) * limit, page * limit)
  res.json({ data: paginated, total, page: Number(page), limit: Number(limit) })
})

// GET /api/appointments/:id
router.get('/:id', (req, res) => {
  const appt = appointments.find(a => a.id === req.params.id)
  if (!appt) return res.status(404).json({ error: 'Appointment not found' })
  res.json(appt)
})

// POST /api/appointments
router.post('/', (req, res) => {
  const { doctorId, doctorName, doctorSpecialty, date, time, duration = 30, type, reason } = req.body
  if (!doctorId || !date || !time || !reason) return res.status(400).json({ error: 'Missing required fields' })
  // Check for conflicts
  const conflict = appointments.find(a => a.doctorId === doctorId && a.date === date && a.time === time && !['cancelled', 'no-show'].includes(a.status))
  if (conflict) return res.status(409).json({ error: 'Time slot already booked' })
  const appt = {
    id: uuidv4(), patientId: req.user.id, patientName: req.user.name,
    doctorId, doctorName, doctorSpecialty, date, time, duration, status: 'scheduled', type, reason,
    createdAt: new Date().toISOString()
  }
  appointments.push(appt)
  res.status(201).json(appt)
})

// PATCH /api/appointments/:id
router.patch('/:id', (req, res) => {
  const idx = appointments.findIndex(a => a.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Appointment not found' })
  const appt = appointments[idx]
  const { role, id } = req.user
  if (role === 'patient' && appt.patientId !== id) return res.status(403).json({ error: 'Forbidden' })
  if (role === 'doctor' && appt.doctorId !== id) return res.status(403).json({ error: 'Forbidden' })
  appointments[idx] = { ...appt, ...req.body, id: appt.id, updatedAt: new Date().toISOString() }
  res.json(appointments[idx])
})

// DELETE /api/appointments/:id (cancel)
router.delete('/:id', (req, res) => {
  const idx = appointments.findIndex(a => a.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Appointment not found' })
  appointments[idx].status = 'cancelled'
  appointments[idx].cancelledAt = new Date().toISOString()
  res.json({ message: 'Appointment cancelled', appointment: appointments[idx] })
})

// GET /api/appointments/slots/:doctorId/:date
router.get('/slots/:doctorId/:date', (req, res) => {
  const { doctorId, date } = req.params
  const allSlots = ['09:00','09:30','10:00','10:30','11:00','11:30','14:00','14:30','15:00','15:30','16:00','16:30']
  const booked = appointments.filter(a => a.doctorId === doctorId && a.date === date && !['cancelled','no-show'].includes(a.status)).map(a => a.time)
  const slots = allSlots.map(time => ({ time, available: !booked.includes(time) }))
  res.json(slots)
})

module.exports = router
