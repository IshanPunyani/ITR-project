import { useState } from 'react'
import { FileText, Plus, Search, Filter, Eye } from 'lucide-react'
import { FILING_STATUS, ASSESSMENT_YEARS } from '../config/constants'

export default function Filings() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filings = [
    { id: 1, clientName: 'Rajesh Kumar', pan: 'ABCPK1234A', ay: 'AY 2026-27', itrForm: 'ITR-1', regime: 'New', status: FILING_STATUS.IN_PROGRESS, taxPayable: 83460, assignedTo: 'Priya S.', updatedAt: '2025-05-20' },
    { id: 2, clientName: 'Meera Enterprises', pan: 'AABCM5678B', ay: 'AY 2026-27', itrForm: 'ITR-3', regime: 'Old', status: FILING_STATUS.UNDER_REVIEW, taxPayable: 245000, assignedTo: 'Amit K.', updatedAt: '2025-05-19' },
    { id: 3, clientName: 'Suresh Patel', pan: 'ADFPP9012C', ay: 'AY 2026-27', itrForm: 'ITR-2', regime: 'New', status: FILING_STATUS.APPROVED, taxPayable: -42000, assignedTo: 'Neha R.', updatedAt: '2025-05-18' },
    { id: 4, clientName: 'Tech Solutions Ltd', pan: 'AABCT3456D', ay: 'AY 2026-27', itrForm: 'ITR-6', regime: 'Old', status: FILING_STATUS.DRAFT, taxPayable: 520000, assignedTo: 'Rahul M.', updatedAt: '2025-05-17' },
    { id: 5, clientName: 'Anita Sharma', pan: 'BKAPS7890E', ay: 'AY 2026-27', itrForm: 'ITR-1', regime: 'New', status: FILING_STATUS.FILED, taxPayable: -15000, assignedTo: 'Priya S.', updatedAt: '2025-05-15' },
    { id: 6, clientName: 'Kapoor & Sons HUF', pan: 'AAAHK2345F', ay: 'AY 2026-27', itrForm: 'ITR-2', regime: 'Old', status: FILING_STATUS.IN_PROGRESS, taxPayable: 180000, assignedTo: 'Amit K.', updatedAt: '2025-05-14' },
  ]

  const statusColors = {
    [FILING_STATUS.DRAFT]: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    [FILING_STATUS.IN_PROGRESS]: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    [FILING_STATUS.UNDER_REVIEW]: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    [FILING_STATUS.APPROVED]: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    [FILING_STATUS.FILED]: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    [FILING_STATUS.REJECTED]: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  }

  const filteredFilings = filings.filter((f) => {
    const matchesSearch = f.clientName.toLowerCase().includes(searchQuery.toLowerCase()) || f.pan.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || f.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Filings</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage all income tax return filings</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus size={16} />
          New Filing
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by client name or PAN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Status</option>
          {Object.entries(FILING_STATUS).map(([key, value]) => (
            <option key={key} value={value}>{key.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Client</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">AY</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Form</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Regime</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Tax/Refund</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Assigned</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFilings.map((filing) => (
                <tr key={filing.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-3 px-4">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{filing.clientName}</p>
                    <p className="text-xs text-slate-500">{filing.pan}</p>
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">{filing.ay}</td>
                  <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">{filing.itrForm}</td>
                  <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">{filing.regime}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[filing.status]}`}>
                      {filing.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-sm font-medium ${filing.taxPayable >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {filing.taxPayable >= 0 ? '' : '(Refund) '}Rs. {new Intl.NumberFormat('en-IN').format(Math.abs(filing.taxPayable))}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">{filing.assignedTo}</td>
                  <td className="py-3 px-4">
                    <button className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-blue-600">
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
