import { useState, useEffect } from 'react'
import {
  FileText,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  Users,
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
  Bot,
} from 'lucide-react'
import useAuthStore from '../store/authStore'
import useFilingStore from '../store/filingStore'
import { FILING_STATUS, FILING_MODES } from '../config/constants'

// Dashboard stat card component
function StatCard({ title, value, icon: Icon, trend, trendUp, color }) {
  const colorMap = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{value}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              {trendUp ? (
                <ArrowUpRight size={14} className="text-green-600" />
              ) : (
                <ArrowDownRight size={14} className="text-red-600" />
              )}
              <span className={`text-xs font-medium ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
                {trend}
              </span>
              <span className="text-xs text-slate-400">vs last month</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${colorMap[color]}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  )
}

// Recent filing row component
function FilingRow({ filing }) {
  const statusColors = {
    [FILING_STATUS.DRAFT]: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    [FILING_STATUS.IN_PROGRESS]: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    [FILING_STATUS.UNDER_REVIEW]: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    [FILING_STATUS.APPROVED]: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    [FILING_STATUS.FILED]: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    [FILING_STATUS.REJECTED]: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  }

  return (
    <tr className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
      <td className="py-3 px-4">
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-white">{filing.clientName}</p>
          <p className="text-xs text-slate-500">{filing.pan}</p>
        </div>
      </td>
      <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">{filing.ay}</td>
      <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">{filing.itrForm}</td>
      <td className="py-3 px-4">
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[filing.status]}`}>
          {filing.status.replace('_', ' ')}
        </span>
      </td>
      <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">{filing.assignedTo}</td>
      <td className="py-3 px-4 text-sm text-slate-500">{filing.updatedAt}</td>
    </tr>
  )
}

// Activity log item
function ActivityItem({ activity }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${activity.color}`}>
        <activity.icon size={14} />
      </div>
      <div>
        <p className="text-sm text-slate-700 dark:text-slate-300">{activity.message}</p>
        <p className="text-xs text-slate-400 mt-0.5">{activity.time}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { profile } = useAuthStore()
  const { filingMode } = useFilingStore()

  // Mock data for demonstration
  const stats = [
    { title: 'Total Filings', value: '142', icon: FileText, trend: '+12%', trendUp: true, color: 'blue' },
    { title: 'Pending Review', value: '23', icon: Clock, trend: '-5%', trendUp: false, color: 'orange' },
    { title: 'Documents Uploaded', value: '487', icon: Upload, color: 'purple' },
    { title: 'Active Clients', value: '68', icon: Users, trend: '+8%', trendUp: true, color: 'green' },
  ]

  const recentFilings = [
    { clientName: 'Rajesh Kumar', pan: 'ABCPK1234A', ay: 'AY 2026-27', itrForm: 'ITR-1', status: FILING_STATUS.IN_PROGRESS, assignedTo: 'Priya S.', updatedAt: '2 hrs ago' },
    { clientName: 'Meera Enterprises', pan: 'AABCM5678B', ay: 'AY 2026-27', itrForm: 'ITR-3', status: FILING_STATUS.UNDER_REVIEW, assignedTo: 'Amit K.', updatedAt: '5 hrs ago' },
    { clientName: 'Suresh Patel', pan: 'ADFPP9012C', ay: 'AY 2026-27', itrForm: 'ITR-2', status: FILING_STATUS.APPROVED, assignedTo: 'Neha R.', updatedAt: '1 day ago' },
    { clientName: 'Tech Solutions Ltd', pan: 'AABCT3456D', ay: 'AY 2026-27', itrForm: 'ITR-6', status: FILING_STATUS.DRAFT, assignedTo: 'Rahul M.', updatedAt: '2 days ago' },
    { clientName: 'Anita Sharma', pan: 'BKAPS7890E', ay: 'AY 2026-27', itrForm: 'ITR-1', status: FILING_STATUS.FILED, assignedTo: 'Priya S.', updatedAt: '3 days ago' },
  ]

  const recentActivities = [
    { icon: Upload, message: 'Form 16 uploaded for Rajesh Kumar', time: '10 minutes ago', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' },
    { icon: CheckCircle2, message: 'Filing approved for Anita Sharma', time: '2 hours ago', color: 'bg-green-100 dark:bg-green-900/30 text-green-600' },
    { icon: AlertTriangle, message: 'AIS mismatch detected for Meera Enterprises', time: '5 hours ago', color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600' },
    { icon: FileText, message: 'New filing created for Tech Solutions Ltd', time: '1 day ago', color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Welcome back, {profile?.full_name?.split(' ')[0] || 'User'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Here's your filing overview for today
          </p>
        </div>
        {filingMode === FILING_MODES.AI_ASSISTED && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
            <Bot size={16} className="text-purple-600" />
            <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
              AI Mode Active
            </span>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Filings Table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Recent Filings
              </h2>
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                View All
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Client</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">AY</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Form</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Status</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Assigned</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">Updated</th>
                </tr>
              </thead>
              <tbody>
                {recentFilings.map((filing, idx) => (
                  <FilingRow key={idx} filing={filing} />
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity & Alerts */}
        <div className="space-y-6">
          {/* Activity Log */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Recent Activity
            </h2>
            <div>
              {recentActivities.map((activity, idx) => (
                <ActivityItem key={idx} activity={activity} />
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Quick Actions
            </h2>
            <div className="space-y-2">
              <button className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                <FileText size={18} className="text-blue-600" />
                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">New Filing</span>
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg transition-colors">
                <Upload size={18} className="text-purple-600" />
                <span className="text-sm font-medium text-purple-700 dark:text-purple-300">Upload Documents</span>
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors">
                <TrendingUp size={18} className="text-green-600" />
                <span className="text-sm font-medium text-green-700 dark:text-green-300">Run Computation</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
