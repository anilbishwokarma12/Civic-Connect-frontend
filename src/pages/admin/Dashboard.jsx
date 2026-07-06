import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import toast from 'react-hot-toast'  // ← ADDED: Import toast for notifications
import {
  HiDocumentText, HiClock, HiCheckCircle, HiExclamationTriangle,
  HiUsers, HiArrowTrendingUp, HiArrowRight, HiEye, HiUserCircle,
  HiMapPin, HiBell, HiCpuChip, HiWrenchScrewdriver, HiChartBar,
  HiShieldCheck, HiXCircle, HiUserGroup, HiPhone, HiEnvelope,
  HiCalendar
} from 'react-icons/hi2'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart, Bar
} from 'recharts'
import { timeAgo, formatDate } from '../../utils/helpers'

// ── Dummy Data ───────────────────────────────────────────────
const ALL_COMPLAINTS = [
  {
    _id: 'c001', complaintId: 'CC-A1B2C3', title: 'Large pothole on MG Road',
    description: 'Very large pothole near main bus stop causing accidents. The pothole is about 3 feet deep and 5 feet wide. Multiple vehicles have been damaged.',
    category: 'roads', categoryIcon: '🛣️', priority: 'high', status: 'in_progress',
    isEmergency: false,
    citizen: { _id: 'u1', name: 'Rahul Sharma', email: 'rahul@test.com', phone: '+91 9876543210', verified: true },
    location: { address: 'MG Road, Block 4, Near Bus Stop', lat: 28.6139, lng: 77.2090 },
    assignedWorker: { name: 'Rajan Kumar', id: 'w1' },
    aiConfidence: 0.92, createdAt: new Date(Date.now() - 7200000).toISOString(),
    department: 'roads'
  },
  {
    _id: 'c002', complaintId: 'CC-D4E5F6', title: 'Water pipe burst - EMERGENCY',
    description: 'Underground pipe burst flooding road and entering homes. Water is gushing out and causing damage to property. Need immediate attention.',
    category: 'water', categoryIcon: '💧', priority: 'emergency', status: 'assigned',
    isEmergency: true,
    citizen: { _id: 'u2', name: 'Priya Gupta', email: 'priya@test.com', phone: '+91 9876543211', verified: true },
    location: { address: 'Gandhi Nagar, School Road', lat: 28.6140, lng: 77.2100 },
    assignedWorker: { name: 'Arjun Singh', id: 'w2' },
    aiConfidence: 0.96, createdAt: new Date(Date.now() - 1800000).toISOString(),
    department: 'water'
  },
  {
    _id: 'c003', complaintId: 'CC-G7H8I9', title: 'Street lights not working',
    description: '5 street lights broken in residential area. Area is completely dark at night making it unsafe for residents.',
    category: 'streetlights', categoryIcon: '💡', priority: 'medium', status: 'pending',
    isEmergency: false,
    citizen: { _id: 'u3', name: 'Amit Patel', email: 'amit@test.com', phone: '+91 9876543212', verified: false },
    location: { address: 'Sector 15, Block B', lat: 28.6150, lng: 77.2110 },
    assignedWorker: null,
    aiConfidence: 0.87, createdAt: new Date(Date.now() - 3600000).toISOString(),
    department: 'electricity'
  },
  {
    _id: 'c004', complaintId: 'CC-J1K2L3', title: 'Garbage not collected for 5 days',
    description: 'Waste piling up causing health hazard. Bad odor and flies everywhere.',
    category: 'sanitation', categoryIcon: '🗑️', priority: 'high', status: 'pending',
    isEmergency: false,
    citizen: { _id: 'u4', name: 'Sunita Devi', email: 'sunita@test.com', phone: '+91 9876543213', verified: true },
    location: { address: 'Nehru Colony, Lane 3', lat: 28.6160, lng: 77.2120 },
    assignedWorker: null,
    aiConfidence: 0.89, createdAt: new Date(Date.now() - 10800000).toISOString(),
    department: 'sanitation'
  },
  {
    _id: 'c005', complaintId: 'CC-M4N5O6', title: 'Power outage — Block C',
    description: '200+ households affected since morning. No electricity for more than 6 hours.',
    category: 'electricity', categoryIcon: '⚡', priority: 'high', status: 'approved',
    isEmergency: false,
    citizen: { _id: 'u5', name: 'Vikram Rao', email: 'vikram@test.com', phone: '+91 9876543214', verified: true },
    location: { address: 'Shanti Nagar, Block C', lat: 28.6170, lng: 77.2130 },
    assignedWorker: null,
    aiConfidence: 0.91, createdAt: new Date(Date.now() - 21600000).toISOString(),
    department: 'electricity'
  },
  {
    _id: 'c006', complaintId: 'CC-P7Q8R9', title: 'Drainage overflow near school',
    description: 'Drain overflowing, children walking through dirty water. Risk of waterborne diseases.',
    category: 'drainage', categoryIcon: '🌊', priority: 'high', status: 'completed',
    isEmergency: false,
    citizen: { _id: 'u1', name: 'Rahul Sharma', email: 'rahul@test.com', phone: '+91 9876543210', verified: true },
    location: { address: 'Green Park, Main Road', lat: 28.6180, lng: 77.2140 },
    assignedWorker: { name: 'Meena Patel', id: 'w3' },
    aiConfidence: 0.85, createdAt: new Date(Date.now() - 86400000).toISOString(),
    department: 'drainage'
  },
  {
    _id: 'c007', complaintId: 'CC-S1T2U3', title: 'Stray dogs attacking residents',
    description: 'Pack of dogs attacked 2 residents last night. Residents are scared to step out.',
    category: 'animals', categoryIcon: '🐕', priority: 'emergency', status: 'pending',
    isEmergency: true,
    citizen: { _id: 'u6', name: 'Meena Kumari', email: 'meena@test.com', phone: '+91 9876543215', verified: false },
    location: { address: 'Model Town, Phase 2', lat: 28.6190, lng: 77.2150 },
    assignedWorker: null,
    aiConfidence: 0.78, createdAt: new Date(Date.now() - 900000).toISOString(),
    department: 'animals'
  }
]

const ALL_USERS = [
  { _id: 'u1', name: 'Rahul Sharma',  email: 'rahul@test.com',  phone: '+91 9876543210', role: 'citizen', verified: true,  complaints: 2, joinedAt: '2024-01-15', status: 'active' },
  { _id: 'u2', name: 'Priya Gupta',   email: 'priya@test.com',  phone: '+91 9876543211', role: 'citizen', verified: true,  complaints: 1, joinedAt: '2024-01-20', status: 'active' },
  { _id: 'u3', name: 'Amit Patel',    email: 'amit@test.com',   phone: '+91 9876543212', role: 'citizen', verified: false, complaints: 1, joinedAt: '2024-01-22', status: 'pending_verification' },
  { _id: 'u4', name: 'Sunita Devi',   email: 'sunita@test.com', phone: '+91 9876543213', role: 'citizen', verified: true,  complaints: 1, joinedAt: '2024-02-01', status: 'active' },
  { _id: 'u5', name: 'Vikram Rao',    email: 'vikram@test.com', phone: '+91 9876543214', role: 'citizen', verified: true,  complaints: 1, joinedAt: '2024-02-05', status: 'active' },
  { _id: 'u6', name: 'Meena Kumari',  email: 'meena@test.com',  phone: '+91 9876543215', role: 'citizen', verified: false, complaints: 1, joinedAt: '2024-02-10', status: 'pending_verification' },
  { _id: 'w1', name: 'Rajan Kumar',   email: 'rajan@civic.gov', phone: '+91 9876543216', role: 'worker',  verified: true,  complaints: 0, joinedAt: '2023-01-15', status: 'active',  specialty: 'Roads' },
  { _id: 'w2', name: 'Arjun Singh',   email: 'arjun@civic.gov', phone: '+91 9876543217', role: 'worker',  verified: true,  complaints: 0, joinedAt: '2023-03-10', status: 'active',  specialty: 'Water' },
  { _id: 'w3', name: 'Meena Patel',   email: 'meenap@civic.gov',phone: '+91 9876543218', role: 'worker',  verified: true,  complaints: 0, joinedAt: '2022-09-05', status: 'active',  specialty: 'Sanitation' }
]

const TREND_DATA = [
  { day: 'Mon', submitted: 12, resolved: 8  },
  { day: 'Tue', submitted: 19, resolved: 14 },
  { day: 'Wed', submitted: 15, resolved: 11 },
  { day: 'Thu', submitted: 25, resolved: 18 },
  { day: 'Fri', submitted: 22, resolved: 20 },
  { day: 'Sat', submitted: 8,  resolved: 7  },
  { day: 'Sun', submitted: 5,  resolved: 4  }
]

const CATEGORY_DATA = [
  { name: 'Roads',     value: 35, color: '#3b82f6' },
  { name: 'Water',     value: 20, color: '#06b6d4' },
  { name: 'Electric',  value: 18, color: '#f59e0b' },
  { name: 'Sanitation',value: 15, color: '#10b981' },
  { name: 'Others',    value: 12, color: '#8b5cf6' }
]

const STATUS_STYLES = {
  pending:     { label: 'Pending',     bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', dot: 'bg-yellow-500' },
  approved:    { label: 'Approved',    bg: 'bg-blue-100 dark:bg-blue-900/30',     text: 'text-blue-700 dark:text-blue-400',     dot: 'bg-blue-500'   },
  rejected:    { label: 'Rejected',    bg: 'bg-red-100 dark:bg-red-900/30',       text: 'text-red-700 dark:text-red-400',       dot: 'bg-red-500'    },
  assigned:    { label: 'Assigned',    bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400', dot: 'bg-purple-500' },
  in_progress: { label: 'In Progress', bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
  completed:   { label: 'Completed',   bg: 'bg-green-100 dark:bg-green-900/30',   text: 'text-green-700 dark:text-green-400',   dot: 'bg-green-500'  }
}

const PRIORITY_STYLES = {
  low:       'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium:    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  high:      'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  emergency: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
}

// ── Worker Assignment Modal ───────────────────────────────────
function AssignWorkerModal({ complaint, onClose, onAssign }) {
  const [selectedWorker, setSelectedWorker] = useState('')
  
  // Get available workers based on department
  const availableWorkers = useMemo(() => {
    return ALL_USERS.filter(u => 
      u.role === 'worker' && 
      u.specialty.toLowerCase() === complaint?.department?.toLowerCase() &&
      u.status === 'active'
    )
  }, [complaint])

  if (!complaint) return null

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
        className="bg-white dark:bg-gray-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Assign Worker
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
            <HiXCircle size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Complaint Summary */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">{complaint.categoryIcon}</span>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">{complaint.title}</p>
              <p className="text-xs text-gray-500">{complaint.complaintId}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <p className="text-gray-400">Category</p>
              <p className="font-medium text-gray-700 dark:text-gray-300 capitalize">{complaint.department}</p>
            </div>
            <div>
              <p className="text-gray-400">Priority</p>
              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold capitalize ${PRIORITY_STYLES[complaint.priority]}`}>
                {complaint.priority}
              </span>
            </div>
          </div>
        </div>

        {/* Worker Selection */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
            Select Worker
          </label>
          
          {availableWorkers.length === 0 ? (
            <div className="text-center py-6 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
              <HiUserGroup size={32} className="mx-auto text-yellow-500 mb-2" />
              <p className="text-sm text-yellow-700 dark:text-yellow-400">
                No workers available for {complaint.department} department
              </p>
              <p className="text-xs text-yellow-600 dark:text-yellow-500 mt-1">
                Please assign a worker from another department or add workers
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {availableWorkers.map(worker => (
                <button
                  key={worker._id}
                  onClick={() => setSelectedWorker(worker._id)}
                  className={`w-full p-3 rounded-xl border-2 text-left transition-all ${
                    selectedWorker === worker._id
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-700 dark:text-purple-400 font-bold">
                      {worker.name[0]}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 dark:text-white">{worker.name}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>{worker.specialty}</span>
                        <span>•</span>
                        <span>{worker.phone}</span>
                      </div>
                    </div>
                    {selectedWorker === worker._id && (
                      <HiCheckCircle size={20} className="text-purple-500" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors">
            Cancel
          </button>
          <button
            onClick={() => {
              if (selectedWorker) {
                const worker = ALL_USERS.find(u => u._id === selectedWorker)
                if (worker) {
                  onAssign(complaint._id, worker.name)
                  onClose()
                }
              }
            }}
            disabled={!selectedWorker || availableWorkers.length === 0}
            className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold transition-colors"
          >
            Assign Worker
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Main Component ───────────────────────────────────────────
export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen]   = useState(false)
  const [complaints, setComplaints]     = useState(ALL_COMPLAINTS)
  const [activeTab, setActiveTab]       = useState('overview')
  const [selectedComplaint, setSelectedComplaint] = useState(null)
  const [liveAlerts, setLiveAlerts]     = useState(
    ALL_COMPLAINTS.filter(c => c.isEmergency)
  )
  const [userSearch, setUserSearch]     = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState('')
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [selectedForAssign, setSelectedForAssign] = useState(null)
  const { user } = useSelector(s => s.auth)

  // Simulate live incoming complaint
  useEffect(() => {
    const timer = setTimeout(() => {
      const fakeNew = {
        _id: 'live1', complaintId: 'CC-LIVE01', title: 'Road collapse near bridge',
        description: 'Major road collapse, traffic blocked. A portion of the road has caved in near the bridge causing traffic disruption.',
        category: 'roads', categoryIcon: '🛣️', priority: 'emergency',
        status: 'pending', isEmergency: true,
        citizen: { _id: 'u_live', name: 'Anita Singh', email: 'anita@test.com', phone: '+91 9999999999', verified: true },
        location: { address: 'NH-8, Near Flyover', lat: 28.6200, lng: 77.2160 },
        assignedWorker: null, aiConfidence: 0.94,
        createdAt: new Date().toISOString(),
        department: 'roads'
      }
      setComplaints(prev => [fakeNew, ...prev])
      setLiveAlerts(prev => [fakeNew, ...prev])
      toast.success('📢 New emergency complaint received!', { icon: '🚨' })
    }, 8000)
    return () => clearTimeout(timer)
  }, [])

  // Actions with toast notifications
  const handleApprove = useCallback((id) => {
    setComplaints(prev => prev.map(c =>
      c._id === id ? { ...c, status: 'approved' } : c
    ))
    toast.success('✅ Complaint approved successfully')
  }, [])

  const handleReject = useCallback((id) => {
    setComplaints(prev => prev.map(c =>
      c._id === id ? { ...c, status: 'rejected' } : c
    ))
    toast.error('❌ Complaint rejected')
  }, [])

  const handleAssign = useCallback((id, workerName) => {
    setComplaints(prev => prev.map(c =>
      c._id === id 
        ? { 
            ...c, 
            status: 'assigned', 
            assignedWorker: { name: workerName } 
          } 
        : c
    ))
    // Remove from alerts if it was emergency
    setLiveAlerts(prev => prev.filter(a => a._id !== id))
    toast.success(`✅ Complaint assigned to ${workerName}`)
  }, [])

  const handleViewDetails = useCallback((complaint) => {
    setSelectedComplaint(complaint)
    // Scroll to the complaint in the list
    document.getElementById(`complaint-${complaint._id}`)?.scrollIntoView({ behavior: 'smooth' })
    setActiveTab('complaints')
  }, [])

  const dismissAlert = useCallback((id) => {
    setLiveAlerts(prev => prev.filter(a => a._id !== id))
    toast.info('Alert dismissed')
  }, [])

  // Stats
  const stats = {
    total:      complaints.length,
    pending:    complaints.filter(c => c.status === 'pending').length,
    inProgress: complaints.filter(c => c.status === 'in_progress').length,
    completed:  complaints.filter(c => c.status === 'completed').length,
    emergency:  complaints.filter(c => c.isEmergency).length,
    users:      ALL_USERS.filter(u => u.role === 'citizen').length,
    workers:    ALL_USERS.filter(u => u.role === 'worker').length,
    unverified: ALL_USERS.filter(u => !u.verified).length
  }

  // Filtered users
  const filteredUsers = ALL_USERS.filter(u => {
    const matchSearch = !userSearch || u.name.toLowerCase().includes(userSearch.toLowerCase())
      || u.email.toLowerCase().includes(userSearch.toLowerCase())
    const matchRole = !userRoleFilter || u.role === userRoleFilter
    return matchSearch && matchRole
  })

  const TABS = [
    { id: 'overview',    label: 'Overview',      icon: HiChartBar     },
    { id: 'complaints',  label: 'All Complaints', icon: HiDocumentText  },
    { id: 'users',       label: 'Users & Workers',icon: HiUsers         },
    { id: 'live',        label: 'Live Feed',      icon: HiBell          }
  ]

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Admin Dashboard" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">

          {/* ── Welcome ── */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-5 bg-gradient-to-r from-purple-700 to-indigo-600 flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">
                Welcome back, {user?.name?.split(' ')[0]} 🛡️
              </h2>
              <p className="text-purple-200 text-sm mt-0.5">
                Admin Control Panel — {stats.pending} complaints need your attention
              </p>
            </div>
            <div className="flex gap-3">
              <Link to="/admin/complaints"
                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl text-sm font-medium transition-all">
                <HiDocumentText size={16} /> Manage Complaints
              </Link>
              <Link to="/admin/workers"
                className="flex items-center gap-2 px-4 py-2 bg-white text-purple-700 hover:bg-purple-50 rounded-xl text-sm font-semibold transition-all">
                <HiUsers size={16} /> Manage Workers
              </Link>
            </div>
          </motion.div>

          {/* ── Emergency Alerts ── */}
          <AnimatePresence>
            {liveAlerts.length > 0 && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-red-50 dark:bg-red-900/20 border-2 border-red-400 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <HiExclamationTriangle size={20} className="text-red-600 animate-pulse" />
                  <h3 className="font-bold text-red-700 dark:text-red-400">
                    🚨 Emergency Alerts ({liveAlerts.length})
                  </h3>
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-ping ml-1" />
                </div>
                <div className="space-y-2">
                  {liveAlerts.map(a => (
                    <div key={a._id}
                      className="flex items-center justify-between gap-3 bg-red-100 dark:bg-red-900/30 rounded-xl px-4 py-2.5">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="text-lg flex-shrink-0">{a.categoryIcon}</span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-red-800 dark:text-red-300 truncate">{a.title}</p>
                          <p className="text-xs text-red-600 dark:text-red-400">
                            by {a.citizen.name} · {a.location?.address}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button 
                          onClick={() => {
                            setSelectedForAssign(a)
                            setShowAssignModal(true)
                          }}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors"
                        >
                          Assign Now
                        </button>
                        <button 
                          onClick={() => handleViewDetails(a)}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors"
                        >
                          View
                        </button>
                        <button 
                          onClick={() => dismissAlert(a._id)}
                          className="p-1.5 bg-red-200 dark:bg-red-800 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-300 transition-colors"
                        >
                          <HiXCircle size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Stat Cards ── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {[
              { label: 'Total',      value: stats.total,      color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600',    icon: HiDocumentText      },
              { label: 'Pending',    value: stats.pending,    color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600', icon: HiClock          },
              { label: 'In Progress',value: stats.inProgress, color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600', icon: HiArrowTrendingUp },
              { label: 'Completed',  value: stats.completed,  color: 'bg-green-100 dark:bg-green-900/30 text-green-600',  icon: HiCheckCircle       },
              { label: 'Emergency',  value: stats.emergency,  color: 'bg-red-100 dark:bg-red-900/30 text-red-600',        icon: HiExclamationTriangle },
              { label: 'Citizens',   value: stats.users,      color: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600',     icon: HiUserCircle        },
              { label: 'Workers',    value: stats.workers,    color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600', icon: HiWrenchScrewdriver },
              { label: 'Unverified', value: stats.unverified, color: 'bg-pink-100 dark:bg-pink-900/30 text-pink-600',     icon: HiShieldCheck       }
            ].map((s, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 flex flex-col gap-2">
                <div className={`w-9 h-9 rounded-xl ${s.color} flex items-center justify-center`}>
                  <s.icon size={18} />
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* ── Tabs ── */}
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-2xl p-1">
            {TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
                }`}>
                <tab.icon size={16} />
                <span className="hidden sm:block">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* ══════════════════════════════════════════════════ */}
          {/* TAB: OVERVIEW */}
          {/* ══════════════════════════════════════════════════ */}
          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
              <div className="grid lg:grid-cols-3 gap-5">
                {/* Trend Chart */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 lg:col-span-2">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-4">Weekly Complaint Trend</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={TREND_DATA}>
                      <defs>
                        <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gR" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                      <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }} />
                      <Area type="monotone" dataKey="submitted" stroke="#8b5cf6" fill="url(#gS)" strokeWidth={2.5} name="Submitted" />
                      <Area type="monotone" dataKey="resolved"  stroke="#10b981" fill="url(#gR)" strokeWidth={2.5} name="Resolved"  />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Category Donut */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-4">By Category</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={CATEGORY_DATA} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                        {CATEGORY_DATA.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <Tooltip />
                      <Legend iconType="circle" iconSize={8} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent Complaints Preview */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-900 dark:text-white">Recent Complaints</h3>
                  <button onClick={() => setActiveTab('complaints')}
                    className="text-sm text-purple-600 hover:underline flex items-center gap-1">
                    View all <HiArrowRight size={14} />
                  </button>
                </div>
                <div className="space-y-2">
                  {complaints.slice(0, 4).map(c => {
                    const st = STATUS_STYLES[c.status] || STATUS_STYLES.pending
                    return (
                      <div key={c._id}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                        onClick={() => handleViewDetails(c)}>
                        <span className="text-xl flex-shrink-0">{c.categoryIcon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{c.title}</p>
                          <p className="text-xs text-gray-400">
                            by <span className="text-gray-600 dark:text-gray-300 font-medium">{c.citizen.name}</span>
                            {' · '}{c.location?.address}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {c.isEmergency && <span className="text-red-500 text-lg">🚨</span>}
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${st.bg} ${st.text}`}>
                            {st.label}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Quick Links */}
              <div className="grid sm:grid-cols-4 gap-3">
                {[
                  { label: 'Manage Complaints', to: '/admin/complaints', icon: '📋', color: 'from-blue-500 to-blue-600'   },
                  { label: 'Worker Management', to: '/admin/workers',    icon: '👷', color: 'from-orange-500 to-amber-500' },
                  { label: 'Analytics',         to: '/admin/analytics',  icon: '📊', color: 'from-green-500 to-teal-500'   },
                  { label: 'AI Monitor',        to: '/admin/ai-monitor', icon: '🤖', color: 'from-purple-500 to-indigo-500' }
                ].map(({ label, to, icon, color }) => (
                  <Link key={to} to={to}>
                    <div className={`bg-gradient-to-br ${color} rounded-2xl p-4 text-white hover:opacity-90 hover:shadow-lg transition-all cursor-pointer`}>
                      <span className="text-3xl block mb-2">{icon}</span>
                      <p className="font-semibold text-sm">{label}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}

          {/* ══════════════════════════════════════════════════ */}
          {/* TAB: ALL COMPLAINTS */}
          {/* ══════════════════════════════════════════════════ */}
          {activeTab === 'complaints' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {complaints.length} total complaints
                </p>
              </div>

              {complaints.map((c, i) => {
                const st = STATUS_STYLES[c.status] || STATUS_STYLES.pending
                const isOpen = selectedComplaint?._id === c._id
                return (
                  <motion.div key={c._id} layout
                    id={`complaint-${c._id}`}
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className={`bg-white dark:bg-gray-900 rounded-2xl border transition-all ${
                      c.isEmergency
                        ? 'border-red-400 dark:border-red-600'
                        : 'border-gray-200 dark:border-gray-800'
                    }`}>

                    {/* Main Row */}
                    <div className="flex items-start gap-4 p-5 cursor-pointer"
                      onClick={() => setSelectedComplaint(isOpen ? null : c)}>

                      {/* Category */}
                      <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-2xl flex-shrink-0">
                        {c.categoryIcon}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-start gap-2 mb-1">
                          <h4 className="font-bold text-gray-900 dark:text-white text-sm">{c.title}</h4>
                          {c.isEmergency && (
                            <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                              🚨 Emergency
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mb-2">{c.description}</p>

                        {/* Citizen Info */}
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <div className="flex items-center gap-1.5">
                            <div className="w-5 h-5 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-700 dark:text-purple-400 font-bold text-xs">
                              {c.citizen.name[0]}
                            </div>
                            <span className="font-semibold text-gray-700 dark:text-gray-300">{c.citizen.name}</span>
                            {c.citizen.verified
                              ? <span className="text-green-500" title="Verified">✅</span>
                              : <span className="text-yellow-500" title="Not verified">⚠️</span>
                            }
                          </div>
                          <span className="text-gray-400">{c.citizen.email}</span>
                          {c.location?.address && (
                            <span className="flex items-center gap-1 text-gray-400">
                              <HiMapPin size={11} />{c.location.address}
                            </span>
                          )}
                          <span className="text-gray-400 font-mono">{c.complaintId}</span>
                          <span className="text-gray-400">{timeAgo(c.createdAt)}</span>
                        </div>
                      </div>

                      {/* Status + Priority */}
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${st.bg} ${st.text}`}>
                          {st.label}
                        </span>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${PRIORITY_STYLES[c.priority]}`}>
                          {c.priority}
                        </span>
                        {c.aiConfidence && (
                          <span className="text-xs text-gray-400">
                            🤖 {(c.aiConfidence * 100).toFixed(0)}%
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Expanded Detail Panel */}
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden border-t border-gray-100 dark:border-gray-800">
                          <div className="p-5 space-y-4">

                            {/* Full Description */}
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                                Complaint Details
                              </p>
                              <p className="text-sm text-gray-700 dark:text-gray-300">{c.description}</p>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 text-xs">
                                <div>
                                  <p className="text-gray-400">Complaint ID</p>
                                  <p className="font-mono text-gray-900 dark:text-white">{c.complaintId}</p>
                                </div>
                                <div>
                                  <p className="text-gray-400">Department</p>
                                  <p className="capitalize text-gray-900 dark:text-white">{c.department}</p>
                                </div>
                                <div>
                                  <p className="text-gray-400">AI Confidence</p>
                                  <p className="text-gray-900 dark:text-white">{(c.aiConfidence * 100).toFixed(0)}%</p>
                                </div>
                                <div>
                                  <p className="text-gray-400">Submitted</p>
                                  <p className="text-gray-900 dark:text-white">{formatDate(c.createdAt)}</p>
                                </div>
                              </div>
                            </div>

                            {/* Citizen Details */}
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                                Citizen Information
                              </p>
                              <div className="grid sm:grid-cols-3 gap-3 text-sm">
                                <div>
                                  <p className="text-xs text-gray-400">Name</p>
                                  <p className="font-semibold text-gray-900 dark:text-white">{c.citizen.name}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-400">Email</p>
                                  <p className="font-semibold text-gray-900 dark:text-white">{c.citizen.email}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-400">Phone</p>
                                  <p className="font-semibold text-gray-900 dark:text-white">{c.citizen.phone}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-400">Verification</p>
                                  <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                                    c.citizen.verified
                                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                      : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                                  }`}>
                                    {c.citizen.verified ? '✅ Verified' : '⚠️ Not Verified'}
                                  </span>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-400">Assigned Worker</p>
                                  <p className="font-semibold text-gray-900 dark:text-white">
                                    {c.assignedWorker?.name || 'Not assigned yet'}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Actions */}
                            {c.status === 'pending' && (
                              <div className="flex flex-wrap gap-2">
                                <button onClick={() => handleApprove(c._id)}
                                  className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-bold transition-colors">
                                  ✅ Approve
                                </button>
                                <button onClick={() => handleReject(c._id)}
                                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-bold transition-colors">
                                  ❌ Reject
                                </button>
                              </div>
                            )}
                            {(c.status === 'approved' || c.status === 'pending') && !c.assignedWorker && (
                              <button 
                                onClick={() => {
                                  setSelectedForAssign(c)
                                  setShowAssignModal(true)
                                }}
                                className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-bold transition-colors">
                                👷 Assign Worker
                              </button>
                            )}
                            {c.status === 'assigned' && c.assignedWorker && (
                              <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                                <div>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">Assigned to</p>
                                  <p className="font-bold text-purple-700 dark:text-purple-400">{c.assignedWorker.name}</p>
                                </div>
                                <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-2.5 py-1 rounded-full font-semibold">
                                  In Progress
                                </span>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )
              })}
            </motion.div>
          )}

          {/* ══════════════════════════════════════════════════ */}
          {/* TAB: USERS & WORKERS */}
          {/* ══════════════════════════════════════════════════ */}
          {activeTab === 'users' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">

              {/* Filters */}
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <input value={userSearch} onChange={e => setUserSearch(e.target.value)}
                    placeholder="Search by name or email..."
                    className="w-full pl-4 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm" />
                </div>
                <div className="flex gap-2">
                  {['', 'citizen', 'worker'].map(r => (
                    <button key={r} onClick={() => setUserRoleFilter(r)}
                      className={`px-4 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all ${
                        userRoleFilter === r
                          ? 'bg-purple-600 text-white'
                          : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                      }`}>
                      {r || 'All'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Unverified Alert */}
              {stats.unverified > 0 && (
                <div className="flex items-center gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-2xl">
                  <HiShieldCheck size={20} className="text-yellow-600 flex-shrink-0" />
                  <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
                    {stats.unverified} user{stats.unverified > 1 ? 's' : ''} pending ID verification
                  </p>
                  <button className="ml-auto text-xs bg-yellow-200 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-300 px-3 py-1.5 rounded-lg font-bold hover:bg-yellow-300 transition-colors">
                    Review All
                  </button>
                </div>
              )}

              {/* Users Table */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                      <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">User</th>
                      <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide hidden sm:table-cell">Contact</th>
                      <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">Role</th>
                      <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide hidden md:table-cell">Complaints</th>
                      <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">Status</th>
                      <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {filteredUsers.map((u, i) => (
                      <motion.tr key={u._id}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.04 }}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                              u.role === 'worker'
                                ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400'
                                : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                            }`}>
                              {u.name[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 dark:text-white">{u.name}</p>
                              <p className="text-xs text-gray-400 hidden md:block">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 hidden sm:table-cell">
                          <p className="text-gray-700 dark:text-gray-300">{u.phone}</p>
                          {u.specialty && <p className="text-xs text-gray-400">{u.specialty}</p>}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                            u.role === 'worker'
                              ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400'
                              : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                          }`}>
                            {u.role === 'worker' ? '👷' : '👤'} {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 hidden md:table-cell">
                          <button
                            onClick={() => {
                              setActiveTab('complaints')
                              // In real app: filter by this user
                            }}
                            className="flex items-center gap-1 text-purple-600 hover:underline font-semibold">
                            {u.complaints} <HiEye size={14} />
                          </button>
                        </td>
                        <td className="px-5 py-3.5">
                          {u.verified ? (
                            <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-2.5 py-1 rounded-full">
                              <HiCheckCircle size={12} /> Verified
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs font-bold text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 px-2.5 py-1 rounded-full">
                              ⚠️ Pending
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          {!u.verified && (
                            <button
                              onClick={() => {
                                toast.success(`✅ ${u.name}'s ID verified successfully!`)
                              }}
                              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition-colors">
                              Verify ID
                            </button>
                          )}
                          {u.verified && (
                            <span className="text-xs text-gray-400">Active</span>
                          )}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
                {filteredUsers.length === 0 && (
                  <div className="py-12 text-center text-gray-400">
                    <HiUsers size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="text-sm">No users found</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ══════════════════════════════════════════════════ */}
          {/* TAB: LIVE FEED */}
          {/* ══════════════════════════════════════════════════ */}
          {activeTab === 'live' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Live incoming complaints
                </span>
                <span className="text-xs text-gray-400">— updates every 8 seconds (demo)</span>
              </div>

              <div className="space-y-3">
                {complaints.map((c, i) => {
                  const st = STATUS_STYLES[c.status] || STATUS_STYLES.pending
                  return (
                    <motion.div key={c._id}
                      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className={`bg-white dark:bg-gray-900 rounded-2xl border p-4 flex items-center gap-4 ${
                        c.isEmergency
                          ? 'border-red-400 dark:border-red-600 bg-red-50/50 dark:bg-red-900/10'
                          : 'border-gray-200 dark:border-gray-800'
                      }`}>
                      <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xl flex-shrink-0">
                        {c.categoryIcon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{c.title}</p>
                          {c.isEmergency && <span className="text-red-500 text-sm flex-shrink-0">🚨</span>}
                        </div>
                        <p className="text-xs text-gray-400">
                          by <span className="font-semibold text-gray-600 dark:text-gray-300">{c.citizen.name}</span>
                          {c.citizen.verified ? ' ✅' : ' ⚠️'}
                          {' · '}{c.location?.address}
                          {' · '}{timeAgo(c.createdAt)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${st.bg} ${st.text}`}>
                          {st.label}
                        </span>
                        <span className="text-xs text-gray-400 font-mono">{c.complaintId}</span>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          )}

        </main>
      </div>

      {/* ── Assign Worker Modal ── */}
      <AnimatePresence>
        {showAssignModal && selectedForAssign && (
          <AssignWorkerModal
            complaint={selectedForAssign}
            onClose={() => {
              setShowAssignModal(false)
              setSelectedForAssign(null)
            }}
            onAssign={handleAssign}
          />
        )}
      </AnimatePresence>
    </div>
  )
}