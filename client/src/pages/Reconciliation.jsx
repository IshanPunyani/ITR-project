import { useState } from 'react'
import {
  GitCompare,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCw,
  Download,
} from 'lucide-react'

function MismatchRow({ mismatch }) {
  const statusIcons = {
    matched: <CheckCircle2 size={16} className="text-green-600" />,
    mismatch: <XCircle size={16} className="text-red-600" />,
    missing: <AlertTriangle size={16} className="text-orange-500" />,
  }

  return (
    <tr className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          {statusIcons[mismatch.status]}
          <span className="text-sm font-medium text-slate-900 dark:text-white capitalize">
            {mismatch.status}
          </span>
        </div>
      </td>
      <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300">{mismatch.source}</td>
      <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300">{mismatch.category}</td>
      <td className="py-3 px-4 text-sm font-medium text-slate-900 dark:text-white">
        Rs. {new Intl.NumberFormat('en-IN').format(mismatch.aisAmount)}
      </td>
      <td className="py-3 px-4 text-sm font-medium text-slate-900 dark:text-white">
        Rs. {new Intl.NumberFormat('en-IN').format(mismatch.declaredAmount)}
      </td>
      <td className="py-3 px-4">
        <span className={`text-sm font-bold ${mismatch.difference > 0 ? 'text-red-600' : mismatch.difference < 0 ? 'text-orange-600' : 'text-green-600'}`}>
          {mismatch.difference === 0 ? '-' : `Rs. ${new Intl.NumberFormat('en-IN').format(Math.abs(mismatch.difference))}`}
        </span>
      </td>
      <td className="py-3 px-4 text-xs text-slate-500">{mismatch.deductor}</td>
    </tr>
  )
}

export default function Reconciliation() {
  const [reconciling, setReconciling] = useState(false)

  const mismatches = [
    { id: 1, status: 'matched', source: 'AIS', category: 'Salary', aisAmount: 1200000, declaredAmount: 1200000, difference: 0, deductor: 'ABC Corp Ltd' },
    { id: 2, status: 'mismatch', source: 'AIS', category: 'Bank Interest (FD)', aisAmount: 42000, declaredAmount: 30000, difference: 12000, deductor: 'SBI' },
    { id: 3, status: 'mismatch', source: '26AS', category: 'TDS on Salary', aisAmount: 135000, declaredAmount: 120000, difference: 15000, deductor: 'ABC Corp Ltd' },
    { id: 4, status: 'missing', source: 'AIS', category: 'Dividend Income', aisAmount: 8500, declaredAmount: 0, difference: 8500, deductor: 'HDFC Mutual Fund' },
    { id: 5, status: 'missing', source: 'AIS', category: 'Interest - Savings', aisAmount: 15000, declaredAmount: 0, difference: 15000, deductor: 'ICICI Bank' },
    { id: 6, status: 'matched', source: '26AS', category: 'TDS on FD', aisAmount: 4200, declaredAmount: 4200, difference: 0, deductor: 'SBI' },
    { id: 7, status: 'mismatch', source: 'AIS', category: 'Capital Gains (Equity)', aisAmount: 180000, declaredAmount: 150000, difference: 30000, deductor: 'Zerodha' },
    { id: 8, status: 'matched', source: 'AIS', category: 'Rent Received', aisAmount: 0, declaredAmount: 0, difference: 0, deductor: '-' },
  ]

  const matchedCount = mismatches.filter(m => m.status === 'matched').length
  const mismatchCount = mismatches.filter(m => m.status === 'mismatch').length
  const missingCount = mismatches.filter(m => m.status === 'missing').length
  const totalDifference = mismatches.reduce((sum, m) => sum + m.difference, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">AIS Reconciliation</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Compare AIS & 26AS with declared income
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium rounded-lg transition-colors text-slate-700 dark:text-slate-300">
            <Download size={16} />
            Export
          </button>
          <button
            onClick={() => { setReconciling(true); setTimeout(() => setReconciling(false), 2000) }}
            disabled={reconciling}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <RefreshCw size={16} className={reconciling ? 'animate-spin' : ''} />
            {reconciling ? 'Reconciling...' : 'Reconcile'}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-green-200 dark:border-green-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle2 size={16} className="text-green-600" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Matched</span>
          </div>
          <p className="text-2xl font-bold text-green-600">{matchedCount}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-red-200 dark:border-red-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <XCircle size={16} className="text-red-600" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Mismatched</span>
          </div>
          <p className="text-2xl font-bold text-red-600">{mismatchCount}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-orange-200 dark:border-orange-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle size={16} className="text-orange-500" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Missing</span>
          </div>
          <p className="text-2xl font-bold text-orange-600">{missingCount}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <GitCompare size={16} className="text-slate-600" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Total Gap</span>
          </div>
          <p className="text-2xl font-bold text-red-600">
            Rs. {new Intl.NumberFormat('en-IN').format(totalDifference)}
          </p>
        </div>
      </div>

      {/* Risk Alert */}
      {totalDifference > 0 && (
        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle size={20} className="text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-800 dark:text-red-300">
              Income Mismatch Risk Detected
            </p>
            <p className="text-sm text-red-600 dark:text-red-400 mt-1">
              Total undeclared/mismatched income of Rs. {new Intl.NumberFormat('en-IN').format(totalDifference)} found.
              This may trigger a notice u/s 143(1)(a) or 148A. Please reconcile before filing.
            </p>
          </div>
        </div>
      )}

      {/* Mismatch Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Detailed Reconciliation
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Source</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Category</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">AIS/26AS</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Declared</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Difference</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Deductor</th>
              </tr>
            </thead>
            <tbody>
              {mismatches.map((m) => (
                <MismatchRow key={m.id} mismatch={m} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
