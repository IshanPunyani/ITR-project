/**
 * CAPITAL GAINS TAX CALCULATION
 * AY 2026-27 (FY 2025-26) - As per Finance Act 2024 amendments
 *
 * STCG on listed equity (u/s 111A): 20%
 * LTCG on listed equity (u/s 112A): 12.5% above Rs. 1.25 lakh
 * STCG on other assets: Normal slab rates
 * LTCG on other assets (u/s 112): 12.5% without indexation
 */

function calculateCapitalGainsTax(capitalGains) {
  const result = {
    stcg111A: { income: 0, tax: 0 },  // Listed equity STCG
    stcgOther: { income: 0, tax: 0 },   // Other STCG (taxed at slab)
    ltcg112A: { income: 0, tax: 0 },    // Listed equity LTCG
    ltcgOther: { income: 0, tax: 0 },    // Other LTCG
    total: 0,
  }

  // STCG u/s 111A (Listed equity) - 20%
  if (capitalGains.stcg111A > 0) {
    result.stcg111A.income = capitalGains.stcg111A
    result.stcg111A.tax = Math.round(capitalGains.stcg111A * 0.20)
  }

  // STCG on other assets - added to normal income (taxed at slab rate)
  if (capitalGains.stcgOther > 0) {
    result.stcgOther.income = capitalGains.stcgOther
    result.stcgOther.tax = 0 // Will be added to normal income
  }

  // LTCG u/s 112A (Listed equity) - 12.5% above Rs. 1.25 lakh
  if (capitalGains.ltcg112A > 0) {
    result.ltcg112A.income = capitalGains.ltcg112A
    const taxableAmount = Math.max(0, capitalGains.ltcg112A - 125000)
    result.ltcg112A.tax = Math.round(taxableAmount * 0.125)
  }

  // LTCG on other assets (u/s 112) - 12.5% (without indexation post July 2024)
  if (capitalGains.ltcgOther > 0) {
    result.ltcgOther.income = capitalGains.ltcgOther
    result.ltcgOther.tax = Math.round(capitalGains.ltcgOther * 0.125)
  }

  result.total = result.stcg111A.tax + result.ltcg112A.tax + result.ltcgOther.tax

  return result
}

/**
 * Compute capital gains from transactions
 */
function computeCapitalGainsFromTransactions(transactions) {
  const gains = {
    stcg111A: 0,
    stcgOther: 0,
    ltcg112A: 0,
    ltcgOther: 0,
  }

  for (const txn of transactions) {
    const gain = txn.saleValue - txn.costOfAcquisition - (txn.expenses || 0)

    if (txn.holdingPeriod === 'short') {
      if (txn.assetType === 'listed_equity' || txn.assetType === 'equity_mf') {
        gains.stcg111A += gain
      } else {
        gains.stcgOther += gain
      }
    } else {
      if (txn.assetType === 'listed_equity' || txn.assetType === 'equity_mf') {
        gains.ltcg112A += gain
      } else {
        gains.ltcgOther += gain
      }
    }
  }

  return gains
}

/**
 * Determine holding period classification
 * Listed equity: > 12 months = LTCG
 * Unlisted shares: > 24 months = LTCG
 * Real estate: > 24 months = LTCG
 * Other assets: > 36 months = LTCG
 */
function classifyHoldingPeriod(assetType, purchaseDate, saleDate) {
  const months = (new Date(saleDate) - new Date(purchaseDate)) / (1000 * 60 * 60 * 24 * 30)

  switch (assetType) {
    case 'listed_equity':
    case 'equity_mf':
    case 'listed_bonds':
      return months > 12 ? 'long' : 'short'

    case 'unlisted_shares':
    case 'real_estate':
      return months > 24 ? 'long' : 'short'

    default:
      return months > 36 ? 'long' : 'short'
  }
}

module.exports = {
  calculateCapitalGainsTax,
  computeCapitalGainsFromTransactions,
  classifyHoldingPeriod,
}
