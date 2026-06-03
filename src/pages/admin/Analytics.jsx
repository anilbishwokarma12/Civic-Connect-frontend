import { useState } from 'react'
import { motion } from 'framer-motion'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import { adminAPI } from '../../api/admin'
import { downloadBlob } from '../../utils/helpers'
import toast from 'react-hot-toast'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, Legend, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts'
import { HiArrowDownTray, HiCalendarDays } from 'react-icons/hi2'

const MONTHLY = [
  { month: 'Aug', submitted: 45, resolved: 38, rejected: 4 },
  { month: 'Sep', submitted: 62, resolved: 54, rejected: 5 },
  { month: 'Oct', submitted: 51, resolved: 47, rejected: 3 },
  { month: 'Nov', submitted: 78, resolved: 70, rejected: 6 },
  { month: 'Dec', submitted: 55, resolved: 49, rejected: 4 },
  { month: 'Jan', submitted: 89, resolved: 82, rejected: 5 }
]

const CATEGORY_BAR = [
  { category: 'Roads', count: 120 }, { category: 'Water', count: 85 },
  { category: 'Electric', count: 74 }, { category: 'Sanitation', count: 62 },
  { category: 'Lights', count: 45 }, { category: 'Other', count: 38 }
]

const RESOLUTION_TIME = [
  { priority: 'Emergency', hours: 8 }, { priority: 'High', hours: 24 },
  { priority: 'Medium', hours: 72 }, { priority: 'Low', hours: 168 }
]

const RADAR_DATA = [
  { subject: 'Roads', A: 92 }, { subject: 'Water', A: 88 },
  { subject: 'Electric', A: 95 }, { subject: 'Sanitation', A: 78 },
  { subject: 'Lights', A: 82 }, { subject: 'Other', A: 85 }
]

const WORKER_PERFORMANCE = [
  { name: 'Priya S.', completed: 62, rating: 4.9 },
  { name: 'Sunita D.', completed: 71, rating: 4.9 },
  { name: 'Rajan K.', completed: 47, rating: 4.8 },
  { name: 'Meena P.', completed: 55, rating: 4.7 },
  { name: 'Arjun S.', completed: 38, rating: 4.6 }
]

export default function Analytics() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [period, setPeriod] = useState('monthly')

  const handleExport = async (format) => {
    try {
      const blob = await adminAPI.generateReport(format, { period })
      downloadBlob(blob.data, `report-${period}-${Date.now()}.${format}`)
      toast.success(`Report exported as ${format.toUpperCase()}`)
    } catch { toast.error('Export failed. Using demo mode.') }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Analytics & Reports" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Header Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {['weekly', 'monthly', 'yearly'].map(p => (
                <button key={p} onClick={() => setPeriod(p)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
                    period === p ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                  }`}>
                  {p}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleExport('pdf')}
                className="btn-secondary flex items-center gap-2 text-sm">
                <HiArrowDownTray size={16} /> PDF
              </button>
              <button onClick={() => handleExport('xlsx')}
                className="btn-secondary flex items-center gap-2 text-sm">
                <HiArrowDownTray size={16} /> Excel
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Submitted', value: '424', change: '+18%', positive: true },
              { label: 'Total Resolved', value: '380', change: '+22%', positive: true },
              { label: 'Avg Resolution', value: '3.2 days', change: '-0.8d', positive: true },
              { label: 'Satisfaction', value: '94.8%', change: '+2.1%', positive: true }
            ].map((kpi, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} className="stat-card">
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{kpi.value}</p>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{kpi.label}</p>
                  <p className={`text-xs font-medium ${kpi.positive ? 'text-green-600' : 'text-red-500'}`}>{kpi.change} vs last period</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Monthly Trend */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="card p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Monthly Complaint Trends</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={MONTHLY} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }} />
                <Legend />
                <Bar dataKey="submitted" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Submitted" />
                <Bar dataKey="resolved" fill="#10b981" radius={[4, 4, 0, 0]} name="Resolved" />
                <Bar dataKey="rejected" fill="#ef4444" radius={[4, 4, 0, 0]} name="Rejected" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* By Category */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Complaints by Category</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={CATEGORY_BAR} layout="vertical" barCategoryGap="25%">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="category" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={70} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                  <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Resolution Time */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
              className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Avg. Resolution Time (hrs)</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={RESOLUTION_TIME} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                  <XAxis dataKey="priority" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                  <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
                    {RESOLUTION_TIME.map((e, i) => (
                      <Cell key={i} fill={['#ef4444', '#f97316', '#f59e0b', '#10b981'][i]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Resolution Rate Radar */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
              className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Resolution Rate by Category (%)</h3>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={RADAR_DATA}>
                  <PolarGrid stroke="rgba(0,0,0,0.1)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar name="Resolution" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Worker Performance */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
              className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Top Worker Performance</h3>
              <div className="space-y-4">
                {WORKER_PERFORMANCE.map((w, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center
                      text-primary-700 dark:text-primary-400 text-xs font-bold">
                      #{i + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{w.name}</span>
                        <span className="text-xs text-gray-500">{w.completed} tasks • ⭐ {w.rating}</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                        <motion.div
                          initial={{ width: 0 }} animate={{ width: `${(w.completed / 80) * 100}%` }}
                          transition={{ delay: 0.8 + i * 0.1, duration: 0.8 }}
                          className="h-1.5 rounded-full bg-gradient-to-r from-primary-500 to-civic-teal"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  )
}