import { useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

import Landing from './pages/Landing'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import CitizenDashboard from './pages/citizen/Dashboard'
import SubmitComplaint from './pages/citizen/SubmitComplaint'
import MyComplaints from './pages/citizen/MyComplaints'
import ComplaintDetail from './pages/citizen/ComplaintDetail'
import CitizenProfile from './pages/citizen/Profile'
import AdminDashboard from './pages/admin/Dashboard'
import ComplaintsManagement from './pages/admin/ComplaintsManagement'
import WorkerManagement from './pages/admin/WorkerManagement'
import Analytics from './pages/admin/Analytics'
import AIMonitor from './pages/admin/AIMonitor'
import WorkerDashboard from './pages/worker/Dashboard'
import TaskDetail from './pages/worker/TaskDetail'
import TaskHistory from './pages/worker/TaskHistory'
import ChatBot from './components/common/ChatBot'

// Role-based redirect component
function RoleRedirect() {
  const { user, isAuthenticated } = useSelector(s => s.auth)
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  if (user.role === 'worker') return <Navigate to="/worker" replace />
  return <Navigate to="/dashboard" replace />
}

// Auth guard
function Guard({ children, role }) {
  const { isAuthenticated, user } = useSelector(s => s.auth)
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <RoleRedirect />
  return children
}

export default function App() {
  const { isAuthenticated, user } = useSelector(s => s.auth)

  return (
    <>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Auth — redirect away if logged in */}
        <Route path="/login" element={
          isAuthenticated && user ? <RoleRedirect /> : <Login />
        } />
        <Route path="/register" element={
          isAuthenticated && user ? <RoleRedirect /> : <Register />
        } />

        {/* Citizen only */}
        <Route path="/dashboard" element={<Guard role="citizen"><CitizenDashboard /></Guard>} />
        <Route path="/submit-complaint" element={<Guard role="citizen"><SubmitComplaint /></Guard>} />
        <Route path="/my-complaints" element={<Guard role="citizen"><MyComplaints /></Guard>} />
        <Route path="/complaints/:id" element={<Guard role="citizen"><ComplaintDetail /></Guard>} />

        {/* Admin only */}
        <Route path="/admin" element={<Guard role="admin"><AdminDashboard /></Guard>} />
        <Route path="/admin/complaints" element={<Guard role="admin"><ComplaintsManagement /></Guard>} />
        <Route path="/admin/workers" element={<Guard role="admin"><WorkerManagement /></Guard>} />
        <Route path="/admin/analytics" element={<Guard role="admin"><Analytics /></Guard>} />
        <Route path="/admin/ai-monitor" element={<Guard role="admin"><AIMonitor /></Guard>} />

        {/* Worker only */}
        <Route path="/worker" element={<Guard role="worker"><WorkerDashboard /></Guard>} />
        <Route path="/worker/tasks/:id" element={<Guard role="worker"><TaskDetail /></Guard>} />
        <Route path="/worker/history" element={<Guard role="worker"><TaskHistory /></Guard>} />

        {/* Shared */}
        <Route path="/profile" element={<Guard><CitizenProfile /></Guard>} />

        {/* Catch all */}
        <Route path="*" element={<RoleRedirect />} />
      </Routes>

      {isAuthenticated && user && <ChatBot />}
    </>
  )
}