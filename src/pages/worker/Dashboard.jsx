import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import {
  HiClipboardDocumentList, HiCheckCircle, HiClock,
  HiExclamationTriangle, HiArrowRight, HiMapPin
} from 'react-icons/hi2'

const MY_TASKS = [
  {
    _id: 't001', title: 'Fix pothole on MG Road',
    description: 'Large pothole near main intersection causing accidents. Needs asphalt repair.',
    category: 'roads', priority: 'high', status: 'in_progress',
    location: { address: 'MG Road, Block 4, Near Bus Stop' },
    citizen: { name: 'Rahul Sharma' },
    assignedAt: new Date(Date.now() - 3600000).toISOString()
  },
  {
    _id: 't002', title: 'Street light replacement needed',
    description: '3 street lights not working in residential area.',
    category: 'streetlights', priority: 'medium', status: 'assigned',
    location: { address: 'Sector 15, Block B' },
    citizen: { name: 'Anita Devi' },
    assignedAt: new Date(Date.now() - 7200000).toISOString()
  },
  {
    _id: 't003', title: 'Water pipe burst emergency',
    description: 'Underground pipe burst flooding road.',
    category: 'water', priority: 'emergency', status: 'assigned',
    location: { address: 'Gandhi Nagar, School Road' },
    citizen: { name: 'Priya Gupta' },
    assignedAt: new Date(Date.now() - 1800000).toISOString()
  }
]

const STATUS_COLORS = {
  assigned: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  in_progress: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
}

const PRIORITY_COLORS = {
  low: 'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-orange-100 text-orange-700',
  emergency: 'bg-red-100 text-red-700'
}

const CAT_ICONS = {
  roads: '🛣️', water: '💧', electricity: '⚡',
  sanitation: '🗑️', streetlights: '💡', other: '🔧'
}

export default function WorkerDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [tasks, setTasks] = useState(MY_TASKS)
  const { user } = useSelector(state => state.auth)

  const updateStatus = (id, newStatus) => {
    setTasks(prev => prev.map(t => t._id === id ? { ...t, status: newStatus } : t))
  }

  const activeTasks = tasks.filter(t => t.status !== 'completed')
  const completedTasks = tasks.filter(t => t.status === 'completed')
  const emergencyTasks = tasks.filter(t => t.priority === 'emergency')

  const statCards = [
    { label: 'Assigned', value: tasks.filter(t => t.status === 'assigned').length, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30', icon: HiClipboardDocumentList },
    { label: 'In Progress', value: tasks.filter(t => t.status === 'in_progress').length, color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30', icon: HiClock },
    { label: 'Completed', value: completedTasks.length, color: 'text-green-600 bg-green-100 dark:bg-green-900/30', icon: HiCheckCircle },
    { label: 'Emergency', value: emergencyTasks.length, color: 'text-red-600 bg-red-100 dark:bg-red-900/30', icon: HiExclamationTriangle }
  ]

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Worker Dashboard" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* Welcome Banner */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-6 bg-gradient-to-r from-orange-500 to-amber-500">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">
                  Welcome, {user?.name?.split(' ')[0]} 👷
                </h2>
                <p className="text-orange-100 text-sm">
                  {activeTasks.length} active tasks need your attention
                </p>
              </div>
              {emergencyTasks.length > 0 && (
                <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}
                  className="bg-red-500 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 text-sm">
                  <HiExclamationTriangle size={18} />
                  {emergencyTasks.length} Emergency!
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((s, i) => (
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

          {/* Emergency Alert */}
          <AnimatePresence>
            {emergencyTasks.map(t => (
              <motion.div key={t._id}
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 dark:bg-red-900/20 border-2 border-red-400 rounded-2xl p-4 flex items-center gap-3">
                <HiExclamationTriangle size={22} className="text-red-600 animate-pulse flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-red-700 dark:text-red-400">🚨 EMERGENCY: {t.title}</p>
                  <p className="text-sm text-red-600 dark:text-red-500">{t.location?.address}</p>
                </div>
                <Link to={`/worker/tasks/${t._id}`}
                  className="bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors flex-shrink-0">
                  Handle Now
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Task List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Active Tasks ({activeTasks.length})
              </h3>
              <Link to="/worker/history"
                className="text-sm text-orange-600 hover:underline flex items-center gap-1">
                View history <HiArrowRight size={14} />
              </Link>
            </div>

            <div className="space-y-4">
              <AnimatePresence>
                {activeTasks.map((task, i) => (
                  <motion.div key={task._id} layout
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">

                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-2xl flex-shrink-0">
                        {CAT_ICONS[task.category] || '🔧'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className="font-semibold text-gray-900 dark:text-white">{task.title}</h4>
                          <div className="flex gap-1.5 flex-shrink-0">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[task.status]}`}>
                              {task.status.replace('_', ' ')}
                            </span>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}>
                              {task.priority}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{task.description}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <HiMapPin size={12} />{task.location?.address}
                          </span>
                          <span>Reported by {task.citizen?.name}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                      <Link to={`/worker/tasks/${task._id}`}
                        className="flex-1 py-2 text-sm font-medium text-center bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl transition-colors">
                        View Details
                      </Link>
                      {task.status === 'assigned' && (
                        <button onClick={() => updateStatus(task._id, 'in_progress')}
                          className="flex-1 py-2 text-sm font-medium bg-orange-600 hover:bg-orange-700 text-white rounded-xl transition-colors">
                          🔧 Start Work
                        </button>
                      )}
                      {task.status === 'in_progress' && (
                        <button onClick={() => updateStatus(task._id, 'completed')}
                          className="flex-1 py-2 text-sm font-medium bg-green-600 hover:bg-green-700 text-white rounded-xl transition-colors">
                          ✅ Mark Complete
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {activeTasks.length === 0 && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-12 text-center">
                  <HiCheckCircle size={48} className="mx-auto text-green-400 mb-4" />
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">All caught up!</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">No active tasks. Check back soon.</p>
                </div>
              )}
            </div>
          </div>

        </main>
      </div>
    </div>
  )
}