import { Routes, Route, Navigate } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import LoginPage from '@/pages/auth/LoginPage'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import ChatbotPage from '@/pages/chatbot/ChatbotPage'
import KnowledgeBasePage from '@/pages/knowledge/KnowledgeBasePage'
import TutoringListPage from '@/pages/tutoring/TutoringListPage'
import TutoringCreatePage from '@/pages/tutoring/TutoringCreatePage'
import TutoringDetailPage from '@/pages/tutoring/TutoringDetailPage'
import CalendarPage from '@/pages/tutoring/CalendarPage'
import MaterialsPage from '@/pages/tutoring/MaterialsPage'
import AvailabilityPage from '@/pages/tutoring/AvailabilityPage'
import ReportsPage from '@/pages/reports/ReportsPage'
import UsersPage from '@/pages/users/UsersPage'
import AdminPage from '@/pages/admin/AdminPage'
import ProfilePage from '@/pages/profile/ProfilePage'
import { useAuth } from '@/hooks/useAuth'

function HomePage() {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/chatbot" element={<ChatbotPage />} />
        <Route path="/knowledge" element={<KnowledgeBasePage />} />
        <Route path="/tutoring" element={<TutoringListPage />} />
        <Route path="/tutoring/new" element={<TutoringCreatePage />} />
        <Route path="/tutoring/:id" element={<TutoringDetailPage />} />
        <Route path="/tutoring/calendar" element={<CalendarPage />} />
        <Route path="/materials" element={<MaterialsPage />} />
        <Route path="/availability" element={<AvailabilityPage />} />
        <Route
          path="/reports"
          element={
            <ProtectedRoute roles={['admin', 'teacher']}>
              <ReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute roles={['admin']}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
