import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import toast from 'react-hot-toast'

import {
  HiCheckCircle,
  HiXMark,
  HiPhoto,
  HiExclamationTriangle,
  HiArrowLeft,
  HiClock,
  HiUser,
  HiMapPin,
} from 'react-icons/hi2'

export default function VerifyComplaint() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [verified, setVerified] = useState(false)

  // Mock data - in real app, fetch from API
  const [complaint, setComplaint] = useState(null)
  const [beforePhotos, setBeforePhotos] = useState([])
  const [afterPhotos, setAfterPhotos] = useState([])

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setComplaint({
        _id: id,
        title: 'Fix pothole on MG Road',
        complaintId: 'CC-A1B2C3',
        description: 'Large pothole near bus stop causing accidents. The road needs immediate repair with asphalt.',
        worker: 'Rajan Kumar',
        location: 'MG Road, Near Bus Stop, Block 4',
        completedAt: new Date().toISOString(),
      })
      // Mock photos - using placeholder images
      setBeforePhotos([
        'https://images.unsplash.com/photo-1584661454329-d5665f4a63ea?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1584661454329-d5665f4a63ea?w=400&h=300&fit=crop'
      ])
      setAfterPhotos([
        'https://images.unsplash.com/photo-1584661454329-d5665f4a63ea?w=400&h=300&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1584661454329-d5665f4a63ea?w=400&h=300&fit=crop&crop=center'
      ])
      setLoading(false)
    }, 1000)
  }, [id])

  const handleAccept = () => {
    toast.success('✅ You accepted the work! Complaint will be marked as completed.')
    setVerified(true)
    // In real app: call API to mark as verified
    // dispatch(verifyComplaint({ id, status: 'accepted' }))
  }

  const handleReport = () => {
    toast.error('⚠️ Issue reported! Admin will review and the complaint will be reopened.')
    // In real app: call API to reopen complaint
    // dispatch(reopenComplaint({ id, reason: 'Work not satisfactory' }))
    setTimeout(() => {
      navigate('/my-complaints')
    }, 1500)
  }

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading verification details...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar title="Verify Complaint" onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <button
            onClick={() => navigate('/my-complaints')}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-4"
          >
            <HiArrowLeft className="w-5 h-5" />
            <span>Back to My Complaints</span>
          </button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            {/* Notification Banner */}
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-6 mb-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-2xl flex-shrink-0">
                  ✅
                </div>
                <div>
                  <h2 className="text-lg font-bold text-green-700 dark:text-green-400">
                    Your complaint has been marked as completed!
                  </h2>
                  <p className="text-sm text-green-600 dark:text-green-500 mt-1">
                    Please verify the work by checking the before and after photos below.
                    If everything looks good, accept the work. If not, report the issue.
                  </p>
                </div>
              </div>
            </div>

            {/* Complaint Info */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 mb-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">{complaint.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-mono mt-1">{complaint.complaintId}</p>
                </div>
                <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full text-xs font-bold">
                  Pending Verification
                </span>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mt-3">{complaint.description}</p>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <HiClock size={14} /> Completed {new Date(complaint.completedAt).toLocaleString()}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <HiUser size={14} /> Worker: <span className="font-semibold text-gray-700 dark:text-gray-300">{complaint.worker}</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <HiMapPin size={14} /> {complaint.location}
                </span>
              </div>
            </div>

            {/* Photos Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Before Photos */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
                <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
                  Before
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {beforePhotos.map((photo, i) => (
                    <div key={i} className="rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 aspect-video">
                      <img src={photo} alt={`Before ${i+1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>

              {/* After Photos */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
                <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span>
                  After
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {afterPhotos.map((photo, i) => (
                    <div key={i} className="rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 aspect-video ring-2 ring-green-400">
                      <img src={photo} alt={`After ${i+1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {!verified ? (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
                <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 text-center">
                  Does the work look satisfactory?
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={handleAccept}
                    className="py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2"
                  >
                    <HiCheckCircle size={24} /> Accept Work
                  </button>
                  <button
                    onClick={handleReport}
                    className="py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2"
                  >
                    <HiXMark size={24} /> Report Issue
                  </button>
                </div>
                <p className="text-center text-xs text-gray-400 mt-4">
                  If you report an issue, the complaint will be reopened for review by the admin.
                </p>
              </div>
            ) : (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-8 text-center">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <HiCheckCircle size={32} className="text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-green-700 dark:text-green-400">Thank you for verifying!</h3>
                <p className="text-green-600 dark:text-green-500 mt-2">
                  Your complaint has been marked as completed successfully.
                </p>
                <button
                  onClick={() => navigate('/my-complaints')}
                  className="mt-6 px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold transition-colors"
                >
                  Back to My Complaints
                </button>
              </div>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  )
}