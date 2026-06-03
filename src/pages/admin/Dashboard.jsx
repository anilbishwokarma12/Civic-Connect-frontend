import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useSelector } from 'react-redux'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import {
  HiDocumentPlus, HiClipboardDocumentList, HiCheckCircle,
  HiClock, HiWrenchScrewdriver, HiArrowRight, HiMapPin
} from 'react-icons/hi2'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts'

const MONTHLY_DATA = [
  { month: 'Aug', count: 3 }, { month: 'Sep', count: 7 },
  { month: 'Oct', count: 5 }, { month: 'Nov', count: 9 },
  { month: 'Dec', count: 4 }, { month: 'Jan', count: 2 }
]

const MY_COMPLAINTS = [
  {
    _id: 'c001', complaintId: 'CC-A1B2C3', title: 'Large pothole on MG Road',
    category: 'roads', priority: 'high', status: 'in_progress',
    location: { address: 'MG Road, Block 4' },
    createdAt: new Date(Date.now() - 7200000).toISOString()
  },
  {
    _id: 'c002', complaintId: 'CC-D4E5F6', title: 'Street light not working',
    category: 'streetlights', priority: 'medium', status: 'approved',
    location: { address: 'Sector 15, Block B' },
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    _id: 'c003', complaintId: 'CC-G7H8I9', title: 'Water pipe burst emergency',
    category: 'water', priority: 'emergency', status: 'completed',
    location: { address: 'Gandhi Nagar, School Road' },
    createdAt: new Date(Date.now() - 172800000).toISOString()
  }
]

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  approved: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  assigned: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  in_progress: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
}

const STATUS_ICONS = {
  pending: '⏳', approved: '✅', rejected: '❌',
  assigned: '👷', in_progress: '🔧', completed: '🎉'
}

const CAT_ICONS = {
  roads: '🛣️', water: '💧', electricity: '⚡',
  sanitation: '🗑️', streetlights: '💡', other: '📋'
}

export default function CitizenDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useSelector(state => state.auth)

  const stats = [
    { label: 'Total Complaints', value: MY_COMPLAINTS.length, icon: HiClipboardDocumentList, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
    { label: 'Pending Review', value: MY_COMPLAINTS.filter(c => c.status === 'pending').length, icon: HiClock, color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30' },
    { label: 'In Progress', value: MY_COMPLAINTS.filter(c => c.status === 'in_progress').length, icon: HiWrenchScrewdriver, color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30' },
    { label: 'Completed', value: MY_COMPLAINTS.filter(c => c.status === 'completed').length, icon: HiCheckCircle, color: 'text-green-600 bg-green-100 dark:bg-green-900/30' }
  ]

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening'

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Citizen Dashboard" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* Welcome Banner */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-6 bg-gradient-to-r from-blue-600 to-cyan-500">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">
                  {greeting}, {user?.name?.split(' ')[0]} 👋
                </h2>
                <p className="text-blue-100 text-sm">Welcome to your Citizen Dashboard</p>
              </div>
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

            {/* Quick Actions */}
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

          {/* Recent Complaints */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Recent Complaints</h3>
              <Link to="/my-complaints" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                View all <HiArrowRight size={14} />
              </Link>
            </div>
            <div className="space-y-3">
              {MY_COMPLAINTS.map((c, i) => (
                <motion.div key={c._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-xl flex-shrink-0">
                    {CAT_ICONS[c.category] || '📋'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{c.title}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                      <HiMapPin size={11} />
                      <span className="truncate">{c.location?.address}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[c.status]}`}>
                      {STATUS_ICONS[c.status]} {c.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-gray-400 capitalize">{c.priority}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

        </main>
      </div>
    </div>
  )
}