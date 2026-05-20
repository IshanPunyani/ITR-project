/**
 * OLD REGIME TAX CALCULATION
 * AY 2026-27 (FY 2025-26)
 *
 * Slabs (Individual < 60 years):
 * 0 - 2,50,000: Nil
 * 2,50,001 - 5,00,000: 5%
 * 5,00,001 - 10,00,000: 20%
 * Above 10,00,000: 30%
 *
 * Senior Citizens (60-80):
 * 0 - 3,00,000: Nil
 * 3,00,001 - 5,00,000: 5%
 * 5,00,001 - 10,00,000: 20%
 * Above 10,00,000: 30%
 *
 * Super Senior Citizens (80+):
 * 0 - 5,00,000: Nil
 * 5,00,001 - 10,00,000: 20%
 * Above 10,00,000: 30%
 */

function calculateOldRegimeTax(taxableIncome, category = 'individual') {
  if (taxableIncome <= 0) return 0

  let tax = 0

  switch (category) {
    case 'senior': // 60-80 years
      if (taxableIncome > 300000) tax += Math.min(taxableIncome - 300000, 200000) * 0.05
      if (taxableIncome > 500000) tax += Math.min(taxableIncome - 500000, 500000) * 0.20
      if (taxableIncome > 1000000) tax += (taxableIncome - 1000000) * 0.30
      break

    case 'super_senior': // 80+ years
      if (taxableIncome > 500000) tax += Math.min(taxableIncome - 500000, 500000) * 0.20
      if (taxableIncome > 1000000) tax += (taxableIncome - 1000000) * 0.30
      break

    case 'individual': // < 60 years
    default:
      if (taxableIncome > 250000) tax += Math.min(taxableIncome - 250000, 250000) * 0.05
      if (taxableIncome > 500000) tax += Math.min(taxableIncome - 500000, 500000) * 0.20
      if (taxableIncome > 1000000) tax += (taxableIncome - 1000000) * 0.30
      break
  }

  return Math.round(tax)
}

/**
 * Get slab-wise breakdown
 */
function getOldRegimeBreakdown(taxableIncome, category = 'individual') {
  const breakdown = []

  let slabs
  switch (category) {
    case 'senior':
      slabs = [
        { label: 'Up to Rs. 3,00,000', min: 0, max: 300000, rate: 0 },
        { label: 'Rs. 3,00,001 - 5,00,000', min: 300000, max: 500000, rate: 5 },
        { label: 'Rs. 5,00,001 - 10,00,000', min: 500000, max: 1000000, rate: 20 },
        { label: 'Above Rs. 10,00,000', min: 1000000, max: Infinity, rate: 30 },
      ]
      break
    case 'super_senior':
      slabs = [
        { label: 'Up to Rs. 5,00,000', min: 0, max: 500000, rate: 0 },
        { label: 'Rs. 5,00,001 - 10,00,000', min: 500000, max: 1000000, rate: 20 },
        { label: 'Above Rs. 10,00,000', min: 1000000, max: Infinity, rate: 30 },
      ]
      break
    default:
      slabs = [
        { label: 'Up to Rs. 2,50,000', min: 0, max: 250000, rate: 0 },
        { label: 'Rs. 2,50,001 - 5,00,000', min: 250000, max: 500000, rate: 5 },
        { label: 'Rs. 5,00,001 - 10,00,000', min: 500000, max: 1000000, rate: 20 },
        { label: 'Above Rs. 10,00,000', min: 1000000, max: Infinity, rate: 30 },
      ]
  }

  for (const slab of slabs) {
    if (taxableIncome > slab.min) {
      const taxable = Math.min(taxableIncome - slab.min, slab.max - slab.min)
      const tax = taxable * (slab.rate / 100)
      breakdown.push({
        slab: slab.label,
        rate: `${slab.rate}%`,
        taxableAmount: taxable,
        tax: Math.round(tax),
      })
    }
  }

  return breakdown
}

module.exports = { calculateOldRegimeTax, getOldRegimeBreakdown }
