import { Bell, Moon, Sun, LogOut, User } from 'lucide-react'
import useThemeStore from '../../store/themeStore'
import useAuthStore from '../../store/authStore'
import useFilingStore from '../../store/filingStore'
import { FILING_MODES } from '../../config/constants'

export default function Header() {
  const { darkMode, toggleDarkMode } = useThemeStore()
  const { profile, logout } = useAuthStore()
  const { filingMode, setFilingMode } = useFilingStore()

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-6">
      {/* Filing Mode Toggle */}
      <div className="flex items-center gap-4">
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
          <button
            onClick={() => setFilingMode(FILING_MODES.STANDARD)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              filingMode === FILING_MODES.STANDARD
                ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
            }`}
          >
            Standard Mode
          </button>
          <button
            onClick={() => setFilingMode(FILING_MODES.AI_ASSISTED)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1 ${
              filingMode === FILING_MODES.AI_ASSISTED
                ? 'bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
            }`}
          >
            <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
            AI Assisted
          </button>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Profile */}
        <div className="flex items-center gap-2 pl-3 border-l border-slate-200 dark:border-slate-700">
          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
            <User size={16} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {profile?.full_name || 'User'}
            </p>
          </div>
          <button
            onClick={logout}
            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600"
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  )
}
