import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  fetchWorkers, createWorker, updateWorker, deleteWorker
} from '../../store/slices/workersSlice'
import Sidebar from '../../components/common/Sidebar'
import Navbar  from '../../components/common/Navbar'
import toast   from 'react-hot-toast'
import {
  HiPlus, HiTrash, HiPencil, HiStar, HiCheckCircle, HiClock,
  HiXMark, HiMagnifyingGlass, HiUserGroup, HiChatBubbleLeftRight,
  HiPhone, HiEnvelope, HiEye, HiArrowLeft, HiPaperAirplane,
  HiShieldCheck, HiWrenchScrewdriver, HiBriefcase, HiChartBar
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
  purple: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400', btn: 'bg-purple-600 hover:bg-purple-700' },
  cyan:   { bg: 'bg-cyan-100 dark:bg-cyan-900/30',     text: 'text-cyan-700 dark:text-cyan-400',     btn: 'bg-cyan-600 hover:bg-cyan-700'     },
  yellow: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', btn: 'bg-yellow-600 hover:bg-yellow-700' },
  green:  { bg: 'bg-green-100 dark:bg-green-900/30',   text: 'text-green-700 dark:text-green-400',   btn: 'bg-green-600 hover:bg-green-700'   },
  blue:   { bg: 'bg-blue-100 dark:bg-blue-900/30',     text: 'text-blue-700 dark:text-blue-400',     btn: 'bg-blue-600 hover:bg-blue-700'     },
  red:    { bg: 'bg-red-100 dark:bg-red-900/30',       text: 'text-red-700 dark:text-red-400',       btn: 'bg-red-600 hover:bg-red-700'       },
  teal:   { bg: 'bg-teal-100 dark:bg-teal-900/30',     text: 'text-teal-700 dark:text-teal-400',     btn: 'bg-teal-600 hover:bg-teal-700'     }
}

const getDeptStyle = (dept) => {
  const d = DEPT[dept?.toLowerCase()]
  if (!d) return { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400', icon: '👷', label: dept || 'General' }
  const c = COLOR_MAP[d.color]
  return { ...c, icon: d.icon, label: d.label }
}

const STATUS_CONFIG = {
  available: { label: 'Available', bg: 'bg-green-100 dark:bg-green-900/30',   text: 'text-green-700 dark:text-green-400',   dot: 'bg-green-500'  },
  busy:      { label: 'Busy',      bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
  offline:   { label: 'Offline',   bg: 'bg-gray-100 dark:bg-gray-800',        text: 'text-gray-600 dark:text-gray-400',     dot: 'bg-gray-400'   }
}

const SPECIALTIES = [
  'Road Maintenance & Pothole Repair', 'Street Lighting',
  'Pipe Repair & Water Supply', 'Drainage Cleaning',
  'Electrical Faults & Transformer', 'Waste Collection',
  'Animal Control & Stray Management', 'Park Maintenance',
  'General Maintenance'
]

const BLANK_FORM = {
  name: '', email: '', phone: '', department: '',
  specialty: '', status: 'available', rating: 4.0
}

// ── Chat Window ────────────────────────────────────────────────
function ChatWindow({ worker, onClose }) {
  const [msg, setMsg]       = useState('')
  const [msgs, setMsgs]     = useState([
    { id: 1, from: 'worker', text: `Hi! I'm ${worker.name}. How can I help?`, time: '10:30 AM' },
    { id: 2, from: 'admin',  text: 'Please update me on your current task status.', time: '10:32 AM' },
    { id: 3, from: 'worker', text: 'Working on it, will update shortly!', time: '10:35 AM' }
  ])

  const send = () => {
    if (!msg.trim()) return
    setMsgs(prev => [...prev, {
      id: Date.now(), from: 'admin', text: msg,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }])
    setMsg('')
    setTimeout(() => {
      setMsgs(prev => [...prev, {
        id: Date.now() + 1, from: 'worker',
        text: 'Got your message! I\'ll get back to you soon.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }])
    }, 1500)
  }

  const ds = getDeptStyle(worker.department)

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden"
        style={{ maxHeight: '90vh' }}
        onClick={e => e.stopPropagation()}>

        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <div className={`w-11 h-11 rounded-xl ${ds.bg} ${ds.text} flex items-center justify-center font-bold text-lg`}>
            {worker.name[0]}
          </div>
          <div className="flex-1">
            <p className="font-bold text-gray-900 dark:text-white">{worker.name}</p>
            <div className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${STATUS_CONFIG[worker.status]?.dot || 'bg-gray-400'}`} />
              <span className="text-xs text-gray-400 capitalize">{worker.status} · {ds.label}</span>
            </div>
          </div>
          <button onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
            <HiXMark size={18} className="text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0" style={{ maxHeight: '350px' }}>
          <AnimatePresence initial={false}>
            {msgs.map(m => (
              <motion.div key={m.id}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.from === 'admin' ? 'justify-end' : 'justify-start'}`}>
                {m.from === 'worker' && (
                  <div className={`w-7 h-7 rounded-full ${ds.bg} ${ds.text} flex items-center justify-center text-xs font-bold mr-2 flex-shrink-0 mt-1`}>
                    {worker.name[0]}
                  </div>
                )}
                <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                  m.from === 'admin'
                    ? 'bg-purple-600 text-white rounded-tr-sm'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-sm'
                }`}>
                  <p className="text-sm leading-relaxed">{m.text}</p>
                  <p className={`text-xs mt-1 ${m.from === 'admin' ? 'text-purple-200' : 'text-gray-400'}`}>{m.time}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800">
          <div className="flex gap-2 items-end bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-2">
            <textarea value={msg} onChange={e => setMsg(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              placeholder="Type a message..."
              rows={1}
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none resize-none" />
            <button onClick={send} disabled={!msg.trim()}
              className="w-8 h-8 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-colors flex-shrink-0">
              <HiPaperAirplane size={14} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

// ── Add / Edit Form Modal ─────────────────────────────────────
function WorkerFormModal({ worker, onClose, onSave }) {
  const [form, setForm] = useState(worker ? {
    name: worker.name || '', email: worker.email || '', phone: worker.phone || '',
    department: worker.department || '', specialty: worker.specialty || '',
    status: worker.status || 'available', rating: worker.rating || 4.0
  } : { ...BLANK_FORM })

  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.name.trim())  e.name  = 'Name is required'
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = 'Valid email required'
    if (!form.department) e.department = 'Department is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)
    await new Promise(r => setTimeout(r, 600))
    onSave(form)
    setSaving(false)
  }

  const Field = ({ label, err, children }) => (
    <div>
      <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
        {label}
      </label>
      {children}
      {err && <p className="text-red-500 text-xs mt-1">{err}</p>}
    </div>
  )

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 16 }} animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 16 }}
        className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}>

        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <h3 className="font-bold text-gray-900 dark:text-white text-lg">
            {worker ? '✏️ Edit Worker' : '➕ Add Worker'}
          </h3>
          <button onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <HiXMark size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4" style={{ maxHeight: '70vh' }}>
          <Field label="Full Name *" err={errors.name}>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Rajan Kumar"
              className={`w-full px-4 py-3 rounded-xl border text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${
                errors.name ? 'border-red-400' : 'border-gray-300 dark:border-gray-700'
              }`} />
          </Field>

          <Field label="Email *" err={errors.email}>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="worker@civic.gov"
              className={`w-full px-4 py-3 rounded-xl border text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${
                errors.email ? 'border-red-400' : 'border-gray-300 dark:border-gray-700'
              }`} />
          </Field>

          <Field label="Phone">
            <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              placeholder="+91 9876543210"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500" />
          </Field>

          <Field label="Department *" err={errors.department}>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {Object.entries(DEPT).map(([key, d]) => {
                const c = COLOR_MAP[d.color]
                return (
                  <button key={key} type="button"
                    onClick={() => setForm(f => ({ ...f, department: key }))}
                    className={`p-2.5 rounded-xl border-2 text-center transition-all ${
                      form.department === key
                        ? `${c.bg} ${c.text} border-current`
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 text-gray-500 dark:text-gray-400'
                    }`}>
                    <span className="text-xl block">{d.icon}</span>
                    <span className="text-xs font-semibold mt-0.5 block">{d.label}</span>
                  </button>
                )
              })}
            </div>
          </Field>

          <Field label="Specialty">
            <select value={form.specialty} onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500">
              <option value="">Select specialty...</option>
              {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Status">
            <div className="flex gap-2">
              {Object.entries(STATUS_CONFIG).map(([key, s]) => (
                <button key={key} type="button"
                  onClick={() => setForm(f => ({ ...f, status: key }))}
                  className={`flex-1 py-2.5 rounded-xl border-2 text-xs font-bold transition-all ${
                    form.status === key
                      ? `${s.bg} ${s.text} border-current`
                      : 'border-gray-200 dark:border-gray-700 text-gray-400 hover:border-gray-300'
                  }`}>
                  <span className={`inline-block w-1.5 h-1.5 rounded-full ${s.dot} mr-1.5`} />
                  {s.label}
                </button>
              ))}
            </div>
          </Field>

          <Field label={`Rating: ${form.rating.toFixed(1)}`}>
            <div className="space-y-2">
              <input type="range" min="0" max="5" step="0.1"
                value={form.rating}
                onChange={e => setForm(f => ({ ...f, rating: parseFloat(e.target.value) }))}
                className="w-full accent-purple-600" />
              <div className="flex justify-between text-xs text-gray-400">
                <span>0</span><span>2.5</span><span>5.0</span>
              </div>
            </div>
          </Field>
        </div>

        <div className="px-5 py-4 border-t border-gray-200 dark:border-gray-800 flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium text-sm transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2">
            {saving
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</>
              : <>{worker ? 'Save Changes' : 'Add Worker'}</>
            }
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────
export default function WorkerManagement() {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen]     = useState(false)
  const [search, setSearch]               = useState('')
  const [deptFilter, setDeptFilter]       = useState('')
  const [statusFilter, setStatusFilter]   = useState('')
  const [formModal, setFormModal]         = useState(false)
  const [editingWorker, setEditingWorker] = useState(null)
  const [chatWorker, setChatWorker]       = useState(null)

  const dispatch = useDispatch()
  const { list: workers = [], loading } = useSelector(s => s.workers)
  const { list: complaints = [] }       = useSelector(s => s.complaints)

  useEffect(() => { dispatch(fetchWorkers()) }, [dispatch])

  // Stats
  const stats = useMemo(() => ({
    total:     workers.length,
    available: workers.filter(w => w.status === 'available').length,
    busy:      workers.filter(w => w.status === 'busy').length,
    offline:   workers.filter(w => w.status === 'offline').length,
    avgRating: workers.length
      ? (workers.reduce((s, w) => s + (w.rating || 0), 0) / workers.length).toFixed(1)
      : '0.0'
  }), [workers])

  // Filter
  const filtered = useMemo(() => workers.filter(w => {
    const q = search.toLowerCase()
    const matchSearch = !q || w.name?.toLowerCase().includes(q)
      || w.email?.toLowerCase().includes(q)
      || w.specialty?.toLowerCase().includes(q)
      || w.department?.toLowerCase().includes(q)
    const matchDept   = !deptFilter   || w.department === deptFilter
    const matchStatus = !statusFilter || w.status === statusFilter
    return matchSearch && matchDept && matchStatus
  }), [workers, search, deptFilter, statusFilter])

  const getWorkload = (id) => {
    const tasks = complaints.filter(c => c.assignedWorker?._id === id || c.assignedWorker === id)
    return {
      assigned:   tasks.filter(c => c.status === 'assigned').length,
      inProgress: tasks.filter(c => c.status === 'in_progress').length,
      completed:  tasks.filter(c => c.status === 'completed').length
    }
  }

  const handleSave = async (data) => {
    try {
      if (editingWorker) {
        await dispatch(updateWorker({ id: editingWorker._id, data }))
        toast.success('Worker updated!')
      } else {
        await dispatch(createWorker({ ...data, avatar: data.name?.[0]?.toUpperCase() || 'W' }))
        toast.success('Worker added!')
      }
      setFormModal(false)
      setEditingWorker(null)
    } catch { toast.error('Operation failed') }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove ${name} from the system?`)) return
    await dispatch(deleteWorker(id))
    toast.success('Worker removed')
  }

  const openEdit = (w) => { setEditingWorker(w); setFormModal(true) }
  const openAdd  = () => { setEditingWorker(null); setFormModal(true) }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Worker Management" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">

          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Worker Management</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Manage field workers by department and track their workload
              </p>
            </div>
            <button onClick={openAdd}
              className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-purple-500/20">
              <HiPlus size={18} /> Add Worker
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Total Workers',  value: stats.total,     color: 'text-blue-600',   bg: 'bg-blue-100 dark:bg-blue-900/30',     icon: HiUserGroup       },
              { label: 'Available',      value: stats.available, color: 'text-green-600',  bg: 'bg-green-100 dark:bg-green-900/30',   icon: HiCheckCircle     },
              { label: 'Busy',           value: stats.busy,      color: 'text-orange-600', bg: 'bg-orange-100 dark:bg-orange-900/30', icon: HiWrenchScrewdriver },
              { label: 'Offline',        value: stats.offline,   color: 'text-gray-500',   bg: 'bg-gray-100 dark:bg-gray-800',        icon: HiXMark           },
              { label: 'Avg Rating',     value: `⭐ ${stats.avgRating}`, color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/30', icon: HiStar }
            ].map((s, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 flex flex-col gap-2">
                <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center`}>
                  <s.icon size={18} className={s.color} />
                </div>
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-400">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Filters */}
          <div className="space-y-3">
            <div className="relative">
              <HiMagnifyingGlass size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, email, department, specialty..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm transition-all" />
            </div>

            <div className="flex flex-wrap gap-2">
              <button onClick={() => setDeptFilter('')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  !deptFilter ? 'bg-purple-600 text-white' : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-purple-300'
                }`}>All Depts</button>
              {Object.entries(DEPT).map(([k, d]) => (
                <button key={k} onClick={() => setDeptFilter(k === deptFilter ? '' : k)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    deptFilter === k
                      ? `${COLOR_MAP[d.color].bg} ${COLOR_MAP[d.color].text} ring-1 ring-current`
                      : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-purple-300'
                  }`}>
                  {d.icon} {d.label}
                </button>
              ))}
              <div className="w-px bg-gray-200 dark:bg-gray-700 mx-1" />
              {Object.entries(STATUS_CONFIG).map(([k, s]) => (
                <button key={k} onClick={() => setStatusFilter(k === statusFilter ? '' : k)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    statusFilter === k
                      ? `${s.bg} ${s.text} ring-1 ring-current`
                      : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-purple-300'
                  }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} /> {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Worker Cards */}
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 animate-pulse">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-14 text-center">
              <HiUserGroup size={48} className="mx-auto text-gray-300 dark:text-gray-700 mb-4" />
              <h3 className="font-bold text-gray-700 dark:text-gray-300 mb-2">No workers found</h3>
              <p className="text-sm text-gray-400 mb-5">Try different filters or add a new worker</p>
              <button onClick={openAdd}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-sm transition-colors">
                <HiPlus size={16} /> Add First Worker
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-gray-400 px-1">{filtered.length} worker{filtered.length !== 1 ? 's' : ''} found</p>
              <AnimatePresence>
                {filtered.map((w, i) => {
                  const ds  = getDeptStyle(w.department)
                  const sc  = STATUS_CONFIG[w.status] || STATUS_CONFIG.available
                  const wl  = getWorkload(w._id)
                  const tot = wl.assigned + wl.inProgress + wl.completed
                  const pct = tot > 0 ? Math.round((wl.inProgress / tot) * 100) : 0

                  return (
                    <motion.div key={w._id} layout
                      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }} transition={{ delay: i * 0.05 }}
                      className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 hover:shadow-md hover:border-purple-200 dark:hover:border-purple-800 transition-all duration-200 cursor-pointer"
                      onClick={() => navigate(`/admin/workers/${w._id}`)}>

                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">

                        {/* Avatar + Info */}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className={`w-12 h-12 rounded-xl ${ds.bg} ${ds.text} flex items-center justify-center font-bold text-lg flex-shrink-0`}>
                            {w.name[0]}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h3 className="font-bold text-gray-900 dark:text-white">{w.name}</h3>
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${sc.bg} ${sc.text}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />{sc.label}
                              </span>
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${ds.bg} ${ds.text}`}>
                                {ds.icon} {ds.label}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
                              <span className="flex items-center gap-1"><HiEnvelope size={12} />{w.email}</span>
                              <span className="flex items-center gap-1"><HiPhone size={12} />{w.phone || 'N/A'}</span>
                              {w.specialty && <span className="hidden sm:block truncate max-w-40">{w.specialty}</span>}
                            </div>
                            <div className="flex items-center gap-1 mt-1.5">
                              {[1,2,3,4,5].map(i => (
                                <HiStar key={i} size={12}
                                  className={i <= Math.round(w.rating || 4) ? 'text-yellow-400' : 'text-gray-200 dark:text-gray-700'} />
                              ))}
                              <span className="text-xs text-gray-400 ml-1">{(w.rating || 4.0).toFixed(1)}</span>
                              <span className="text-xs text-gray-300 dark:text-gray-600 mx-1">·</span>
                              <span className="text-xs text-gray-400">{w.tasksCompleted || 0} done</span>
                            </div>
                          </div>
                        </div>

                        {/* Workload Stats */}
                        <div className="flex items-center gap-4 flex-shrink-0">
                          {[
                            { label: 'Assigned',    value: wl.assigned,   color: 'text-blue-600'   },
                            { label: 'In Progress', value: wl.inProgress, color: 'text-orange-500' },
                            { label: 'Done',        value: wl.completed,  color: 'text-green-600'  }
                          ].map(s => (
                            <div key={s.label} className="text-center">
                              <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                              <p className="text-xs text-gray-400">{s.label}</p>
                            </div>
                          ))}
                          <div className="w-14 hidden sm:block">
                            <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                              <div className="h-full bg-purple-600 rounded-full transition-all"
                                style={{ width: `${Math.min(pct, 100)}%` }} />
                            </div>
                            <p className="text-xs text-gray-400 text-center mt-1">{pct}% load</p>
                          </div>
                        </div>

                        {/* Single View Button */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/admin/workers/${w._id}`)
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium text-sm transition-all shadow-lg shadow-purple-500/20"
                          >
                            <HiEye size={16} />
                            View Details
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          )}

        </main>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {formModal && (
          <WorkerFormModal
            worker={editingWorker}
            onClose={() => { setFormModal(false); setEditingWorker(null) }}
            onSave={handleSave}
          />
        )}
        {chatWorker && (
          <ChatWindow worker={chatWorker} onClose={() => setChatWorker(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}