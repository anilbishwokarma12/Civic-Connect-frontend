import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import imageCompression from 'browser-image-compression'
import { workersAPI } from '../../api/workers'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import ComplaintMap from '../../components/complaints/ComplaintMap'
import ChatWindow from '../../components/chat/ChatWindow'
import { StatusBadge, PriorityBadge } from '../../components/complaints/StatusBadge'
import { formatDate, timeAgo } from '../../utils/helpers'
import { HiArrowLeft, HiCamera, HiChatBubbleLeftRight, HiCheckCircle, HiMapPin, HiPhoto, HiXMark } from 'react-icons/hi2'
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

export default function TaskDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [task, setTask] = useState(MOCK_TASK)
  const [showChat, setShowChat] = useState(false)
  const [beforeImages, setBeforeImages] = useState([])
  const [afterImages, setAfterImages] = useState([])
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState('details')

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

  const { getRootProps: getBeforeProps, getInputProps: getBeforeInput } = useDropzone({ onDrop: onDropBefore, accept: { 'image/*': [] }, maxFiles: 3 })
  const { getRootProps: getAfterProps, getInputProps: getAfterInput } = useDropzone({ onDrop: onDropAfter, accept: { 'image/*': [] }, maxFiles: 3 })

  const handleComplete = async () => {
    if (!afterImages.length) { toast.error('Upload at least one "after" photo'); return }
    setSubmitting(true)
    try {
      const formData = new FormData()
      beforeImages.forEach(img => formData.append('beforeImages', img.file))
      afterImages.forEach(img => formData.append('afterImages', img.file))
      formData.append('notes', notes)
      formData.append('status', 'completed')
      setTask(prev => ({ ...prev, status: 'completed' }))
      toast.success('Task marked as completed!')
      navigate('/worker')
    } catch { toast.error('Failed to complete task') }
    finally { setSubmitting(false) }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Task Details" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          <div className="flex items-center justify-between">
            <button onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
              <HiArrowLeft size={18} /> Back to Tasks
            </button>
            <button onClick={() => setShowChat(!showChat)}
              className="btn-primary flex items-center gap-2 text-sm">
              <HiChatBubbleLeftRight size={16} /> Chat with Citizen
            </button>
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
                            <button onClick={() => setTask(prev => ({ ...prev, status: 'in_progress' }))}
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
    </div>
  )
}