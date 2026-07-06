import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { fetchAssistanceRequests, updateAssistanceRequest } from '../../store/slices/assistanceSlice'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import toast from 'react-hot-toast'

import {
  HiPaperAirplane,
  HiCheckCircle,
  HiXMark,
  HiClock,
  HiExclamationTriangle,
  HiUser,
  HiDocumentText,
  HiWrenchScrewdriver,
  HiTruck,
  HiUserGroup,
  HiShieldCheck,
  HiChatBubbleLeftRight,
} from 'react-icons/hi2'

const ASSISTANCE_TYPES = {
  materials: { label: 'Materials', icon: HiWrenchScrewdriver, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  tools: { label: 'Tools', icon: HiWrenchScrewdriver, color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30' },
  workers: { label: 'Extra Workers', icon: HiUserGroup, color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30' },
  vehicle: { label: 'Vehicle', icon: HiTruck, color: 'text-orange-600', bg: 'bg-orange-100 dark:bg-orange-900/30' },
  safety: { label: 'Safety Issue', icon: HiShieldCheck, color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30' },
  other: { label: 'Other', icon: HiDocumentText, color: 'text-gray-600', bg: 'bg-gray-100 dark:bg-gray-800' },
}

const PRIORITY_STYLES = {
  low: { label: 'Low', color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30' },
  medium: { label: 'Medium', color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
  high: { label: 'High', color: 'text-orange-600', bg: 'bg-orange-100 dark:bg-orange-900/30' },
  urgent: { label: 'Urgent', color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30' },
}

const STATUS_STYLES = {
  pending: { label: 'Pending', color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/30', icon: HiClock },
  approved: { label: 'Approved', color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30', icon: HiCheckCircle },
  rejected: { label: 'Rejected', color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30', icon: HiXMark },
  completed: { label: 'Completed', color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30', icon: HiCheckCircle },
}

export default function AssistanceManagement() {
  const dispatch = useDispatch()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [showReplyModal, setShowReplyModal] = useState(false)
  const [replyMessage, setReplyMessage] = useState('')

  const { list: requests = [], loading: requestsLoading } = useSelector(state => state.assistance || { list: [], loading: true })

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await dispatch(fetchAssistanceRequests())
      setLoading(false)
    }
    loadData()
  }, [dispatch])

  const handleApprove = async (id) => {
    try {
      await dispatch(updateAssistanceRequest({ 
        id, 
        data: { status: 'approved' } 
      })).unwrap()
      toast.success('Assistance request approved!')
    } catch (error) {
      toast.error('Failed to approve request')
    }
  }

  const handleReject = async (id) => {
    if (!window.confirm('Reject this assistance request?')) return
    try {
      await dispatch(updateAssistanceRequest({ 
        id, 
        data: { status: 'rejected' } 
      })).unwrap()
      toast.success('Assistance request rejected')
    } catch (error) {
      toast.error('Failed to reject request')
    }
  }

  const handleReply = async (id) => {
    if (!replyMessage.trim()) {
      toast.error('Please enter a reply message')
      return
    }
    try {
      await dispatch(updateAssistanceRequest({ 
        id, 
        data: { 
          reply: replyMessage,
          status: 'approved' 
        } 
      })).unwrap()
      toast.success('Reply sent to worker!')
      setShowReplyModal(false)
      setReplyMessage('')
    } catch (error) {
      toast.error('Failed to send reply')
    }
  }

  const filteredRequests = requests.filter(r => {
    if (!statusFilter) return true
    return r.status === statusFilter
  })

  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
  }

  const isLoading = loading || requestsLoading

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar title="Assistance Requests" onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Assistance Requests</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Manage and respond to worker assistance requests
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Requests', value: stats.total, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30', icon: HiPaperAirplane },
              { label: 'Pending', value: stats.pending, color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/30', icon: HiClock },
              { label: 'Approved', value: stats.approved, color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30', icon: HiCheckCircle },
              { label: 'Rejected', value: stats.rejected, color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30', icon: HiXMark },
            ].map((s, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 flex items-center gap-4"
              >
                <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                  <s.icon size={18} className={s.color} />
                </div>
                <div>
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-gray-400">{s.label}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Filter */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setStatusFilter('')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                !statusFilter ? 'bg-purple-600 text-white' : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-purple-300'
              }`}
            >
              All
            </button>
            {Object.entries(STATUS_STYLES).map(([key, style]) => (
              <button
                key={key}
                onClick={() => setStatusFilter(key === statusFilter ? '' : key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  statusFilter === key
                    ? `${style.bg} ${style.color} ring-1 ring-current`
                    : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-purple-300'
                }`}
              >
                {style.label}
              </button>
            ))}
          </div>

          {/* Requests List */}
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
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
          ) : filteredRequests.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-14 text-center">
              <HiPaperAirplane size={48} className="mx-auto text-gray-300 dark:text-gray-700 mb-4" />
              <h3 className="font-bold text-gray-700 dark:text-gray-300 mb-2">No assistance requests</h3>
              <p className="text-sm text-gray-400">All requests have been handled</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRequests.map((request) => {
                const type = ASSISTANCE_TYPES[request.type] || ASSISTANCE_TYPES.other
                const priority = PRIORITY_STYLES[request.priority] || PRIORITY_STYLES.medium
                const status = STATUS_STYLES[request.status] || STATUS_STYLES.pending
                const StatusIcon = status.icon

                return (
                  <motion.div
                    key={request._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`bg-white dark:bg-gray-900 rounded-2xl border p-5 transition-all ${
                      request.status === 'pending' 
                        ? 'border-yellow-200 dark:border-yellow-800 shadow-sm' 
                        : 'border-gray-200 dark:border-gray-800'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                      {/* Type Icon */}
                      <div className={`w-12 h-12 rounded-xl ${type.bg} flex items-center justify-center flex-shrink-0`}>
                        <type.icon size={20} className={type.color} />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="font-bold text-gray-900 dark:text-white">
                            {type.label} Request
                          </h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${priority.bg} ${priority.color}`}>
                            {priority.label}
                          </span>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${status.bg} ${status.color}`}>
                            <StatusIcon size={12} />
                            {status.label}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{request.message}</p>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <HiUser size={12} /> {request.workerName || 'Worker'}
                          </span>
                          <span>•</span>
                          <span>Task: {request.taskTitle}</span>
                          <span>•</span>
                          <span>{new Date(request.createdAt).toLocaleString()}</span>
                        </div>
                        {request.reply && (
                          <div className="mt-2 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                            <p className="text-sm text-purple-700 dark:text-purple-400">
                              <span className="font-semibold">Reply:</span> {request.reply}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {request.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(request._id)}
                              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
                            >
                              <HiCheckCircle size={14} /> Approve
                            </button>
                            <button
                              onClick={() => handleReject(request._id)}
                              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
                            >
                              <HiXMark size={14} /> Reject
                            </button>
                          </>
                        )}
                        {request.status !== 'rejected' && (
                          <button
                            onClick={() => {
                              setSelectedRequest(request)
                              setShowReplyModal(true)
                            }}
                            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
                          >
                            <HiChatBubbleLeftRight size={14} /> Reply
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </main>
      </div>

      {/* Reply Modal */}
      <AnimatePresence>
        {showReplyModal && selectedRequest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowReplyModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full p-6 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <HiChatBubbleLeftRight size={20} className="text-purple-600" />
                  Reply to Worker
                </h3>
                <button
                  onClick={() => setShowReplyModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
                >
                  <HiXMark size={20} className="text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Worker: <span className="font-semibold text-gray-900 dark:text-white">{selectedRequest.workerName}</span></p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Task: <span className="font-semibold text-gray-900 dark:text-white">{selectedRequest.taskTitle}</span></p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Request: <span className="text-gray-700 dark:text-gray-300">{selectedRequest.message}</span></p>
                </div>

                <textarea
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder="Type your reply..."
                  rows={4}
                  className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white resize-none"
                />

                <button
                  onClick={() => handleReply(selectedRequest._id)}
                  className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <HiPaperAirplane size={18} /> Send Reply
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}