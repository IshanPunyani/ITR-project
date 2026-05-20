import { useState } from 'react'
import { Users, Plus, Search, Phone, Mail, FileText } from 'lucide-react'

export default function Clients() {
  const [searchQuery, setSearchQuery] = useState('')

  const clients = [
    { id: 1, name: 'Rajesh Kumar', pan: 'ABCPK1234A', email: 'rajesh@email.com', phone: '9876543210', filings: 3, status: 'active' },
    { id: 2, name: 'Meera Enterprises', pan: 'AABCM5678B', email: 'meera@enterprise.com', phone: '9876543211', filings: 5, status: 'active' },
    { id: 3, name: 'Suresh Patel', pan: 'ADFPP9012C', email: 'suresh@email.com', phone: '9876543212', filings: 2, status: 'active' },
    { id: 4, name: 'Tech Solutions Ltd', pan: 'AABCT3456D', email: 'info@techsolutions.in', phone: '9876543213', filings: 4, status: 'active' },
    { id: 5, name: 'Anita Sharma', pan: 'BKAPS7890E', email: 'anita@email.com', phone: '9876543214', filings: 2, status: 'inactive' },
    { id: 6, name: 'Kapoor & Sons HUF', pan: 'AAAHK2345F', email: 'kapoor@huf.com', phone: '9876543215', filings: 6, status: 'active' },
  ]

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.pan.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Clients</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your client database</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg">
          <Plus size={16} />
          Add Client
        </button>
      </div>

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search clients by name or PAN..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((client) => (
          <div key={client.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-semibold text-sm">{client.name.charAt(0)}</span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{client.name}</h3>
                  <p className="text-xs text-slate-500">{client.pan}</p>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                client.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
              }`}>
                {client.status}
              </span>
            </div>
            <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <Mail size={14} />
                <span>{client.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} />
                <span>{client.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText size={14} />
                <span>{client.filings} filings</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
