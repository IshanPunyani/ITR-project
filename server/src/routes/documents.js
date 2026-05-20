const express = require('express')
const router = express.Router()
const multer = require('multer')
const { v4: uuidv4 } = require('uuid')
const { supabaseAdmin } = require('../config/supabase')
const { authenticate } = require('../middleware/auth')
const config = require('../config')

// Multer configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.storage.maxFileSize },
  fileFilter: (req, file, cb) => {
    if (config.storage.allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('File type not supported'), false)
    }
  },
})

// GET /api/documents - List documents
router.get('/', authenticate, async (req, res) => {
  try {
    const { filing_id, client_id, type } = req.query

    let query = supabaseAdmin
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false })

    if (filing_id) query = query.eq('filing_id', filing_id)
    if (client_id) query = query.eq('client_id', client_id)
    if (type) query = query.eq('document_type', type)

    const { data, error } = await query
    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// POST /api/documents/upload - Upload document
router.post('/upload', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' })
    }

    const { filing_id, client_id, document_type, pan, assessment_year } = req.body
    const fileId = uuidv4()
    const fileExt = req.file.originalname.split('.').pop()
    const storagePath = `${pan || 'unknown'}/${assessment_year || '2026-27'}/${fileId}.${fileExt}`

    // Upload to Supabase Storage
    const { error: uploadError } = await supabaseAdmin.storage
      .from('documents')
      .upload(storagePath, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false,
      })

    if (uploadError) throw uploadError

    // Save document record
    const { data, error } = await supabaseAdmin
      .from('documents')
      .insert({
        id: fileId,
        filing_id,
        client_id,
        document_type: document_type || 'other',
        file_name: req.file.originalname,
        file_size: req.file.size,
        mime_type: req.file.mimetype,
        storage_path: storagePath,
        status: 'pending',
        uploaded_by: req.user.id,
        pan,
        assessment_year: assessment_year || '2026-27',
      })
      .select()
      .single()

    if (error) throw error

    // Log activity
    await supabaseAdmin.from('activity_logs').insert({
      user_id: req.user.id,
      filing_id,
      action: 'document_uploaded',
      details: { document_type, file_name: req.file.originalname },
    })

    res.status(201).json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// DELETE /api/documents/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    // Get document info
    const { data: doc, error: fetchError } = await supabaseAdmin
      .from('documents')
      .select('*')
      .eq('id', req.params.id)
      .single()

    if (fetchError) throw fetchError

    // Delete from storage
    await supabaseAdmin.storage.from('documents').remove([doc.storage_path])

    // Delete record
    const { error } = await supabaseAdmin
      .from('documents')
      .delete()
      .eq('id', req.params.id)

    if (error) throw error

    res.json({ success: true, message: 'Document deleted' })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

module.exports = router
