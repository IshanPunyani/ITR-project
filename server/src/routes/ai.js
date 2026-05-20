const express = require('express')
const router = express.Router()
const { authenticate } = require('../middleware/auth')
const config = require('../config')
const { supabaseAdmin } = require('../config/supabase')

// AI Prompt Templates
const PROMPT_TEMPLATES = {
  explain_mismatch: `You are a qualified Indian Chartered Accountant analyzing AIS/26AS mismatches.
Given the following mismatch data, explain:
1. What this mismatch means
2. Possible reasons
3. Risk level (notice potential)
4. Recommended action

Mismatch Data: {{data}}

Provide a clear, professional explanation. Do NOT give final filing advice - always recommend verification with the assessing CA.`,

  suggest_deductions: `You are a qualified Indian Chartered Accountant advising on tax optimization.
Given the following income and existing deductions:
Income: {{income}}
Current Deductions: {{deductions}}
Regime: {{regime}}

Suggest:
1. Unused deduction sections applicable
2. Maximum allowable amounts
3. Documentation needed
4. Which regime is more beneficial

Always note these are suggestions and must be verified with supporting documents.`,

  compare_regimes: `You are a qualified Indian Chartered Accountant comparing tax regimes.
Income Data: {{income}}
Deductions: {{deductions}}

Compare Old vs New regime for AY 2026-27 and recommend the optimal regime.
Show calculation summary for both. Note: New regime has limited deductions but lower rates.`,

  explain_notice: `You are a qualified Indian Chartered Accountant explaining income tax notices.
Notice Type: {{notice_type}}
Context: {{context}}

Explain:
1. What this notice means
2. Why it was likely issued
3. Response timeline
4. Recommended actions
5. Documents needed

Keep the explanation clear and professional.`,

  document_analysis: `You are an expert document analyzer for Indian tax documents.
Document Type: {{document_type}}
Extracted Data: {{extracted_data}}

Validate and structure the extracted information. Flag any inconsistencies or missing fields.`,
}

// POST /api/ai/ask - General AI query
router.post('/ask', authenticate, async (req, res) => {
  try {
    const { query, context, templateId, templateData } = req.body

    if (!config.openai.apiKey) {
      return res.status(503).json({
        success: false,
        error: 'AI service is not configured. Please use Standard Mode.',
        aiDisabled: true,
      })
    }

    // Build prompt
    let systemPrompt = `You are an expert Indian Chartered Accountant and tax advisor.
You assist with income tax return filing queries for AY 2026-27.
Important rules:
- Never finalize tax advice without human CA review
- Always mention that your suggestions need verification
- Be accurate with tax laws, sections, and limits
- If unsure, say so rather than making up information
- Reference relevant IT Act sections when applicable`

    let userPrompt = query
    if (templateId && PROMPT_TEMPLATES[templateId]) {
      userPrompt = PROMPT_TEMPLATES[templateId]
      if (templateData) {
        for (const [key, value] of Object.entries(templateData)) {
          userPrompt = userPrompt.replace(`{{${key}}}`, JSON.stringify(value))
        }
      }
    }

    // Call OpenAI (simplified - in production use the openai npm package)
    const OpenAI = require('openai')
    const openai = new OpenAI({ apiKey: config.openai.apiKey })

    const completion = await openai.chat.completions.create({
      model: config.openai.model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...(context || []),
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.3,
      max_tokens: 2000,
    })

    const response = completion.choices[0].message.content

    // Log AI interaction
    await supabaseAdmin.from('ai_interactions').insert({
      user_id: req.user.id,
      query: query || templateId,
      response,
      template_id: templateId,
      tokens_used: completion.usage?.total_tokens || 0,
    })

    res.json({
      success: true,
      data: {
        response,
        disclaimer: 'AI-generated guidance. Verify with your CA before filing.',
        tokensUsed: completion.usage?.total_tokens || 0,
      },
    })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// GET /api/ai/templates - Get available prompt templates
router.get('/templates', authenticate, (req, res) => {
  const templates = Object.entries(PROMPT_TEMPLATES).map(([id, template]) => ({
    id,
    description: template.split('\n')[0],
  }))
  res.json({ success: true, data: templates })
})

// GET /api/ai/status - Check if AI is available
router.get('/status', (req, res) => {
  res.json({
    success: true,
    data: {
      available: !!config.openai.apiKey,
      model: config.openai.model,
    },
  })
})

module.exports = router
