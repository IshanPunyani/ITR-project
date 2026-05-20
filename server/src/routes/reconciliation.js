const express = require('express')
const router = express.Router()
const { authenticate } = require('../middleware/auth')
const { supabaseAdmin } = require('../config/supabase')

// POST /api/reconciliation/reconcile
router.post('/reconcile', authenticate, async (req, res) => {
  try {
    const { aisData, form26AS, declaredIncome, filingId } = req.body

    if (!aisData && !form26AS) {
      return res.status(400).json({ success: false, error: 'AIS or 26AS data required' })
    }

    const mismatches = []

    // Compare AIS data with declared income
    if (aisData) {
      // Salary comparison
      if (aisData.salary && declaredIncome.salary) {
        const diff = Math.abs(aisData.salary - declaredIncome.salary)
        mismatches.push({
          category: 'Salary',
          source: 'AIS',
          aisAmount: aisData.salary,
          declaredAmount: declaredIncome.salary,
          difference: diff,
          status: diff === 0 ? 'matched' : 'mismatch',
          deductor: aisData.salaryDeductor || 'Employer',
        })
      }

      // Interest income
      if (aisData.bankInterest) {
        const declared = declaredIncome.interestIncome || 0
        const diff = aisData.bankInterest - declared
        mismatches.push({
          category: 'Bank Interest',
          source: 'AIS',
          aisAmount: aisData.bankInterest,
          declaredAmount: declared,
          difference: Math.max(0, diff),
          status: diff <= 0 ? 'matched' : diff > 0 ? 'mismatch' : 'matched',
          deductor: aisData.bankName || 'Bank',
        })
      }

      // Dividend income
      if (aisData.dividendIncome) {
        const declared = declaredIncome.dividends || 0
        const diff = aisData.dividendIncome - declared
        mismatches.push({
          category: 'Dividend Income',
          source: 'AIS',
          aisAmount: aisData.dividendIncome,
          declaredAmount: declared,
          difference: Math.max(0, diff),
          status: diff <= 0 ? 'matched' : 'missing',
          deductor: 'Various',
        })
      }

      // Capital gains
      if (aisData.capitalGains) {
        const declared = (declaredIncome.capitalGains?.stcg || 0) + (declaredIncome.capitalGains?.ltcg || 0)
        const diff = aisData.capitalGains - declared
        mismatches.push({
          category: 'Capital Gains',
          source: 'AIS',
          aisAmount: aisData.capitalGains,
          declaredAmount: declared,
          difference: Math.max(0, diff),
          status: diff <= 0 ? 'matched' : 'mismatch',
          deductor: aisData.broker || 'Broker',
        })
      }
    }

    // Compare 26AS TDS
    if (form26AS && form26AS.tdsEntries) {
      const totalTDS26AS = form26AS.tdsEntries.reduce((sum, e) => sum + e.amount, 0)
      const declaredTDS = declaredIncome.tdsClaimed || 0

      mismatches.push({
        category: 'TDS',
        source: '26AS',
        aisAmount: totalTDS26AS,
        declaredAmount: declaredTDS,
        difference: Math.abs(totalTDS26AS - declaredTDS),
        status: Math.abs(totalTDS26AS - declaredTDS) < 100 ? 'matched' : 'mismatch',
        deductor: 'Various Deductors',
      })
    }

    // Calculate risk level
    const totalGap = mismatches.reduce((sum, m) => sum + m.difference, 0)
    const riskLevel = totalGap > 100000 ? 'high' : totalGap > 25000 ? 'medium' : 'low'

    const result = {
      mismatches,
      summary: {
        matched: mismatches.filter(m => m.status === 'matched').length,
        mismatched: mismatches.filter(m => m.status === 'mismatch').length,
        missing: mismatches.filter(m => m.status === 'missing').length,
        totalGap,
        riskLevel,
      },
    }

    // Save reconciliation result
    if (filingId) {
      await supabaseAdmin
        .from('ais_mismatches')
        .delete()
        .eq('filing_id', filingId)

      for (const mismatch of mismatches) {
        if (mismatch.status !== 'matched') {
          await supabaseAdmin.from('ais_mismatches').insert({
            filing_id: filingId,
            category: mismatch.category,
            source: mismatch.source,
            ais_amount: mismatch.aisAmount,
            declared_amount: mismatch.declaredAmount,
            difference: mismatch.difference,
            status: mismatch.status,
            deductor: mismatch.deductor,
          })
        }
      }
    }

    res.json({ success: true, data: result })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

// GET /api/reconciliation/:filingId
router.get('/:filingId', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('ais_mismatches')
      .select('*')
      .eq('filing_id', req.params.filingId)

    if (error) throw error

    res.json({ success: true, data })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
})

module.exports = router
