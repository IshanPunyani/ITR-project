const express = require('express')
const router = express.Router()
const { supabaseAdmin } = require('../config/supabase')
const { authenticate, authorize } = require('../middleware/auth')

// GET /api/clients
router.get('/', authenticate, authorize('admin', 'ca_partner', 'tax_associate'), async (req, res) => {
  try {
    const { search, status } = req.query

    let query = supabaseAdmin
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false })

    if (search) {
      query = query.or(`name.ilike.%${search}%,pan.ilike.%${search}%,email.ilike.%${search}%`)
    }
    if (status) query = query.eq('status', status)

    const { data, error } = await query
    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// POST /api/clients
router.post('/', authenticate, authorize('admin', 'ca_partner', 'tax_associate'), async (req, res) => {
  try {
    const { name, pan, email, phone, aadhaar, dob, address, type } = req.body

    // Validate PAN
    if (pan && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan)) {
      return res.status(400).json({ success: false, error: 'Invalid PAN format' })
    }

    const { data, error } = await supabaseAdmin
      .from('clients')
      .insert({
        name,
        pan,
        email,
        phone,
        aadhaar,
        dob,
        address,
        type: type || 'individual',
        status: 'active',
        created_by: req.user.id,
      })
      .select()
      .single()

    if (error) throw error

    res.status(201).json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// GET /api/clients/:id
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('clients')
      .select('*, filings(*)')
      .eq('id', req.params.id)
      .single()

    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// PUT /api/clients/:id
router.put('/:id', authenticate, authorize('admin', 'ca_partner', 'tax_associate'), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('clients')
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

module.exports = router
