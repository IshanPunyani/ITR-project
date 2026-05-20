import { useState } from 'react'
import {
  CheckSquare,
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  User,
  Send,
} from 'lucide-react'
import { REVIEW_STATUS } from '../config/constants'

function ReviewCard({ review }) {
  const statusConfig = {
    [REVIEW_STATUS.PENDING]: { icon: Clock, color: 'text-slate-500', bg: 'bg-slate-100 dark:bg-slate-800', label: 'Pending' },
    [REVIEW_STATUS.IN_REVIEW]: { icon: Clock, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30', label: 'In Review' },
    [REVIEW_STATUS.CHANGES_REQUESTED]: { icon: MessageSquare, color: 'text-orange-600', bg: 'bg-orange-100 dark:bg-orange-900/30', label: 'Changes Requested' },
    [REVIEW_STATUS.APPROVED]: { icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30', label: 'Approved' },
    [REVIEW_STATUS.REJECTED]: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30', label: 'Rejected' },
  }

  const config = statusConfig[review.status]
  const Icon = config.icon

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{review.clientName}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{review.pan} | {review.ay} | {review.itrForm}</p>
        </div>
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.color}`}>
          <Icon size={12} />
          {config.label}
        </span>
      </div>

      {/* Workflow Progress */}
      <div className="flex items-center gap-1 my-4">
        {review.workflow.map((step, idx) => (
          <div key={idx} className="flex items-center gap-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
              step.completed
                ? 'bg-green-100 dark:bg-green-900/30 text-green-600'
                : step.current
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 ring-2 ring-blue-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}>
              {step.completed ? <CheckCircle2 size={12} /> : idx + 1}
            </div>
            {idx < review.workflow.length - 1 && (
              <div className={`w-8 h-0.5 ${step.completed ? 'bg-green-300' : 'bg-slate-200 dark:bg-slate-700'}`} />
            )}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Prepared → Reviewed → Approved → Filed</span>
      </div>

      {/* Assigned */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
            <User size={12} className="text-blue-600" />
          </div>
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {review.currentReviewer}
          </span>
        </div>
        <span className="text-xs text-slate-400">{review.lastUpdated}</span>
      </div>

      {/* Comments */}
      {review.comments > 0 && (
        <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
          <MessageSquare size={12} />
          {review.comments} comment{review.comments > 1 ? 's' : ''}
        </div>
      )}
    </div>
  )
}

export default function Review() {
  const [activeTab, setActiveTab] = useState('pending')
  const [comment, setComment] = useState('')

  const reviews = [
    {
      id: 1,
      clientName: 'Rajesh Kumar',
      pan: 'ABCPK1234A',
      ay: 'AY 2026-27',
      itrForm: 'ITR-1',
      status: REVIEW_STATUS.IN_REVIEW,
      currentReviewer: 'CA Priya Sharma',
      lastUpdated: '2 hours ago',
      comments: 3,
      workflow: [
        { step: 'Prepared', completed: true },
        { step: 'Reviewed', current: true },
        { step: 'Approved' },
        { step: 'Filed' },
      ],
    },
    {
      id: 2,
      clientName: 'Meera Enterprises',
      pan: 'AABCM5678B',
      ay: 'AY 2026-27',
      itrForm: 'ITR-3',
      status: REVIEW_STATUS.CHANGES_REQUESTED,
      currentReviewer: 'CA Amit Kapoor',
      lastUpdated: '5 hours ago',
      comments: 5,
      workflow: [
        { step: 'Prepared', completed: true },
        { step: 'Reviewed', current: true },
        { step: 'Approved' },
        { step: 'Filed' },
      ],
    },
    {
      id: 3,
      clientName: 'Suresh Patel',
      pan: 'ADFPP9012C',
      ay: 'AY 2026-27',
      itrForm: 'ITR-2',
      status: REVIEW_STATUS.APPROVED,
      currentReviewer: 'Partner - Rakesh G.',
      lastUpdated: '1 day ago',
      comments: 2,
      workflow: [
        { step: 'Prepared', completed: true },
        { step: 'Reviewed', completed: true },
        { step: 'Approved', completed: true },
        { step: 'Filed' },
      ],
    },
    {
      id: 4,
      clientName: 'Anita Sharma',
      pan: 'BKAPS7890E',
      ay: 'AY 2026-27',
      itrForm: 'ITR-1',
      status: REVIEW_STATUS.PENDING,
      currentReviewer: 'Unassigned',
      lastUpdated: '3 days ago',
      comments: 0,
      workflow: [
        { step: 'Prepared', completed: true },
        { step: 'Reviewed' },
        { step: 'Approved' },
        { step: 'Filed' },
      ],
    },
  ]

  const filteredReviews = activeTab === 'all' ? reviews : reviews.filter(r => {
    if (activeTab === 'pending') return [REVIEW_STATUS.PENDING, REVIEW_STATUS.IN_REVIEW].includes(r.status)
    if (activeTab === 'changes') return r.status === REVIEW_STATUS.CHANGES_REQUESTED
    if (activeTab === 'approved') return r.status === REVIEW_STATUS.APPROVED
    return true
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Review & Approval</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Manage filing workflow: Associate → Senior → Partner → Final
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { key: 'pending', label: 'Pending Review' },
          { key: 'changes', label: 'Changes Requested' },
          { key: 'approved', label: 'Approved' },
          { key: 'all', label: 'All' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Review Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredReviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>

      {filteredReviews.length === 0 && (
        <div className="text-center py-12">
          <CheckSquare size={48} className="text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No items in this category</p>
        </div>
      )}
    </div>
  )
}
