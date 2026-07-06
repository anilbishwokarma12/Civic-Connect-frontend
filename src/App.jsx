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
import CitizenComplaintDetail from './pages/citizen/ComplaintDetail'
import CitizenProfile from './pages/citizen/Profile'
import VerifyComplaint from './pages/citizen/VerifyComplaint'  // ← ADD THIS
import AdminDashboard from './pages/admin/Dashboard'
import ComplaintsManagement from './pages/admin/ComplaintsManagement'
import AdminComplaintDetail from './pages/admin/ComplaintDetail'
import WorkerManagement from './pages/admin/WorkerManagement'
import WorkerDetail from './pages/admin/WorkerDetail'
import Analytics from './pages/admin/Analytics'
import AIMonitor from './pages/admin/AIMonitor'
import Notifications from './pages/admin/Notifications'
import AssistanceManagement from './pages/admin/AssistanceManagement'  // ← ADD THIS
import CitizenManagement from './pages/admin/citizens/CitizenManagement'
import CitizenDetail from './pages/admin/citizens/CitizenDetail'
import CitizenVerification from './pages/admin/citizens/CitizenVerification'
import NewRegistrations from './pages/admin/citizens/NewRegistrations'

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
        <Route path="/complaints/:id" element={<Guard role="citizen"><CitizenComplaintDetail /></Guard>} />
        {/* ── CITIZEN VERIFICATION ROUTE ── */}
        <Route path="/verify-complaint/:id" element={<Guard role="citizen"><VerifyComplaint /></Guard>} />

        {/* Admin only */}
        <Route path="/admin" element={<Guard role="admin"><AdminDashboard /></Guard>} />
        <Route path="/admin/complaints" element={<Guard role="admin"><ComplaintsManagement /></Guard>} />
        <Route path="/admin/complaints/:id" element={<Guard role="admin"><AdminComplaintDetail /></Guard>} />
        <Route path="/admin/workers" element={<Guard role="admin"><WorkerManagement /></Guard>} />
        <Route path="/admin/workers/:id" element={<Guard role="admin"><WorkerDetail /></Guard>} />
        <Route path="/admin/analytics" element={<Guard role="admin"><Analytics /></Guard>} />
        <Route path="/admin/ai-monitor" element={<Guard role="admin"><AIMonitor /></Guard>} />
        <Route path="/admin/notifications" element={<Guard role="admin"><Notifications /></Guard>} />
        {/* ── ASSISTANCE MANAGEMENT ROUTE ── */}
        <Route path="/admin/assistance" element={<Guard role="admin"><AssistanceManagement /></Guard>} />
        
        {/* ── CITIZEN MODULE ROUTES ── */}
        <Route path="/admin/citizens" element={<Guard role="admin"><CitizenManagement /></Guard>} />
        <Route path="/admin/citizens/:id" element={<Guard role="admin"><CitizenDetail /></Guard>} />
        <Route path="/admin/citizens/verify/:id" element={<Guard role="admin"><CitizenVerification /></Guard>} />
        <Route path="/admin/citizens/new-registrations" element={<Guard role="admin"><NewRegistrations /></Guard>} />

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