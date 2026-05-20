import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  FileText,
  Upload,
  Calculator,
  AlertTriangle,
  GitCompare,
  Bot,
  CheckSquare,
  Download,
  Users,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import useThemeStore from '../../store/themeStore'
import useAuthStore from '../../store/authStore'
import { ROLES } from '../../config/constants'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: 'all' },
  { name: 'Filings', href: '/filings', icon: FileText, roles: 'all' },
  { name: 'Documents', href: '/documents', icon: Upload, roles: 'all' },
  { name: 'Computation', href: '/computation', icon: Calculator, roles: [ROLES.ADMIN, ROLES.CA_PARTNER, ROLES.TAX_ASSOCIATE] },
  { name: 'Validation', href: '/validation', icon: AlertTriangle, roles: [ROLES.ADMIN, ROLES.CA_PARTNER, ROLES.TAX_ASSOCIATE] },
  { name: 'Reconciliation', href: '/reconciliation', icon: GitCompare, roles: [ROLES.ADMIN, ROLES.CA_PARTNER, ROLES.TAX_ASSOCIATE] },
  { name: 'AI Assistant', href: '/ai-assistant', icon: Bot, roles: [ROLES.ADMIN, ROLES.CA_PARTNER, ROLES.TAX_ASSOCIATE] },
  { name: 'Review', href: '/review', icon: CheckSquare, roles: [ROLES.ADMIN, ROLES.CA_PARTNER] },
  { name: 'Generate JSON', href: '/generate', icon: Download, roles: [ROLES.ADMIN, ROLES.CA_PARTNER] },
  { name: 'Clients', href: '/clients', icon: Users, roles: [ROLES.ADMIN, ROLES.CA_PARTNER, ROLES.TAX_ASSOCIATE] },
  { name: 'Admin', href: '/admin', icon: Shield, roles: [ROLES.ADMIN] },
  { name: 'Settings', href: '/settings', icon: Settings, roles: 'all' },
]

export default function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useThemeStore()
  const { profile } = useAuthStore()
  const userRole = profile?.role || ROLES.CLIENT

  const filteredNav = navigation.filter(
    (item) => item.roles === 'all' || item.roles.includes(userRole)
  )

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 transition-all duration-300 z-40 ${
        sidebarOpen ? 'w-64' : 'w-16'
      }`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-700">
        {sidebarOpen && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">ITR</span>
            </div>
            <span className="font-semibold text-slate-900 dark:text-white text-sm">
              TaxPro Filing
            </span>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
        >
          {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="mt-4 px-2 space-y-1">
        {filteredNav.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`
            }
          >
            <item.icon size={20} />
            {sidebarOpen && <span>{item.name}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Filing Mode Indicator */}
      {sidebarOpen && (
        <div className="absolute bottom-4 left-4 right-4">
          <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <p className="text-xs text-slate-500 dark:text-slate-400">Logged in as</p>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
              {profile?.full_name || 'User'}
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-400 capitalize">
              {userRole.replace('_', ' ')}
            </p>
          </div>
        </div>
      )}
    </aside>
  )
}
