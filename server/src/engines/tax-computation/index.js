/**
 * TAX COMPUTATION ENGINE
 * =====================
 * FULLY RULE-BASED - No AI dependency
 * Supports AY 2026-27 (FY 2025-26)
 * Handles Old & New Regime
 */

const { calculateOldRegimeTax } = require('./oldRegime')
const { calculateNewRegimeTax } = require('./newRegime')
const { calculateCapitalGainsTax } = require('./capitalGains')
const { validateDeductions } = require('./deductions')

class TaxComputationEngine {
  constructor(assessmentYear = '2026-27') {
    this.assessmentYear = assessmentYear
    this.cessRate = 0.04 // 4% Health & Education Cess
    this.surchargeSlabs = [
      { min: 5000000, max: 10000000, rate: 0.10 },
      { min: 10000000, max: 20000000, rate: 0.15 },
      { min: 20000000, max: 50000000, rate: 0.25 },
      { min: 50000000, max: Infinity, rate: 0.37 },
    ]
  }

  /**
   * Main computation method
   * @param {Object} incomeData - All income heads
   * @param {Object} deductionData - Deductions claimed
   * @param {string} regime - 'old_regime' or 'new_regime'
   * @returns {Object} Complete tax computation
   */
  compute(incomeData, deductionData, regime = 'new_regime') {
    // Step 1: Compute Gross Total Income
    const grossIncome = this.computeGrossTotalIncome(incomeData)

    // Step 2: Compute Deductions
    const deductions = this.computeDeductions(deductionData, regime, grossIncome.total)

    // Step 3: Compute Taxable Income
    const taxableIncome = Math.max(0, grossIncome.total - deductions.total)

    // Step 4: Compute Tax based on regime
    let baseTax
    if (regime === 'new_regime') {
      baseTax = calculateNewRegimeTax(taxableIncome)
    } else {
      baseTax = calculateOldRegimeTax(taxableIncome)
    }

    // Step 5: Special rate taxes (Capital Gains)
    const specialTax = calculateCapitalGainsTax(incomeData.capitalGains || {})

    // Step 6: Total tax before rebate
    const totalTaxBeforeRebate = baseTax + specialTax.total

    // Step 7: Rebate u/s 87A
    const rebate = this.computeRebate(taxableIncome, totalTaxBeforeRebate, regime)

    // Step 8: Tax after rebate
    const taxAfterRebate = Math.max(0, totalTaxBeforeRebate - rebate)

    // Step 9: Surcharge
    const surcharge = this.computeSurcharge(taxAfterRebate, taxableIncome)

    // Step 10: Health & Education Cess
    const cess = (taxAfterRebate + surcharge) * this.cessRate

    // Step 11: Total Tax Liability
    const totalTaxLiability = Math.round(taxAfterRebate + surcharge + cess)

    // Step 12: Relief & Credits
    const relief = this.computeRelief(incomeData.relief || {})

    // Step 13: Net Tax
    const netTax = Math.max(0, totalTaxLiability - relief.total)

    // Step 14: Taxes Paid (TDS + Advance Tax + Self-Assessment)
    const taxesPaid = this.computeTaxesPaid(incomeData.taxesPaid || {})

    // Step 15: Tax Payable or Refund
    const taxPayableOrRefund = netTax - taxesPaid.total

    // Step 16: Interest calculations
    const interest = this.computeInterest(incomeData, netTax, taxesPaid)

    return {
      assessmentYear: this.assessmentYear,
      regime,
      income: grossIncome,
      deductions,
      taxableIncome,
      tax: {
        baseTax,
        specialRateTax: specialTax,
        totalBeforeRebate: totalTaxBeforeRebate,
        rebate,
        afterRebate: taxAfterRebate,
        surcharge,
        cess: Math.round(cess),
        totalLiability: totalTaxLiability,
      },
      relief,
      netTax,
      taxesPaid,
      taxPayableOrRefund: Math.round(taxPayableOrRefund),
      interest,
      finalAmount: Math.round(taxPayableOrRefund + interest.total),
      summary: {
        isRefund: taxPayableOrRefund < 0,
        amount: Math.abs(Math.round(taxPayableOrRefund)),
        effectiveRate: grossIncome.total > 0 ? ((netTax / grossIncome.total) * 100).toFixed(2) : '0',
      },
    }
  }

  computeGrossTotalIncome(data) {
    const salary = Math.max(0, (data.salary || 0) - (data.standardDeduction || 75000))
    const houseProperty = data.houseProperty || 0 // Can be negative (loss)
    const businessIncome = data.businessIncome || 0
    const capitalGains = (data.capitalGains?.stcg || 0) + (data.capitalGains?.ltcg || 0)
    const otherSources = data.otherSources || 0

    // Loss set-off rules
    const hpLoss = Math.min(0, houseProperty)
    const hpLossSetOff = Math.max(hpLoss, -200000) // Max Rs. 2L HP loss set-off

    const total = salary + Math.max(0, houseProperty) + hpLossSetOff + businessIncome + capitalGains + otherSources

    return {
      salary: { gross: data.salary || 0, standardDeduction: data.standardDeduction || 75000, net: salary },
      houseProperty: { net: houseProperty, lossSetOff: hpLossSetOff },
      businessIncome,
      capitalGains: data.capitalGains || { stcg: 0, ltcg: 0 },
      otherSources,
      total: Math.max(0, total),
    }
  }

  computeDeductions(data, regime, grossIncome) {
    if (regime === 'new_regime') {
      // New regime: Only standard deduction (already applied in salary)
      return { total: 0, items: [], note: 'No Chapter VI-A deductions under new regime' }
    }

    // Old Regime deductions
    const items = []

    // 80C - Max 1.5L
    const sec80C = Math.min(data.section80C || 0, 150000)
    if (sec80C > 0) items.push({ section: '80C', amount: sec80C, limit: 150000 })

    // 80CCC - included in 80C limit
    // 80CCD(1) - included in 80C limit
    // 80CCD(1B) - additional 50K for NPS
    const sec80CCD1B = Math.min(data.nps80CCD || 0, 50000)
    if (sec80CCD1B > 0) items.push({ section: '80CCD(1B)', amount: sec80CCD1B, limit: 50000 })

    // 80CCD(2) - Employer NPS (no limit, 10% of salary)
    const sec80CCD2 = Math.min(data.employerNPS || 0, (data.basicSalary || 0) * 0.14)
    if (sec80CCD2 > 0) items.push({ section: '80CCD(2)', amount: sec80CCD2 })

    // 80D - Medical Insurance
    const sec80D = Math.min(data.section80D || 0, 100000) // Max 1L (self 50K + parents 50K senior)
    if (sec80D > 0) items.push({ section: '80D', amount: sec80D, limit: 100000 })

    // 80E - Education Loan Interest (no limit)
    const sec80E = data.section80E || 0
    if (sec80E > 0) items.push({ section: '80E', amount: sec80E })

    // 80G - Donations
    const sec80G = data.section80G || 0
    if (sec80G > 0) items.push({ section: '80G', amount: sec80G })

    // 80TTA/80TTB - Savings Interest
    const sec80TTA = Math.min(data.section80TTA || 0, 10000)
    if (sec80TTA > 0) items.push({ section: '80TTA', amount: sec80TTA, limit: 10000 })

    // 80GG - Rent (if no HRA)
    const sec80GG = Math.min(data.section80GG || 0, 60000)
    if (sec80GG > 0) items.push({ section: '80GG', amount: sec80GG, limit: 60000 })

    const total = items.reduce((sum, item) => sum + item.amount, 0)

    return { total, items }
  }

  computeRebate(taxableIncome, tax, regime) {
    if (regime === 'new_regime') {
      // New regime: Rebate u/s 87A for income up to Rs. 12 lakh (AY 2026-27)
      // Marginal relief applicable
      if (taxableIncome <= 1200000) {
        return Math.min(tax, 60000) // Max rebate Rs. 60,000
      }
      // Marginal relief: tax should not exceed income above 12L
      if (taxableIncome > 1200000 && taxableIncome <= 1260000) {
        const excessIncome = taxableIncome - 1200000
        if (tax > excessIncome) {
          return tax - excessIncome
        }
      }
      return 0
    } else {
      // Old regime: Rebate for income up to Rs. 5 lakh
      if (taxableIncome <= 500000) {
        return Math.min(tax, 12500)
      }
      return 0
    }
  }

  computeSurcharge(tax, taxableIncome) {
    if (taxableIncome <= 5000000) return 0

    for (const slab of this.surchargeSlabs) {
      if (taxableIncome > slab.min && taxableIncome <= slab.max) {
        return Math.round(tax * slab.rate)
      }
    }

    // Marginal relief for surcharge
    return 0
  }

  computeRelief(data) {
    const items = []

    // Section 89 - Relief for arrears
    if (data.section89) {
      items.push({ section: '89', amount: data.section89 })
    }

    // Section 90/91 - Double tax avoidance
    if (data.section90) {
      items.push({ section: '90/91', amount: data.section90 })
    }

    const total = items.reduce((sum, item) => sum + item.amount, 0)
    return { total, items }
  }

  computeTaxesPaid(data) {
    const tds = data.tds || 0
    const tcs = data.tcs || 0
    const advanceTax = data.advanceTax || 0
    const selfAssessment = data.selfAssessmentTax || 0

    return {
      tds,
      tcs,
      advanceTax,
      selfAssessment,
      total: tds + tcs + advanceTax + selfAssessment,
    }
  }

  computeInterest(incomeData, netTax, taxesPaid) {
    // Interest u/s 234A - Late filing
    const sec234A = 0 // Compute based on filing date

    // Interest u/s 234B - Default in advance tax
    let sec234B = 0
    if (netTax > 10000 && taxesPaid.advanceTax < netTax * 0.9) {
      const shortfall = netTax - taxesPaid.advanceTax
      sec234B = Math.round(shortfall * 0.01) // 1% per month (simplified)
    }

    // Interest u/s 234C - Deferment of advance tax
    const sec234C = 0 // Requires quarterly payment details

    return {
      section234A: sec234A,
      section234B: sec234B,
      section234C: sec234C,
      total: sec234A + sec234B + sec234C,
    }
  }

  /**
   * Compare both regimes and recommend
   */
  compareRegimes(incomeData, deductionData) {
    const oldRegime = this.compute(incomeData, deductionData, 'old_regime')
    const newRegime = this.compute(incomeData, deductionData, 'new_regime')

    const saving = oldRegime.netTax - newRegime.netTax

    return {
      oldRegime: {
        taxableIncome: oldRegime.taxableIncome,
        totalTax: oldRegime.netTax,
        effectiveRate: oldRegime.summary.effectiveRate,
      },
      newRegime: {
        taxableIncome: newRegime.taxableIncome,
        totalTax: newRegime.netTax,
        effectiveRate: newRegime.summary.effectiveRate,
      },
      recommendation: saving > 0 ? 'new_regime' : 'old_regime',
      savingAmount: Math.abs(saving),
      savingPercentage: oldRegime.netTax > 0 ? ((Math.abs(saving) / oldRegime.netTax) * 100).toFixed(1) : '0',
    }
  }
}

module.exports = TaxComputationEngine
