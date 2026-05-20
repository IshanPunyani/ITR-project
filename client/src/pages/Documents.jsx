import { useState, useCallback } from 'react'
import {
  Upload,
  FileText,
  Trash2,
  Eye,
  Download,
  Search,
  Filter,
  FolderOpen,
  CheckCircle2,
  Clock,
  AlertCircle,
  Bot,
} from 'lucide-react'
import useFilingStore from '../store/filingStore'
import { DOCUMENT_TYPES, FILING_MODES } from '../config/constants'
import toast from 'react-hot-toast'

function DocumentCard({ doc, onView, onDelete }) {
  const statusIcons = {
    processed: <CheckCircle2 size={14} className="text-green-600" />,
    processing: <Clock size={14} className="text-orange-500" />,
    failed: <AlertCircle size={14} className="text-red-500" />,
    pending: <Clock size={14} className="text-slate-400" />,
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:shadow-md transition-shadow group">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center shrink-0">
            <FileText size={20} className="text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white truncate max-w-[200px]">
              {doc.name}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">{doc.type.replace('_', ' ')}</p>
            <div className="flex items-center gap-2 mt-1">
              {statusIcons[doc.status]}
              <span className="text-xs text-slate-500 capitalize">{doc.status}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onView(doc)}
            className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-blue-600"
          >
            <Eye size={14} />
          </button>
          <button
            onClick={() => onDelete(doc)}
            className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-red-600"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span>{doc.size}</span>
        <span>{doc.uploadedAt}</span>
      </div>
      {doc.aiExtracted && (
        <div className="mt-2 flex items-center gap-1 px-2 py-1 bg-purple-50 dark:bg-purple-900/20 rounded text-xs text-purple-600 dark:text-purple-400">
          <Bot size={12} />
          AI Extracted
        </div>
      )}
    </div>
  )
}

export default function Documents() {
  const { filingMode } = useFilingStore()
  const [dragActive, setDragActive] = useState(false)
  const [selectedType, setSelectedType] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Mock documents
  const [documents] = useState([
    { id: 1, name: 'Form_16_2025-26.pdf', type: DOCUMENT_TYPES.FORM_16, status: 'processed', size: '2.4 MB', uploadedAt: 'Today', aiExtracted: true },
    { id: 2, name: 'AIS_Statement.pdf', type: DOCUMENT_TYPES.AIS, status: 'processed', size: '1.8 MB', uploadedAt: 'Today', aiExtracted: true },
    { id: 3, name: '26AS_Annual.pdf', type: DOCUMENT_TYPES.FORM_26AS, status: 'processing', size: '3.1 MB', uploadedAt: 'Yesterday', aiExtracted: false },
    { id: 4, name: 'HDFC_Bank_Statement.pdf', type: DOCUMENT_TYPES.BANK_STATEMENT, status: 'processed', size: '5.2 MB', uploadedAt: '2 days ago', aiExtracted: true },
    { id: 5, name: 'Zerodha_CG_Report.pdf', type: DOCUMENT_TYPES.BROKER_STATEMENT, status: 'pending', size: '1.1 MB', uploadedAt: '3 days ago', aiExtracted: false },
    { id: 6, name: 'Home_Loan_Certificate.pdf', type: DOCUMENT_TYPES.HOME_LOAN_CERT, status: 'processed', size: '0.8 MB', uploadedAt: '5 days ago', aiExtracted: false },
  ])

  const handleDrag = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      handleUpload(files)
    }
  }, [])

  const handleUpload = (files) => {
    toast.success(`${files.length} file(s) queued for upload`)
  }

  const filteredDocs = documents.filter((doc) => {
    const matchesType = selectedType === 'all' || doc.type === selectedType
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesType && matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Documents</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Upload and manage tax documents
          </p>
        </div>
        <div className="flex items-center gap-2">
          {filingMode === FILING_MODES.AI_ASSISTED && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
              <Bot size={14} className="text-purple-600" />
              <span className="text-xs font-medium text-purple-700 dark:text-purple-300">
                Auto-extraction enabled
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Upload Zone */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          dragActive
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10'
            : 'border-slate-300 dark:border-slate-700 hover:border-blue-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center">
          <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mb-4">
            <Upload size={24} className="text-blue-600" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 dark:text-white">
            Drop files here or click to upload
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Supports PDF, JPG, PNG, XLSX (Max 25MB per file)
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs text-slate-600 dark:text-slate-400">
              Form 16
            </span>
            <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs text-slate-600 dark:text-slate-400">
              AIS
            </span>
            <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs text-slate-600 dark:text-slate-400">
              26AS
            </span>
            <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs text-slate-600 dark:text-slate-400">
              Bank Statements
            </span>
            <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs text-slate-600 dark:text-slate-400">
              Capital Gains
            </span>
          </div>
          <label className="mt-4 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg cursor-pointer transition-colors">
            Browse Files
            <input
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,.xlsx,.csv"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
          </label>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Types</option>
          {Object.entries(DOCUMENT_TYPES).map(([key, value]) => (
            <option key={key} value={value}>
              {key.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      {/* Document Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map((doc) => (
          <DocumentCard
            key={doc.id}
            doc={doc}
            onView={(d) => toast.success(`Viewing ${d.name}`)}
            onDelete={(d) => toast.success(`Deleted ${d.name}`)}
          />
        ))}
      </div>

      {filteredDocs.length === 0 && (
        <div className="text-center py-12">
          <FolderOpen size={48} className="text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No documents found</p>
        </div>
      )}
    </div>
  )
}
