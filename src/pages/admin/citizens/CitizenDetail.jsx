import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCitizenById, updateCitizen, verifyCitizen, suspendCitizen, sendWarning, addNote, deleteCitizen } from '../../../store/slices/citizensSlice'
import { fetchComplaints } from '../../../store/slices/complaintsSlice'
import Sidebar from '../../../components/common/Sidebar'
import Navbar from '../../../components/common/Navbar'
import Modal from '../../../components/common/Modal'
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
  HiShieldCheck,
  HiExclamationTriangle,
  HiUserPlus,
  HiBell,
  HiTrash,
  HiPlusCircle,
  HiMiniUser,
  HiIdentification,
  HiHome,
  HiBriefcase,
} from 'react-icons/hi2'

const STATUS_STYLES = {
  verified: { label: 'Verified', bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-500' },
  pending: { label: 'Pending', bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', dot: 'bg-yellow-500' },
  suspended: { label: 'Suspended', bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
  blocked: { label: 'Blocked', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', dot: 'bg-red-500' }
}

// ── Chat Modal ──
function ChatModal({ citizen, onClose }) {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([
    { id: 1, from: 'citizen', text: `Hi! I'm ${citizen.name}. I need help with my complaint.`, time: '10:30 AM' },
    { id: 2, from: 'admin', text: `Hello ${citizen.name}, how can I help you?`, time: '10:32 AM' },
    { id: 3, from: 'citizen', text: 'Can you check the status of my complaint?', time: '10:35 AM' },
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
    toast.success('Message sent to citizen')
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
            <img
              src={citizen.photo || `https://ui-avatars.com/api/?name=${citizen.name}&background=6366f1&color=fff&size=40`}
              alt={citizen.name}
              className="w-10 h-10 rounded-xl object-cover"
            />
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">{citizen.name}</h3>
              <p className="text-xs text-gray-400">{citizen.email}</p>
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

// ── Edit Citizen Modal ──
function EditCitizenModal({ citizen, onClose, onSave }) {
  const [form, setForm] = useState({
    name: citizen.name || '',
    email: citizen.email || '',
    phone: citizen.phone || '',
    address: citizen.address || '',
    province: citizen.province || '',
    district: citizen.district || '',
    municipality: citizen.municipality || '',
    ward: citizen.ward || '',
    gender: citizen.gender || '',
    dob: citizen.dob || '',
    occupation: citizen.occupation || '',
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
        className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Edit Citizen</h3>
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
          <input
            type="text"
            placeholder="Address"
            value={form.address}
            onChange={(e) => setForm({...form, address: e.target.value})}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Province"
              value={form.province}
              onChange={(e) => setForm({...form, province: e.target.value})}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
            />
            <input
              type="text"
              placeholder="District"
              value={form.district}
              onChange={(e) => setForm({...form, district: e.target.value})}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Municipality"
              value={form.municipality}
              onChange={(e) => setForm({...form, municipality: e.target.value})}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
            />
            <input
              type="number"
              placeholder="Ward"
              value={form.ward}
              onChange={(e) => setForm({...form, ward: e.target.value})}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.gender}
              onChange={(e) => setForm({...form, gender: e.target.value})}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
            >
              <option value="">Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <input
              type="date"
              placeholder="Date of Birth"
              value={form.dob}
              onChange={(e) => setForm({...form, dob: e.target.value})}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
            />
          </div>
          <input
            type="text"
            placeholder="Occupation"
            value={form.occupation}
            onChange={(e) => setForm({...form, occupation: e.target.value})}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
          />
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

// ── Add Note Modal ──
function AddNoteModal({ citizen, onClose, onSave }) {
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!note.trim()) return
    setSaving(true)
    await onSave(note)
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
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Add Internal Note</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
            <HiXMark size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <textarea
            placeholder="Enter note about this citizen..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white resize-none"
          />
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving || !note.trim()}
            className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl font-bold transition-colors">
            {saving ? 'Saving...' : 'Add Note'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Send Warning Modal ──
function SendWarningModal({ citizen, onClose, onSend }) {
  const [reason, setReason] = useState('')
  const [sending, setSending] = useState(false)

  const handleSend = async () => {
    if (!reason.trim()) {
      toast.error('Please enter a reason')
      return
    }
    setSending(true)
    await onSend(reason)
    setSending(false)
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
          <h3 className="text-xl font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
            <HiExclamationTriangle size={20} /> Send Warning
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
            <HiXMark size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Send a warning to <span className="font-semibold text-gray-900 dark:text-white">{citizen.name}</span>
          </p>
          <textarea
            placeholder="Enter warning reason..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 dark:text-white resize-none"
          />
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors">
            Cancel
          </button>
          <button onClick={handleSend} disabled={sending || !reason.trim()}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl font-bold transition-colors">
            {sending ? 'Sending...' : 'Send Warning'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Suspend Modal ──
function SuspendModal({ citizen, onClose, onSuspend }) {
  const [reason, setReason] = useState('')
  const [duration, setDuration] = useState('7')
  const [suspending, setSuspending] = useState(false)

  const handleSuspend = async () => {
    if (!reason.trim()) {
      toast.error('Please enter a reason')
      return
    }
    setSuspending(true)
    await onSuspend({ reason, duration })
    setSuspending(false)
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
          <h3 className="text-xl font-bold text-orange-600 dark:text-orange-400 flex items-center gap-2">
            <HiXMark size={20} /> Suspend Citizen
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
            <HiXMark size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Suspend <span className="font-semibold text-gray-900 dark:text-white">{citizen.name}</span>'s account
          </p>
          <textarea
            placeholder="Enter suspension reason..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white resize-none"
          />
          <div>
            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide block mb-1.5">Duration (days)</label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
            >
              <option value="1">1 day</option>
              <option value="3">3 days</option>
              <option value="7">7 days</option>
              <option value="14">14 days</option>
              <option value="30">30 days</option>
              <option value="permanent">Permanent</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors">
            Cancel
          </button>
          <button onClick={handleSuspend} disabled={suspending || !reason.trim()}
            className="flex-1 py-2.5 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-xl font-bold transition-colors">
            {suspending ? 'Suspending...' : 'Suspend'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Delete Modal ──
function DeleteModal({ citizen, onClose, onDelete }) {
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    await onDelete()
    setDeleting(false)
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
          <h3 className="text-xl font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
            <HiTrash size={20} /> Delete Citizen
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
            <HiXMark size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
            <p className="text-sm text-red-700 dark:text-red-400">
              ⚠️ Are you sure you want to delete <span className="font-bold">{citizen.name}</span>'s account?
            </p>
            <p className="text-xs text-red-600 dark:text-red-500 mt-2">
              This action cannot be undone. All data associated with this citizen will be permanently removed.
            </p>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors">
            Cancel
          </button>
          <button onClick={handleDelete} disabled={deleting}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl font-bold transition-colors">
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Main Component ──
export default function CitizenDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showChat, setShowChat] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [showNote, setShowNote] = useState(false)
  const [showSuspend, setShowSuspend] = useState(false)
  const [showWarning, setShowWarning] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  const { selected: citizen, loading: citizenLoading } = useSelector(s => s.citizens)
  const { list: complaints } = useSelector(s => s.complaints)

  // Get citizen's complaints
  const citizenComplaints = complaints?.filter(c => 
    c.citizen?._id === id || c.citizen === id
  ) || []

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await dispatch(fetchCitizenById(id))
      await dispatch(fetchComplaints())
      setLoading(false)
    }
    loadData()
  }, [dispatch, id])

  const handleEdit = async (data) => {
    try {
      await dispatch(updateCitizen({ id, data })).unwrap()
      toast.success('Citizen updated successfully')
      setShowEdit(false)
      await dispatch(fetchCitizenById(id))
    } catch (error) {
      toast.error('Failed to update citizen')
    }
  }

  const handleAddNote = async (note) => {
    try {
      await dispatch(addNote({ id, note })).unwrap()
      toast.success('Note added successfully')
      setShowNote(false)
      await dispatch(fetchCitizenById(id))
    } catch (error) {
      toast.error('Failed to add note')
    }
  }

  const handleSendWarning = async (reason) => {
    try {
      await dispatch(sendWarning({ id, reason })).unwrap()
      toast.success('Warning sent successfully')
      setShowWarning(false)
      await dispatch(fetchCitizenById(id))
    } catch (error) {
      toast.error('Failed to send warning')
    }
  }

  const handleSuspend = async ({ reason, duration }) => {
    try {
      await dispatch(suspendCitizen({ id, reason, duration })).unwrap()
      toast.success('Citizen suspended successfully')
      setShowSuspend(false)
      await dispatch(fetchCitizenById(id))
    } catch (error) {
      toast.error('Failed to suspend citizen')
    }
  }

  const handleDelete = async () => {
    try {
      await dispatch(deleteCitizen(id)).unwrap()
      toast.success('Citizen deleted successfully')
      setShowDelete(false)
      navigate('/admin/citizens')
    } catch (error) {
      toast.error('Failed to delete citizen')
    }
  }

  if (loading || citizenLoading || !citizen) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading citizen details...</p>
          </div>
        </div>
      </div>
    )
  }

  const statusStyle = STATUS_STYLES[citizen.status] || STATUS_STYLES.pending
  const complaintStats = {
    total: citizenComplaints.length,
    pending: citizenComplaints.filter(c => c.status === 'pending').length,
    inProgress: citizenComplaints.filter(c => c.status === 'in_progress' || c.status === 'approved').length,
    completed: citizenComplaints.filter(c => c.status === 'completed').length,
  }

  const completionRate = complaintStats.total > 0 
    ? Math.round((complaintStats.completed / complaintStats.total) * 100) 
    : 0

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar title="Citizen Details" onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {/* Back Button */}
          <button
            onClick={() => navigate('/admin/citizens')}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-4"
          >
            <HiArrowLeft className="w-5 h-5" />
            <span>Back to Citizens</span>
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
                  <img
                    src={citizen.photo || `https://ui-avatars.com/api/?name=${citizen.name}&background=6366f1&color=fff&size=100`}
                    alt={citizen.name}
                    className="w-24 h-24 rounded-2xl object-cover flex-shrink-0"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{citizen.name}</h1>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${statusStyle.bg} ${statusStyle.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} /> {statusStyle.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1.5"><HiIdentification size={16} /> {citizen.citizenshipNo || 'N/A'}</span>
                      <span className="flex items-center gap-1.5"><HiEnvelope size={16} /> {citizen.email}</span>
                      <span className="flex items-center gap-1.5"><HiPhone size={16} /> {citizen.phone || 'N/A'}</span>
                      <span className="flex items-center gap-1.5"><HiCalendar size={16} /> Joined {new Date(citizen.joinedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Stats Cards */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-2 sm:grid-cols-4 gap-4"
              >
                {[
                  { label: 'Total Complaints', value: complaintStats.total, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
                  { label: 'Pending', value: complaintStats.pending, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
                  { label: 'In Progress', value: complaintStats.inProgress, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' },
                  { label: 'Resolved', value: complaintStats.completed, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
                ].map((s, i) => (
                  <div key={i} className={`${s.bg} rounded-xl p-4 text-center`}>
                    <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-gray-500">{s.label}</p>
                  </div>
                ))}
              </motion.div>

              {/* Completion Rate */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <div className="flex justify-between text-sm text-gray-500 mb-1">
                  <span>Complaint Resolution Rate</span>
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
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Rating:</span>
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map(i => (
                        <HiStar key={i} size={18}
                          className={i <= Math.round(citizen.rating || 4) ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'} />
                      ))}
                    </div>
                    <span className="text-sm font-bold text-gray-900 dark:text-white">{citizen.rating || 4.0}</span>
                    <span className="text-xs text-gray-400">/ 5.0</span>
                  </div>
                </div>
              </motion.div>

              {/* Recent Complaints */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Recent Complaints ({complaintStats.total})
                  </h3>
                  <Link to="/admin/complaints" className="text-sm text-purple-600 hover:underline">
                    View All
                  </Link>
                </div>

                {citizenComplaints.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <HiDocumentText size={32} className="mx-auto mb-3 opacity-30" />
                    <p>No complaints submitted yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {citizenComplaints.slice(0, 3).map((complaint) => (
                      <Link
                        key={complaint._id}
                        to={`/admin/complaints/${complaint._id}`}
                        className="block p-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-2xl flex-shrink-0">{complaint.categoryIcon || '📋'}</span>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 dark:text-white">{complaint.title}</p>
                            <p className="text-xs text-gray-400 font-mono">{complaint.complaintId}</p>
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
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </motion.div>

              {/* Activity Timeline */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Activity Timeline</h3>
                <div className="space-y-4">
                  {(citizen.activity || []).slice(0, 5).map((activity, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        activity.type === 'registered' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                        activity.type === 'verified' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                        activity.type === 'complaint_submitted' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' :
                        activity.type === 'complaint_resolved' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' :
                        activity.type === 'warning' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                        activity.type === 'suspended' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' :
                        'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                      }`}>
                        {activity.type === 'registered' && <HiUserPlus size={14} />}
                        {activity.type === 'verified' && <HiCheckCircle size={14} />}
                        {activity.type === 'complaint_submitted' && <HiDocumentText size={14} />}
                        {activity.type === 'complaint_resolved' && <HiCheckCircle size={14} />}
                        {activity.type === 'warning' && <HiExclamationTriangle size={14} />}
                        {activity.type === 'suspended' && <HiXMark size={14} />}
                        {!['registered','verified','complaint_submitted','complaint_resolved','warning','suspended'].includes(activity.type) && <HiClock size={14} />}
                      </div>
                      <div>
                        <p className="text-sm text-gray-900 dark:text-white">{activity.description}</p>
                        <p className="text-xs text-gray-400">{new Date(activity.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Sidebar - 1/3 */}
            <div className="space-y-6">
              {/* Citizen Information */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Citizen Information</h4>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Citizenship</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{citizen.citizenshipNo || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Gender</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{citizen.gender || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">DOB</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{citizen.dob ? new Date(citizen.dob).toLocaleDateString() : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Occupation</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{citizen.occupation || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-gray-100 dark:border-gray-800">
                    <span className="text-gray-500">Address</span>
                    <span className="font-semibold text-gray-900 dark:text-white text-right">{citizen.address || 'N/A'}</span>
                  </div>
                  <div className="text-xs text-gray-400 space-y-1">
                    <p>Province: {citizen.province || 'N/A'}</p>
                    <p>District: {citizen.district || 'N/A'}</p>
                    <p>Municipality: {citizen.municipality || 'N/A'}</p>
                    <p>Ward: {citizen.ward || 'N/A'}</p>
                  </div>
                </div>
              </motion.div>

              {/* Documents */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Uploaded Documents</h4>
                <div className="space-y-2">
                  {(citizen.documents || []).map((doc) => (
                    <div key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <HiDocumentText size={18} className="text-gray-400" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{doc.name}</p>
                        <p className="text-xs text-gray-400">{doc.type}</p>
                      </div>
                      <button className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                        View
                      </button>
                    </div>
                  ))}
                  {(!citizen.documents || citizen.documents.length === 0) && (
                    <p className="text-sm text-gray-400 text-center py-4">No documents uploaded</p>
                  )}
                </div>
              </motion.div>

              {/* Notes */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Internal Notes</h4>
                  <button
                    onClick={() => setShowNote(true)}
                    className="text-purple-600 hover:text-purple-700 text-sm font-medium flex items-center gap-1"
                  >
                    <HiPlusCircle size={14} /> Add
                  </button>
                </div>
                <div className="space-y-3">
                  {(citizen.notes || []).slice(0, 3).map((note) => (
                    <div key={note.id} className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
                      <p className="text-sm text-gray-700 dark:text-gray-300">{note.text}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {note.createdBy} · {new Date(note.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                  {(!citizen.notes || citizen.notes.length === 0) && (
                    <p className="text-sm text-gray-400 text-center py-4">No notes added</p>
                  )}
                </div>
              </motion.div>

              {/* Warnings */}
              {(citizen.warnings && citizen.warnings.length > 0) && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-red-200 dark:border-red-800 p-6"
                >
                  <h4 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-4 flex items-center gap-2">
                    <HiExclamationTriangle size={16} /> Warnings
                  </h4>
                  <div className="space-y-2">
                    {(citizen.warnings || []).map((warning) => (
                      <div key={warning.id} className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                        <p className="text-sm text-red-700 dark:text-red-300">{warning.reason}</p>
                        <p className="text-xs text-red-400 mt-1">
                          Issued: {new Date(warning.issuedAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Actions</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => setShowChat(true)}
                    className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <HiChatBubbleLeftRight size={18} /> Chat with Citizen
                  </button>
                  <button
                    onClick={() => setShowEdit(true)}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <HiPencil size={18} /> Edit Citizen
                  </button>
                  {!citizen.verified && (
                    <button
                      onClick={() => navigate(`/admin/citizens/verify/${citizen._id}`)}
                      className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <HiShieldCheck size={18} /> Verify Citizen
                    </button>
                  )}
                  <button
                    onClick={() => setShowWarning(true)}
                    className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <HiExclamationTriangle size={18} /> Send Warning
                  </button>
                  <button
                    onClick={() => setShowSuspend(true)}
                    className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <HiXMark size={18} /> Suspend Citizen
                  </button>
                  <button
                    onClick={() => setShowDelete(true)}
                    className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <HiTrash size={18} /> Delete Citizen
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showChat && <ChatModal citizen={citizen} onClose={() => setShowChat(false)} />}
        {showEdit && <EditCitizenModal citizen={citizen} onClose={() => setShowEdit(false)} onSave={handleEdit} />}
        {showNote && <AddNoteModal citizen={citizen} onClose={() => setShowNote(false)} onSave={handleAddNote} />}
        {showWarning && <SendWarningModal citizen={citizen} onClose={() => setShowWarning(false)} onSend={handleSendWarning} />}
        {showSuspend && <SuspendModal citizen={citizen} onClose={() => setShowSuspend(false)} onSuspend={handleSuspend} />}
        {showDelete && <DeleteModal citizen={citizen} onClose={() => setShowDelete(false)} onDelete={handleDelete} />}
      </AnimatePresence>
    </div>
  )
}