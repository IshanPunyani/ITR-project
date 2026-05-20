/**
 * DEDUCTIONS VALIDATION ENGINE
 * Validates all Chapter VI-A deductions with limits
 */

const DEDUCTION_LIMITS = {
  '80C': { maxAmount: 150000, description: 'Life Insurance, PPF, ELSS, NSC, etc.' },
  '80CCC': { maxAmount: 150000, description: 'Pension Fund', includedIn80C: true },
  '80CCD1': { maxAmount: 150000, description: 'NPS Employee Contribution', includedIn80C: true },
  '80CCD1B': { maxAmount: 50000, description: 'Additional NPS Deduction' },
  '80CCD2': { maxAmount: null, description: 'Employer NPS (14% of salary)', percentOfSalary: 14 },
  '80D': { maxAmount: 100000, description: 'Medical Insurance Premium' },
  '80DD': { maxAmount: 125000, description: 'Disabled Dependent (severe: 1.25L, other: 75K)' },
  '80DDB': { maxAmount: 100000, description: 'Medical Treatment (specified diseases)' },
  '80E': { maxAmount: null, description: 'Education Loan Interest (no limit, 8 years)' },
  '80EE': { maxAmount: 50000, description: 'Interest on Home Loan (first-time buyers)' },
  '80EEA': { maxAmount: 150000, description: 'Interest on Affordable Housing Loan' },
  '80G': { maxAmount: null, description: 'Donations (50%/100% limits apply)' },
  '80GG': { maxAmount: 60000, description: 'Rent Paid (no HRA received)', monthlyLimit: 5000 },
  '80GGA': { maxAmount: null, description: 'Donations for Scientific Research' },
  '80GGC': { maxAmount: null, description: 'Political Party Donations' },
  '80TTA': { maxAmount: 10000, description: 'Savings Account Interest' },
  '80TTB': { maxAmount: 50000, description: 'Interest for Senior Citizens' },
  '80U': { maxAmount: 125000, description: 'Disability Deduction' },
}

function validateDeductions(deductions, taxpayerData = {}) {
  const validatedDeductions = []
  const warnings = []
  const errors = []

  for (const [section, claimed] of Object.entries(deductions)) {
    if (!claimed || claimed <= 0) continue

    const limit = DEDUCTION_LIMITS[section]
    if (!limit) {
      warnings.push({ section, message: `Unknown deduction section: ${section}` })
      continue
    }

    let allowedAmount = claimed
    let maxAllowed = limit.maxAmount

    // Special handling for salary-linked deductions
    if (limit.percentOfSalary && taxpayerData.basicSalary) {
      maxAllowed = Math.round(taxpayerData.basicSalary * (limit.percentOfSalary / 100))
    }

    // Apply limits
    if (maxAllowed !== null && claimed > maxAllowed) {
      allowedAmount = maxAllowed
      warnings.push({
        section,
        message: `Section ${section} claim of Rs. ${claimed} exceeds limit of Rs. ${maxAllowed}. Capped at Rs. ${maxAllowed}.`,
        claimed,
        allowed: maxAllowed,
      })
    }

    validatedDeductions.push({
      section,
      claimed,
      allowed: allowedAmount,
      description: limit.description,
      capped: claimed > (maxAllowed || Infinity),
    })
  }

  // Check aggregate 80C/80CCC/80CCD(1) limit
  const aggregate80C = validatedDeductions
    .filter((d) => ['80C', '80CCC', '80CCD1'].includes(d.section))
    .reduce((sum, d) => sum + d.allowed, 0)

  if (aggregate80C > 150000) {
    errors.push({
      section: '80C/80CCC/80CCD(1)',
      message: `Aggregate deduction under 80C, 80CCC, 80CCD(1) cannot exceed Rs. 1,50,000. Current total: Rs. ${aggregate80C}`,
    })
  }

  const totalAllowed = validatedDeductions.reduce((sum, d) => sum + d.allowed, 0)

  return {
    deductions: validatedDeductions,
    totalClaimed: Object.values(deductions).reduce((sum, v) => sum + (v || 0), 0),
    totalAllowed,
    warnings,
    errors,
    isValid: errors.length === 0,
  }
}

module.exports = { validateDeductions, DEDUCTION_LIMITS }
