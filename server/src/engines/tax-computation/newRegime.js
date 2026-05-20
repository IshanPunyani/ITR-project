/**
 * NEW REGIME TAX CALCULATION
 * AY 2026-27 (FY 2025-26)
 * Under Section 115BAC
 *
 * Slabs:
 * 0 - 4,00,000: Nil
 * 4,00,001 - 8,00,000: 5%
 * 8,00,001 - 12,00,000: 10%
 * 12,00,001 - 16,00,000: 15%
 * 16,00,001 - 20,00,000: 20%
 * 20,00,001 - 24,00,000: 25%
 * Above 24,00,000: 30%
 */

function calculateNewRegimeTax(taxableIncome) {
  if (taxableIncome <= 0) return 0

  const slabs = [
    { min: 0, max: 400000, rate: 0 },
    { min: 400000, max: 800000, rate: 0.05 },
    { min: 800000, max: 1200000, rate: 0.10 },
    { min: 1200000, max: 1600000, rate: 0.15 },
    { min: 1600000, max: 2000000, rate: 0.20 },
    { min: 2000000, max: 2400000, rate: 0.25 },
    { min: 2400000, max: Infinity, rate: 0.30 },
  ]

  let tax = 0
  let remaining = taxableIncome

  for (const slab of slabs) {
    if (remaining <= 0) break

    const slabWidth = slab.max - slab.min
    const taxableInSlab = Math.min(remaining, slabWidth)

    if (taxableIncome > slab.min) {
      tax += Math.max(0, Math.min(taxableIncome - slab.min, slabWidth)) * slab.rate
    }

    remaining -= slabWidth
  }

  // Recalculate properly
  tax = 0
  if (taxableIncome > 400000) tax += Math.min(taxableIncome - 400000, 400000) * 0.05
  if (taxableIncome > 800000) tax += Math.min(taxableIncome - 800000, 400000) * 0.10
  if (taxableIncome > 1200000) tax += Math.min(taxableIncome - 1200000, 400000) * 0.15
  if (taxableIncome > 1600000) tax += Math.min(taxableIncome - 1600000, 400000) * 0.20
  if (taxableIncome > 2000000) tax += Math.min(taxableIncome - 2000000, 400000) * 0.25
  if (taxableIncome > 2400000) tax += (taxableIncome - 2400000) * 0.30

  return Math.round(tax)
}

/**
 * Get slab-wise breakdown
 */
function getNewRegimeBreakdown(taxableIncome) {
  const breakdown = []

  const slabs = [
    { label: 'Up to Rs. 4,00,000', min: 0, max: 400000, rate: 0 },
    { label: 'Rs. 4,00,001 - 8,00,000', min: 400000, max: 800000, rate: 5 },
    { label: 'Rs. 8,00,001 - 12,00,000', min: 800000, max: 1200000, rate: 10 },
    { label: 'Rs. 12,00,001 - 16,00,000', min: 1200000, max: 1600000, rate: 15 },
    { label: 'Rs. 16,00,001 - 20,00,000', min: 1600000, max: 2000000, rate: 20 },
    { label: 'Rs. 20,00,001 - 24,00,000', min: 2000000, max: 2400000, rate: 25 },
    { label: 'Above Rs. 24,00,000', min: 2400000, max: Infinity, rate: 30 },
  ]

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

module.exports = { calculateNewRegimeTax, getNewRegimeBreakdown }
