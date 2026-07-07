import { Routes, Route, Navigate } from 'react-router-dom'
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
import VerifyComplaint from './pages/citizen/VerifyComplaint'
import AdminDashboard from './pages/admin/Dashboard'
import ComplaintsManagement from './pages/admin/ComplaintsManagement'
import AdminComplaintDetail from './pages/admin/ComplaintDetail'
import WorkerManagement from './pages/admin/WorkerManagement'
import WorkerDetail from './pages/admin/WorkerDetail'
import Analytics from './pages/admin/Analytics'
import AIMonitor from './pages/admin/AIMonitor'
import Notifications from './pages/admin/Notifications'
import AssistanceManagement from './pages/admin/AssistanceManagement'
import CitizenManagement from './pages/admin/citizens/CitizenManagement'
import CitizenDetail from './pages/admin/citizens/CitizenDetail'
import CitizenVerification from './pages/admin/citizens/CitizenVerification'
import NewRegistrations from './pages/admin/citizens/NewRegistrations'

import WorkerDashboard from './pages/worker/Dashboard'
import TaskDetail from './pages/worker/TaskDetail'
import TaskHistory from './pages/worker/TaskHistory'
import ChatBot from './components/common/ChatBot'

// ── ROLE-BASED REDIRECT ──
// ✅ FIXED: Normalize role to lowercase for case-insensitive comparison
function RoleRedirect() {
  const { user, isAuthenticated } = useSelector(s => s.auth)
  
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }
  
  // ✅ Convert role to lowercase for case-insensitive comparison
  const role = (user.role || '').toString().toLowerCase()
  
  if (role === 'admin') {
    return <Navigate to="/admin" replace />
  }
  if (role === 'worker') {
    return <Navigate to="/worker" replace />
  }
  // Default to citizen dashboard
  return <Navigate to="/dashboard" replace />
}

// ── AUTH GUARD ──
// ✅ FIXED: Normalize role to lowercase for case-insensitive comparison
function Guard({ children, role }) {
  const { isAuthenticated, user } = useSelector(s => s.auth)
  
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }
  
  // ✅ Convert both roles to lowercase for case-insensitive comparison
  const userRole = (user.role || '').toString().toLowerCase()
  const requiredRole = (role || '').toString().toLowerCase()
  
  // If role is specified, check if user has that role
  if (requiredRole && userRole !== requiredRole) {
    return <RoleRedirect />
  }
  
  return children
}

// ── APP ──
export default function App() {
  const { isAuthenticated, user } = useSelector(s => s.auth)

  return (
    <>
      <Routes>
        {/* ── Public Routes ── */}
        <Route path="/" element={<Landing />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* ── Auth Routes — redirect if already logged in ── */}
        <Route 
          path="/login" 
          element={
            isAuthenticated && user ? <RoleRedirect /> : <Login />
          } 
        />
        <Route 
          path="/register" 
          element={
            isAuthenticated && user ? <RoleRedirect /> : <Register />
          } 
        />

        {/* ── Citizen Routes ── */}
        <Route 
          path="/dashboard" 
          element={
            <Guard role="citizen">
              <CitizenDashboard />
            </Guard>
          } 
        />
        <Route 
          path="/submit-complaint" 
          element={
            <Guard role="citizen">
              <SubmitComplaint />
            </Guard>
          } 
        />
        <Route 
          path="/my-complaints" 
          element={
            <Guard role="citizen">
              <MyComplaints />
            </Guard>
          } 
        />
        <Route 
          path="/complaints/:id" 
          element={
            <Guard role="citizen">
              <CitizenComplaintDetail />
            </Guard>
          } 
        />
        <Route 
          path="/verify-complaint/:id" 
          element={
            <Guard role="citizen">
              <VerifyComplaint />
            </Guard>
          } 
        />

        {/* ── Admin Routes ── */}
        <Route 
          path="/admin" 
          element={
            <Guard role="admin">
              <AdminDashboard />
            </Guard>
          } 
        />
        <Route 
          path="/admin/complaints" 
          element={
            <Guard role="admin">
              <ComplaintsManagement />
            </Guard>
          } 
        />
        <Route 
          path="/admin/complaints/:id" 
          element={
            <Guard role="admin">
              <AdminComplaintDetail />
            </Guard>
          } 
        />
        <Route 
          path="/admin/workers" 
          element={
            <Guard role="admin">
              <WorkerManagement />
            </Guard>
          } 
        />
        <Route 
          path="/admin/workers/:id" 
          element={
            <Guard role="admin">
              <WorkerDetail />
            </Guard>
          } 
        />
        <Route 
          path="/admin/analytics" 
          element={
            <Guard role="admin">
              <Analytics />
            </Guard>
          } 
        />
        <Route 
          path="/admin/ai-monitor" 
          element={
            <Guard role="admin">
              <AIMonitor />
            </Guard>
          } 
        />
        <Route 
          path="/admin/notifications" 
          element={
            <Guard role="admin">
              <Notifications />
            </Guard>
          } 
        />
        <Route 
          path="/admin/assistance" 
          element={
            <Guard role="admin">
              <AssistanceManagement />
            </Guard>
          } 
        />
        <Route 
          path="/admin/citizens" 
          element={
            <Guard role="admin">
              <CitizenManagement />
            </Guard>
          } 
        />
        <Route 
          path="/admin/citizens/:id" 
          element={
            <Guard role="admin">
              <CitizenDetail />
            </Guard>
          } 
        />
        <Route 
          path="/admin/citizens/verify/:id" 
          element={
            <Guard role="admin">
              <CitizenVerification />
            </Guard>
          } 
        />
        <Route 
          path="/admin/citizens/new-registrations" 
          element={
            <Guard role="admin">
              <NewRegistrations />
            </Guard>
          } 
        />

        {/* ── Worker Routes ── */}
        <Route 
          path="/worker" 
          element={
            <Guard role="worker">
              <WorkerDashboard />
            </Guard>
          } 
        />
        <Route 
          path="/worker/tasks/:id" 
          element={
            <Guard role="worker">
              <TaskDetail />
            </Guard>
          } 
        />
        <Route 
          path="/worker/history" 
          element={
            <Guard role="worker">
              <TaskHistory />
            </Guard>
          } 
        />

        {/* ── Shared Routes ── */}
        <Route 
          path="/profile" 
          element={
            <Guard>
              <CitizenProfile />
            </Guard>
          } 
        />

        {/* ── Catch All ── */}
        <Route path="*" element={<RoleRedirect />} />
      </Routes>

      {/* ── ChatBot ── */}
      {isAuthenticated && user && <ChatBot />}
    </>
  )
}