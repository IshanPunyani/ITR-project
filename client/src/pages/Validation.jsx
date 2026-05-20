import { useState } from 'react'
import {
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  Shield,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import { VALIDATION_SEVERITY } from '../config/constants'

function ValidationAlert({ alert }) {
  const severityConfig = {
    [VALIDATION_SEVERITY.ERROR]: {
      icon: XCircle,
      bg: 'bg-red-50 dark:bg-red-900/10',
      border: 'border-red-200 dark:border-red-800',
      iconColor: 'text-red-600',
      label: 'Error',
      labelBg: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
    },
    [VALIDATION_SEVERITY.WARNING]: {
      icon: AlertTriangle,
      bg: 'bg-orange-50 dark:bg-orange-900/10',
      border: 'border-orange-200 dark:border-orange-800',
      iconColor: 'text-orange-600',
      label: 'Warning',
      labelBg: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
    },
    [VALIDATION_SEVERITY.INFO]: {
      icon: Info,
      bg: 'bg-blue-50 dark:bg-blue-900/10',
      border: 'border-blue-200 dark:border-blue-800',
      iconColor: 'text-blue-600',
      label: 'Info',
      labelBg: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    },
  }

  const config = severityConfig[alert.severity]
  const Icon = config.icon

  return (
    <div className={`${config.bg} border ${config.border} rounded-xl p-4`}>
      <div className="flex items-start gap-3">
        <Icon size={20} className={`${config.iconColor} shrink-0 mt-0.5`} />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${config.labelBg}`}>
              {config.label}
            </span>
            <span className="text-xs text-slate-500">{alert.section}</span>
          </div>
          <p className="text-sm font-medium text-slate-900 dark:text-white">{alert.title}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{alert.description}</p>
          {alert.recommendation && (
            <p className="text-xs text-slate-500 mt-2 italic">
              Recommendation: {alert.recommendation}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Validation() {
  const [validating, setValidating] = useState(false)
  const [filter, setFilter] = useState('all')

  // Mock validation results
  const validationAlerts = [
    {
      id: 1,
      severity: VALIDATION_SEVERITY.ERROR,
      section: 'PAN Verification',
      title: 'PAN format invalid',
      description: 'The PAN number "ABCDE1234" does not match the valid format (AAAAA1234A).',
      recommendation: 'Please verify and correct the PAN number.',
    },
    {
      id: 2,
      severity: VALIDATION_SEVERITY.ERROR,
      section: 'TDS Reconciliation',
      title: 'TDS mismatch of Rs. 15,000',
      description: 'TDS as per 26AS (Rs. 1,35,000) does not match TDS claimed in return (Rs. 1,20,000).',
      recommendation: 'Reconcile with Form 26AS and update the TDS schedule.',
    },
    {
      id: 3,
      severity: VALIDATION_SEVERITY.WARNING,
      section: 'Deduction Limits',
      title: 'Section 80C exceeds limit',
      description: 'Total 80C deductions claimed (Rs. 1,75,000) exceed the maximum allowed limit of Rs. 1,50,000.',
      recommendation: 'Reduce 80C claim to Rs. 1,50,000.',
    },
    {
      id: 4,
      severity: VALIDATION_SEVERITY.WARNING,
      section: 'AIS Mismatch',
      title: 'Interest income not declared',
      description: 'AIS shows bank interest of Rs. 42,000 from SBI FD but only Rs. 30,000 is declared.',
      recommendation: 'Include all interest income as per AIS statement.',
    },
    {
      id: 5,
      severity: VALIDATION_SEVERITY.WARNING,
      section: 'High Risk Transaction',
      title: 'High-value transaction detected',
      description: 'Cash deposit of Rs. 12,00,000 detected in AIS. Ensure proper disclosure in Schedule AL.',
      recommendation: 'Verify and disclose in the return.',
    },
    {
      id: 6,
      severity: VALIDATION_SEVERITY.INFO,
      section: 'Regime Comparison',
      title: 'Old regime may save more tax',
      description: 'Based on your deductions, old regime could save Rs. 28,000 compared to new regime.',
      recommendation: 'Consider switching to old regime for optimal tax saving.',
    },
    {
      id: 7,
      severity: VALIDATION_SEVERITY.INFO,
      section: 'Filing Completeness',
      title: 'Bank account details pending',
      description: 'Please provide bank account details for refund credit.',
      recommendation: 'Add bank account with IFSC code.',
    },
  ]

  const filteredAlerts =
    filter === 'all'
      ? validationAlerts
      : validationAlerts.filter((a) => a.severity === filter)

  const errorCount = validationAlerts.filter((a) => a.severity === VALIDATION_SEVERITY.ERROR).length
  const warningCount = validationAlerts.filter((a) => a.severity === VALIDATION_SEVERITY.WARNING).length
  const infoCount = validationAlerts.filter((a) => a.severity === VALIDATION_SEVERITY.INFO).length

  const handleRunValidation = () => {
    setValidating(true)
    setTimeout(() => setValidating(false), 2000)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Validation Engine</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Automated compliance checks and risk detection
          </p>
        </div>
        <button
          onClick={handleRunValidation}
          disabled={validating}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <RefreshCw size={16} className={validating ? 'animate-spin' : ''} />
          {validating ? 'Validating...' : 'Run Validation'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <Shield size={20} className="text-slate-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{validationAlerts.length}</p>
              <p className="text-xs text-slate-500">Total Alerts</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-red-200 dark:border-red-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <XCircle size={20} className="text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">{errorCount}</p>
              <p className="text-xs text-slate-500">Errors</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-orange-200 dark:border-orange-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <AlertTriangle size={20} className="text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-600">{warningCount}</p>
              <p className="text-xs text-slate-500">Warnings</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Info size={20} className="text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{infoCount}</p>
              <p className="text-xs text-slate-500">Informational</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {[
          { key: 'all', label: 'All' },
          { key: VALIDATION_SEVERITY.ERROR, label: 'Errors' },
          { key: VALIDATION_SEVERITY.WARNING, label: 'Warnings' },
          { key: VALIDATION_SEVERITY.INFO, label: 'Info' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === tab.key
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Validation Alerts */}
      <div className="space-y-3">
        {filteredAlerts.map((alert) => (
          <ValidationAlert key={alert.id} alert={alert} />
        ))}
      </div>

      {filteredAlerts.length === 0 && (
        <div className="text-center py-12">
          <CheckCircle2 size={48} className="text-green-500 mx-auto mb-4" />
          <p className="text-slate-500">No alerts for this filter. All looks good!</p>
        </div>
      )}
    </div>
  )
}
