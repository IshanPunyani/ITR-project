/**
 * VALIDATION ENGINE
 * Rule-based filing validation
 * Checks: PAN, Aadhaar, TDS, AIS, Deductions, Schedules, High-risk
 */

class ValidationEngine {
  constructor() {
    this.alerts = []
  }

  /**
   * Run full validation on a filing
   */
  validate(filingData) {
    this.alerts = []

    this.validatePAN(filingData.pan)
    this.validateAadhaar(filingData.aadhaar)
    this.validatePersonalInfo(filingData.personalInfo)
    this.validateIncome(filingData.income)
    this.validateDeductions(filingData.deductions, filingData.regime)
    this.validateTDS(filingData.tdsSchedule, filingData.form26AS)
    this.validateAIS(filingData.ais, filingData.income)
    this.validateBankDetails(filingData.bankDetails)
    this.validateSchedules(filingData)
    this.validateHighRiskTransactions(filingData)

    return {
      isValid: !this.alerts.some((a) => a.severity === 'error'),
      alerts: this.alerts,
      summary: {
        errors: this.alerts.filter((a) => a.severity === 'error').length,
        warnings: this.alerts.filter((a) => a.severity === 'warning').length,
        info: this.alerts.filter((a) => a.severity === 'info').length,
      },
    }
  }

  validatePAN(pan) {
    if (!pan) {
      this.addAlert('error', 'PAN Verification', 'PAN number is required', 'Please provide PAN')
      return
    }
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
    if (!panRegex.test(pan)) {
      this.addAlert('error', 'PAN Verification', `PAN "${pan}" is not in valid format (AAAAA1234A)`, 'Verify and correct PAN')
    }

    // 4th character check
    const fourthChar = pan.charAt(3)
    const validTypes = { P: 'Individual', H: 'HUF', C: 'Company', F: 'Firm', A: 'AOP', T: 'Trust' }
    if (!validTypes[fourthChar]) {
      this.addAlert('warning', 'PAN Verification', `PAN type indicator "${fourthChar}" may not be standard`, 'Verify PAN category')
    }
  }

  validateAadhaar(aadhaar) {
    if (!aadhaar) {
      this.addAlert('warning', 'Aadhaar Verification', 'Aadhaar not provided', 'Aadhaar is mandatory for e-filing')
      return
    }
    if (!/^[0-9]{12}$/.test(aadhaar)) {
      this.addAlert('error', 'Aadhaar Verification', 'Aadhaar must be exactly 12 digits', 'Enter valid Aadhaar')
    }
    if (aadhaar.startsWith('0') || aadhaar.startsWith('1')) {
      this.addAlert('error', 'Aadhaar Verification', 'Aadhaar cannot start with 0 or 1', 'Verify Aadhaar number')
    }
  }

  validatePersonalInfo(info) {
    if (!info) return

    if (!info.name || info.name.trim().length < 2) {
      this.addAlert('error', 'Personal Info', 'Name is required', 'Enter full name as per PAN')
    }
    if (!info.dob) {
      this.addAlert('error', 'Personal Info', 'Date of birth is required', 'Enter DOB as per PAN')
    }
    if (!info.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email)) {
      this.addAlert('warning', 'Personal Info', 'Valid email is required for communication', 'Enter valid email')
    }
    if (!info.mobile || !/^[6-9][0-9]{9}$/.test(info.mobile)) {
      this.addAlert('warning', 'Personal Info', 'Valid 10-digit mobile number required', 'Enter valid mobile')
    }
  }

  validateIncome(income) {
    if (!income) return

    // Negative salary check
    if (income.salary < 0) {
      this.addAlert('error', 'Income Validation', 'Salary income cannot be negative', 'Verify salary figures')
    }

    // House property loss limit
    if (income.houseProperty < -200000) {
      this.addAlert('warning', 'Income Validation', 'House property loss exceeds Rs. 2L set-off limit', 'Excess will be carried forward')
    }

    // Zero income check
    if ((income.salary || 0) + (income.otherSources || 0) + (income.businessIncome || 0) === 0) {
      this.addAlert('info', 'Income Validation', 'No positive income declared', 'Verify if all income sources are reported')
    }
  }

  validateDeductions(deductions, regime) {
    if (!deductions) return

    if (regime === 'new_regime') {
      const totalDeductions = Object.values(deductions).reduce((sum, v) => sum + (v || 0), 0)
      if (totalDeductions > 75000) {
        this.addAlert('warning', 'Deduction Validation', 'Chapter VI-A deductions not allowed under New Regime', 'Only standard deduction of Rs. 75,000 is allowed')
      }
      return
    }

    // 80C limit check
    if (deductions.section80C > 150000) {
      this.addAlert('error', 'Deduction Validation', `Section 80C (Rs. ${deductions.section80C}) exceeds Rs. 1,50,000 limit`, 'Reduce to limit')
    }

    // 80D limit check
    if (deductions.section80D > 100000) {
      this.addAlert('error', 'Deduction Validation', `Section 80D (Rs. ${deductions.section80D}) exceeds Rs. 1,00,000 limit`, 'Verify 80D breakup')
    }

    // 80TTA limit
    if (deductions.section80TTA > 10000) {
      this.addAlert('warning', 'Deduction Validation', `Section 80TTA exceeds Rs. 10,000 limit`, 'Cap at Rs. 10,000')
    }
  }

  validateTDS(tdsSchedule, form26AS) {
    if (!tdsSchedule || !form26AS) return

    const tdsClaimed = Array.isArray(tdsSchedule)
      ? tdsSchedule.reduce((sum, t) => sum + (t.amount || 0), 0)
      : 0
    const tds26AS = Array.isArray(form26AS)
      ? form26AS.reduce((sum, t) => sum + (t.amount || 0), 0)
      : 0

    if (Math.abs(tdsClaimed - tds26AS) > 100) {
      this.addAlert('error', 'TDS Reconciliation',
        `TDS mismatch: Claimed Rs. ${tdsClaimed} vs 26AS Rs. ${tds26AS} (Diff: Rs. ${Math.abs(tdsClaimed - tds26AS)})`,
        'Reconcile with Form 26AS')
    }
  }

  validateAIS(ais, income) {
    if (!ais || !income) return

    // Check if AIS interest matches declared
    if (ais.bankInterest && income.otherSources) {
      if (ais.bankInterest > income.otherSources) {
        this.addAlert('warning', 'AIS Mismatch',
          `AIS shows bank interest of Rs. ${ais.bankInterest} but only Rs. ${income.otherSources} declared`,
          'Include all interest income from AIS')
      }
    }

    // Check dividend income
    if (ais.dividendIncome && (!income.dividends || income.dividends < ais.dividendIncome)) {
      this.addAlert('warning', 'AIS Mismatch',
        `AIS shows dividend income of Rs. ${ais.dividendIncome} not fully declared`,
        'Declare all dividend income')
    }
  }

  validateBankDetails(bankDetails) {
    if (!bankDetails || bankDetails.length === 0) {
      this.addAlert('error', 'Bank Details', 'At least one bank account required for refund', 'Add bank account with IFSC')
      return
    }

    for (const bank of bankDetails) {
      if (!bank.ifsc || !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(bank.ifsc)) {
        this.addAlert('error', 'Bank Details', `Invalid IFSC: ${bank.ifsc}`, 'Enter valid 11-character IFSC code')
      }
      if (!bank.accountNumber || bank.accountNumber.length < 9) {
        this.addAlert('error', 'Bank Details', 'Invalid account number', 'Enter valid bank account number')
      }
    }
  }

  validateSchedules(filingData) {
    // Check if capital gains exist but schedule is empty
    if (filingData.income?.capitalGains && !filingData.schedules?.CG) {
      this.addAlert('error', 'Schedule Validation', 'Capital gains income found but Schedule CG is empty', 'Fill Schedule CG')
    }

    // Check if foreign income exists but Schedule FA is empty
    if (filingData.income?.foreignIncome && !filingData.schedules?.FA) {
      this.addAlert('warning', 'Schedule Validation', 'Foreign income found but Schedule FA is empty', 'Declare foreign assets in Schedule FA')
    }
  }

  validateHighRiskTransactions(filingData) {
    if (!filingData.highValueTransactions) return

    for (const txn of filingData.highValueTransactions) {
      if (txn.type === 'cash_deposit' && txn.amount > 1000000) {
        this.addAlert('warning', 'High Risk', `Cash deposit of Rs. ${txn.amount} detected. Ensure proper disclosure.`, 'Verify and disclose in Schedule AL')
      }
      if (txn.type === 'property_purchase' && txn.amount > 3000000) {
        this.addAlert('info', 'High Value', `Property transaction of Rs. ${txn.amount} noted. May require Schedule AL.`, 'Check if Schedule AL is applicable')
      }
    }
  }

  addAlert(severity, section, message, recommendation = '') {
    this.alerts.push({
      id: this.alerts.length + 1,
      severity,
      section,
      message,
      recommendation,
      timestamp: new Date().toISOString(),
    })
  }
}

module.exports = ValidationEngine
