require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const { createServer } = require('http')
const { Server } = require('socket.io')
const swaggerUi = require('swagger-ui-express')

const authRoutes = require('./routes/auth')
const appointmentRoutes = require('./routes/appointments')
const doctorRoutes = require('./routes/doctors')
const patientRoutes = require('./routes/patients')
const ehrRoutes = require('./routes/ehr')
const analyticsRoutes = require('./routes/analytics')
const predictionRoutes = require('./routes/predictions')
const { authenticateToken } = require('./middleware/auth')
const swaggerDoc = require('./swagger.json')

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, { cors: { origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true } })

// Middleware
app.use(helmet())
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }))
app.use(express.json({ limit: '10mb' }))
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: 'Too many requests' }))

// API docs
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/appointments', authenticateToken, appointmentRoutes)
app.use('/api/doctors', authenticateToken, doctorRoutes)
app.use('/api/patients', authenticateToken, patientRoutes)
app.use('/api/ehr', authenticateToken, ehrRoutes)
app.use('/api/analytics', authenticateToken, analyticsRoutes)
app.use('/api/predictions', authenticateToken, predictionRoutes)

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }))

// Socket.io
io.use((socket, next) => {
  const token = socket.handshake.auth.token
  if (!token) return next(new Error('Authentication required'))
  next()
})

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)
  socket.on('join-room', (room) => socket.join(room))
  socket.on('appointment-update', (data) => io.to(data.room).emit('appointment-updated', data))
  socket.on('emergency-alert', (data) => io.emit('emergency', data))
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id))
})

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

const PORT = process.env.PORT || 5001
httpServer.listen(PORT, () => console.log(`🏥 MediCore API running on port ${PORT}`))

module.exports = { app, io }
