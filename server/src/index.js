const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const config = require('./config')

// Import routes
const authRoutes = require('./routes/auth')
const filingRoutes = require('./routes/filings')
const documentRoutes = require('./routes/documents')
const computationRoutes = require('./routes/computation')
const validationRoutes = require('./routes/validation')
const reconciliationRoutes = require('./routes/reconciliation')
const aiRoutes = require('./routes/ai')
const jsonGenerationRoutes = require('./routes/jsonGeneration')
const clientRoutes = require('./routes/clients')
const reviewRoutes = require('./routes/review')

const app = express()

// Middleware
app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}))
app.use(morgan('combined'))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: config.nodeEnv,
  })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/filings', filingRoutes)
app.use('/api/documents', documentRoutes)
app.use('/api/computation', computationRoutes)
app.use('/api/validation', validationRoutes)
app.use('/api/reconciliation', reconciliationRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/json-generation', jsonGenerationRoutes)
app.use('/api/clients', clientRoutes)
app.use('/api/review', reviewRoutes)

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err)
  res.status(err.status || 500).json({
    success: false,
    error: config.nodeEnv === 'production' ? 'Internal server error' : err.message,
    ...(config.nodeEnv !== 'production' && { stack: err.stack }),
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' })
})

app.listen(config.port, () => {
  console.log(`🚀 ITR Filing Server running on port ${config.port}`)
  console.log(`📊 Environment: ${config.nodeEnv}`)
  console.log(`🔗 Health: http://localhost:${config.port}/api/health`)
})

module.exports = app
