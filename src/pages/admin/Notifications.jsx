import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import toast from 'react-hot-toast'

import {
  HiBell,
  HiMegaphone,
  HiExclamationTriangle,
  HiCheckCircle,
  HiClock,
  HiXMark,
  HiUserGroup,
  HiUsers,
  HiMapPin,
  HiPaperAirplane,  // ← CHANGED: HiSend → HiPaperAirplane
  HiPlusCircle,
} from 'react-icons/hi2'

const DUMMY_NOTIFICATIONS = [
  {
    id: 'not_001',
    type: 'emergency',
    title: '🚨 Emergency Alert: Flood Warning',
    message: 'Heavy rainfall expected in Kathmandu Valley. Citizens are advised to stay safe and report any emergencies.',
    sentAt: new Date(Date.now() - 1800000).toISOString(),
    sentBy: 'Admin',
    audience: 'All Citizens',
    priority: 'high',
    read: false,
  },
  {
    id: 'not_002',
    type: 'announcement',
    title: '📢 New Feature: AI Complaint Classification',
    message: 'We have launched AI-powered complaint classification to help faster resolution.',
    sentAt: new Date(Date.now() - 86400000).toISOString(),
    sentBy: 'Admin',
    audience: 'All Users',
    priority: 'medium',
    read: false,
  },
  {
    id: 'not_003',
    type: 'maintenance',
    title: '🔧 Scheduled Maintenance - Oct 25',
    message: 'System will be down for maintenance on Oct 25, 2:00 AM - 4:00 AM.',
    sentAt: new Date(Date.now() - 172800000).toISOString(),
    sentBy: 'Admin',
    audience: 'All Users',
    priority: 'low',
    read: true,
  },
  {
    id: 'not_004',
    type: 'department',
    title: '🏛️ Roads Department Update',
    message: 'New road repair schedule for Sector 12 has been published.',
    sentAt: new Date(Date.now() - 259200000).toISOString(),
    sentBy: 'Admin',
    audience: 'Citizens',
    priority: 'medium',
    read: true,
  },
]

const NOTIFICATION_TYPES = {
  announcement: { label: 'Announcement', icon: HiMegaphone, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  emergency: { label: 'Emergency', icon: HiExclamationTriangle, color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30' },
  maintenance: { label: 'Maintenance', icon: HiClock, color: 'text-orange-600', bg: 'bg-orange-100 dark:bg-orange-900/30' },
  department: { label: 'Department', icon: HiUsers, color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30' },
}

export default function Notifications() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifications, setNotifications] = useState(DUMMY_NOTIFICATIONS)
  const [showSendModal, setShowSendModal] = useState(false)
  const [newNotification, setNewNotification] = useState({
    type: 'announcement',
    title: '',
    message: '',
    audience: 'All Users',
    priority: 'medium',
  })

  const stats = useMemo(() => ({
    total: notifications.length,
    unread: notifications.filter(n => !n.read).length,
    emergency: notifications.filter(n => n.type === 'emergency').length,
  }), [notifications])

  const markAsRead = (id) => {
    setNotifications(prev => prev.map(n =>
      n.id === id ? { ...n, read: true } : n
    ))
    toast.success('Marked as read')
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    toast.success('All notifications marked as read')
  }

  const deleteNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
    toast.success('Notification deleted')
  }

  const handleSendNotification = () => {
    if (!newNotification.title || !newNotification.message) {
      toast.error('Please fill in all fields')
      return
    }

    const notification = {
      id: `not_${Date.now()}`,
      ...newNotification,
      sentAt: new Date().toISOString(),
      sentBy: 'Admin',
      read: false,
    }

    setNotifications(prev => [notification, ...prev])
    setShowSendModal(false)
    setNewNotification({
      type: 'announcement',
      title: '',
      message: '',
      audience: 'All Users',
      priority: 'medium',
    })
    toast.success('Notification sent successfully!')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar title="Notifications" onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Send announcements and manage notifications
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium text-sm transition-colors"
              >
                <HiCheckCircle size={16} /> Mark All Read
              </button>
              <button
                onClick={() => setShowSendModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-purple-500/20"
              >
                <HiPlusCircle size={18} /> New Notification
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total Notifications', value: stats.total, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30', icon: HiBell },
              { label: 'Unread', value: stats.unread, color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30', icon: HiClock },
              { label: 'Emergency Alerts', value: stats.emergency, color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30', icon: HiExclamationTriangle },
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

          {/* Notifications List */}
          <div className="space-y-3">
            <AnimatePresence>
              {notifications.map((notification) => {
                const type = NOTIFICATION_TYPES[notification.type] || NOTIFICATION_TYPES.announcement
                return (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className={`bg-white dark:bg-gray-900 rounded-2xl border p-5 transition-all ${
                      notification.read 
                        ? 'border-gray-200 dark:border-gray-800 opacity-70'
                        : 'border-purple-200 dark:border-purple-800 shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-xl ${type.bg} flex items-center justify-center flex-shrink-0`}>
                        <type.icon size={18} className={type.color} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="font-bold text-gray-900 dark:text-white">{notification.title}</h3>
                          {!notification.read && (
                            <span className="text-xs px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full font-semibold">
                              New
                            </span>
                          )}
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                            notification.priority === 'high' 
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                              : notification.priority === 'medium'
                              ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                          }`}>
                            {notification.priority}
                          </span>
                          <span className="text-xs text-gray-400">• {notification.audience}</span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{notification.message}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-gray-400">
                          <span>Sent: {new Date(notification.sentAt).toLocaleString()}</span>
                          <span>• By: {notification.sentBy}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {!notification.read && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="p-2 rounded-xl text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                            title="Mark as read"
                          >
                            <HiCheckCircle size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => deleteNotification(notification.id)}
                          className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          title="Delete"
                        >
                          <HiXMark size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>

            {notifications.length === 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-14 text-center">
                <HiBell size={48} className="mx-auto text-gray-300 dark:text-gray-700 mb-4" />
                <h3 className="font-bold text-gray-700 dark:text-gray-300 mb-2">No notifications</h3>
                <p className="text-sm text-gray-400">Send your first notification to citizens</p>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Send Notification Modal */}
      <AnimatePresence>
        {showSendModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowSendModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full p-6 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <HiMegaphone size={20} className="text-purple-600" />
                  Send Notification
                </h3>
                <button
                  onClick={() => setShowSendModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
                >
                  <HiXMark size={20} className="text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide block mb-1.5">Type</label>
                  <select
                    value={newNotification.type}
                    onChange={(e) => setNewNotification({...newNotification, type: e.target.value})}
                    className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
                  >
                    {Object.entries(NOTIFICATION_TYPES).map(([key, val]) => (
                      <option key={key} value={key}>{val.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide block mb-1.5">Title</label>
                  <input
                    type="text"
                    value={newNotification.title}
                    onChange={(e) => setNewNotification({...newNotification, title: e.target.value})}
                    placeholder="Notification title..."
                    className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide block mb-1.5">Message</label>
                  <textarea
                    value={newNotification.message}
                    onChange={(e) => setNewNotification({...newNotification, message: e.target.value})}
                    placeholder="Notification message..."
                    rows={4}
                    className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide block mb-1.5">Audience</label>
                    <select
                      value={newNotification.audience}
                      onChange={(e) => setNewNotification({...newNotification, audience: e.target.value})}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
                    >
                      <option value="All Users">All Users</option>
                      <option value="All Citizens">All Citizens</option>
                      <option value="Workers">Workers</option>
                      <option value="Admins">Admins</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide block mb-1.5">Priority</label>
                    <select
                      value={newNotification.priority}
                      onChange={(e) => setNewNotification({...newNotification, priority: e.target.value})}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowSendModal(false)}
                  className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendNotification}
                  className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <HiPaperAirplane size={16} /> Send  {/* ← CHANGED: HiSend → HiPaperAirplane */}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}