import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { fetchComplaintById, updateComplaintStatus } from '../../store/slices/complaintsSlice'
import { fetchWorkers } from '../../store/slices/workersSlice'
import { complaintsAPI } from '../../api/complaints'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import { StatusBadge, PriorityBadge } from '../../components/complaints/StatusBadge'
import { formatDate, timeAgo } from '../../utils/helpers'
import toast from 'react-hot-toast'

import {
  HiArrowLeft,
  HiCheckCircle,
  HiXMark,
  HiUserGroup,
  HiMapPin,
  HiUser,
  HiCamera,
  HiPhoto,
  HiXCircle,
  HiChevronLeft,
  HiChevronRight,
  HiEye,
  HiClock,
  HiCheckBadge,
} from 'react-icons/hi2'

// ── Image Gallery Modal ──
function ImageGallery({ images, onClose, initialIndex = 0 }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  if (!images || images.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.9 }}
        className="relative max-w-4xl w-full max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute -top-12 right-0 text-white hover:text-gray-300">
          <HiXCircle size={32} />
        </button>
        <div className="absolute -top-12 left-0 text-white text-sm">{currentIndex + 1} / {images.length}</div>
        <div className="relative bg-black rounded-2xl overflow-hidden">
          <img src={images[currentIndex]} alt="Complaint" className="w-full h-auto max-h-[80vh] object-contain" />
          {images.length > 1 && (
            <>
              <button onClick={() => setCurrentIndex(prev => prev > 0 ? prev - 1 : images.length - 1)}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full">
                <HiChevronLeft size={24} />
              </button>
              <button onClick={() => setCurrentIndex(prev => prev < images.length - 1 ? prev + 1 : 0)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full">
                <HiChevronRight size={24} />
              </button>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {images.map((_, index) => (
                  <button key={index} onClick={() => setCurrentIndex(index)}
                    className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                      index === currentIndex ? 'border-white ring-2 ring-purple-500' : 'border-transparent opacity-60'
                    }`}>
                    <img src={images[index]} alt="Thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Main Component ──
export default function AdminComplaintDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [selectedWorker, setSelectedWorker] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [showFullGallery, setShowFullGallery] = useState(false)

  const { selected: complaint, loading: complaintLoading } = useSelector(state => state.complaints || {})
  const { list: workers } = useSelector(state => state.workers || {})

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      await dispatch(fetchComplaintById(id))
      await dispatch(fetchWorkers())
      setLoading(false)
    }
    load()
  }, [dispatch, id])

  const getAllImages = () => {
    if (!complaint) return []
    const images = []
    if (complaint.images) complaint.images.forEach(img => images.push({ url: img, label: 'Citizen' }))
    if (complaint.beforePhotos) complaint.beforePhotos.forEach(img => images.push({ url: img, label: 'Before' }))
    if (complaint.afterPhotos) complaint.afterPhotos.forEach(img => images.push({ url: img, label: 'After' }))
    return images
  }

  const galleryImages = getAllImages()
  const isCompleted = complaint?.status === 'completed'
  const isPending = complaint?.status === 'pending'
  const isApproved = complaint?.status === 'approved'
  const isAssigned = complaint?.assignedWorker

  const hasBeforePhotos = complaint?.beforePhotos && complaint.beforePhotos.length > 0
  const hasAfterPhotos = complaint?.afterPhotos && complaint.afterPhotos.length > 0

  const handleApprove = async () => {
    setActionLoading(true)
    try {
      await dispatch(updateComplaintStatus({ id: complaint._id, status: 'approved', notes: 'Approved by admin' }))
      toast.success('✅ Complaint approved')
      await dispatch(fetchComplaintById(id))
    } catch { toast.error('Failed to approve') }
    finally { setActionLoading(false) }
  }

  const handleReject = async () => {
    setActionLoading(true)
    try {
      await dispatch(updateComplaintStatus({ id: complaint._id, status: 'rejected', notes: 'Rejected by admin' }))
      toast.success('❌ Complaint rejected')
      await dispatch(fetchComplaintById(id))
    } catch { toast.error('Failed to reject') }
    finally { setActionLoading(false) }
  }

  const handleAssign = async () => {
    if (!selectedWorker) {
      toast.error('Please select a worker')
      return
    }
    try {
      await complaintsAPI.assign(complaint._id, selectedWorker)
      toast.success('✅ Worker assigned!')
      setShowAssignModal(false)
      setSelectedWorker('')
      await dispatch(fetchComplaintById(id))
      await dispatch(fetchWorkers())
    } catch { toast.error('Failed to assign') }
  }

  if (loading || complaintLoading) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center"><div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div><p className="mt-4 text-gray-500">Loading...</p></div>
        </div>
      </div>
    )
  }

  if (!complaint) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center"><h2 className="text-2xl font-bold">Complaint not found</h2>
          <button onClick={() => navigate('/admin/complaints')} className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-xl">Back</button></div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar title="Complaint Details" onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <button onClick={() => navigate('/admin/complaints')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4">
            <HiArrowLeft className="w-5 h-5" /> Back to Complaints
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Header */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div><h1 className="text-2xl font-bold">{complaint.title}</h1><p className="text-sm text-gray-400 font-mono">{complaint.complaintId}</p></div>
                  <div className="flex flex-col items-end gap-2"><StatusBadge status={complaint.status} /><PriorityBadge priority={complaint.priority} /></div>
                </div>
                <div className="mt-4 pt-4 border-t"><p className="text-gray-600">{complaint.description}</p></div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t">
                  <div><p className="text-xs text-gray-400">Category</p><p className="font-medium capitalize">{complaint.category}</p></div>
                  <div><p className="text-xs text-gray-400">Department</p><p className="font-medium capitalize">{complaint.department || 'Not Assigned'}</p></div>
                  <div><p className="text-xs text-gray-400">AI Confidence</p><p className="font-medium">{complaint.aiConfidence ? `${(complaint.aiConfidence * 100).toFixed(0)}%` : 'N/A'}</p></div>
                  <div><p className="text-xs text-gray-400">Submitted</p><p className="font-medium">{formatDate(complaint.createdAt)}</p></div>
                </div>
                {complaint.citizen && (
                  <div className="mt-4 pt-4 border-t">
                    <h3 className="text-sm font-semibold mb-3">Submitted By</h3>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold">{complaint.citizen.name?.[0] || 'U'}</div>
                        <div><p className="font-semibold">{complaint.citizen.name}</p><p className="text-xs text-gray-400">{complaint.citizen.email}</p></div>
                      </div>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-sm text-gray-500">{complaint.citizen.phone}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* ── BEFORE/AFTER PHOTOS SECTION ── */}
              {isCompleted && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border-2 border-green-200 dark:border-green-800 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <HiCamera className="text-green-500" size={22} /> Work Photos (Worker Uploaded)
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <HiCheckBadge size={12} /> Completed
                      </span>
                    </h3>
                    <button 
                      onClick={() => setShowFullGallery(true)}
                      className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
                    >
                      View All <HiEye size={14} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Before */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
                        Before
                        <span className="text-xs text-gray-400 font-normal">({hasBeforePhotos ? complaint.beforePhotos.length : 0} photos)</span>
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        {hasBeforePhotos ? 
                          complaint.beforePhotos.map((p, i) => (
                            <div key={i} className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 cursor-pointer hover:ring-2 hover:ring-red-400 transition-all group"
                              onClick={() => setSelectedImage({ images: complaint.beforePhotos.map(pp => typeof pp === 'string' ? pp : pp.url || pp), index: i })}>
                              <img src={typeof p === 'string' ? p : p.url || p} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                                <HiEye className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={24} />
                              </div>
                            </div>
                          )) : 
                          <div className="col-span-2 text-center text-sm text-gray-400 py-8 bg-gray-50 dark:bg-gray-800 rounded-xl">
                            <HiPhoto size={24} className="mx-auto mb-2 text-gray-300" />
                            No before photos uploaded
                          </div>
                        }
                      </div>
                    </div>

                    {/* After */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span>
                        After
                        <span className="text-xs text-gray-400 font-normal">({hasAfterPhotos ? complaint.afterPhotos.length : 0} photos)</span>
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        {hasAfterPhotos ? 
                          complaint.afterPhotos.map((p, i) => (
                            <div key={i} className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 cursor-pointer hover:ring-2 hover:ring-green-400 transition-all group"
                              onClick={() => setSelectedImage({ images: complaint.afterPhotos.map(pp => typeof pp === 'string' ? pp : pp.url || pp), index: i })}>
                              <img src={typeof p === 'string' ? p : p.url || p} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                                <HiEye className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={24} />
                              </div>
                            </div>
                          )) : 
                          <div className="col-span-2 text-center text-sm text-gray-400 py-8 bg-gray-50 dark:bg-gray-800 rounded-xl">
                            <HiPhoto size={24} className="mx-auto mb-2 text-gray-300" />
                            No after photos uploaded
                          </div>
                        }
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center flex items-center justify-center gap-3">
                      <HiCheckCircle className="text-green-500" size={24} />
                      <p className="text-sm text-green-700 dark:text-green-400 font-semibold">
                        ✅ Worker has completed this task. Photos are available for review.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Images for non-completed complaints */}
              {!isCompleted && galleryImages.length > 0 && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <HiCamera className="text-gray-500" /> Attached Images ({galleryImages.length})
                  </h3>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {galleryImages.map((img, i) => (
                      <div key={i} className="relative group aspect-square rounded-xl overflow-hidden bg-gray-100 cursor-pointer hover:ring-2 hover:ring-purple-500 transition-all"
                        onClick={() => setSelectedImage({ images: galleryImages.map(ii => typeof ii === 'string' ? ii : ii.url || ii), index: i })}>
                        <img src={typeof img === 'string' ? img : img.url || img} className="w-full h-full object-cover" />
                        {img.label && (
                          <span className={`absolute bottom-1 right-1 text-[10px] px-1.5 py-0.5 rounded ${
                            img.label === 'Before' ? 'bg-red-500/80' : 
                            img.label === 'After' ? 'bg-green-500/80' : 'bg-purple-500/80'
                          } text-white`}>{img.label}</span>
                        )}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                          <HiEye className="text-white opacity-0 group-hover:opacity-100" size={20} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!isCompleted && galleryImages.length === 0 && (
                <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 text-center">
                  <HiPhoto size={40} className="mx-auto text-gray-400 mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">No images attached to this complaint</p>
                </div>
              )}

              {/* Location */}
              {complaint.location?.address && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border p-6">
                  <h3 className="text-sm font-semibold mb-3">Location</h3>
                  <p className="text-gray-600 flex items-center gap-2"><HiMapPin className="text-gray-400" /> {complaint.location.address}</p>
                </div>
              )}

              {/* Timeline */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border p-6">
                <h3 className="text-lg font-bold mb-4">Activity Timeline</h3>
                <div className="space-y-4">
                  {(complaint.timeline || []).map((event, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className={`w-3 h-3 rounded-full mt-1.5 flex-shrink-0 ${
                        event.status === 'completed' ? 'bg-green-500' :
                        event.status === 'in_progress' ? 'bg-orange-500' :
                        event.status === 'assigned' ? 'bg-purple-500' :
                        event.status === 'approved' ? 'bg-blue-500' :
                        event.status === 'rejected' ? 'bg-red-500' : 'bg-gray-400'
                      }`} />
                      <div>
                        <p className="font-medium capitalize">{event.status?.replace('_', ' ')}</p>
                        <p className="text-sm text-gray-600">{event.notes}</p>
                        <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                          <span>{formatDate(event.createdAt)}</span><span>•</span><span>By {event.updatedBy || 'System'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Assigned Worker */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border p-6">
                <h4 className="text-sm font-semibold mb-4">Assigned Worker</h4>
                {isAssigned ? (
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-700 font-bold text-lg">{complaint.assignedWorker.name?.[0] || 'W'}</div>
                    <div><p className="font-semibold">{complaint.assignedWorker.name}</p><p className="text-xs text-gray-400">{complaint.assignedWorker.phone}</p></div>
                  </div>
                ) : <p className="text-sm text-gray-400">No worker assigned yet</p>}
              </div>

              {/* Actions */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border p-6">
                <h4 className="text-sm font-semibold mb-4">Actions</h4>
                <div className="space-y-2">
                  {isPending && (
                    <>
                      <button onClick={handleApprove} disabled={actionLoading} className="w-full py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-xl font-bold flex items-center justify-center gap-2">
                        <HiCheckCircle size={18} /> {actionLoading ? 'Processing...' : 'Approve Complaint'}
                      </button>
                      <button onClick={handleReject} disabled={actionLoading} className="w-full py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl font-bold flex items-center justify-center gap-2">
                        <HiXMark size={18} /> {actionLoading ? 'Processing...' : 'Reject Complaint'}
                      </button>
                    </>
                  )}
                  {(isPending || isApproved) && !isAssigned && (
                    <button onClick={() => setShowAssignModal(true)} className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold flex items-center justify-center gap-2">
                      <HiUserGroup size={18} /> Assign Worker
                    </button>
                  )}
                  {isAssigned && <div className="p-3 bg-purple-50 rounded-xl text-center"><p className="text-sm text-purple-700 font-medium">✅ Assigned to {complaint.assignedWorker?.name}</p></div>}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Assign Modal */}
      <AnimatePresence>
        {showAssignModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-lg w-full p-6">
              <h3 className="text-xl font-bold mb-4">Assign Worker</h3>
              <select value={selectedWorker} onChange={(e) => setSelectedWorker(e.target.value)} className="w-full rounded-xl border p-3 mb-4">
                <option value="">Select a worker...</option>
                {workers?.filter(w => w.status === 'available' || w.status === 'active').map((w) => (
                  <option key={w._id} value={w._id}>{w.name} - {w.specialty || w.department || 'General'}</option>
                ))}
              </select>
              <button onClick={handleAssign} className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold">Assign</button>
              <button onClick={() => { setShowAssignModal(false); setSelectedWorker('') }} className="w-full py-2 mt-2 text-gray-500">Cancel</button>
            </div>
          </div>
        )}
        {selectedImage && (
          <ImageGallery images={selectedImage.images} onClose={() => setSelectedImage(null)} initialIndex={selectedImage.index || 0} />
        )}
        {showFullGallery && galleryImages.length > 0 && (
          <ImageGallery 
            images={galleryImages.map(img => typeof img === 'string' ? img : img.url || img)} 
            onClose={() => setShowFullGallery(false)} 
            initialIndex={0} 
          />
        )}
      </AnimatePresence>
    </div>
  )
}