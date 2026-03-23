const express = require('express')
const { requireRole } = require('../middleware/auth')
const router = express.Router()

// GET /api/analytics/overview (admin only)
router.get('/overview', requireRole('admin'), (req, res) => {
  res.json({
    totalPatients: 3847, activePatients: 1203, totalDoctors: 48, activeDoctors: 42,
    todayAppointments: 127, completedToday: 89, occupancyRate: 78, avgWaitTime: 14,
    weeklyData: [
      { day: 'Mon', appointments: 142, completed: 138 }, { day: 'Tue', appointments: 168, completed: 161 },
      { day: 'Wed', appointments: 155, completed: 149 }, { day: 'Thu', appointments: 189, completed: 178 },
      { day: 'Fri', appointments: 201, completed: 187 }, { day: 'Sat', appointments: 98, completed: 94 },
      { day: 'Sun', appointments: 67, completed: 65 }
    ],
    departmentLoad: [
      { department: 'Cardiology', load: 89, capacity: 100 }, { department: 'Neurology', load: 72, capacity: 80 },
      { department: 'Pediatrics', load: 65, capacity: 90 }, { department: 'Orthopedics', load: 78, capacity: 85 },
      { department: 'Dermatology', load: 55, capacity: 70 }, { department: 'Psychiatry', load: 48, capacity: 60 }
    ]
  })
})

// GET /api/analytics/doctor/:id
router.get('/doctor/:id', requireRole('doctor', 'admin'), (req, res) => {
  res.json({
    totalPatients: 284, thisWeek: 22, avgRating: 4.9, avgConsultationTime: 28,
    weeklyData: [
      { day: 'Mon', patients: 18 }, { day: 'Tue', patients: 22 }, { day: 'Wed', patients: 19 },
      { day: 'Thu', patients: 25 }, { day: 'Fri', patients: 21 }, { day: 'Sat', patients: 12 }, { day: 'Sun', patients: 8 }
    ]
  })
})

module.exports = router
