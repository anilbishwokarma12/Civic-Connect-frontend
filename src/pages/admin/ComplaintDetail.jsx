import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { fetchComplaints, updateComplaintStatus } from '../../store/slices/complaintsSlice'
import { fetchWorkers } from '../../store/slices/workersSlice'
import { complaintsAPI } from '../../api/complaints'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import Modal from '../../components/common/Modal'
import { StatusBadge, PriorityBadge } from '../../components/complaints/StatusBadge'
import { COMPLAINT_CATEGORIES } from '../../utils/constants'
import { timeAgo, formatDate } from '../../utils/helpers'
import toast from 'react-hot-toast'

import {
  HiArrowLeft,
  HiMapPin,
  HiClock,
  HiCamera,
  HiUser,
  HiEnvelope,
  HiPhone,
  HiCalendar,
  HiCheckCircle,
  HiXCircle,
  HiUserGroup,
  HiDocumentText,
  HiChatBubbleLeftRight,
  HiPaperClip,
} from 'react-icons/hi2'

export default function ComplaintDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [selectedWorker, setSelectedWorker] = useState('')
  const [loading, setLoading] = useState(true)

  const { list: complaints } = useSelector((state) => state.complaints) || {}
  const { list: workers } = useSelector((state) => state.workers) || {}

  // Find the complaint
  const complaint = complaints?.find(c => c._id === id)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await dispatch(fetchComplaints({}))
      await dispatch(fetchWorkers())
      setLoading(false)
    }
    loadData()
  }, [dispatch, id])

  const handleApprove = async () => {
    try {
      await dispatch(updateComplaintStatus({
        id: complaint._id,
        status: 'approved',
        notes: 'Approved by admin'
      })).unwrap()
      toast.success('✅ Complaint approved successfully')
      await dispatch(fetchComplaints({}))
    } catch (error) {
      toast.error('Failed to approve complaint')
    }
  }

  const handleReject = async () => {
    try {
      await dispatch(updateComplaintStatus({
        id: complaint._id,
        status: 'rejected',
        notes: 'Rejected by admin'
      })).unwrap()
      toast.success('❌ Complaint rejected')
      await dispatch(fetchComplaints({}))
    } catch (error) {
      toast.error('Failed to reject complaint')
    }
  }

  const handleAssign = async () => {
    if (!selectedWorker) {
      toast.error('Please select a worker')
      return
    }

    try {
      await complaintsAPI.assign(complaint._id, selectedWorker)
      await dispatch(fetchComplaints({}))
      setShowAssignModal(false)
      setSelectedWorker('')
      toast.success('✅ Worker assigned successfully!')
    } catch (error) {
      toast.error('Failed to assign worker')
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading complaint details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!complaint) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center">
            <HiDocumentText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Complaint not found</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">The complaint you're looking for doesn't exist.</p>
            <button
              onClick={() => navigate('/admin/complaints')}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    )
  }

  const category = COMPLAINT_CATEGORIES.find(c => c.value === complaint.category)

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar title="Complaint Details" onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {/* Back Button */}
          <button
            onClick={() => navigate('/admin/complaints')}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-4"
          >
            <HiArrowLeft className="w-5 h-5" />
            <span>Back to Complaints</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content - 2/3 width */}
            <div className="lg:col-span-2 space-y-6">
              {/* Complaint Header */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-3xl">
                      {category?.icon || '📋'}
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        {complaint.title}
                      </h1>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                          {complaint.complaintId}
                        </span>
                        <StatusBadge status={complaint.status} />
                        <PriorityBadge priority={complaint.priority} />
                      </div>
                    </div>
                  </div>
                  {complaint.isEmergency && (
                    <span className="flex items-center gap-2 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-xl text-sm font-bold">
                      🚨 Emergency
                    </span>
                  )}
                </div>

                {/* Full Description */}
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Description</h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {complaint.description}
                  </p>
                </div>

                {/* Meta Info */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <div>
                    <p className="text-xs text-gray-400">Category</p>
                    <p className="font-medium text-gray-900 dark:text-white capitalize">
                      {complaint.category}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Department</p>
                    <p className="font-medium text-gray-900 dark:text-white capitalize">
                      {complaint.department || 'Not assigned'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">AI Confidence</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {complaint.aiConfidence ? `${(complaint.aiConfidence * 100).toFixed(0)}%` : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Submitted</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatDate(complaint.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Location */}
                {complaint.location?.address && (
                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Location</h3>
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <HiMapPin className="w-5 h-5 text-gray-400" />
                      <span>{complaint.location.address}</span>
                      {complaint.location.lat && complaint.location.lng && (
                        <a
                          href={`https://www.google.com/maps?q=${complaint.location.lat},${complaint.location.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline text-sm"
                        >
                          View on Map
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* Images */}
                {complaint.images && complaint.images.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Attachments</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {complaint.images.map((img, index) => (
                        <div key={index} className="rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 aspect-video">
                          <img src={img} alt={`Attachment ${index + 1}`} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Timeline / Activity */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Activity Timeline
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                      <HiDocumentText className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-900 dark:text-white">Complaint submitted</p>
                      <p className="text-xs text-gray-400">{timeAgo(complaint.createdAt)}</p>
                    </div>
                  </div>

                  {complaint.status === 'approved' && (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                        <HiCheckCircle className="w-4 h-4 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-900 dark:text-white">Complaint approved by admin</p>
                        <p className="text-xs text-gray-400">Just now</p>
                      </div>
                    </div>
                  )}

                  {complaint.assignedWorker && (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                        <HiUserGroup className="w-4 h-4 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-900 dark:text-white">
                          Assigned to {complaint.assignedWorker.name}
                        </p>
                        <p className="text-xs text-gray-400">Just now</p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Sidebar - 1/3 width */}
            <div className="space-y-6">
              {/* Citizen Information */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
                  <HiUser className="w-5 h-5" />
                  Submitted By
                </h3>

                {complaint.citizen && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-lg font-bold text-blue-700 dark:text-blue-400">
                        {complaint.citizen.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {complaint.citizen.name}
                        </p>
                        <div className="flex items-center gap-1 mt-0.5">
                          {complaint.citizen.verified ? (
                            <span className="flex items-center gap-1 text-xs text-green-600">
                              <HiCheckCircle className="w-4 h-4" /> Verified
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs text-yellow-600">
                              ⚠️ Not Verified
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <HiEnvelope className="w-4 h-4 text-gray-400" />
                        <span>{complaint.citizen.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <HiPhone className="w-4 h-4 text-gray-400" />
                        <span>{complaint.citizen.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <HiCalendar className="w-4 h-4 text-gray-400" />
                        <span>Joined {formatDate(complaint.citizen.joinedAt) || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Assigned Worker */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
              >
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
                  <HiUserGroup className="w-5 h-5" />
                  Assigned Worker
                </h3>

                {complaint.assignedWorker ? (
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-lg font-bold text-purple-700 dark:text-purple-400">
                      {complaint.assignedWorker.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {complaint.assignedWorker.name}
                      </p>
                      <p className="text-xs text-gray-400">Worker</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-400">No worker assigned yet</p>
                    {(complaint.status === 'approved' || complaint.status === 'pending') && (
                      <button
                        onClick={() => setShowAssignModal(true)}
                        className="mt-3 px-4 py-2 bg-purple-600 text-white rounded-xl text-sm font-medium hover:bg-purple-700 transition-colors"
                      >
                        Assign Worker
                      </button>
                    )}
                  </div>
                )}
              </motion.div>

              {/* Actions */}
              {(complaint.status === 'pending' || complaint.status === 'approved') && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
                >
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Actions</h3>
                  <div className="space-y-2">
                    {complaint.status === 'pending' && (
                      <>
                        <button
                          onClick={handleApprove}
                          className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                        >
                          <HiCheckCircle className="w-5 h-5" /> Approve Complaint
                        </button>
                        <button
                          onClick={handleReject}
                          className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                        >
                          <HiXCircle className="w-5 h-5" /> Reject Complaint
                        </button>
                      </>
                    )}
                    {(complaint.status === 'approved' || complaint.status === 'pending') && !complaint.assignedWorker && (
                      <button
                        onClick={() => setShowAssignModal(true)}
                        className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                      >
                        <HiUserGroup className="w-5 h-5" /> Assign Worker
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Assign Worker Modal */}
      <Modal
        isOpen={showAssignModal}
        onClose={() => {
          setShowAssignModal(false)
          setSelectedWorker('')
        }}
        title="Assign Worker to Complaint"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Assign a worker to handle this complaint:
          </p>
          <select
            value={selectedWorker}
            onChange={(e) => setSelectedWorker(e.target.value)}
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="">Select a worker...</option>
            {workers?.map((worker) => (
              <option key={worker._id} value={worker._id}>
                {worker.name} {worker.specialty ? `- ${worker.specialty}` : ''}
              </option>
            ))}
          </select>

          <button
            onClick={handleAssign}
            disabled={!selectedWorker}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors"
          >
            Assign Worker
          </button>
        </div>
      </Modal>
    </div>
  )
}