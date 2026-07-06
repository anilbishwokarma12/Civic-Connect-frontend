import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCitizenById, verifyCitizen } from '../../../store/slices/citizensSlice'
import Sidebar from '../../../components/common/Sidebar'
import Navbar from '../../../components/common/Navbar'
import toast from 'react-hot-toast'

import {
  HiArrowLeft,
  HiCheckCircle,
  HiXMark,
  HiIdentification,
  HiCamera,
  HiDocumentText,
  HiUser,
  HiEnvelope,
  HiPhone,
  HiCalendar,
  HiShieldCheck,
  HiExclamationTriangle,
} from 'react-icons/hi2'

export default function CitizenVerification() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [verifying, setVerifying] = useState(false)
  const [notes, setNotes] = useState('')
  const [selectedAction, setSelectedAction] = useState(null)

  const { selected: citizen } = useSelector(s => s.citizens)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await dispatch(fetchCitizenById(id))
      setLoading(false)
    }
    loadData()
  }, [dispatch, id])

  const handleVerify = async (status) => {
    setVerifying(true)
    try {
      await dispatch(verifyCitizen({ id, status, notes })).unwrap()
      toast.success(`Citizen ${status === 'approved' ? 'verified' : 'rejected'} successfully`)
      navigate(`/admin/citizens/${id}`)
    } catch (error) {
      toast.error('Failed to verify citizen')
    } finally {
      setVerifying(false)
    }
  }

  if (loading || !citizen) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading verification data...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar title="Citizen Verification" onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {/* Back Button */}
          <button
            onClick={() => navigate(`/admin/citizens/${id}`)}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-4"
          >
            <HiArrowLeft className="w-5 h-5" />
            <span>Back to Citizen</span>
          </button>

          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 mb-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-3xl">
                  <HiShieldCheck className="text-purple-600" size={32} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Identity Verification</h1>
                  <p className="text-gray-500 dark:text-gray-400">
                    Verify {citizen.name}'s identity before they can fully use the platform
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Citizen Info */}
              <div className="lg:col-span-2 space-y-6">
                {/* Profile */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
                >
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Citizen Information</h3>
                  <div className="flex items-center gap-4 mb-6">
                    <img
                      src={citizen.photo || `https://ui-avatars.com/api/?name=${citizen.name}&background=6366f1&color=fff&size=80`}
                      alt={citizen.name}
                      className="w-20 h-20 rounded-xl object-cover"
                    />
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">{citizen.name}</h2>
                      <p className="text-sm text-gray-500">{citizen.email}</p>
                      <p className="text-sm text-gray-500">{citizen.phone}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-400">Citizenship No.</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{citizen.citizenshipNo || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Gender</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{citizen.gender || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Date of Birth</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{citizen.dob ? new Date(citizen.dob).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Occupation</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{citizen.occupation || 'N/A'}</p>
                    </div>
                  </div>
                </motion.div>

                {/* Documents */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
                >
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Uploaded Documents</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {(citizen.documents || []).map((doc) => (
                      <div key={doc.id} className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-center hover:border-purple-300 transition-colors">
                        <div className="w-full h-32 bg-gray-100 dark:bg-gray-800 rounded-lg mb-3 flex items-center justify-center">
                          <HiDocumentText size={40} className="text-gray-400" />
                        </div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{doc.name}</p>
                        <p className="text-xs text-gray-400">{doc.type}</p>
                        <button className="mt-2 text-purple-600 hover:text-purple-700 text-sm font-medium">
                          View Document
                        </button>
                      </div>
                    ))}
                    {(!citizen.documents || citizen.documents.length === 0) && (
                      <div className="col-span-2 text-center py-8 text-gray-400">
                        <HiDocumentText size={32} className="mx-auto mb-3 opacity-30" />
                        <p>No documents uploaded</p>
                      </div>
                    )}
                  </div>
                </motion.div>

                {/* Selfie */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
                >
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Selfie Verification</h3>
                  <div className="flex items-center justify-center">
                    <div className="w-40 h-40 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center">
                      <HiCamera size={48} className="text-gray-400" />
                    </div>
                  </div>
                  <p className="text-center text-sm text-gray-400 mt-3">Selfie uploaded for verification</p>
                </motion.div>
              </div>

              {/* Sidebar - Actions */}
              <div className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
                >
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Verification Actions</h4>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-gray-400 block mb-2">Notes (optional)</label>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add verification notes..."
                        rows={3}
                        className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white resize-none"
                      />
                    </div>

                    <button
                      onClick={() => handleVerify('approved')}
                      disabled={verifying}
                      className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                    >
                      <HiCheckCircle size={18} />
                      {verifying ? 'Processing...' : 'Approve Citizenship'}
                    </button>

                    <button
                      onClick={() => handleVerify('rejected')}
                      disabled={verifying}
                      className="w-full py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                    >
                      <HiXMark size={18} />
                      {verifying ? 'Processing...' : 'Reject Citizenship'}
                    </button>

                    <button
                      onClick={() => toast.info('This will send a re-upload request to the citizen')}
                      className="w-full py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                    >
                      <HiExclamationTriangle size={18} />
                      Request Re-upload
                    </button>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6"
                >
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Verification Status</h4>
                  <div className="flex items-center gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
                    <div className="w-3 h-3 rounded-full bg-yellow-500 animate-pulse" />
                    <div>
                      <p className="text-sm font-semibold text-yellow-700 dark:text-yellow-400">Pending Verification</p>
                      <p className="text-xs text-yellow-600 dark:text-yellow-500">Awaiting admin review</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}