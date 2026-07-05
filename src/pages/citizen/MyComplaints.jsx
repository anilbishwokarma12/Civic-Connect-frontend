import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSelector, useDispatch } from 'react-redux'
import { setFilters } from '../../store/slices/complaintsSlice'
import { Link } from 'react-router-dom'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import { HiMagnifyingGlass, HiFunnel, HiDocumentPlus, HiXMark,
         HiMapPin, HiClock, HiCheckCircle, HiExclamationTriangle } from 'react-icons/hi2'
import { timeAgo } from '../../utils/helpers'

const STATUS_STYLES = {
  pending:     { label: 'Pending',     bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', icon: '⏳' },
  approved:    { label: 'Approved',    bg: 'bg-blue-100 dark:bg-blue-900/30',     text: 'text-blue-700 dark:text-blue-400',     icon: '✅' },
  rejected:    { label: 'Rejected',    bg: 'bg-red-100 dark:bg-red-900/30',       text: 'text-red-700 dark:text-red-400',       icon: '❌' },
  assigned:    { label: 'Assigned',    bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400', icon: '👷' },
  in_progress: { label: 'In Progress', bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', icon: '🔧' },
  completed:   { label: 'Completed',   bg: 'bg-green-100 dark:bg-green-900/30',   text: 'text-green-700 dark:text-green-400',   icon: '🎉' }
}

const PRIORITY_STYLES = {
  low:       { label: 'Low',       color: 'text-green-600 bg-green-50 dark:bg-green-900/20'   },
  medium:    { label: 'Medium',    color: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20' },
  high:      { label: 'High',      color: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20' },
  emergency: { label: 'Emergency', color: 'text-red-600 bg-red-50 dark:bg-red-900/20'         }
}

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' }
]

export default function MyComplaints() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch]           = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [sortOrder, setSortOrder]     = useState('newest')

  const dispatch  = useDispatch()
  const {
    list: complaints = [],
    filters = { status: '', category: '', priority: '' },
    loading = false
  } = useSelector(s => s.complaints) || {}

  // Filter + search + sort — all local, no API
  const filtered = useMemo(() => {
    let result = [...(complaints || [])]

    // status tab
    if (filters.status)   result = result.filter(c => c.status   === filters.status)
    if (filters.category) result = result.filter(c => c.category === filters.category)
    if (filters.priority) result = result.filter(c => c.priority === filters.priority)

    // search
    if (search.trim()) {
      const s = search.toLowerCase()
      result = result.filter(c =>
        c.title?.toLowerCase().includes(s) ||
        c.description?.toLowerCase().includes(s) ||
        c.complaintId?.toLowerCase().includes(s) ||
        c.category?.toLowerCase().includes(s)
      )
    }

    // sort
    result.sort((a, b) => {
      if (sortOrder === 'newest') return new Date(b.createdAt) - new Date(a.createdAt)
      return new Date(a.createdAt) - new Date(b.createdAt)
    })

    return result
  }, [complaints, filters, search, sortOrder])

  const setFilter = (key, val) => dispatch(setFilters({ [key]: val }))
  const clearFilters = () => {
    dispatch(setFilters({ status: '', category: '', priority: '' }))
    setSearch('')
  }
  const hasActiveFilters = filters.status || filters.category || filters.priority || search

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="My Complaints" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">

          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">My Complaints</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {filtered.length} complaint{filtered.length !== 1 ? 's' : ''}
                {hasActiveFilters ? ' (filtered)' : ' total'}
              </p>
            </div>
            <Link to="/submit-complaint"
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors">
              <HiDocumentPlus size={18} /> New
            </Link>
          </div>

          {/* Search Bar */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <HiMagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by title, ID, category..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
              />
              {search && (
                <button onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <HiXMark size={16} />
                </button>
              )}
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                showFilters || filters.category || filters.priority
                  ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-400 text-blue-700 dark:text-blue-400'
                  : 'bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400'
              }`}>
              <HiFunnel size={16} />
              Filters
              {(filters.category || filters.priority) && (
                <span className="w-2 h-2 bg-blue-500 rounded-full" />
              )}
            </button>
          </div>

          {/* Status Tabs */}
          <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-1">
            {STATUS_TABS.map(tab => {
              const count = tab.value
                ? (complaints || []).filter(c => c.status === tab.value).length
                : (complaints || []).length
              return (
                <button key={tab.value}
                  onClick={() => setFilter('status', tab.value)}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    filters.status === tab.value
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-blue-300'
                  }`}>
                  {tab.label}
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                    filters.status === tab.value
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                  }`}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Extra Filters Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
                      Category
                    </label>
                    <select value={filters.category} onChange={e => setFilter('category', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="">All Categories</option>
                      {['roads','water','electricity','sanitation','streetlights','drainage','parks','other'].map(c => (
                        <option key={c} value={c} className="capitalize">{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
                      Priority
                    </label>
                    <select value={filters.priority} onChange={e => setFilter('priority', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="">All Priorities</option>
                      {['low','medium','high','emergency'].map(p => (
                        <option key={p} value={p} className="capitalize">{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
                      Sort By
                    </label>
                    <select value={sortOrder} onChange={e => setSortOrder(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Clear filters */}
          {hasActiveFilters && (
            <button onClick={clearFilters}
              className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 transition-colors">
              <HiXMark size={16} /> Clear all filters
            </button>
          )}

          {/* Complaint Cards */}
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 animate-pulse">
                  <div className="flex gap-3">
                    <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-12 text-center">
              <p className="text-5xl mb-4">📋</p>
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">No complaints found</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
                {hasActiveFilters ? 'Try changing your filters' : 'Submit your first complaint'}
              </p>
              {!hasActiveFilters ? (
                <Link to="/submit-complaint"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors">
                  <HiDocumentPlus size={18} /> Submit Complaint
                </Link>
              ) : (
                <button onClick={clearFilters}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-700 dark:text-gray-300 rounded-xl font-medium text-sm transition-colors">
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {filtered.map((c, i) => {
                  const st = STATUS_STYLES[c.status] || STATUS_STYLES.pending
                  const pr = PRIORITY_STYLES[c.priority] || PRIORITY_STYLES.medium
                  return (
                    <motion.div key={c._id} layout
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ delay: i * 0.04 }}>
                      <Link to={`/complaints/${c._id}`}>
                        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200 cursor-pointer group">

                          <div className="flex items-start gap-4">
                            {/* Category Icon */}
                            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-2xl flex-shrink-0">
                              {c.categoryIcon || '📋'}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-1.5">
                                <h4 className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-blue-600 transition-colors truncate">
                                  {c.title}
                                </h4>
                                {/* Status Badge */}
                                <span className={`flex-shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${st.bg} ${st.text}`}>
                                  {st.icon} {st.label}
                                </span>
                              </div>

                              <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-2">
                                {c.description}
                              </p>

                              {/* Meta row */}
                              <div className="flex flex-wrap items-center gap-3">
                                {/* Complaint ID */}
                                <span className="text-xs font-mono text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-lg">
                                  {c.complaintId}
                                </span>

                                {/* Priority */}
                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg capitalize ${pr.color}`}>
                                  {pr.label}
                                </span>

                                {/* Emergency */}
                                {c.isEmergency && (
                                  <span className="text-xs font-bold text-red-600 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-lg flex items-center gap-1">
                                    <HiExclamationTriangle size={11} /> Emergency
                                  </span>
                                )}

                                {/* Location */}
                                {c.location?.address && (
                                  <span className="text-xs text-gray-400 flex items-center gap-1 truncate max-w-32">
                                    <HiMapPin size={11} />
                                    {c.location.address}
                                  </span>
                                )}

                                {/* Time */}
                                <span className="text-xs text-gray-400 flex items-center gap-1 ml-auto">
                                  <HiClock size={11} />
                                  {timeAgo(c.createdAt)}
                                </span>
                              </div>

                              {/* Progress Bar for in_progress */}
                              {c.status === 'in_progress' && (
                                <div className="mt-3 flex items-center gap-2">
                                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                                    <motion.div
                                      initial={{ width: 0 }}
                                      animate={{ width: '65%' }}
                                      transition={{ duration: 1, delay: i * 0.1 }}
                                      className="h-1.5 bg-orange-500 rounded-full"
                                    />
                                  </div>
                                  <span className="text-xs text-orange-600 font-medium">65%</span>
                                </div>
                              )}

                              {/* Completed feedback prompt */}
                              {c.status === 'completed' && !c.feedback && (
                                <div className="mt-2 text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                                  <HiCheckCircle size={13} />
                                  Resolved! Tap to rate this resolution.
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          )}

        </main>
      </div>
    </div>
  )
}