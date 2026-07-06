import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Sidebar from '../../../components/common/Sidebar'
import Navbar from '../../../components/common/Navbar'
import toast from 'react-hot-toast'

import {
  HiUserPlus,
  HiUserGroup,
  HiCheckCircle,
  HiClock,
  HiEye,
  HiShieldCheck,
  HiXMark,
} from 'react-icons/hi2'

// Dummy new registrations
const NEW_REGISTRATIONS = [
  {
    _id: 'reg_001',
    name: 'Sita Sharma',
    email: 'sita@example.com',
    phone: '+91 9876543216',
    citizenshipNo: '7890-1234-5678',
    address: 'Balaju, Kathmandu',
    registeredAt: new Date(Date.now() - 3600000).toISOString(),
    status: 'pending',
    documents: ['Citizenship Front', 'Citizenship Back', 'Profile Photo']
  },
  {
    _id: 'reg_002',
    name: 'Ram Thapa',
    email: 'ram@example.com',
    phone: '+91 9876543217',
    citizenshipNo: '8901-2345-6789',
    address: 'Boudha, Kathmandu',
    registeredAt: new Date(Date.now() - 7200000).toISOString(),
    status: 'pending',
    documents: ['Citizenship Front', 'Citizenship Back']
  },
  {
    _id: 'reg_003',
    name: 'Gita Adhikari',
    email: 'gita@example.com',
    phone: '+91 9876543218',
    citizenshipNo: '9012-3456-7890',
    address: 'Thamel, Kathmandu',
    registeredAt: new Date(Date.now() - 18000000).toISOString(),
    status: 'pending',
    documents: ['Citizenship Front', 'Citizenship Back', 'Address Proof']
  },
  {
    _id: 'reg_004',
    name: 'Hari Poudel',
    email: 'hari@example.com',
    phone: '+91 9876543219',
    citizenshipNo: '0123-4567-8901',
    address: 'Koteshwor, Kathmandu',
    registeredAt: new Date(Date.now() - 86400000).toISOString(),
    status: 'pending',
    documents: ['Citizenship Front']
  },
]

export default function NewRegistrations() {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [registrations, setRegistrations] = useState(NEW_REGISTRATIONS)

  const stats = useMemo(() => ({
    total: registrations.length,
    today: registrations.filter(r => new Date(r.registeredAt).toDateString() === new Date().toDateString()).length,
    thisWeek: registrations.filter(r => {
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return new Date(r.registeredAt) > weekAgo
    }).length,
  }), [registrations])

  const handleVerify = (id) => {
    navigate(`/admin/citizens/verify/${id}`)
  }

  const handleView = (id) => {
    navigate(`/admin/citizens/${id}`)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar title="New Registrations" onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">New Registrations</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Verify and approve new citizen registrations
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total Pending', value: stats.total, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30', icon: HiUserGroup },
              { label: 'Today', value: stats.today, color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30', icon: HiUserPlus },
              { label: 'This Week', value: stats.thisWeek, color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30', icon: HiClock },
            ].map((s, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 flex items-center gap-4"
              >
                <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                  <s.icon size={18} className={s.color} />
                </div>
                <div>
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-gray-400">{s.label}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Registrations Table */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                    <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">Citizen</th>
                    <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide hidden sm:table-cell">Contact</th>
                    <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide hidden md:table-cell">Documents</th>
                    <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">Registered</th>
                    <th className="text-left px-5 py-3 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {registrations.map((reg) => (
                    <tr key={reg._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{reg.name}</p>
                          <p className="text-xs text-gray-400">{reg.citizenshipNo}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 hidden sm:table-cell">
                        <p className="text-gray-700 dark:text-gray-300">{reg.email}</p>
                        <p className="text-xs text-gray-400">{reg.phone}</p>
                      </td>
                      <td className="px-5 py-3.5 hidden md:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {reg.documents.map((doc, i) => (
                            <span key={i} className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-600 dark:text-gray-300">
                              {doc}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-gray-700 dark:text-gray-300">
                          {new Date(reg.registeredAt).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(reg.registeredAt).toLocaleTimeString()}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleVerify(reg._id)}
                            className="p-2 rounded-xl text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 transition-all"
                            title="Verify"
                          >
                            <HiShieldCheck size={16} />
                          </button>
                          <button
                            onClick={() => handleView(reg._id)}
                            className="p-2 rounded-xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
                            title="View Details"
                          >
                            <HiEye size={16} />
                          </button>
                          <button
                            onClick={() => toast.success('Registration rejected')}
                            className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                            title="Reject"
                          >
                            <HiXMark size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}