import { useState } from 'react'
import {
  Calculator,
  IndianRupee,
  TrendingUp,
  TrendingDown,
  FileText,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'
import { TAX_REGIMES } from '../config/constants'

// Collapsible section component
function Section({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
      >
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
        {open ? <ChevronDown size={18} className="text-slate-400" /> : <ChevronRight size={18} className="text-slate-400" />}
      </button>
      {open && <div className="px-5 pb-5 border-t border-slate-100 dark:border-slate-800 pt-4">{children}</div>}
    </div>
  )
}

// Input row for income/deduction entry
function InputRow({ label, value, onChange, readOnly = false, info }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-slate-50 dark:border-slate-800 last:border-0">
      <div className="flex-1">
        <label className="text-sm text-slate-700 dark:text-slate-300">{label}</label>
        {info && <p className="text-xs text-slate-400 mt-0.5">{info}</p>}
      </div>
      <div className="relative w-40">
        <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="number"
          value={value}
          onChange={(e) => onChange && onChange(e.target.value)}
          readOnly={readOnly}
          className={`w-full pl-8 pr-3 py-1.5 text-right text-sm border border-slate-200 dark:border-slate-700 rounded-lg ${
            readOnly ? 'bg-slate-50 dark:bg-slate-800 text-slate-500' : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
          } focus:outline-none focus:ring-2 focus:ring-blue-500`}
        />
      </div>
    </div>
  )
}

export default function Computation() {
  const [regime, setRegime] = useState(TAX_REGIMES.NEW)
  const [income, setIncome] = useState({
    salary: 1200000,
    houseProperty: -200000,
    capitalGainsSTCG: 50000,
    capitalGainsLTCG: 150000,
    otherSources: 80000,
    businessIncome: 0,
  })
  const [deductions, setDeductions] = useState({
    section80C: 150000,
    section80D: 25000,
    section80G: 10000,
    section80E: 0,
    section80TTA: 10000,
    nps80CCD: 50000,
    standardDeduction: 75000,
  })

  // Compute totals (simplified rule-based engine)
  const grossTotalIncome =
    income.salary +
    income.houseProperty +
    income.capitalGainsSTCG +
    income.capitalGainsLTCG +
    income.otherSources +
    income.businessIncome

  const totalDeductions =
    regime === TAX_REGIMES.OLD
      ? deductions.section80C +
        deductions.section80D +
        deductions.section80G +
        deductions.section80E +
        deductions.section80TTA +
        deductions.nps80CCD +
        deductions.standardDeduction
      : deductions.standardDeduction // New regime only allows standard deduction

  const taxableIncome = Math.max(0, grossTotalIncome - totalDeductions)

  // Tax calculation based on regime (AY 2026-27 slabs)
  const calculateTax = (taxable, selectedRegime) => {
    if (selectedRegime === TAX_REGIMES.NEW) {
      // New regime slabs AY 2026-27
      let tax = 0
      if (taxable <= 400000) return 0
      if (taxable > 400000) tax += Math.min(taxable - 400000, 400000) * 0.05
      if (taxable > 800000) tax += Math.min(taxable - 800000, 400000) * 0.10
      if (taxable > 1200000) tax += Math.min(taxable - 1200000, 400000) * 0.15
      if (taxable > 1600000) tax += Math.min(taxable - 1600000, 400000) * 0.20
      if (taxable > 2000000) tax += Math.min(taxable - 2000000, 400000) * 0.25
      if (taxable > 2400000) tax += (taxable - 2400000) * 0.30

      // Rebate u/s 87A for new regime (income up to 12 lakh)
      if (taxable <= 1200000) tax = 0

      return tax
    } else {
      // Old regime slabs
      let tax = 0
      if (taxable <= 250000) return 0
      if (taxable > 250000) tax += Math.min(taxable - 250000, 250000) * 0.05
      if (taxable > 500000) tax += Math.min(taxable - 500000, 500000) * 0.20
      if (taxable > 1000000) tax += (taxable - 1000000) * 0.30

      // Rebate u/s 87A for old regime (income up to 5 lakh)
      if (taxable <= 500000) tax = 0

      return tax
    }
  }

  const incomeTax = calculateTax(taxableIncome, regime)
  const cess = incomeTax * 0.04 // 4% Health & Education Cess
  const totalTaxLiability = incomeTax + cess

  const tdsDeducted = 120000 // Mock TDS
  const advanceTax = 0
  const netTaxPayable = totalTaxLiability - tdsDeducted - advanceTax

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN').format(Math.round(amount))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Tax Computation
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            AY 2026-27 (FY 2025-26) - Rule-based computation engine
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
          <Calculator size={16} />
          Recompute
        </button>
      </div>

      {/* Regime Selection */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
          Tax Regime Selection
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            onClick={() => setRegime(TAX_REGIMES.NEW)}
            className={`p-4 rounded-xl border-2 transition-all ${
              regime === TAX_REGIMES.NEW
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 size={16} className={regime === TAX_REGIMES.NEW ? 'text-blue-600' : 'text-slate-300'} />
              <span className="font-medium text-slate-900 dark:text-white">New Regime</span>
            </div>
            <p className="text-xs text-slate-500 text-left">
              Default regime u/s 115BAC. Lower rates, limited deductions.
            </p>
          </button>
          <button
            onClick={() => setRegime(TAX_REGIMES.OLD)}
            className={`p-4 rounded-xl border-2 transition-all ${
              regime === TAX_REGIMES.OLD
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 size={16} className={regime === TAX_REGIMES.OLD ? 'text-blue-600' : 'text-slate-300'} />
              <span className="font-medium text-slate-900 dark:text-white">Old Regime</span>
            </div>
            <p className="text-xs text-slate-500 text-left">
              Higher rates with Chapter VI-A deductions (80C, 80D, HRA, etc.)
            </p>
          </button>
        </div>
      </div>

      {/* Income Sections */}
      <Section title="1. Income from Salary" defaultOpen={true}>
        <InputRow
          label="Gross Salary"
          value={income.salary}
          onChange={(v) => setIncome({ ...income, salary: Number(v) })}
        />
        <InputRow
          label="Standard Deduction u/s 16(ia)"
          value={deductions.standardDeduction}
          readOnly
          info="Rs. 75,000 (AY 2026-27)"
        />
      </Section>

      <Section title="2. Income from House Property">
        <InputRow
          label="Net Income/Loss from House Property"
          value={income.houseProperty}
          onChange={(v) => setIncome({ ...income, houseProperty: Number(v) })}
          info="After deducting interest on housing loan (max Rs. 2 lakh for self-occupied)"
        />
      </Section>

      <Section title="3. Capital Gains">
        <InputRow
          label="Short-term Capital Gains (STCG)"
          value={income.capitalGainsSTCG}
          onChange={(v) => setIncome({ ...income, capitalGainsSTCG: Number(v) })}
          info="Taxed at 20% u/s 111A (listed equity)"
        />
        <InputRow
          label="Long-term Capital Gains (LTCG)"
          value={income.capitalGainsLTCG}
          onChange={(v) => setIncome({ ...income, capitalGainsLTCG: Number(v) })}
          info="Taxed at 12.5% above Rs. 1.25 lakh u/s 112A"
        />
      </Section>

      <Section title="4. Income from Other Sources">
        <InputRow
          label="Interest Income (FD/Savings)"
          value={income.otherSources}
          onChange={(v) => setIncome({ ...income, otherSources: Number(v) })}
        />
      </Section>

      <Section title="5. Income from Business/Profession">
        <InputRow
          label="Net Profit from Business"
          value={income.businessIncome}
          onChange={(v) => setIncome({ ...income, businessIncome: Number(v) })}
        />
      </Section>

      {regime === TAX_REGIMES.OLD && (
        <Section title="6. Deductions (Chapter VI-A)" defaultOpen={true}>
          <InputRow
            label="Section 80C (LIC, PPF, ELSS, etc.)"
            value={deductions.section80C}
            onChange={(v) => setDeductions({ ...deductions, section80C: Number(v) })}
            info="Max Rs. 1,50,000"
          />
          <InputRow
            label="Section 80D (Medical Insurance)"
            value={deductions.section80D}
            onChange={(v) => setDeductions({ ...deductions, section80D: Number(v) })}
            info="Self: 25K, Parents: 25K/50K (senior)"
          />
          <InputRow
            label="Section 80G (Donations)"
            value={deductions.section80G}
            onChange={(v) => setDeductions({ ...deductions, section80G: Number(v) })}
          />
          <InputRow
            label="Section 80E (Education Loan Interest)"
            value={deductions.section80E}
            onChange={(v) => setDeductions({ ...deductions, section80E: Number(v) })}
          />
          <InputRow
            label="Section 80TTA (Savings Interest)"
            value={deductions.section80TTA}
            onChange={(v) => setDeductions({ ...deductions, section80TTA: Number(v) })}
            info="Max Rs. 10,000"
          />
          <InputRow
            label="Section 80CCD(1B) (NPS)"
            value={deductions.nps80CCD}
            onChange={(v) => setDeductions({ ...deductions, nps80CCD: Number(v) })}
            info="Additional Rs. 50,000"
          />
        </Section>
      )}

      {/* Computation Summary */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
        <h3 className="text-lg font-semibold mb-4">Tax Computation Summary</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-blue-500/30">
            <span className="text-blue-100">Gross Total Income</span>
            <span className="font-semibold">Rs. {formatCurrency(grossTotalIncome)}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-blue-500/30">
            <span className="text-blue-100">Total Deductions</span>
            <span className="font-semibold">Rs. {formatCurrency(totalDeductions)}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-blue-500/30">
            <span className="text-blue-100">Taxable Income</span>
            <span className="font-bold text-lg">Rs. {formatCurrency(taxableIncome)}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-blue-500/30">
            <span className="text-blue-100">Income Tax</span>
            <span className="font-semibold">Rs. {formatCurrency(incomeTax)}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-blue-500/30">
            <span className="text-blue-100">Health & Education Cess (4%)</span>
            <span className="font-semibold">Rs. {formatCurrency(cess)}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-blue-500/30">
            <span className="text-blue-100">Total Tax Liability</span>
            <span className="font-bold">Rs. {formatCurrency(totalTaxLiability)}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-blue-500/30">
            <span className="text-blue-100">Less: TDS Deducted</span>
            <span className="font-semibold">Rs. {formatCurrency(tdsDeducted)}</span>
          </div>
          <div className="flex justify-between items-center py-3 mt-2 bg-white/10 rounded-lg px-4">
            <span className="font-bold text-lg">
              {netTaxPayable >= 0 ? 'Tax Payable' : 'Refund Due'}
            </span>
            <span className="font-bold text-xl flex items-center gap-1">
              {netTaxPayable >= 0 ? (
                <TrendingUp size={20} />
              ) : (
                <TrendingDown size={20} className="text-green-300" />
              )}
              Rs. {formatCurrency(Math.abs(netTaxPayable))}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
