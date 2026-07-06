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
} from 'react-icons/hi2'
import { formatDate, timeAgo } from '../../utils/helpers'
import toast from 'react-hot-toast'

// ── DUMMY DATA FOR TESTING ──
const DUMMY_COMPLAINT = {
  _id: 'c003',
  complaintId: 'CC-G7H8I9',
  title: 'Water pipe burst emergency',
  description: 'Underground water pipe has burst near Gandhi Nagar school. Water is flooding the road and entering nearby homes.',
  category: 'water',
  priority: 'emergency',
  status: 'completed',
  isEmergency: true,
  location: {
    address: 'Gandhi Nagar, School Road',
    lat: 28.6300,
    lng: 77.2200
  },
  citizen: {
    _id: 'user_001',
    name: 'Rahul Sharma',
    email: 'rahul@example.com',
    phone: '+91 9876543210'
  },
  assignedWorker: {
    _id: 'worker_001',
    name: 'Rajan Kumar',
    phone: '+91 9876543212'
  },
  // ── BEFORE/AFTER PHOTOS ──
  beforePhotos: [
    'https://images.unsplash.com/photo-1584661454329-d5665f4a63ea?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1584661454329-d5665f4a63ea?w=400&h=300&fit=crop'
  ],
  afterPhotos: [
    'https://images.unsplash.com/photo-1584661454329-d5665f4a63ea?w=400&h=300&fit=crop&crop=center',
    'https://images.unsplash.com/photo-1584661454329-d5665f4a63ea?w=400&h=300&fit=crop&crop=center'
  ],
  // ── FEEDBACK (null means no feedback yet) ──
  feedback: null,
  createdAt: new Date(Date.now() - 172800000).toISOString(),
  updatedAt: new Date(Date.now() - 86400000).toISOString(),
  timeline: [
    {
      status: 'pending',
      notes: 'Emergency complaint submitted',
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      updatedBy: 'Rahul Sharma'
    },
    {
      status: 'approved',
      notes: 'Emergency escalated',
      createdAt: new Date(Date.now() - 171000000).toISOString(),
      updatedBy: 'Anjali Verma'
    },
    {
      status: 'assigned',
      notes: 'Emergency team dispatched',
      createdAt: new Date(Date.now() - 170000000).toISOString(),
      updatedBy: 'Anjali Verma'
    },
    {
      status: 'in_progress',
      notes: 'Repair in progress',
      createdAt: new Date(Date.now() - 168000000).toISOString(),
      updatedBy: 'Rajan Kumar'
    },
    {
      status: 'completed',
      notes: 'Pipe repaired and road cleared',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedBy: 'Rajan Kumar'
    }
  ]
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

  useEffect(() => {
    const load = async () => {
      try {
        // ── BACKEND INTEGRATION POINT ──
        // Replace with your actual API call:
        // const [cRes, tRes] = await Promise.all([
        //   complaintsAPI.getById(id),
        //   complaintsAPI.getTimeline(id)
        // ])
        // setComplaint(cRes.data)
        // setTimeline(tRes.data || [])
        
        // ── USING DUMMY DATA FOR TESTING ──
        await new Promise(resolve => setTimeout(resolve, 800))
        setComplaint(DUMMY_COMPLAINT)
        setTimeline(DUMMY_COMPLAINT.timeline || [])
      } catch (error) {
        toast.error('Failed to load complaint')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const submitFeedback = async () => {
    if (!rating) {
      toast.error('Please select a rating')
      return
    }

    setSubmitting(true)
    try {
      // ── BACKEND INTEGRATION POINT ──
      // Replace with your actual API call:
      // await complaintsAPI.addFeedback(id, { 
      //   rating, 
      //   feedback: feedback.trim() || 'No comment provided' 
      // })
      
      // ── SIMULATE API CALL ──
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      toast.success('Thank you for your feedback!')
      
      // Update local state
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
      toast.error('Failed to submit feedback')
    } finally {
      setSubmitting(false)
    }
  }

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

  const isCompleted = complaint?.status === 'completed'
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
              {complaint.status !== 'pending' && complaint.status !== 'rejected' && (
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
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Complaint Info */}
              <div className="card p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                      {complaint.title}
                    </h2>
                    <p className="text-sm text-gray-400 font-mono">{complaint.complaintId}</p>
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
                        className="aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800"
                      >
                        <img
                          src={img}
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
                      {complaint.category}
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
              </div>

              {/* ── BEFORE/AFTER PHOTOS ── */}
              {isCompleted && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card p-6 border-2 border-green-200 dark:border-green-800"
                >
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <HiCamera size={20} className="text-gray-500" />
                    Work Completed
                    <span className="ml-2 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full font-semibold">
                      ✅ Verified by Admin
                    </span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Before Photos */}
                    <div>
                      <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
                        Before
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        {complaint.beforePhotos?.length > 0 ? (
                          complaint.beforePhotos.map((photo, i) => (
                            <div
                              key={i}
                              className="rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 aspect-video"
                            >
                              <img
                                src={photo}
                                alt={`Before ${i + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))
                        ) : (
                          <div className="col-span-2 text-center text-sm text-gray-400 py-4">
                            No before photos available
                          </div>
                        )}
                      </div>
                    </div>

                    {/* After Photos */}
                    <div>
                      <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span>
                        After
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        {complaint.afterPhotos?.length > 0 ? (
                          complaint.afterPhotos.map((photo, i) => (
                            <div
                              key={i}
                              className="rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 aspect-video ring-2 ring-green-400"
                            >
                              <img
                                src={photo}
                                alt={`After ${i + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))
                        ) : (
                          <div className="col-span-2 text-center text-sm text-gray-400 py-4">
                            No after photos available
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                      <HiCheckCircle size={24} className="text-green-500 mx-auto mb-2" />
                      <p className="text-sm text-green-700 dark:text-green-400">
                        ✅ This complaint has been verified and completed by the admin.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Map */}
              {complaint.location?.lat && (
                <div className="card p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Location</h3>
                  <ComplaintMap
                    complaints={[complaint]}
                    center={[complaint.location.lat, complaint.location.lng]}
                    zoom={14}
                    height="250px"
                  />
                </div>
              )}

              {/* ── RATING & FEEDBACK SECTION ── */}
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
                    // ── Existing Feedback Display ──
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

            {/* Sidebar */}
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
                    <QRCode value={`${window.location.origin}/complaints/${id}`} size={150} />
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

          {/* Chat */}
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
    </div>
  )
}