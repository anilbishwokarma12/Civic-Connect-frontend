// src/pages/citizen/ComplaintDetail.jsx
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { complaintsAPI } from '../../api/complaints'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import ComplaintTimeline from '../../components/complaints/ComplaintTimeline'
import ComplaintMap from '../../components/complaints/ComplaintMap'
import ChatWindow from '../../components/chat/ChatWindow'
import { StatusBadge, PriorityBadge } from '../../components/complaints/StatusBadge'
import SkeletonLoader from '../../components/common/SkeletonLoader'
import QRCode from 'react-qr-code'
import { 
  HiArrowLeft, 
  HiQrCode, 
  HiChatBubbleLeftRight, 
  HiStar, 
  HiCamera, 
  HiCheckCircle,
  HiXMark
} from 'react-icons/hi2'
import { formatDate, timeAgo } from '../../utils/helpers'
import toast from 'react-hot-toast'

// ─── Status and Priority Helpers ───
const getStatusStyle = (status) => {
  const styles = {
    PENDING_REVIEW: { label: 'Pending Review', bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', icon: '⏳' },
    PENDING: { label: 'Pending', bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', icon: '⏳' },
    APPROVED: { label: 'Approved', bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400', icon: '✅' },
    REJECTED: { label: 'Rejected', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', icon: '❌' },
    ASSIGNED: { label: 'Assigned', bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400', icon: '👷' },
    IN_PROGRESS: { label: 'In Progress', bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', icon: '🔧' },
    COMPLETED: { label: 'Completed', bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', icon: '🎉' }
  }
  const key = status?.toUpperCase() || 'PENDING'
  return styles[key] || styles.PENDING
}

const getPriorityStyle = (priority) => {
  const styles = {
    LOW: { label: 'Low', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
    MEDIUM: { label: 'Medium', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
    HIGH: { label: 'High', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
    URGENT: { label: 'Emergency', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' }
  }
  const key = priority?.toUpperCase() || 'MEDIUM'
  return styles[key] || styles.MEDIUM
}

const CATEGORY_ICONS = {
  ROADS: '🛣️',
  WATER: '💧',
  ELECTRICITY: '⚡',
  SANITATION: '🗑️',
  STREETLIGHTS: '💡',
  DRAINAGE: '🌊',
  PARKS: '🌳',
  ANIMAL: '🐾',
  OTHER: '📋'
}

const CATEGORY_LABELS = {
  ROADS: 'Roads & Infrastructure',
  WATER: 'Water Supply',
  ELECTRICITY: 'Electricity',
  SANITATION: 'Sanitation & Waste',
  STREETLIGHTS: 'Street Lights',
  DRAINAGE: 'Drainage',
  PARKS: 'Parks & Recreation',
  ANIMAL: 'Stray Animals',
  OTHER: 'Other'
}

export default function ComplaintDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [complaint, setComplaint] = useState(null)
  const [timeline, setTimeline] = useState([])
  const [loading, setLoading] = useState(true)
  const [showChat, setShowChat] = useState(false)
  const [showQR, setShowQR] = useState(false)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)
  const [showImageModal, setShowImageModal] = useState(false)
  const [selectedImage, setSelectedImage] = useState(null)

  // ─── FETCH REAL COMPLAINT DATA ───
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        console.log('📋 Fetching complaint details for ID:', id)
        
        // ✅ Call the real API
        const response = await complaintsAPI.getById(id)
        console.log('📋 API Response:', response)
        
        // Extract data from ApiResponse wrapper
        const data = response?.data || response || {}
        console.log('📋 Extracted data:', data)
        
        // Map backend fields to frontend expectations
        const mappedComplaint = {
          id: data.id,
          complaintNumber: data.complaintNumber,
          title: data.title,
          description: data.description,
          category: data.category,
          priority: data.priority,
          status: data.status,
          isEmergency: data.emergency || false,
          emergencyReason: data.emergencyReason,
          address: data.address,
          latitude: data.latitude,
          longitude: data.longitude,
          images: data.images || [],
          aiConfidence: data.aiConfidence,
          aiValidate: data.aiValidate,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
          qrTrackingUrl: data.qrTrackingUrl,
          statusTimeLine: data.statusTimeLine || [],
          feedback: data.feedback || null,  // ✅ REAL FEEDBACK FROM BACKEND
          assignedWorker: data.assignedWorker || null,
          beforePhotos: data.beforePhotos || [],
          afterPhotos: data.afterPhotos || [],
          _original: data
        }
        
        setComplaint(mappedComplaint)
        setTimeline(mappedComplaint.statusTimeLine || [])
        
        // ✅ Check if feedback exists from backend
        if (data.feedback) {
          setFeedbackSubmitted(true)
        }
        
      } catch (error) {
        console.error('❌ Failed to load complaint:', error)
        console.error('❌ Error response:', error.response?.data)
        toast.error(error?.message || 'Failed to load complaint details')
      } finally {
        setLoading(false)
      }
    }
    
    if (id) {
      load()
    }
  }, [id])

  // ─── SUBMIT FEEDBACK (REAL API) ───
  const submitFeedback = async () => {
    if (!rating) {
      toast.error('Please select a rating')
      return
    }

    setSubmitting(true)
    try {
      // ✅ Call the real API
      await complaintsAPI.addFeedback(id, { 
        rating, 
        feedback: feedback.trim() || 'No comment provided' 
      })
      
      toast.success('Thank you for your feedback!')
      
      // ✅ Update local state with real feedback
      setComplaint(prev => ({
        ...prev,
        feedback: {
          rating,
          comment: feedback.trim() || 'No comment provided',
          submittedAt: new Date().toISOString()
        }
      }))
      setFeedbackSubmitted(true)
      setRating(0)
      setFeedback('')
    } catch (error) {
      console.error('❌ Failed to submit feedback:', error)
      toast.error(error?.message || 'Failed to submit feedback')
    } finally {
      setSubmitting(false)
    }
  }

  // ─── LOADING STATE ───
  if (loading) {
    return (
      <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 lg:ml-64">
          <Navbar onMenuClick={() => setSidebarOpen(true)} title="Complaint Details" />
          <div className="p-6">
            <SkeletonLoader count={1} />
          </div>
        </div>
      </div>
    )
  }

  // ─── NOT FOUND ───
  if (!complaint) {
    return (
      <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 lg:ml-64">
          <Navbar onMenuClick={() => setSidebarOpen(true)} title="Complaint Details" />
          <div className="p-6 text-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Complaint not found</h3>
            <button
              onClick={() => navigate('/my-complaints')}
              className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-xl"
            >
              Back to Complaints
            </button>
          </div>
        </div>
      </div>
    )
  }

  const isCompleted = complaint?.status === 'completed' || complaint?.status === 'COMPLETED'
  const hasFeedback = complaint?.feedback !== null && complaint?.feedback !== undefined

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Complaint Details" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Back + Actions */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <HiArrowLeft size={18} /> Back
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => setShowQR(!showQR)}
                className="btn-secondary text-sm py-2 px-3 flex items-center gap-1.5"
              >
                <HiQrCode size={16} /> QR
              </button>
              {complaint.status !== 'PENDING' && complaint.status !== 'REJECTED' && (
                <button
                  onClick={() => setShowChat(!showChat)}
                  className="btn-primary text-sm py-2 px-3 flex items-center gap-1.5"
                >
                  <HiChatBubbleLeftRight size={16} /> Chat
                </button>
              )}
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* ─── MAIN CONTENT ─── */}
            <div className="lg:col-span-2 space-y-6">
              {/* Complaint Info */}
              <div className="card p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                      {complaint.title}
                    </h2>
                    <p className="text-sm text-gray-400 font-mono">{complaint.complaintNumber}</p>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    <StatusBadge status={complaint.status} />
                    <PriorityBadge priority={complaint.priority} />
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">
                  {complaint.description}
                </p>

                {complaint.images?.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {complaint.images.map((img, i) => (
                      <div
                        key={i}
                        className="aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => {
                          setSelectedImage(img.imageUrl || img.url)
                          setShowImageModal(true)
                        }}
                      >
                        <img
                          src={img.imageUrl || img.url}
                          alt={`Complaint ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm">
                  <div>
                    <p className="text-gray-400 text-xs">Category</p>
                    <p className="font-medium text-gray-900 dark:text-white capitalize">
                      {CATEGORY_LABELS[complaint.category?.toUpperCase()] || complaint.category}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Submitted</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatDate(complaint.createdAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Last Updated</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {timeAgo(complaint.updatedAt)}
                    </p>
                  </div>
                </div>

                {/* AI Confidence */}
                {complaint.aiConfidence !== undefined && (
                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-4 text-sm">
                      <div>
                        <p className="text-gray-400 text-xs">AI Confidence</p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {(complaint.aiConfidence * 100).toFixed(0)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs">AI Validated</p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {complaint.aiValidate ? '✅ Yes' : '❌ No'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ── MAP ── */}
              {complaint.latitude && complaint.longitude && (
                <div className="card p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Location</h3>
                  <ComplaintMap
                    complaints={[{
                      location: {
                        lat: complaint.latitude,
                        lng: complaint.longitude,
                        address: complaint.address
                      }
                    }]}
                    center={[complaint.latitude, complaint.longitude]}
                    zoom={14}
                    height="250px"
                  />
                  {complaint.address && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                      📍 {complaint.address}
                    </p>
                  )}
                </div>
              )}

              {/* ── FEEDBACK SECTION (REAL) ── */}
              {isCompleted && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`card p-6 border-2 ${
                    hasFeedback || feedbackSubmitted
                      ? 'border-green-200 dark:border-green-800 bg-green-50/30 dark:bg-green-900/10'
                      : 'border-yellow-200 dark:border-yellow-800 bg-yellow-50/30 dark:bg-yellow-900/10'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-4">
                    <HiStar size={24} className={hasFeedback || feedbackSubmitted ? 'text-green-400' : 'text-yellow-400'} />
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      {hasFeedback || feedbackSubmitted ? 'Thank You for Your Feedback!' : 'Rate this Resolution'}
                    </h3>
                    {!hasFeedback && !feedbackSubmitted && (
                      <span className="ml-2 text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 px-2 py-0.5 rounded-full font-semibold">
                        Your feedback matters!
                      </span>
                    )}
                  </div>

                  {!hasFeedback && !feedbackSubmitted ? (
                    <>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        How satisfied are you with the resolution of your complaint?
                      </p>
                      <div className="flex gap-3 mb-4">
                        {[1, 2, 3, 4, 5].map(i => (
                          <button
                            key={i}
                            onClick={() => setRating(i)}
                            onMouseEnter={() => setHoverRating(i)}
                            onMouseLeave={() => setHoverRating(0)}
                            className="text-4xl transition-transform hover:scale-110 focus:outline-none"
                          >
                            <HiStar
                              className={`${
                                i <= (hoverRating || rating)
                                  ? 'text-yellow-400'
                                  : 'text-gray-300 dark:text-gray-600'
                              } transition-colors`}
                            />
                          </button>
                        ))}
                      </div>
                      {rating > 0 && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                          You rated: {rating} {rating === 1 ? 'star' : 'stars'}
                        </p>
                      )}
                      <textarea
                        value={feedback}
                        onChange={e => setFeedback(e.target.value)}
                        placeholder="Share your experience... What did you like? What could be improved?"
                        rows={3}
                        className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white resize-none mb-4"
                      />
                      <button
                        onClick={submitFeedback}
                        disabled={!rating || submitting}
                        className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                      >
                        {submitting ? (
                          <>
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting...
                          </>
                        ) : (
                          <>
                            <HiStar size={18} /> Submit Feedback
                          </>
                        )}
                      </button>
                      <p className="text-center text-xs text-gray-400 mt-3">
                        Your feedback helps us improve our services
                      </p>
                    </>
                  ) : (
                    // ── Existing Feedback from Backend ──
                    <div className="space-y-3">
                      <div className="flex gap-1 justify-center">
                        {[1, 2, 3, 4, 5].map(i => (
                          <HiStar
                            key={i}
                            size={28}
                            className={i <= (complaint?.feedback?.rating || 0)
                              ? 'text-yellow-400'
                              : 'text-gray-300 dark:text-gray-600'
                            }
                          />
                        ))}
                      </div>
                      {complaint?.feedback?.comment && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 text-center italic">
                          "{complaint.feedback.comment}"
                        </p>
                      )}
                      <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                        <HiCheckCircle size={14} className="text-green-500" />
                        <span>Submitted on {new Date(complaint?.feedback?.submittedAt || Date.now()).toLocaleDateString()}</span>
                      </div>
                      <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                        <p className="text-sm text-green-700 dark:text-green-400 font-medium">
                          ✅ Thank you for helping us improve!
                        </p>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            {/* ─── SIDEBAR ─── */}
            <div className="space-y-6">
              {/* QR Code */}
              {showQR && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="card p-6 text-center"
                >
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">QR Tracking Code</h3>
                  <div className="bg-white p-3 rounded-xl inline-block">
                    <QRCode value={complaint.qrTrackingUrl || `${window.location.origin}/track/${complaint.complaintNumber}`} size={150} />
                  </div>
                  <p className="text-xs text-gray-400 mt-3">Scan to track this complaint</p>
                </motion.div>
              )}

              {/* Timeline */}
              <div className="card p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Status Timeline</h3>
                <ComplaintTimeline timeline={timeline} />
              </div>

              {/* Assigned Worker */}
              {complaint.assignedWorker && (
                <div className="card p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Assigned Worker</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-700 dark:text-orange-400 font-semibold">
                      {complaint.assignedWorker.name?.[0]}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-gray-900 dark:text-white">
                        {complaint.assignedWorker.name}
                      </p>
                      <p className="text-xs text-gray-400">{complaint.assignedWorker.phone}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              <div className="card p-6">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Quick Actions</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => navigate('/my-complaints')}
                    className="w-full py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors text-center"
                  >
                    View All Complaints
                  </button>
                  {!isCompleted && (
                    <button
                      onClick={() => toast.info('Tracking complaint progress...')}
                      className="w-full py-2.5 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-xl font-medium transition-colors text-center"
                    >
                      Track Progress
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ─── CHAT ─── */}
          {showChat && complaint.assignedWorker && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card overflow-hidden"
              style={{ height: '480px' }}
            >
              <ChatWindow
                chatId={id}
                recipientName={complaint.assignedWorker?.name || 'Worker'}
                onClose={() => setShowChat(false)}
              />
            </motion.div>
          )}
        </main>
      </div>

      {/* ─── IMAGE MODAL ─── */}
      {showImageModal && selectedImage && (
        <div 
          className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
          onClick={() => setShowImageModal(false)}
        >
          <div className="relative max-w-4xl w-full">
            <button
              onClick={() => setShowImageModal(false)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
            >
              <HiXMark size={28} />
            </button>
            <img 
              src={selectedImage} 
              alt="Complaint full view"
              className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  )
}