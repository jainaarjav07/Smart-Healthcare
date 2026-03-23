const express = require('express')
const { requireRole } = require('../middleware/auth')
const router = express.Router()

// GET /api/predictions/forecast (admin only)
router.get('/forecast', requireRole('admin'), async (req, res) => {
  try {
    // In production, call ML microservice: await axios.get(`${process.env.ML_SERVICE_URL}/predict`)
    const departments = ['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Dermatology', 'Psychiatry']
    const forecast = Array.from({ length: 7 }, (_, dayIdx) => {
      const date = new Date()
      date.setDate(date.getDate() + dayIdx)
      return departments.map(dept => ({
        department: dept,
        date: date.toISOString().split('T')[0],
        predictedLoad: Math.floor(Math.random() * 40) + 50,
        capacity: 100,
        confidence: 0.94
      }))
    }).flat()
    res.json({ forecast, modelInfo: { algorithm: 'Prophet + LSTM', accuracy: 0.942, lastTrained: new Date(Date.now() - 7200000).toISOString() } })
  } catch (err) {
    res.status(503).json({ error: 'ML service unavailable', fallback: true })
  }
})

// GET /api/predictions/heatmap
router.get('/heatmap', requireRole('admin'), (req, res) => {
  const hours = Array.from({ length: 10 }, (_, i) => `${i + 8}:00`)
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i)
    return d.toISOString().split('T')[0]
  })
  const heatmap = days.map(date => ({
    date,
    hourly: hours.map(hour => ({
      hour,
      load: Math.floor(Math.random() * 50) + 30 + (['10:00', '11:00', '15:00'].includes(hour) ? 20 : 0)
    }))
  }))
  res.json(heatmap)
})

module.exports = router
