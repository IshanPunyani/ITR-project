export const ROLES = {
  ADMIN: 'admin',
  CA_PARTNER: 'ca_partner',
  TAX_ASSOCIATE: 'tax_associate',
  CLIENT: 'client',
}

export const FILING_STATUS = {
  DRAFT: 'draft',
  IN_PROGRESS: 'in_progress',
  UNDER_REVIEW: 'under_review',
  APPROVED: 'approved',
  FILED: 'filed',
  REJECTED: 'rejected',
}

export const FILING_MODES = {
  STANDARD: 'standard',
  AI_ASSISTED: 'ai_assisted',
}

export const DOCUMENT_TYPES = {
  FORM_16: 'form_16',
  AIS: 'ais',
  FORM_26AS: 'form_26as',
  SALARY_SLIP: 'salary_slip',
  BANK_STATEMENT: 'bank_statement',
  BROKER_STATEMENT: 'broker_statement',
  CAPITAL_GAINS: 'capital_gains',
  HOME_LOAN_CERT: 'home_loan_certificate',
  RENT_RECEIPT: 'rent_receipt',
  DONATION_PROOF: 'donation_proof',
  BUSINESS_FINANCIALS: 'business_financials',
  GST_REPORT: 'gst_report',
  OTHER: 'other',
}

export const TAX_REGIMES = {
  OLD: 'old_regime',
  NEW: 'new_regime',
}

export const ASSESSMENT_YEARS = [
  { value: '2026-27', label: 'AY 2026-27 (FY 2025-26)' },
  { value: '2025-26', label: 'AY 2025-26 (FY 2024-25)' },
  { value: '2024-25', label: 'AY 2024-25 (FY 2023-24)' },
]

export const REVIEW_STATUS = {
  PENDING: 'pending',
  IN_REVIEW: 'in_review',
  CHANGES_REQUESTED: 'changes_requested',
  APPROVED: 'approved',
  REJECTED: 'rejected',
}

export const VALIDATION_SEVERITY = {
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
}
