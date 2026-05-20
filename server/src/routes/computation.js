const express = require('express')
const router = express.Router()
const { authenticate } = require('../middleware/auth')
const TaxComputationEngine = require('../engines/tax-computation')
const { supabaseAdmin } = require('../config/supabase')

// POST /api/computation/compute - Run tax computation
router.post('/compute', authenticate, async (req, res) => {
  try {
    const { income, deductions, regime, assessmentYear, filingId } = req.body

    if (!income) {
      return res.status(400).json({ success: false, error: 'Income data is required' })
    }

    const engine = new TaxComputationEngine(assessmentYear || '2026-27')
    const result = engine.compute(income, deductions || {}, regime || 'new_regime')

    // Save computation if filing ID provided
    if (filingId) {
      await supabaseAdmin
        .from('computations')
        .upsert({
          filing_id: filingId,
          regime: regime || 'new_regime',
          income_data: income,
          deduction_data: deductions || {},
          computation_result: result,
          computed_at: new Date().toISOString(),
          computed_by: req.user.id,
        })
    }

    res.json({ success: true, data: result })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// POST /api/computation/compare-regimes
router.post('/compare-regimes', authenticate, async (req, res) => {
  try {
    const { income, deductions, assessmentYear } = req.body

    const engine = new TaxComputationEngine(assessmentYear || '2026-27')
    const comparison = engine.compareRegimes(income, deductions || {})

    res.json({ success: true, data: comparison })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// GET /api/computation/:filingId - Get saved computation
router.get('/:filingId', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('computations')
      .select('*')
      .eq('filing_id', req.params.filingId)
      .order('computed_at', { ascending: false })
      .limit(1)
      .single()

    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

module.exports = router
