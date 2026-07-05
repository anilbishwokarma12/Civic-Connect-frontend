import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'

import { fetchWorkers } from '../../store/slices/workersSlice'
import { workersAPI } from '../../api/workers'

import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import Modal from '../../components/common/Modal'
import SkeletonLoader from '../../components/common/SkeletonLoader'

import {
  HiPlus,
  HiTrash,
  HiPencil,
  HiStar,
  HiCheckCircle,
  HiClock,
  HiXMark,
} from 'react-icons/hi2'

import toast from 'react-hot-toast'

const STATUS_COLORS = {
  available:
    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',

  busy:
    'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',

  offline:
    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

export default function WorkerManagement() {
  const [sidebarOpen, setSidebarOpen] =
    useState(false)

  const [modalOpen, setModalOpen] =
    useState(false)

  const [editingWorker, setEditingWorker] =
    useState(null)

  const [search, setSearch] = useState('')

  const [formData, setFormData] =
    useState({
      name: '',
      email: '',
      phone: '',
      department: '',
      status: 'available',
    })

  const dispatch = useDispatch()

  const {
    list: workers = [],
    loading,
  } = useSelector(
    (state) => state.workers
  )

  useEffect(() => {
    dispatch(fetchWorkers())
  }, [dispatch])

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      department: '',
      status: 'available',
    })

    setEditingWorker(null)
  }

  const openCreateModal = () => {
    resetForm()
    setModalOpen(true)
  }

  const openEditModal = (worker) => {
    setEditingWorker(worker)

    setFormData({
      name: worker.name || '',
      email: worker.email || '',
      phone: worker.phone || '',
      department:
        worker.department || '',
      status:
        worker.status || 'available',
    })

    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      if (editingWorker) {
        await workersAPI.update(
          editingWorker._id,
          formData
        )

        toast.success(
          'Worker updated successfully'
        )
      } else {
        await workersAPI.create(formData)

        toast.success(
          'Worker created successfully'
        )
      }

      dispatch(fetchWorkers())

      setModalOpen(false)

      resetForm()
    } catch (error) {
      toast.error('Operation failed')
    }
  }

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Delete this worker?'
    )

    if (!confirmDelete) return

    try {
      await workersAPI.delete(id)

      dispatch(fetchWorkers())

      toast.success(
        'Worker deleted successfully'
      )
    } catch (error) {
      toast.error('Delete failed')
    }
  }

  const filteredWorkers = workers.filter(
    (worker) => {
      const s = search.toLowerCase()

      return (
        worker.name
          ?.toLowerCase()
          .includes(s) ||
        worker.email
          ?.toLowerCase()
          .includes(s) ||
        worker.department
          ?.toLowerCase()
          .includes(s)
      )
    }
  )

  const stats = {
    total: workers.length,

    available: workers.filter(
      (w) => w.status === 'available'
    ).length,

    busy: workers.filter(
      (w) => w.status === 'busy'
    ).length,

    offline: workers.filter(
      (w) => w.status === 'offline'
    ).length,
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() =>
          setSidebarOpen(false)
        }
      />

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden lg:ml-64">
        {/* Navbar */}
        <Navbar
          title="Worker Management"
          onMenuClick={() =>
            setSidebarOpen(true)
          }
        />

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Worker Management
              </h1>

              <p className="mt-1 text-gray-600 dark:text-gray-400">
                Manage workers, analytics and
                assignments.
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
            >
              <HiPlus className="h-5 w-5" />
              Add Worker
            </button>
          </div>

          {/* Stats */}
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    Total Workers
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                    {stats.total}
                  </h2>
                </div>

                <HiStar className="h-10 w-10 text-blue-500" />
              </div>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    Available
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-green-600">
                    {stats.available}
                  </h2>
                </div>

                <HiCheckCircle className="h-10 w-10 text-green-500" />
              </div>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    Busy
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-orange-500">
                    {stats.busy}
                  </h2>
                </div>

                <HiClock className="h-10 w-10 text-orange-500" />
              </div>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    Offline
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-red-500">
                    {stats.offline}
                  </h2>
                </div>

                <HiXMark className="h-10 w-10 text-red-500" />
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="mb-6 rounded-2xl bg-white p-4 shadow-sm dark:bg-gray-900">
            <input
              type="text"
              placeholder="Search workers..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          {/* Worker Cards */}
          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {[...Array(6)].map(
                (_, index) => (
                  <SkeletonLoader
                    key={index}
                    className="h-64 rounded-2xl"
                  />
                )
              )}
            </div>
          ) : filteredWorkers.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm dark:bg-gray-900">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                No workers found
              </h3>

              <p className="mt-2 text-gray-500">
                Try changing search terms.
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                layout
                className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
              >
                {filteredWorkers.map(
                  (worker) => (
                    <motion.div
                      key={worker._id}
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
                      className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-900"
                    >
                      <div className="mb-4 flex items-start justify-between">
                        <div>
                          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {worker.name}
                          </h2>

                          <p className="text-sm text-gray-500">
                            {worker.email}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            STATUS_COLORS[
                              worker.status
                            ]
                          }`}
                        >
                          {worker.status}
                        </span>
                      </div>

                      <div className="space-y-2 text-sm">
                        <p className="text-gray-600 dark:text-gray-300">
                          📞 {worker.phone}
                        </p>

                        <p className="text-gray-600 dark:text-gray-300">
                          🏢{' '}
                          {worker.department}
                        </p>

                        <p className="text-gray-600 dark:text-gray-300">
                          ⭐ Rating:{' '}
                          {worker.rating || 0}
                        </p>
                      </div>

                      <div className="mt-5 flex gap-3">
                        <button
                          onClick={() =>
                            openEditModal(
                              worker
                            )
                          }
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
                        >
                          <HiPencil className="h-4 w-4" />
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            handleDelete(
                              worker._id
                            )
                          }
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-white transition hover:bg-red-700"
                        >
                          <HiTrash className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    </motion.div>
                  )
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() =>
          setModalOpen(false)
        }
        title={
          editingWorker
            ? 'Edit Worker'
            : 'Add Worker'
        }
      >
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <input
            type="text"
            placeholder="Worker Name"
            value={formData.name}
            onChange={(e) =>
              setFormData({
                ...formData,
                name: e.target.value,
              })
            }
            required
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />

          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) =>
              setFormData({
                ...formData,
                email: e.target.value,
              })
            }
            required
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />

          <input
            type="text"
            placeholder="Phone"
            value={formData.phone}
            onChange={(e) =>
              setFormData({
                ...formData,
                phone: e.target.value,
              })
            }
            required
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />

          <input
            type="text"
            placeholder="Department"
            value={formData.department}
            onChange={(e) =>
              setFormData({
                ...formData,
                department:
                  e.target.value,
              })
            }
            required
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />

          <select
            value={formData.status}
            onChange={(e) =>
              setFormData({
                ...formData,
                status: e.target.value,
              })
            }
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="available">
              Available
            </option>

            <option value="busy">
              Busy
            </option>

            <option value="offline">
              Offline
            </option>
          </select>

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            {editingWorker
              ? 'Update Worker'
              : 'Create Worker'}
          </button>
        </form>
      </Modal>
    </div>
  )
}