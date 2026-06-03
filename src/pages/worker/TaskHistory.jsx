import { useState } from 'react'
import { motion } from 'framer-motion'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import { StatusBadge, PriorityBadge } from '../../components/complaints/StatusBadge'
import { formatDate, timeAgo } from '../../utils/helpers'
import { HiCheckCircle, HiStar, HiClock, HiMagnifyingGlass } from 'react-icons/hi2'

const MOCK_HISTORY = [
  { _id: 'h1', title: 'Repaired road crack on Station Road', category: 'roads', priority: 'medium', status: 'completed', completedAt: new Date(Date.now() - 86400000).toISOString(), rating: 5, feedback: 'Excellent work!', duration: '4 hours' },
  { _id: 'h2', title: 'Fixed water pipe near temple', category: 'water', priority: 'high', status: 'completed', completedAt: new Date(Date.now() - 172800000).toISOString(), rating: 4, feedback: 'Good job, quick resolution', duration: '6 hours' },
  { _id: 'h3', title: 'Replaced 3 street lights', category: 'streetlights', priority: 'medium', status: 'completed', completedAt: new Date(Date.now() - 259200000).toISOString(), rating: 5, feedback: 'Very professional', duration: '3 hours' },
  { _id: 'h4', title: 'Cleared drainage blockage', category: 'drainage', priority: 'high', status: 'completed', completedAt: new Date(Date.now() - 345600000).toISOString(), rating: 4, feedback: 'Resolved quickly', duration: '5 hours' },
  { _id: 'h5', title: 'Emergency electric fault repair', category: 'electricity', priority: 'emergency', status: 'completed', completedAt: new Date(Date.now() - 432000000).toISOString(), rating: 5, feedback: 'Outstanding emergency response!', duration: '2 hours' }
]

export default function TaskHistory() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')

  const avgRating = (MOCK_HISTORY.reduce((s, t) => s + (t.rating || 0), 0) / MOCK_HISTORY.length).toFixed(1)
  const totalHours = MOCK_HISTORY.reduce((s, t) => s + parseInt(t.duration), 0)

  const filtered = MOCK_HISTORY.filter(t =>
    !search || t.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Task History" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Performance Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Completed', value: MOCK_HISTORY.length, icon: HiCheckCircle, color: 'text-green-600 bg-green-100 dark:bg-green-900/30' },
              { label: 'Avg Rating', value: avgRating, icon: HiStar, color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30' },
              { label: 'Total Hours', value: `${totalHours}h`, icon: HiClock, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
              { label: 'This Month', value: '12', icon: HiCheckCircle, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30' }
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} className="stat-card">
                <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center`}>
                  <s.icon size={20} />
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <HiMagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search completed tasks..."
              className="input-field pl-10 bg-white dark:bg-gray-900" />
          </div>

          {/* History List */}
          <div className="space-y-4">
            {filtered.map((task, i) => (
              <motion.div key={task._id}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="card p-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                    <HiCheckCircle size={20} className="text-green-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="font-semibold text-gray-900 dark:text-white">{task.title}</h4>
                      <div className="flex gap-1.5 flex-shrink-0">
                        <StatusBadge status={task.status} />
                        <PriorityBadge priority={task.priority} />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-gray-400 mb-3">
                      <span className="capitalize">📂 {task.category}</span>
                      <span>⏱️ {task.duration}</span>
                      <span>✅ {timeAgo(task.completedAt)}</span>
                    </div>
                    {task.feedback && (
                      <div className="flex items-start gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                        <div className="flex-shrink-0">
                          {[...Array(5)].map((_, j) => (
                            <span key={j} className={j < task.rating ? 'text-yellow-400' : 'text-gray-300'}>★</span>
                          ))}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 italic">"{task.feedback}"</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </main>
      </div>
    </div>
  )
}