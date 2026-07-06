import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import imageCompression from 'browser-image-compression'
import { useDispatch, useSelector } from 'react-redux'
import { createAssistanceRequest } from '../../store/slices/assistanceSlice'
import { workersAPI } from '../../api/workers'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import ComplaintMap from '../../components/complaints/ComplaintMap'
import ChatWindow from '../../components/chat/ChatWindow'
import { StatusBadge, PriorityBadge } from '../../components/complaints/StatusBadge'
import { formatDate, timeAgo } from '../../utils/helpers'
import { 
  HiArrowLeft, 
  HiCamera, 
  HiChatBubbleLeftRight, 
  HiCheckCircle, 
  HiMapPin, 
  HiPhoto, 
  HiXMark,
  HiPaperAirplane,
  HiWrenchScrewdriver,
  HiTruck,
  HiUserGroup,
  HiShieldCheck,
  HiDocumentText,
  HiExclamationTriangle,
  HiClock
} from 'react-icons/hi2'
import toast from 'react-hot-toast'

const MOCK_TASK = {
  _id: '1', title: 'Fix pothole on MG Road', complaintId: 'CC-A1B2C3',
  description: 'Large pothole near main intersection causing accidents and traffic jams. Needs immediate repair with asphalt.',
  category: 'roads', priority: 'high', status: 'in_progress',
  location: { address: 'MG Road, Block 4, Near Bus Stop', lat: 20.5937, lng: 78.9629 },
  createdAt: new Date(Date.now() - 7200000).toISOString(),
  citizen: { name: 'Ramesh Kumar', phone: '+91 9876543210' },
  assignedAt: new Date(Date.now() - 3600000).toISOString(),
  images: []
}

// ── Request Assistance Modal ──
function RequestAssistanceModal({ task, onClose, onSubmit }) {
  const [type, setType] = useState('')
  const [message, setMessage] = useState('')
  const [priority, setPriority] = useState('medium')
  const [submitting, setSubmitting] = useState(false)

  const assistanceTypes = [
    { value: 'materials', label: 'Need Materials', icon: HiWrenchScrewdriver, color: 'text-blue-600' },
    { value: 'tools', label: 'Need Tools', icon: HiWrenchScrewdriver, color: 'text-purple-600' },
    { value: 'workers', label: 'Need Extra Workers', icon: HiUserGroup, color: 'text-green-600' },
    { value: 'vehicle', label: 'Need Vehicle', icon: HiTruck, color: 'text-orange-600' },
    { value: 'safety', label: 'Safety Issue', icon: HiShieldCheck, color: 'text-red-600' },
    { value: 'other', label: 'Other', icon: HiDocumentText, color: 'text-gray-600' },
  ]

  const handleSubmit = async () => {
    if (!type) {
      toast.error('Please select a request type')
      return
    }
    if (!message.trim()) {
      toast.error('Please enter a message')
      return
    }

    setSubmitting(true)
    await onSubmit({ type, message, priority })
    setSubmitting(false)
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
        className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            🆘 Request Assistance
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
            <HiXMark size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Request help for: <span className="font-semibold text-gray-900 dark:text-white">{task?.title}</span>
          </p>

          {/* Request Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Request Type <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {assistanceTypes.map(({ value, label, icon: Icon, color }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setType(value)}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${
                    type === value
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400'
                      : 'border-gray-200 dark:border-gray-700 hover:border-purple-300 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Icon size={20} className={`mx-auto mb-1 ${type === value ? 'text-purple-600' : color}`} />
                  <span className="text-xs font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Priority</label>
            <div className="flex gap-2">
              {['low', 'medium', 'high', 'urgent'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`flex-1 py-2 rounded-xl border-2 text-xs font-bold capitalize transition-all ${
                    priority === p
                      ? p === 'urgent' ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700' :
                        p === 'high' ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20 text-orange-700' :
                        p === 'medium' ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700' :
                        'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700'
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Message <span className="text-red-500">*</span>
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe what you need..."
              rows={3}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white resize-none"
            />
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
          >
            {submitting ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
            ) : (
              <><HiPaperAirplane size={18} /> Send Request</>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Completion Success Modal ──
function CompletionSuccessModal({ task, onClose }) {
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
        className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full p-8 shadow-2xl text-center"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <HiCheckCircle size={40} className="text-green-600" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Task Completed! 🎉</h3>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          The citizen will now verify the work.
        </p>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 mt-4 text-left">
          <p className="text-sm text-yellow-700 dark:text-yellow-400 flex items-start gap-2">
            <HiClock size={18} className="flex-shrink-0 mt-0.5" />
            <span>Citizen has been notified. They will review the before/after photos and accept or report issues.</span>
          </p>
        </div>
        <button
          onClick={onClose}
          className="mt-6 w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold transition-colors"
        >
          Go to Dashboard
        </button>
      </motion.div>
    </motion.div>
  )
}

// ── Main Component ──
export default function TaskDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [task, setTask] = useState(MOCK_TASK)
  const [showChat, setShowChat] = useState(false)
  const [beforeImages, setBeforeImages] = useState([])
  const [afterImages, setAfterImages] = useState([])
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState('details')
  const [showAssistance, setShowAssistance] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  const { user } = useSelector(state => state.auth)

  const onDropBefore = useCallback(async (files) => {
    const compressed = await Promise.all(files.map(async f => {
      const comp = await imageCompression(f, { maxSizeMB: 1 })
      return { file: comp, url: URL.createObjectURL(comp) }
    }))
    setBeforeImages(prev => [...prev, ...compressed].slice(0, 3))
  }, [])

  const onDropAfter = useCallback(async (files) => {
    const compressed = await Promise.all(files.map(async f => {
      const comp = await imageCompression(f, { maxSizeMB: 1 })
      return { file: comp, url: URL.createObjectURL(comp) }
    }))
    setAfterImages(prev => [...prev, ...compressed].slice(0, 3))
  }, [])

  const { getRootProps: getBeforeProps, getInputProps: getBeforeInput } = useDropzone({ 
    onDrop: onDropBefore, 
    accept: { 'image/*': [] }, 
    maxFiles: 3 
  })
  
  const { getRootProps: getAfterProps, getInputProps: getAfterInput } = useDropzone({ 
    onDrop: onDropAfter, 
    accept: { 'image/*': [] }, 
    maxFiles: 3 
  })

  const handleStartWork = () => {
    setTask(prev => ({ ...prev, status: 'in_progress' }))
    toast.success('Work started! Upload before/after photos when complete.')
  }

  const handleComplete = async () => {
    if (!afterImages.length) { 
      toast.error('Upload at least one "after" photo'); 
      return 
    }
    setSubmitting(true)
    try {
      const formData = new FormData()
      beforeImages.forEach(img => formData.append('beforeImages', img.file))
      afterImages.forEach(img => formData.append('afterImages', img.file))
      formData.append('notes', notes)
      formData.append('status', 'completed')
      
      setTask(prev => ({ ...prev, status: 'completed' }))
      toast.success('Task marked as completed! Citizen notified for verification.')
      setShowSuccess(true)
      // In real app: call API to update task
    } catch { 
      toast.error('Failed to complete task') 
    }
    finally { 
      setSubmitting(false) 
    }
  }

  const handleRequestAssistance = async (data) => {
    try {
      // Dispatch to Redux
      await dispatch(createAssistanceRequest({
        ...data,
        taskId: task._id,
        taskTitle: task.title,
        workerId: user?._id || 'worker_001',
        workerName: user?.name || 'Worker',
      })).unwrap()
      
      toast.success('🆘 Assistance request sent to admin!')
      setShowAssistance(false)
    } catch (error) {
      toast.error('Failed to send request. Please try again.')
    }
  }

  const handleSuccessClose = () => {
    setShowSuccess(false)
    navigate('/worker')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Task Details" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <button onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
              <HiArrowLeft size={18} /> Back to Tasks
            </button>
            <div className="flex gap-2">
              <button onClick={() => setShowAssistance(true)}
                className="bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-xl transition-all flex items-center gap-2 text-sm">
                <HiPaperAirplane size={16} /> Request Assistance
              </button>
              <button onClick={() => setShowChat(!showChat)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-xl transition-all flex items-center gap-2 text-sm">
                <HiChatBubbleLeftRight size={16} /> Chat
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main */}
            <div className="lg:col-span-2 space-y-6">
              {/* Task Info */}
              <div className="card p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{task.title}</h2>
                    <p className="text-sm font-mono text-gray-400">{task.complaintId}</p>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">{task.description}</p>

                <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm">
                  <div>
                    <p className="text-gray-400 text-xs">Citizen</p>
                    <p className="font-medium text-gray-900 dark:text-white">{task.citizen?.name}</p>
                    <p className="text-xs text-gray-500">{task.citizen?.phone}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Assigned At</p>
                    <p className="font-medium text-gray-900 dark:text-white">{formatDate(task.assignedAt)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Location</p>
                    <p className="font-medium text-gray-900 dark:text-white text-xs">{task.location?.address}</p>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="card overflow-hidden">
                <div className="flex border-b border-gray-200 dark:border-gray-800">
                  {['details', 'upload', 'map'].map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                      className={`flex-1 py-3 text-sm font-medium capitalize transition-all ${
                        activeTab === tab ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                      }`}>
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="p-6">
                  {/* Details Tab */}
                  {activeTab === 'details' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Work Notes</label>
                        <textarea value={notes} onChange={e => setNotes(e.target.value)}
                          placeholder="Describe the work done, materials used, any issues encountered..."
                          rows={4} className="input-field resize-none" />
                      </div>
                      {task.status !== 'completed' && (
                        <div className="flex gap-3">
                          {task.status === 'assigned' && (
                            <button onClick={handleStartWork}
                              className="btn-primary flex items-center gap-2">
                              🔧 Start Work
                            </button>
                          )}
                          {task.status === 'in_progress' && (
                            <button onClick={handleComplete} disabled={submitting}
                              className="bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 px-5 rounded-xl transition-all active:scale-95 flex items-center gap-2">
                              {submitting ? 'Submitting...' : <><HiCheckCircle size={18} /> Mark Complete</>}
                            </button>
                          )}
                        </div>
                      )}
                      {task.status === 'completed' && (
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
                          <p className="text-sm text-green-700 dark:text-green-400 flex items-center gap-2">
                            <HiCheckCircle size={18} /> Task completed successfully! Citizen verification pending.
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* Upload Tab */}
                  {activeTab === 'upload' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                      {/* Before */}
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-3">Before Photos</h4>
                        <div {...getBeforeProps()} className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 text-center cursor-pointer hover:border-primary-400 transition-colors">
                          <input {...getBeforeInput()} />
                          <HiPhoto size={28} className="mx-auto text-gray-400 mb-2" />
                          <p className="text-sm text-gray-500">Drop before photos here</p>
                        </div>
                        {beforeImages.length > 0 && (
                          <div className="grid grid-cols-3 gap-2 mt-3">
                            {beforeImages.map((img, i) => (
                              <div key={i} className="relative aspect-square rounded-xl overflow-hidden">
                                <img src={img.url} alt="" className="w-full h-full object-cover" />
                                <button onClick={() => setBeforeImages(prev => prev.filter((_, j) => j !== i))}
                                  className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center">
                                  <HiXMark size={10} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* After */}
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-3">After Photos (Required)</h4>
                        <div {...getAfterProps()} className="border-2 border-dashed border-green-300 dark:border-green-700 rounded-xl p-6 text-center cursor-pointer hover:border-green-500 transition-colors">
                          <input {...getAfterInput()} />
                          <HiCamera size={28} className="mx-auto text-green-400 mb-2" />
                          <p className="text-sm text-gray-500">Drop after photos here</p>
                        </div>
                        {afterImages.length > 0 && (
                          <div className="grid grid-cols-3 gap-2 mt-3">
                            {afterImages.map((img, i) => (
                              <div key={i} className="relative aspect-square rounded-xl overflow-hidden ring-2 ring-green-400">
                                <img src={img.url} alt="" className="w-full h-full object-cover" />
                                <button onClick={() => setAfterImages(prev => prev.filter((_, j) => j !== i))}
                                  className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center">
                                  <HiXMark size={10} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {task.status === 'in_progress' && (
                        <button onClick={handleComplete} disabled={submitting || !afterImages.length}
                          className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-medium py-3 rounded-xl transition-all flex items-center justify-center gap-2">
                          {submitting ? 'Submitting...' : <><HiCheckCircle size={18} /> Submit & Complete Task</>}
                        </button>
                      )}
                    </motion.div>
                  )}

                  {/* Map Tab */}
                  {activeTab === 'map' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <ComplaintMap
                        complaints={[{ ...task, status: 'in_progress' }]}
                        center={task.location?.lat ? [task.location.lat, task.location.lng] : [20.5937, 78.9629]}
                        zoom={14} height="300px"
                      />
                    </motion.div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <div className="card p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Task Info</h3>
                <div className="space-y-3">
                  {[
                    ['Category', task.category],
                    ['Priority', task.priority],
                    ['Status', task.status?.replace('_', ' ')],
                    ['Reported', timeAgo(task.createdAt)]
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between text-sm">
                      <span className="text-gray-400">{k}</span>
                      <span className="font-medium text-gray-900 dark:text-white capitalize">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="card p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setShowAssistance(true)}
                    className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <HiPaperAirplane size={16} /> Request Assistance
                  </button>
                  <button
                    onClick={() => setShowChat(true)}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <HiChatBubbleLeftRight size={16} /> Chat with Citizen
                  </button>
                </div>
              </div>

              {showChat && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  className="card overflow-hidden" style={{ height: '400px' }}>
                  <ChatWindow chatId={id} recipientName={task.citizen?.name}
                    onClose={() => setShowChat(false)} />
                </motion.div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showAssistance && (
          <RequestAssistanceModal
            task={task}
            onClose={() => setShowAssistance(false)}
            onSubmit={handleRequestAssistance}
          />
        )}
        {showSuccess && (
          <CompletionSuccessModal
            task={task}
            onClose={handleSuccessClose}
          />
        )}
      </AnimatePresence>
    </div>
  )
}