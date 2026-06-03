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
import { HiArrowLeft, HiQrCode, HiChatBubbleLeftRight, HiStar } from 'react-icons/hi2'
import { formatDate, timeAgo } from '../../utils/helpers'
import toast from 'react-hot-toast'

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

  useEffect(() => {
    const load = async () => {
      try {
        const [cRes, tRes] = await Promise.all([
          complaintsAPI.getById(id),
          complaintsAPI.getTimeline(id)
        ])
        setComplaint(cRes.data)
        setTimeline(tRes.data || [])
      } catch { toast.error('Failed to load complaint') }
      finally { setLoading(false) }
    }
    load()
  }, [id])

  const submitFeedback = async () => {
    if (!rating) { toast.error('Please select a rating'); return }
    try {
      await complaintsAPI.addFeedback(id, { rating, feedback })
      toast.success('Thank you for your feedback!')
    } catch { toast.error('Failed to submit feedback') }
  }

  if (loading) return <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
    <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    <div className="flex-1 lg:ml-64"><Navbar onMenuClick={() => setSidebarOpen(true)} title="Complaint Details" />
      <div className="p-6"><SkeletonLoader count={1} /></div></div>
  </div>

  if (!complaint) return null

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Complaint Details" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Back + Actions */}
          <div className="flex items-center justify-between">
            <button onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
              <HiArrowLeft size={18} /> Back
            </button>
            <div className="flex gap-2">
              <button onClick={() => setShowQR(!showQR)} className="btn-secondary text-sm py-2 px-3 flex items-center gap-1.5">
                <HiQrCode size={16} /> QR
              </button>
              {complaint.status !== 'pending' && complaint.status !== 'rejected' && (
                <button onClick={() => setShowChat(!showChat)} className="btn-primary text-sm py-2 px-3 flex items-center gap-1.5">
                  <HiChatBubbleLeftRight size={16} /> Chat
                </button>
              )}
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-6">
              <div className="card p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{complaint.title}</h2>
                    <p className="text-sm text-gray-400 font-mono">{complaint.complaintId}</p>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    <StatusBadge status={complaint.status} />
                    <PriorityBadge priority={complaint.priority} />
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">{complaint.description}</p>

                {complaint.images?.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {complaint.images.map((img, i) => (
                      <div key={i} className="aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                        <img src={img} alt={`Complaint ${i + 1}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm">
                  <div>
                    <p className="text-gray-400 text-xs">Category</p>
                    <p className="font-medium text-gray-900 dark:text-white capitalize">{complaint.category}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Submitted</p>
                    <p className="font-medium text-gray-900 dark:text-white">{formatDate(complaint.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Last Updated</p>
                    <p className="font-medium text-gray-900 dark:text-white">{timeAgo(complaint.updatedAt)}</p>
                  </div>
                </div>
              </div>

              {/* Map */}
              {complaint.location?.lat && (
                <div className="card p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Location</h3>
                  <ComplaintMap
                    complaints={[complaint]}
                    center={[complaint.location.lat, complaint.location.lng]}
                    zoom={14} height="250px"
                  />
                </div>
              )}

              {/* Feedback */}
              {complaint.status === 'completed' && !complaint.feedback && (
                <div className="card p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Rate this Resolution</h3>
                  <div className="flex gap-2 mb-4">
                    {[1, 2, 3, 4, 5].map(i => (
                      <button key={i}
                        onClick={() => setRating(i)}
                        onMouseEnter={() => setHoverRating(i)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="text-3xl transition-transform hover:scale-110">
                        <HiStar className={i <= (hoverRating || rating) ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-700'} />
                      </button>
                    ))}
                  </div>
                  <textarea value={feedback} onChange={e => setFeedback(e.target.value)}
                    placeholder="Share your experience..." rows={3}
                    className="input-field resize-none mb-3" />
                  <button onClick={submitFeedback} className="btn-primary">Submit Feedback</button>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* QR Code */}
              {showQR && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className="card p-6 text-center">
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
                    <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center
                      text-orange-700 dark:text-orange-400 font-semibold">
                      {complaint.assignedWorker.name?.[0]}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-gray-900 dark:text-white">{complaint.assignedWorker.name}</p>
                      <p className="text-xs text-gray-400">{complaint.assignedWorker.phone}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Chat */}
          {showChat && complaint.assignedWorker && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="card overflow-hidden" style={{ height: '480px' }}>
              <ChatWindow chatId={id} recipientName={complaint.assignedWorker?.name || 'Worker'}
                onClose={() => setShowChat(false)} />
            </motion.div>
          )}
        </main>
      </div>
    </div>
  )
}