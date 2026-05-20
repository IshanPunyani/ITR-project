const express = require('express')
const router = express.Router()
const { supabaseAdmin } = require('../config/supabase')
const { authenticate, authorize } = require('../middleware/auth')

// GET /api/filings - List all filings
router.get('/', authenticate, async (req, res) => {
  try {
    const { client_id, status, ay } = req.query

    let query = supabaseAdmin
      .from('filings')
      .select('*, clients(name, pan, email)')
      .order('created_at', { ascending: false })

    if (client_id) query = query.eq('client_id', client_id)
    if (status) query = query.eq('status', status)
    if (ay) query = query.eq('assessment_year', ay)

    // Role-based filtering
    if (req.user.profile.role === 'client') {
      query = query.eq('client_id', req.user.id)
    }

    const { data, error } = await query
    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// GET /api/filings/:id
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('filings')
      .select('*, clients(name, pan, email), documents(*)')
      .eq('id', req.params.id)
      .single()

    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// POST /api/filings - Create new filing
router.post('/', authenticate, authorize('admin', 'ca_partner', 'tax_associate'), async (req, res) => {
  try {
    const {
      client_id,
      assessment_year,
      itr_form,
      regime,
      filing_mode,
    } = req.body

    const { data, error } = await supabaseAdmin
      .from('filings')
      .insert({
        client_id,
        assessment_year: assessment_year || '2026-27',
        itr_form: itr_form || 'ITR-1',
        regime: regime || 'new_regime',
        filing_mode: filing_mode || 'standard',
        status: 'draft',
        created_by: req.user.id,
        assigned_to: req.user.id,
      })
      .select()
      .single()

    if (error) throw error

    // Log activity
    await supabaseAdmin.from('activity_logs').insert({
      user_id: req.user.id,
      filing_id: data.id,
      action: 'filing_created',
      details: { assessment_year, itr_form },
    })

    res.status(201).json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// PUT /api/filings/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('filings')
      .update({ ...req.body, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// PUT /api/filings/:id/status
router.put('/:id/status', authenticate, authorize('admin', 'ca_partner'), async (req, res) => {
  try {
    const { status } = req.body
    const validStatuses = ['draft', 'in_progress', 'under_review', 'approved', 'filed', 'rejected']

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' })
    }

    const { data, error } = await supabaseAdmin
      .from('filings')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) throw error

    await supabaseAdmin.from('activity_logs').insert({
      user_id: req.user.id,
      filing_id: req.params.id,
      action: 'status_changed',
      details: { new_status: status },
    })

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

module.exports = router
