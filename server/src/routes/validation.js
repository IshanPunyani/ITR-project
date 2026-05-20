const express = require('express')
const router = express.Router()
const { authenticate } = require('../middleware/auth')
const ValidationEngine = require('../engines/validation')
const { supabaseAdmin } = require('../config/supabase')

// POST /api/validation/validate - Run validation
router.post('/validate', authenticate, async (req, res) => {
  try {
    const { filingData, filingId } = req.body

    if (!filingData) {
      return res.status(400).json({ success: false, error: 'Filing data required' })
    }

    const engine = new ValidationEngine()
    const result = engine.validate(filingData)

    // Save validation result
    if (filingId) {
      await supabaseAdmin
        .from('validation_alerts')
        .delete()
        .eq('filing_id', filingId)

      if (result.alerts.length > 0) {
        const alerts = result.alerts.map((alert) => ({
          filing_id: filingId,
          severity: alert.severity,
          section: alert.section,
          message: alert.message,
          recommendation: alert.recommendation,
        }))
        await supabaseAdmin.from('validation_alerts').insert(alerts)
      }
    }

    res.json({ success: true, data: result })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// GET /api/validation/:filingId - Get validation alerts
router.get('/:filingId', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('validation_alerts')
      .select('*')
      .eq('filing_id', req.params.filingId)
      .order('severity')

    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

module.exports = router
