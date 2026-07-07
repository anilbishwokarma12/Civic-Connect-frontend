// src/pages/citizen/Dashboard.jsx
import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import {
  HiDocumentPlus, HiClipboardDocumentList, HiCheckCircle,
  HiClock, HiWrenchScrewdriver, HiArrowRight, HiMapPin,
  HiExclamationTriangle
} from 'react-icons/hi2'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import toast from 'react-hot-toast'

import { fetchDashboard, fetchMyComplaints, clearDashboardError } from '../../store/slices/dashboardSlice'

const MONTHLY_DATA = [
  { month: 'Aug', count: 3 }, { month: 'Sep', count: 7 },
  { month: 'Oct', count: 5 }, { month: 'Nov', count: 9 },
  { month: 'Dec', count: 4 }, { month: 'Jan', count: 2 }
]

const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  APPROVED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  REJECTED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  ASSIGNED: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  IN_PROGRESS: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  COMPLETED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
}

const STATUS_ICONS = {
  PENDING: '⏳', APPROVED: '✅', REJECTED: '❌',
  ASSIGNED: '👷', IN_PROGRESS: '🔧', COMPLETED: '🎉'
}

const CAT_ICONS = {
  roads: '🛣️', water: '💧', electricity: '⚡',
  sanitation: '🗑️', streetlights: '💡', drainage: '🌊',
  animals: '🐕', other: '📋'
}

export default function CitizenDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const dispatch = useDispatch()
  
  const { user } = useSelector(state => state.auth)
  const { dashboardData, complaints, loading, error } = useSelector(state => state.dashboard || {})

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    
    dispatch(fetchDashboard())
    dispatch(fetchMyComplaints({ page: 0, size: 10 }))
  }, [dispatch, user, navigate])

  useEffect(() => {
    if (error) {
      toast.error(error)
      dispatch(clearDashboardError())
    }
  }, [error, dispatch])

  const complaintList = Array.isArray(complaints) ? complaints : []

  const stats = [
    { 
      label: 'Total Complaints', 
      value: complaintList.length || 0, 
      icon: HiClipboardDocumentList, 
      color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' 
    },
    { 
      label: 'Pending Review', 
      value: complaintList.filter(c => c.status === 'PENDING').length || 0, 
      icon: HiClock, 
      color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30' 
    },
    { 
      label: 'In Progress', 
      value: complaintList.filter(c => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED').length || 0, 
      icon: HiWrenchScrewdriver, 
      color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30' 
    },
    { 
      label: 'Completed', 
      value: complaintList.filter(c => c.status === 'COMPLETED').length || 0, 
      icon: HiCheckCircle, 
      color: 'text-green-600 bg-green-100 dark:bg-green-900/30' 
    }
  ]

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening'

  if (loading && !complaints) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-500 dark:text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  const recentComplaints = complaintList.slice(0, 5)

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Citizen Dashboard" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* Welcome Banner - ✅ FIXED ROUTE */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-6 bg-gradient-to-r from-blue-600 to-cyan-500">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">
                  {greeting}, {user?.fullName || user?.name?.split(' ')[0] || 'Citizen'} 👋
                </h2>
                <p className="text-blue-100 text-sm">Welcome to your Citizen Dashboard</p>
              </div>
              {/* ✅ FIXED: /submit-complaint */}
              <Link to="/submit-complaint">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  className="bg-white text-blue-600 font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm shadow-lg">
                  <HiDocumentPlus size={18} /> New Complaint
                </motion.button>
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 flex flex-col gap-3">
                <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center`}>
                  <s.icon size={20} />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{s.value}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 lg:col-span-2">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">My Complaint Activity</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={MONTHLY_DATA} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {MONTHLY_DATA.map((_, i) => (
                      <Cell key={i} fill={i === MONTHLY_DATA.length - 1 ? '#2563eb' : '#93c5fd'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Quick Actions - ✅ FIXED ROUTES */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
              <div className="space-y-3">
                {[
                  { label: 'Submit New Complaint', to: '/submit-complaint', icon: HiDocumentPlus, color: 'bg-blue-500' },
                  { label: 'View All Complaints', to: '/my-complaints', icon: HiClipboardDocumentList, color: 'bg-purple-500' },
                  { label: 'My Profile', to: '/profile', icon: HiArrowRight, color: 'bg-green-500' }
                ].map(({ label, to, icon: Icon, color }) => (
                  <Link key={to} to={to}>
                    <motion.div whileHover={{ x: 4 }}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all group cursor-pointer">
                      <div className={`w-9 h-9 ${color} rounded-xl flex items-center justify-center`}>
                        <Icon size={17} className="text-white" />
                      </div>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
                      <HiArrowRight size={15} className="ml-auto text-gray-300 group-hover:text-gray-500 transition-colors" />
                    </motion.div>
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Recent Complaints - ✅ FIXED ROUTE */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Recent Complaints</h3>
              <Link to="/my-complaints" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                View all <HiArrowRight size={14} />
              </Link>
            </div>
            <div className="space-y-3">
              {recentComplaints.length > 0 ? (
                recentComplaints.map((c, i) => {
                  const status = c.status || 'PENDING'
                  return (
                    <motion.div key={c._id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
                      <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-xl flex-shrink-0">
                        {CAT_ICONS[c.category] || '📋'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{c.title}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                          <HiMapPin size={11} />
                          <span className="truncate">{c.location || c.address || 'Location not specified'}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[status] || STATUS_COLORS.PENDING}`}>
                          {STATUS_ICONS[status] || '⏳'} {status.replace('_', ' ')}
                        </span>
                        <span className="text-xs text-gray-400 capitalize">{c.priority || 'medium'}</span>
                      </div>
                    </motion.div>
                  )
                })
              ) : (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-8 text-center">
                  <HiClipboardDocumentList size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">No complaints yet</p>
                  <Link to="/submit-complaint" className="text-sm text-blue-600 hover:underline mt-2 inline-block">
                    Submit your first complaint →
                  </Link>
                </div>
              )}
            </div>
          </motion.div>

        </main>
      </div>
    </div>
  )
}