import { useState } from 'react'
import { Settings as SettingsIcon, User, Shield, Bell, Palette } from 'lucide-react'
import useThemeStore from '../store/themeStore'

export default function Settings() {
  const { darkMode, toggleDarkMode } = useThemeStore()
  const [notifications, setNotifications] = useState({
    email: true,
    filing: true,
    review: true,
    mismatch: true,
  })

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your account preferences</p>
      </div>

      {/* Appearance */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Palette size={20} className="text-blue-600" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Appearance</h2>
        </div>
        <div className="flex items-center justify-between py-3">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Dark Mode</p>
            <p className="text-xs text-slate-500">Toggle dark/light theme</p>
          </div>
          <button
            onClick={toggleDarkMode}
            className={`relative w-11 h-6 rounded-full transition-colors ${darkMode ? 'bg-blue-600' : 'bg-slate-300'}`}
          >
            <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${darkMode ? 'translate-x-5' : ''}`} />
          </button>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Bell size={20} className="text-blue-600" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Notifications</h2>
        </div>
        <div className="space-y-4">
          {Object.entries(notifications).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between py-2">
              <p className="text-sm text-slate-700 dark:text-slate-300 capitalize">
                {key} notifications
              </p>
              <button
                onClick={() => setNotifications({ ...notifications, [key]: !value })}
                className={`relative w-11 h-6 rounded-full transition-colors ${value ? 'bg-blue-600' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${value ? 'translate-x-5' : ''}`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Security */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield size={20} className="text-blue-600" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Security</h2>
        </div>
        <div className="space-y-3">
          <button className="w-full text-left px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Change Password</p>
            <p className="text-xs text-slate-500">Update your account password</p>
          </button>
          <button className="w-full text-left px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Two-Factor Authentication</p>
            <p className="text-xs text-slate-500">Add an extra layer of security</p>
          </button>
          <button className="w-full text-left px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Active Sessions</p>
            <p className="text-xs text-slate-500">Manage your logged-in devices</p>
          </button>
        </div>
      </div>
    </div>
  )
}
