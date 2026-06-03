import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { fetchComplaints, setFilters } from '../../store/slices/complaintsSlice'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import ComplaintCard from '../../components/complaints/ComplaintCard'
import SkeletonLoader from '../../components/common/SkeletonLoader'
import { COMPLAINT_CATEGORIES, COMPLAINT_STATUS } from '../../utils/constants'
import { HiMagnifyingGlass, HiFunnel, HiDocumentPlus, HiXMark } from 'react-icons/hi2'
import { Link } from 'react-router-dom'

export default function MyComplaints() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [localSearch, setLocalSearch] = useState('')
  const dispatch = useDispatch()
  const { list: complaints, loading, filters } = useSelector(state => state.complaints)

  useEffect(() => { dispatch(fetchComplaints({ ...filters, my: true })) }, [filters, dispatch])

  const updateFilter = (key, val) => dispatch(setFilters({ [key]: val, page: 1 }))

  const filteredComplaints = complaints.filter(c => {
    if (!localSearch) return true
    const s = localSearch.toLowerCase()
    return c.title?.toLowerCase().includes(s) || c.description?.toLowerCase().includes(s) || c.complaintId?.toLowerCase().includes(s)
  })

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="My Complaints" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* Search + Filter Bar */}
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <HiMagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={localSearch} onChange={e => setLocalSearch(e.target.value)}
                placeholder="Search by title, description, or ID..."
                className="input-field pl-10 bg-white dark:bg-gray-900" />
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2.5 rounded-xl border transition-all flex items-center gap-2 text-sm font-medium ${
                showFilters ? 'bg-primary-50 border-primary-500 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' : 'bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400'
              }`}>
              <HiFunnel size={16} /> Filters
            </button>
            <Link to="/submit-complaint" className="btn-primary flex items-center gap-2 text-sm">
              <HiDocumentPlus size={18} /> New
            </Link>
          </div>

          {/* Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="card p-4 grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Status</label>
                    <select value={filters.status} onChange={e => updateFilter('status', e.target.value)}
                      className="input-field py-2">
                      <option value="">All Status</option>
                      {Object.entries(COMPLAINT_STATUS).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Category</label>
                    <select value={filters.category} onChange={e => updateFilter('category', e.target.value)}
                      className="input-field py-2">
                      <option value="">All Categories</option>
                      {COMPLAINT_CATEGORIES.map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Priority</label>
                    <select value={filters.priority} onChange={e => updateFilter('priority', e.target.value)}
                      className="input-field py-2">
                      <option value="">All Priorities</option>
                      {['low', 'medium', 'high', 'emergency'].map(p => (
                        <option key={p} value={p} className="capitalize">{p}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results */}
          {loading ? (
            <SkeletonLoader count={4} />
          ) : filteredComplaints.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-5xl mb-4">📋</p>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">No complaints found</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                {localSearch ? 'Try a different search term' : 'Submit your first complaint'}
              </p>
              {!localSearch && (
                <Link to="/submit-complaint" className="btn-primary inline-flex items-center gap-2">
                  <HiDocumentPlus size={18} /> Submit Complaint
                </Link>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {filteredComplaints.map(c => <ComplaintCard key={c._id} complaint={c} />)}
              </AnimatePresence>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}