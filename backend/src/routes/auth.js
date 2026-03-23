const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { body, validationResult } = require('express-validator')
const { v4: uuidv4 } = require('uuid')
const router = express.Router()

// In-memory store for demo (replace with DB in production)
const users = [
  { id: 'p1', name: 'Alex Thompson', email: 'alex.thompson@email.com', password: '$2a$10$demo', role: 'patient' },
  { id: 'd1', name: 'Dr. Sarah Mitchell', email: 'sarah.mitchell@medicore.com', password: '$2a$10$demo', role: 'doctor' },
  { id: 'admin1', name: 'Admin User', email: 'admin@medicore.com', password: '$2a$10$demo', role: 'admin' }
]

const generateTokens = (user) => {
  const payload = { id: user.id, email: user.email, role: user.role, name: user.name }
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET || 'medicore-secret-key', { expiresIn: '15m' })
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET || 'medicore-refresh-secret', { expiresIn: '7d' })
  return { accessToken, refreshToken }
}

// POST /api/auth/login
router.post('/login',
  [body('email').isEmail(), body('password').notEmpty()],
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
    const { email, password } = req.body
    const user = users.find(u => u.email === email)
    if (!user) return res.status(401).json({ error: 'Invalid credentials' })
    // For demo: accept 'demo123' as password
    const valid = password === 'demo123' || await bcrypt.compare(password, user.password).catch(() => false)
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' })
    const { accessToken, refreshToken } = generateTokens(user)
    res.json({ accessToken, refreshToken, user: { id: user.id, name: user.name, email: user.email, role: user.role } })
  }
)

// POST /api/auth/register
router.post('/register',
  [body('email').isEmail(), body('password').isLength({ min: 8 }), body('name').notEmpty(), body('role').isIn(['patient', 'doctor', 'admin'])],
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
    const { email, password, name, role, phone, specialty, hospital } = req.body
    if (users.find(u => u.email === email)) return res.status(409).json({ error: 'Email already registered' })
    const hashedPassword = await bcrypt.hash(password, 10)
    const user = { id: uuidv4(), name, email, password: hashedPassword, role, phone, specialty, hospital, createdAt: new Date().toISOString() }
    users.push(user)
    const { accessToken, refreshToken } = generateTokens(user)
    res.status(201).json({ accessToken, refreshToken, user: { id: user.id, name, email, role } })
  }
)

// POST /api/auth/refresh
router.post('/refresh', (req, res) => {
  const { refreshToken } = req.body
  if (!refreshToken) return res.status(401).json({ error: 'Refresh token required' })
  try {
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'medicore-refresh-secret')
    const user = users.find(u => u.id === payload.id)
    if (!user) return res.status(401).json({ error: 'User not found' })
    const { accessToken, refreshToken: newRefresh } = generateTokens(user)
    res.json({ accessToken, refreshToken: newRefresh })
  } catch {
    res.status(403).json({ error: 'Invalid refresh token' })
  }
})

// POST /api/auth/logout
router.post('/logout', (req, res) => res.json({ message: 'Logged out successfully' }))

// GET /api/auth/me
router.get('/me', require('../middleware/auth').authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id)
  if (!user) return res.status(404).json({ error: 'User not found' })
  const { password, ...safeUser } = user
  res.json(safeUser)
})

module.exports = router
