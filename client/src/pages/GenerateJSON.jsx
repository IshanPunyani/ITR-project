import { useState } from 'react'
import {
  Download,
  FileJson2,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Shield,
  Loader2,
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function GenerateJSON() {
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)

  const preChecks = [
    { label: 'All income heads populated', status: 'pass' },
    { label: 'Deductions validated', status: 'pass' },
    { label: 'TDS schedule reconciled', status: 'pass' },
    { label: 'AIS mismatches resolved', status: 'warning' },
    { label: 'PAN/Aadhaar verified', status: 'pass' },
    { label: 'Bank details provided', status: 'pass' },
    { label: 'Partner approval obtained', status: 'pass' },
    { label: 'Validation errors cleared', status: 'fail' },
  ]

  const handleGenerate = () => {
    const hasErrors = preChecks.some(c => c.status === 'fail')
    if (hasErrors) {
      toast.error('Please resolve all errors before generating JSON')
      return
    }
    setGenerating(true)
    setTimeout(() => {
      setGenerating(false)
      setGenerated(true)
      toast.success('ITR JSON generated successfully!')
    }, 3000)
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Generate ITR JSON</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Generate ITR utility-compatible JSON for e-filing portal upload
        </p>
      </div>

      {/* Filing Summary */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Filing Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-slate-500 uppercase">Client</p>
            <p className="text-sm font-medium text-slate-900 dark:text-white">Rajesh Kumar</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">PAN</p>
            <p className="text-sm font-medium text-slate-900 dark:text-white">ABCPK1234A</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">Assessment Year</p>
            <p className="text-sm font-medium text-slate-900 dark:text-white">AY 2026-27</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">ITR Form</p>
            <p className="text-sm font-medium text-slate-900 dark:text-white">ITR-1 (Sahaj)</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">Regime</p>
            <p className="text-sm font-medium text-slate-900 dark:text-white">New Regime (115BAC)</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">Taxable Income</p>
            <p className="text-sm font-medium text-slate-900 dark:text-white">Rs. 12,05,000</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">Tax Payable</p>
            <p className="text-sm font-medium text-red-600">Rs. 83,460</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">Refund</p>
            <p className="text-sm font-medium text-green-600">Rs. 36,540</p>
          </div>
        </div>
      </div>

      {/* Pre-Generation Checks */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Shield size={20} className="text-blue-600" />
          Pre-Generation Checks
        </h2>
        <div className="space-y-3">
          {preChecks.map((check, idx) => (
            <div key={idx} className="flex items-center justify-between py-2 border-b border-slate-50 dark:border-slate-800 last:border-0">
              <span className="text-sm text-slate-700 dark:text-slate-300">{check.label}</span>
              {check.status === 'pass' && (
                <span className="flex items-center gap-1 text-green-600 text-xs font-medium">
                  <CheckCircle2 size={14} /> Pass
                </span>
              )}
              {check.status === 'warning' && (
                <span className="flex items-center gap-1 text-orange-500 text-xs font-medium">
                  <AlertTriangle size={14} /> Warning
                </span>
              )}
              {check.status === 'fail' && (
                <span className="flex items-center gap-1 text-red-600 text-xs font-medium">
                  <AlertTriangle size={14} /> Failed
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex flex-col items-center gap-4">
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-3 px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-xl transition-colors shadow-lg shadow-blue-600/25"
        >
          {generating ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              Generating JSON...
            </>
          ) : (
            <>
              <FileJson2 size={20} />
              Generate ITR JSON
            </>
          )}
        </button>
        <p className="text-xs text-slate-400">
          JSON will be compatible with Income Tax e-filing portal utility
        </p>
      </div>

      {/* Generated Output */}
      {generated && (
        <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 size={20} className="text-green-600" />
            <h3 className="font-semibold text-green-800 dark:text-green-300">JSON Generated Successfully</h3>
          </div>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <FileJson2 size={18} className="text-blue-600" />
                <div className="text-left">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">ITR-1_ABCPK1234A_AY2026-27.json</p>
                  <p className="text-xs text-slate-500">Ready for upload to e-filing portal</p>
                </div>
              </div>
              <Download size={16} className="text-slate-400" />
            </button>
            <button className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <FileText size={18} className="text-green-600" />
                <div className="text-left">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">Computation_ABCPK1234A_AY2026-27.pdf</p>
                  <p className="text-xs text-slate-500">Tax computation working paper</p>
                </div>
              </div>
              <Download size={16} className="text-slate-400" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
