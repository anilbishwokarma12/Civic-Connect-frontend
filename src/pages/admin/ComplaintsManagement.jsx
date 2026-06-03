import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'

import {
  fetchComplaints,
  updateComplaintStatus,
} from '../../store/slices/complaintsSlice'

import { fetchWorkers } from '../../store/slices/workersSlice'

import { complaintsAPI } from '../../api/complaints'

import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import ComplaintCard from '../../components/complaints/ComplaintCard'
import Modal from '../../components/common/Modal'
import SkeletonLoader from '../../components/common/SkeletonLoader'

import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUS,
} from '../../utils/constants'

import {
  HiMagnifyingGlass,
  HiFunnel,
  HiArrowDownTray,
} from 'react-icons/hi2'

import toast from 'react-hot-toast'
import { downloadBlob } from '../../utils/helpers'

export default function ComplaintsManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [assignModal, setAssignModal] = useState({
    open: false,
    complaint: null,
  })

  const [selectedWorker, setSelectedWorker] =
    useState('')

  const [search, setSearch] = useState('')

  const [filters, setFilters] = useState({
    status: '',
    category: '',
    priority: '',
  })

  const dispatch = useDispatch()

  const {
    list: complaints = [],
    loading,
  } = useSelector(
    (state) => state.complaints
  )

  const {
    list: workers = [],
  } = useSelector(
    (state) => state.workers
  )

  useEffect(() => {
    dispatch(fetchComplaints({}))
    dispatch(fetchWorkers())
  }, [dispatch])

  const handleApprove = async (id) => {
    try {
      await dispatch(
        updateComplaintStatus({
          id,
          status: 'approved',
          notes: 'Approved by admin',
        })
      ).unwrap()

      toast.success('Complaint approved')
    } catch (error) {
      toast.error('Failed to approve')
    }
  }

  const handleReject = async (id) => {
    try {
      await dispatch(
        updateComplaintStatus({
          id,
          status: 'rejected',
          notes: 'Rejected by admin',
        })
      ).unwrap()

      toast.success('Complaint rejected')
    } catch (error) {
      toast.error('Failed to reject')
    }
  }

  const handleAssign = async () => {
    if (!selectedWorker) {
      toast.error('Select a worker')
      return
    }

    try {
      await complaintsAPI.assign(
        assignModal.complaint._id,
        selectedWorker
      )

      await dispatch(fetchComplaints({}))

      setAssignModal({
        open: false,
        complaint: null,
      })

      setSelectedWorker('')

      toast.success('Worker assigned!')
    } catch (error) {
      toast.error('Failed to assign worker')
    }
  }

  const handleExport = async (format) => {
    try {
      const blob =
        await complaintsAPI.exportData(
          format,
          filters
        )

      downloadBlob(
        blob.data,
        `complaints-${Date.now()}.${format}`
      )

      toast.success(
        `Exported as ${format.toUpperCase()}`
      )
    } catch (error) {
      toast.error('Export failed')
    }
  }

  const filtered = complaints.filter((c) => {
    if (
      filters.status &&
      c.status !== filters.status
    )
      return false

    if (
      filters.category &&
      c.category !== filters.category
    )
      return false

    if (
      filters.priority &&
      c.priority !== filters.priority
    )
      return false

    if (search) {
      const s = search.toLowerCase()

      return (
        c.title
          ?.toLowerCase()
          .includes(s) ||
        c.complaintId
          ?.toLowerCase()
          .includes(s) ||
        c.description
          ?.toLowerCase()
          .includes(s)
      )
    }

    return true
  })

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() =>
          setSidebarOpen(false)
        }
      />

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Navbar */}
        <Navbar
          title="Complaints Management"
          onMenuClick={() =>
            setSidebarOpen(true)
          }
        />

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Complaints Management
              </h1>

              <p className="mt-1 text-gray-600 dark:text-gray-400">
                Manage complaints, approvals,
                assignments and reports.
              </p>
            </div>

            {/* Export Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() =>
                  handleExport('csv')
                }
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
              >
                <HiArrowDownTray className="h-5 w-5" />
                CSV
              </button>

              <button
                onClick={() =>
                  handleExport('pdf')
                }
                className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-white transition hover:bg-red-700"
              >
                <HiArrowDownTray className="h-5 w-5" />
                PDF
              </button>
            </div>
          </div>

          {/* Search + Filters */}
          <div className="mb-6 rounded-2xl bg-white p-4 shadow-sm dark:bg-gray-900">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {/* Search */}
              <div className="relative">
                <HiMagnifyingGlass className="absolute left-3 top-3 h-5 w-5 text-gray-400" />

                <input
                  type="text"
                  placeholder="Search complaints..."
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                  className="w-full rounded-xl border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              {/* Status */}
              <select
                value={filters.status}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    status: e.target.value,
                  })
                }
                className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="">
                  All Status
                </option>

                {Object.values(
                  COMPLAINT_STATUS
                ).map((status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status}
                  </option>
                ))}
              </select>

              {/* Category */}
              <select
                value={filters.category}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    category: e.target.value,
                  })
                }
                className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="">
                  All Categories
                </option>

                {COMPLAINT_CATEGORIES.map(
                  (category) => (
                    <option
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  )
                )}
              </select>

              {/* Priority */}
              <select
                value={filters.priority}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    priority: e.target.value,
                  })
                }
                className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="">
                  All Priorities
                </option>

                <option value="low">
                  Low
                </option>

                <option value="medium">
                  Medium
                </option>

                <option value="high">
                  High
                </option>

                <option value="urgent">
                  Urgent
                </option>
              </select>
            </div>
          </div>

          {/* Complaints */}
          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {[...Array(6)].map((_, index) => (
                <SkeletonLoader
                  key={index}
                  className="h-64 rounded-2xl"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm dark:bg-gray-900">
              <HiFunnel className="mx-auto mb-4 h-14 w-14 text-gray-400" />

              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                No complaints found
              </h3>

              <p className="mt-2 text-gray-500 dark:text-gray-400">
                Try changing filters or
                search terms.
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                layout
                className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
              >
                {filtered.map(
                  (complaint) => (
                    <motion.div
                      key={complaint._id}
                      layout
                      initial={{
                        opacity: 0,
                        y: 20,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      exit={{
                        opacity: 0,
                        y: -20,
                      }}
                      transition={{
                        duration: 0.3,
                      }}
                    >
                      <ComplaintCard
                        complaint={complaint}
                        onApprove={() =>
                          handleApprove(
                            complaint._id
                          )
                        }
                        onReject={() =>
                          handleReject(
                            complaint._id
                          )
                        }
                        onAssign={() =>
                          setAssignModal({
                            open: true,
                            complaint,
                          })
                        }
                      />
                    </motion.div>
                  )
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      {/* Assign Worker Modal */}
      <Modal
        isOpen={assignModal.open}
        onClose={() =>
          setAssignModal({
            open: false,
            complaint: null,
          })
        }
        title="Assign Worker"
      >
        <div className="space-y-4">
          <select
            value={selectedWorker}
            onChange={(e) =>
              setSelectedWorker(
                e.target.value
              )
            }
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="">
              Select Worker
            </option>

            {workers.map((worker) => (
              <option
                key={worker._id}
                value={worker._id}
              >
                {worker.name}
              </option>
            ))}
          </select>

          <button
            onClick={handleAssign}
            className="w-full rounded-xl bg-blue-600 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            Assign Worker
          </button>
        </div>
      </Modal>
    </div>
  )
}