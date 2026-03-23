const express = require('express')
const { v4: uuidv4 } = require('uuid')
const { requireRole } = require('../middleware/auth')
const router = express.Router()

let ehrRecords = [
  {
    id: 'ehr1', patientId: 'p1', appointmentId: 'a1', doctorId: 'd1', doctorName: 'Dr. Sarah Mitchell',
    date: new Date(Date.now() - 86400000 * 30).toISOString(),
    chiefComplaint: 'Chest discomfort and shortness of breath on exertion',
    diagnosis: 'Stable Angina Pectoris', icdCode: 'I20.9',
    notes: 'Patient reports intermittent chest tightness during moderate physical activity.',
    vitals: { bp: '138/88', pulse: 78, temp: 98.6, weight: 82, height: 175, spo2: 97 },
    prescriptions: [
      { id: 'rx1', medication: 'Metoprolol Succinate', dosage: '50mg', frequency: 'Once daily', duration: '90 days', instructions: 'Take with or without food.' },
      { id: 'rx2', medication: 'Aspirin', dosage: '81mg', frequency: 'Once daily', duration: 'Ongoing', instructions: 'Take with food.' }
    ],
    followUpDate: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0],
    auditLog: [{ action: 'created', userId: 'd1', timestamp: new Date().toISOString() }]
  }
]

// GET /api/ehr/:patientId
router.get('/:patientId', (req, res) => {
  const { role, id } = req.user
  if (role === 'patient' && id !== req.params.patientId) return res.status(403).json({ error: 'Forbidden' })
  const records = ehrRecords.filter(r => r.patientId === req.params.patientId)
  // Log access
  records.forEach(r => r.auditLog?.push({ action: 'viewed', userId: id, timestamp: new Date().toISOString() }))
  res.json(records)
})

// POST /api/ehr (doctor only)
router.post('/', requireRole('doctor'), (req, res) => {
  const { patientId, appointmentId, chiefComplaint, diagnosis, icdCode, notes, vitals, prescriptions, followUpDate } = req.body
  if (!patientId || !diagnosis) return res.status(400).json({ error: 'Missing required fields' })
  const record = {
    id: uuidv4(), patientId, appointmentId, doctorId: req.user.id, doctorName: req.user.name,
    date: new Date().toISOString(), chiefComplaint, diagnosis, icdCode, notes, vitals, prescriptions: prescriptions || [],
    followUpDate, auditLog: [{ action: 'created', userId: req.user.id, timestamp: new Date().toISOString() }]
  }
  ehrRecords.push(record)
  res.status(201).json(record)
})

// PATCH /api/ehr/:id (doctor only)
router.patch('/:id', requireRole('doctor', 'admin'), (req, res) => {
  const idx = ehrRecords.findIndex(r => r.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'EHR record not found' })
  const { id: _, patientId: __, ...updates } = req.body
  ehrRecords[idx] = { ...ehrRecords[idx], ...updates, updatedAt: new Date().toISOString() }
  ehrRecords[idx].auditLog?.push({ action: 'updated', userId: req.user.id, timestamp: new Date().toISOString() })
  res.json(ehrRecords[idx])
})

module.exports = router
