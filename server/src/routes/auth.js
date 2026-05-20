const express = require('express')
const router = express.Router()
const { supabaseAdmin } = require('../config/supabase')
const { authenticate } = require('../middleware/auth')

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { email, password, fullName, role, firmName } = req.body

    if (!email || !password || !fullName) {
      return res.status(400).json({ success: false, error: 'Email, password, and name are required' })
    }

    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, role: role || 'client', firm_name: firmName },
    })

    if (error) throw error

    // Create profile
    await supabaseAdmin.from('profiles').insert({
      id: data.user.id,
      email,
      full_name: fullName,
      role: role || 'client',
      firm_name: firmName,
    })

    res.status(201).json({ success: true, data: { userId: data.user.id } })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    const { data, error } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error

    res.json({
      success: true,
      data: {
        user: data.user,
        session: data.session,
      },
    })
  } catch (error) {
    res.status(401).json({ success: false, error: error.message })
  }
})

// GET /api/auth/profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .single()

    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// PUT /api/auth/profile
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { fullName, phone, firmName } = req.body

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({
        full_name: fullName,
        phone,
        firm_name: firmName,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.user.id)
      .select()
      .single()

    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

module.exports = router
