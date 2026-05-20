const express = require('express')
const router = express.Router()
const { supabaseAdmin } = require('../config/supabase')
const { authenticate, authorize } = require('../middleware/auth')

// GET /api/review - List review items
router.get('/', authenticate, authorize('admin', 'ca_partner', 'tax_associate'), async (req, res) => {
  try {
    const { status } = req.query

    let query = supabaseAdmin
      .from('review_logs')
      .select('*, filings(*, clients(name, pan))')
      .order('created_at', { ascending: false })

    if (status) query = query.eq('status', status)

    const { data, error } = await query
    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// POST /api/review/submit - Submit for review
router.post('/submit', authenticate, authorize('admin', 'ca_partner', 'tax_associate'), async (req, res) => {
  try {
    const { filingId, reviewerId, notes } = req.body

    const { data, error } = await supabaseAdmin
      .from('review_logs')
      .insert({
        filing_id: filingId,
        submitted_by: req.user.id,
        reviewer_id: reviewerId,
        status: 'pending',
        notes,
      })
      .select()
      .single()

    if (error) throw error

    // Update filing status
    await supabaseAdmin
      .from('filings')
      .update({ status: 'under_review' })
      .eq('id', filingId)

    res.status(201).json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// PUT /api/review/:id/approve
router.put('/:id/approve', authenticate, authorize('admin', 'ca_partner'), async (req, res) => {
  try {
    const { comments } = req.body

    const { data, error } = await supabaseAdmin
      .from('review_logs')
      .update({
        status: 'approved',
        reviewer_comments: comments,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .select('*, filings(id)')
      .single()

    if (error) throw error

    // Update filing status
    if (data.filings) {
      await supabaseAdmin
        .from('filings')
        .update({ status: 'approved' })
        .eq('id', data.filing_id)
    }

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// PUT /api/review/:id/reject
router.put('/:id/reject', authenticate, authorize('admin', 'ca_partner'), async (req, res) => {
  try {
    const { comments, changeRequests } = req.body

    const { data, error } = await supabaseAdmin
      .from('review_logs')
      .update({
        status: 'changes_requested',
        reviewer_comments: comments,
        change_requests: changeRequests,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) throw error

    await supabaseAdmin
      .from('filings')
      .update({ status: 'in_progress' })
      .eq('id', data.filing_id)

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// POST /api/review/:id/comment
router.post('/:id/comment', authenticate, async (req, res) => {
  try {
    const { comment } = req.body

    const { data: review } = await supabaseAdmin
      .from('review_logs')
      .select('comments')
      .eq('id', req.params.id)
      .single()

    const comments = review?.comments || []
    comments.push({
      user_id: req.user.id,
      user_name: req.user.profile?.full_name,
      comment,
      timestamp: new Date().toISOString(),
    })

    const { data, error } = await supabaseAdmin
      .from('review_logs')
      .update({ comments })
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
