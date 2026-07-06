import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCitizens } from '../../../store/slices/citizensSlice'
import Sidebar from '../../../components/common/Sidebar'
import Navbar from '../../../components/common/Navbar'
import toast from 'react-hot-toast'

import {
  HiMagnifyingGlass,
  HiUserGroup,
  HiCheckCircle,
  HiClock,
  HiXMark,
  HiUserPlus,
  HiEye,
  HiExclamationTriangle,
} from 'react-icons/hi2'

const STATUS_STYLES = {
  verified: { label: 'Verified', bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', icon: HiCheckCircle },
  pending: { label: 'Pending', bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', icon: HiClock },
  suspended: { label: 'Suspended', bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', icon: HiExclamationTriangle },
  blocked: { label: 'Blocked', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', icon: HiXMark }
}

export default function CitizenManagement() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)

  const { list: citizens = [], loading: citizensLoading, stats } = useSelector(s => s.citizens || { list: [], loading: true, stats: {} })

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await dispatch(fetchCitizens({}))
      setLoading(false)
    }
    loadData()
  }, [dispatch])

  // Stats from Redux or calculate from local data
  const localStats = useMemo(() => {
    if (stats && stats.total > 0) return stats
    return {
      total: citizens.length,
      verified: citizens.filter(c => c.status === 'verified' || c.verified === true).length,
      pending: citizens.filter(c => c.status === 'pending' || c.verified === false).length,
      suspended: citizens.filter(c => c.status === 'suspended').length,
      blocked: citizens.filter(c => c.status === 'blocked').length,
    }
  }, [citizens, stats])

  // ── FIXED: Filter with proper search ──
  const filtered = useMemo(() => {
    if (!Array.isArray(citizens)) return []
    
    return citizens.filter(c => {
      const q = search.toLowerCase().trim()
      
      // If search is empty, just filter by status
      if (!q) {
        return !statusFilter || c.status === statusFilter
      }
      
      // Search in multiple fields
      const matchSearch = 
        (c.name || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.citizenshipNo || '').toLowerCase().includes(q) ||
        (c.phone || '').includes(q) ||
        (c.address || '').toLowerCase().includes(q) ||
        (c.district || '').toLowerCase().includes(q) ||
        (c.province || '').toLowerCase().includes(q) ||
        (c.municipality || '').toLowerCase().includes(q)
      
      const matchStatus = !statusFilter || c.status === statusFilter
      
      return matchSearch && matchStatus
    })
  }, [citizens, search, statusFilter])

  const handleViewCitizen = (id) => {
    navigate(`/admin/citizens/${id}`)
  }

  const isLoading = loading || citizensLoading

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar title="Citizen Management" onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Citizen Management</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Manage citizens, verify identities, and track activity
              </p>
            </div>
            <button
              onClick={() => navigate('/admin/citizens/new-registrations')}
              className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-purple-500/20"
            >
              <HiUserPlus size={18} /> New Registrations
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Total Citizens', value: localStats.total || 0, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30', icon: HiUserGroup },
              { label: 'Verified', value: localStats.verified || 0, color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30', icon: HiCheckCircle },
              { label: 'Pending', value: localStats.pending || 0, color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/30', icon: HiClock },
              { label: 'Suspended', value: localStats.suspended || 0, color: 'text-orange-600', bg: 'bg-orange-100 dark:bg-orange-900/30', icon: HiExclamationTriangle },
              { label: 'Blocked', value: localStats.blocked || 0, color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30', icon: HiXMark }
            ].map((s, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 flex flex-col gap-2"
              >
                <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center`}>
                  <s.icon size={18} className={s.color} />
                </div>
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-400">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Search + Filter */}
          <div className="space-y-3">
            <div className="relative">
              <HiMagnifyingGlass size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, citizenship number, phone, address, district, province..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm transition-all"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setStatusFilter('')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  !statusFilter ? 'bg-purple-600 text-white' : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-purple-300'
                }`}
              >
                All
              </button>
              {Object.entries(STATUS_STYLES).map(([key, style]) => (
                <button
                  key={key}
                  onClick={() => setStatusFilter(key === statusFilter ? '' : key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === key
                      ? `${style.bg} ${style.text} ring-1 ring-current`
                      : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-purple-300'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>

            {/* Show results count */}
            <p className="text-xs text-gray-400 px-1">
              {filtered.length} citizen{filtered.length !== 1 ? 's' : ''} found
              {search && ` for "${search}"`}
              {statusFilter && ` (${statusFilter})`}
            </p>
          </div>

          {/* Citizens Table */}
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 animate-pulse">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-14 text-center">
              <HiUserGroup size={48} className="mx-auto text-gray-300 dark:text-gray-700 mb-4" />
              <h3 className="font-bold text-gray-700 dark:text-gray-300 mb-2">No citizens found</h3>
              <p className="text-sm text-gray-400">
                {search || statusFilter 
                  ? `Try changing your search or filters` 
                  : 'No citizens registered yet'}
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                      <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">Citizen</th>
                      <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide hidden sm:table-cell">Contact</th>
                      <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide hidden md:table-cell">Citizenship</th>
                      <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">Status</th>
                      <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide hidden sm:table-cell">Complaints</th>
                      <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {filtered.map((citizen) => {
                      const statusStyle = STATUS_STYLES[citizen.status] || STATUS_STYLES.pending
                      return (
                        <tr 
                          key={citizen._id} 
                          onClick={() => handleViewCitizen(citizen._id)}
                          className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={citizen.photo || `https://ui-avatars.com/api/?name=${citizen.name}&background=6366f1&color=fff&size=40`}
                                alt={citizen.name}
                                className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                              />
                              <div>
                                <p className="font-semibold text-gray-900 dark:text-white">{citizen.name}</p>
                                <p className="text-xs text-gray-400">{citizen.address || 'N/A'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 hidden sm:table-cell">
                            <p className="text-gray-700 dark:text-gray-300">{citizen.email}</p>
                            <p className="text-xs text-gray-400">{citizen.phone || 'N/A'}</p>
                          </td>
                          <td className="px-5 py-3.5 hidden md:table-cell">
                            <p className="text-xs font-mono text-gray-600 dark:text-gray-300">{citizen.citizenshipNo || 'N/A'}</p>
                            <p className="text-xs text-gray-400">{citizen.district || 'N/A'}, {citizen.province || 'N/A'}</p>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${statusStyle.bg} ${statusStyle.text}`}>
                              <statusStyle.icon size={12} />
                              {statusStyle.label}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 hidden sm:table-cell">
                            <span className="text-gray-900 dark:text-white font-semibold">{citizen.complaints || 0}</span>
                            <span className="text-xs text-gray-400 ml-1">submitted</span>
                          </td>
                          <td className="px-5 py-3.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleViewCitizen(citizen._id)
                              }}
                              className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm hover:shadow-md"
                              title="View Details"
                            >
                              <HiEye size={16} />
                              View
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}