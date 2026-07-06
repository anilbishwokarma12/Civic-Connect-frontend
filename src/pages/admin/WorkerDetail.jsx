import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { fetchWorkers, updateWorker } from '../../store/slices/workersSlice'
import { fetchComplaints } from '../../store/slices/complaintsSlice'
import { complaintsAPI } from '../../api/complaints'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import Modal from '../../components/common/Modal'
import toast from 'react-hot-toast'

import {
  HiArrowLeft,
  HiEnvelope,
  HiPhone,
  HiStar,
  HiCheckCircle,
  HiClock,
  HiXMark,
  HiChatBubbleLeftRight,
  HiPencil,
  HiDocumentText,
  HiMapPin,
  HiCalendar,
  HiUserGroup,
  HiPlusCircle,
  HiCheckBadge,
  HiExclamationTriangle,
} from 'react-icons/hi2'

// ── Config ────────────────────────────────────────────────────
const DEPT = {
  roads:       { icon: '🛣️', label: 'Roads',       color: 'purple' },
  water:       { icon: '💧', label: 'Water',       color: 'cyan'   },
  electricity: { icon: '⚡', label: 'Electricity', color: 'yellow' },
  sanitation:  { icon: '🗑️', label: 'Sanitation',  color: 'green'  },
  drainage:    { icon: '🌊', label: 'Drainage',    color: 'blue'   },
  animals:     { icon: '🐕', label: 'Animals',     color: 'red'    },
  parks:       { icon: '🌳', label: 'Parks',       color: 'teal'   }
}

const COLOR_MAP = {
  purple: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800' },
  cyan:   { bg: 'bg-cyan-100 dark:bg-cyan-900/30',     text: 'text-cyan-700 dark:text-cyan-400',     border: 'border-cyan-200 dark:border-cyan-800' },
  yellow: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', border: 'border-yellow-200 dark:border-yellow-800' },
  green:  { bg: 'bg-green-100 dark:bg-green-900/30',   text: 'text-green-700 dark:text-green-400',   border: 'border-green-200 dark:border-green-800' },
  blue:   { bg: 'bg-blue-100 dark:bg-blue-900/30',     text: 'text-blue-700 dark:text-blue-400',     border: 'border-blue-200 dark:border-blue-800' },
  red:    { bg: 'bg-red-100 dark:bg-red-900/30',       text: 'text-red-700 dark:text-red-400',       border: 'border-red-200 dark:border-red-800' },
  teal:   { bg: 'bg-teal-100 dark:bg-teal-900/30',     text: 'text-teal-700 dark:text-teal-400',     border: 'border-teal-200 dark:border-teal-800' }
}

const getDeptStyle = (dept) => {
  const d = DEPT[dept?.toLowerCase()]
  if (!d) return { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400', icon: '👷', label: dept || 'General' }
  const c = COLOR_MAP[d.color]
  return { ...c, icon: d.icon, label: d.label }
}

const STATUS_CONFIG = {
  available: { label: 'Available', bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-500' },
  busy:      { label: 'Busy',      bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
  offline:   { label: 'Offline',   bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400', dot: 'bg-gray-400' }
}

// ── Chat Modal ────────────────────────────────────────────────
function ChatModal({ worker, onClose }) {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([
    { id: 1, from: 'worker', text: `Hi! I'm ${worker.name}. How can I help you?`, time: '10:30 AM' },
    { id: 2, from: 'admin', text: `I need an update on the assigned tasks.`, time: '10:32 AM' },
    { id: 3, from: 'worker', text: 'Sure! I\'m working on them and will update soon.', time: '10:35 AM' },
  ])

  const handleSend = () => {
    if (!message.trim()) return
    setMessages([...messages, {
      id: Date.now(),
      from: 'admin',
      text: message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }])
    setMessage('')
    toast.success('Message sent to worker')
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white dark:bg-gray-900 rounded-2xl max-w-lg w-full shadow-2xl flex flex-col max-h-[600px]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-lg font-bold text-purple-700">
              {worker.name?.[0] || 'W'}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">{worker.name}</h3>
              <p className="text-xs text-gray-400">{worker.specialty || worker.department}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
            <HiXMark size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.from === 'admin' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-xl px-4 py-2.5 ${
                msg.from === 'admin' 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
              }`}>
                <p className="text-sm">{msg.text}</p>
                <p className={`text-[10px] mt-1 ${msg.from === 'admin' ? 'text-purple-200' : 'text-gray-400'}`}>
                  {msg.time}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type a message..."
              className="flex-1 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
            />
            <button
              onClick={handleSend}
              disabled={!message.trim()}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Edit Worker Modal ──────────────────────────────────────────
function EditWorkerModal({ worker, onClose, onSave }) {
  const [form, setForm] = useState({
    name: worker.name || '',
    email: worker.email || '',
    phone: worker.phone || '',
    department: worker.department || '',
    specialty: worker.specialty || '',
    status: worker.status || 'available',
    rating: worker.rating || 4.0
  })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full p-6 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Edit Worker</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
            <HiXMark size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({...form, name: e.target.value})}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({...form, email: e.target.value})}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
          />
          <input
            type="text"
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({...form, phone: e.target.value})}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
          />
          <select
            value={form.department}
            onChange={(e) => setForm({...form, department: e.target.value})}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
          >
            <option value="">Select Department</option>
            {Object.entries(DEPT).map(([key, d]) => (
              <option key={key} value={key}>{d.icon} {d.label}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Specialty"
            value={form.specialty}
            onChange={(e) => setForm({...form, specialty: e.target.value})}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({...form, status: e.target.value})}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
          >
            <option value="available">Available</option>
            <option value="busy">Busy</option>
            <option value="offline">Offline</option>
          </select>
          <div>
            <label className="text-xs text-gray-400">Rating: {form.rating.toFixed(1)}</label>
            <input
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={form.rating}
              onChange={(e) => setForm({...form, rating: parseFloat(e.target.value)})}
              className="w-full accent-purple-600"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl font-bold transition-colors">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Main Component ─────────────────────────────────────────────
export default function WorkerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [loading, setLoading] = useState(true)
  const [assigning, setAssigning] = useState(null)

  const { list: workers, loading: workersLoading } = useSelector(s => s.workers)
  const { list: complaints } = useSelector(s => s.complaints)

  const worker = workers?.find(w => w._id === id)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await dispatch(fetchWorkers())
      await dispatch(fetchComplaints())
      setLoading(false)
    }
    loadData()
  }, [dispatch])

  const handleEdit = async (data) => {
    try {
      await dispatch(updateWorker({ id: worker._id, data })).unwrap()
      toast.success('Worker updated successfully')
      setShowEdit(false)
      await dispatch(fetchWorkers())
    } catch (error) {
      toast.error('Failed to update worker')
    }
  }

  const handleAssignComplaint = async (complaintId) => {
    setAssigning(complaintId)
    try {
      await complaintsAPI.assign(complaintId, worker._id)
      await dispatch(fetchComplaints())
      toast.success('✅ Complaint assigned successfully!')
    } catch (error) {
      toast.error('Failed to assign complaint')
    } finally {
      setAssigning(null)
    }
  }

  const handleUnassignComplaint = async (complaintId) => {
    if (!window.confirm('Remove this complaint from the worker?')) return
    setAssigning(complaintId)
    try {
      await complaintsAPI.unassign(complaintId)
      await dispatch(fetchComplaints())
      toast.success('Complaint unassigned')
    } catch (error) {
      toast.error('Failed to unassign')
    } finally {
      setAssigning(null)
    }
  }

  if (loading || workersLoading) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading worker details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!worker) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center">
            <HiUserGroup size={48} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Worker not found</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">The worker you're looking for doesn't exist.</p>
            <button
              onClick={() => navigate('/admin/workers')}
              className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors"
            >
              Back to Workers
            </button>
          </div>
        </div>
      </div>
    )
  }

  const ds = getDeptStyle(worker.department)
  const sc = STATUS_CONFIG[worker.status] || STATUS_CONFIG.available

  // Get worker's complaints
  const workerComplaints = complaints?.filter(c =>
    c.assignedWorker?._id === worker._id || c.assignedWorker === worker._id
  ) || []

  // Get unassigned complaints (same department)
  const unassignedComplaints = complaints?.filter(c =>
    !c.assignedWorker && 
    c.department?.toLowerCase() === worker.department?.toLowerCase() &&
    c.status !== 'completed' &&
    c.status !== 'rejected'
  ) || []

  const taskStats = {
    assigned: workerComplaints.filter(c => c.status === 'assigned' || c.status === 'pending').length,
    inProgress: workerComplaints.filter(c => c.status === 'in_progress' || c.status === 'approved').length,
    completed: workerComplaints.filter(c => c.status === 'completed').length,
    total: workerComplaints.length
  }

  const completionRate = taskStats.total > 0 
    ? Math.round((taskStats.completed / taskStats.total) * 100) 
    : 0

  const stars = [1, 2, 3, 4, 5]

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar title="Worker Details" onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {/* Back Button */}
          <button
            onClick={() => navigate('/admin/workers')}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-4"
          >
            <HiArrowLeft className="w-5 h-5" />
            <span>Back to Workers</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content - 2/3 */}
            <div className="lg:col-span-2 space-y-6">
              {/* Profile Header */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className={`w-24 h-24 rounded-2xl ${ds.bg} ${ds.text} flex items-center justify-center font-bold text-4xl flex-shrink-0`}>
                    {worker.name[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{worker.name}</h1>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${sc.bg} ${sc.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} /> {sc.label}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${ds.bg} ${ds.text}`}>
                        {ds.icon} {ds.label}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400">{worker.specialty || 'General Worker'}</p>
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1.5"><HiEnvelope size={16} /> {worker.email}</span>
                      <span className="flex items-center gap-1.5"><HiPhone size={16} /> {worker.phone || 'N/A'}</span>
                      <span className="flex items-center gap-1.5"><HiCalendar size={16} /> Joined {worker.joinedAt ? new Date(worker.joinedAt).toLocaleDateString() : 'N/A'}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => setShowChat(true)}
                      className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl hover:bg-purple-200 transition-colors"
                      title="Chat"
                    >
                      <HiChatBubbleLeftRight size={20} />
                    </button>
                    <button
                      onClick={() => setShowEdit(true)}
                      className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-200 transition-colors"
                      title="Edit"
                    >
                      <HiPencil size={20} />
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* Task Statistics */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Task Statistics</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-blue-600">{taskStats.total}</p>
                    <p className="text-xs text-gray-500">Total Tasks</p>
                  </div>
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-yellow-600">{taskStats.assigned}</p>
                    <p className="text-xs text-gray-500">Assigned</p>
                  </div>
                  <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-orange-600">{taskStats.inProgress}</p>
                    <p className="text-xs text-gray-500">In Progress</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-green-600">{taskStats.completed}</p>
                    <p className="text-xs text-gray-500">Completed</p>
                  </div>
                </div>

                {/* Completion Rate */}
                <div className="mt-4">
                  <div className="flex justify-between text-sm text-gray-500 mb-1">
                    <span>Completion Rate</span>
                    <span className="font-bold text-gray-900 dark:text-white">{completionRate}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${completionRate}%` }}
                      transition={{ duration: 0.8 }}
                      className="h-3 bg-purple-600 rounded-full"
                    />
                  </div>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <div className="flex gap-0.5">
                    {stars.map(i => (
                      <HiStar key={i} size={20}
                        className={i <= Math.round(worker.rating || 4) ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'} />
                    ))}
                  </div>
                  <span className="font-bold text-gray-900 dark:text-white">{worker.rating || 4.0}</span>
                  <span className="text-sm text-gray-400">/ 5.0</span>
                </div>
              </motion.div>

              {/* ── Available to Assign Section ── */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className={`rounded-2xl border-2 p-6 ${
                  unassignedComplaints.length > 0 
                    ? 'bg-white dark:bg-gray-900 border-purple-200 dark:border-purple-800'
                    : 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <HiPlusCircle className="text-purple-600" size={20} />
                    Available to Assign ({unassignedComplaints.length})
                  </h3>
                  <span className="text-xs px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full font-semibold">
                    {worker.department || 'General'}
                  </span>
                </div>

                {unassignedComplaints.length === 0 ? (
                  <div className="text-center py-6">
                    <HiCheckCircle size={32} className="mx-auto text-green-400 mb-2" />
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      No unassigned complaints in {worker.department || 'this'} department
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      All complaints are either assigned or completed
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {unassignedComplaints.map((complaint) => (
                      <div key={complaint._id}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className="text-xl flex-shrink-0">{complaint.categoryIcon || '📋'}</span>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                              {complaint.title}
                            </p>
                            <p className="text-xs text-gray-400 font-mono">{complaint.complaintId}</p>
                            {complaint.location?.address && (
                              <p className="text-xs text-gray-500 flex items-center gap-1">
                                <HiMapPin size={10} /> {complaint.location.address}
                              </p>
                            )}
                          </div>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                            complaint.priority === 'emergency' 
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                              : complaint.priority === 'high'
                              ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                              : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          }`}>
                            {complaint.priority || 'normal'}
                          </span>
                        </div>
                        <button
                          onClick={() => handleAssignComplaint(complaint._id)}
                          disabled={assigning === complaint._id}
                          className="ml-3 px-4 py-1.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1 flex-shrink-0"
                        >
                          {assigning === complaint._id ? (
                            <><span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Assigning...</>
                          ) : (
                            <>Assign</>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>

              {/* Assigned Complaints */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Assigned Complaints ({taskStats.total})
                  </h3>
                  <Link
                    to="/admin/complaints"
                    className="text-sm text-purple-600 hover:underline"
                  >
                    View All
                  </Link>
                </div>

                {workerComplaints.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <HiDocumentText size={32} className="mx-auto mb-3 opacity-30" />
                    <p>No complaints assigned yet</p>
                    {unassignedComplaints.length > 0 && (
                      <p className="text-xs text-gray-400 mt-1">
                        {unassignedComplaints.length} complaint{unassignedComplaints.length > 1 ? 's' : ''} available above
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {workerComplaints.map((complaint) => (
                      <div
                        key={complaint._id}
                        className="block p-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-2xl flex-shrink-0">{complaint.categoryIcon || '📋'}</span>
                          <div className="flex-1 min-w-0">
                            <Link to={`/admin/complaints/${complaint._id}`}>
                              <p className="font-semibold text-gray-900 dark:text-white hover:text-purple-600 transition-colors">
                                {complaint.title}
                              </p>
                            </Link>
                            <p className="text-xs text-gray-400 font-mono">{complaint.complaintId}</p>
                            {complaint.location?.address && (
                              <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                <HiMapPin size={12} /> {complaint.location.address}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-1 flex-shrink-0">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              complaint.status === 'completed' 
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : complaint.status === 'in_progress' || complaint.status === 'approved'
                                ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                                : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                            }`}>
                              {complaint.status?.replace('_', ' ') || 'pending'}
                            </span>
                            <span className="text-xs text-gray-400">{complaint.priority || 'normal'}</span>
                            {complaint.status !== 'completed' && complaint.status !== 'rejected' && (
                              <button
                                onClick={() => handleUnassignComplaint(complaint._id)}
                                disabled={assigning === complaint._id}
                                className="text-xs text-red-500 hover:text-red-700 hover:underline transition-colors"
                              >
                                {assigning === complaint._id ? '...' : 'Remove'}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>

            {/* Sidebar - 1/3 */}
            <div className="space-y-6">
              {/* Quick Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Quick Stats</h4>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Department</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{ds.label}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Specialty</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{worker.specialty || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Status</span>
                    <span className={`font-semibold ${sc.text}`}>{sc.label}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total Tasks</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{taskStats.total}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Completion</span>
                    <span className="font-semibold text-green-600">{completionRate}%</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-gray-100 dark:border-gray-800">
                    <span className="text-gray-500">Available Tasks</span>
                    <span className="font-semibold text-purple-600">{unassignedComplaints.length}</span>
                  </div>
                </div>
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Actions</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => setShowChat(true)}
                    className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <HiChatBubbleLeftRight size={18} /> Chat with Worker
                  </button>
                  <button
                    onClick={() => setShowEdit(true)}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <HiPencil size={18} /> Edit Worker
                  </button>
                  <Link
                    to={`/admin/complaints?worker=${worker._id}`}
                    className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <HiDocumentText size={18} /> View All Tasks
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showChat && (
          <ChatModal worker={worker} onClose={() => setShowChat(false)} />
        )}
        {showEdit && (
          <EditWorkerModal
            worker={worker}
            onClose={() => setShowEdit(false)}
            onSave={handleEdit}
          />
        )}
      </AnimatePresence>
    </div>
  )
}