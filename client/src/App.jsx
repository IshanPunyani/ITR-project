import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import useAuthStore from './store/authStore'
import useThemeStore from './store/themeStore'
import AppLayout from './components/layout/AppLayout'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import Dashboard from './pages/Dashboard'
import Filings from './pages/Filings'
import Documents from './pages/Documents'
import Computation from './pages/Computation'
import Validation from './pages/Validation'
import Reconciliation from './pages/Reconciliation'
import AIAssistant from './pages/AIAssistant'
import Review from './pages/Review'
import GenerateJSON from './pages/GenerateJSON'
import Clients from './pages/Clients'
import Settings from './pages/Settings'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuthStore()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500">Loading...</p>
        </div>
      </div>
    )
  }

  // For demo purposes, allow access without auth
  // In production, uncomment: if (!user) return <Navigate to="/login" />
  return children
}

export default function App() {
  const { initialize } = useAuthStore()
  const { darkMode } = useThemeStore()

  useEffect(() => {
    initialize()
    if (darkMode) {
      document.documentElement.classList.add('dark')
    }
  }, [])

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'text-sm',
          duration: 3000,
        }}
      />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="filings" element={<Filings />} />
          <Route path="documents" element={<Documents />} />
          <Route path="computation" element={<Computation />} />
          <Route path="validation" element={<Validation />} />
          <Route path="reconciliation" element={<Reconciliation />} />
          <Route path="ai-assistant" element={<AIAssistant />} />
          <Route path="review" element={<Review />} />
          <Route path="generate" element={<GenerateJSON />} />
          <Route path="clients" element={<Clients />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
