import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSelector, useDispatch } from 'react-redux'
import { markAsRead, markAllRead } from '../../store/slices/notificationsSlice'
import { HiBell, HiCheck } from 'react-icons/hi2'
import { timeAgo } from '../../utils/helpers'

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false)
  
  // ── FIX: Add fallback for undefined state ──
  const notificationsState = useSelector(state => state.notifications)
  const list = notificationsState?.list || []
  const unreadCount = notificationsState?.unreadCount || 0
  
  const dispatch = useDispatch()
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => { 
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false) 
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-10 h-10 rounded-xl flex items-center justify-center
          bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700
          text-gray-600 dark:text-gray-400 transition-all duration-200"
      >
        <HiBell size={20} />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white
              text-xs rounded-full flex items-center justify-center font-medium"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-12 w-80 bg-white dark:bg-gray-900
              border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl z-50"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
              {unreadCount > 0 && (
                <button 
                  onClick={() => {
                    dispatch(markAllRead())
                    // Optionally show toast
                  }}
                  className="text-xs text-primary-600 hover:underline flex items-center gap-1"
                >
                  <HiCheck size={14} /> Mark all read
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
              {list.length === 0 ? (
                <div className="py-8 text-center text-gray-400">
                  <HiBell size={32} className="mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No notifications</p>
                </div>
              ) : (
                list.slice(0, 10).map(n => (
                  <motion.div
                    key={n.id}
                    onClick={() => dispatch(markAsRead(n.id))}
                    whileHover={{ backgroundColor: 'rgba(0,0,0,0.02)' }}
                    className={`px-4 py-3 cursor-pointer ${!n.read ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''}`}
                  >
                    <p className={`text-sm ${!n.read ? 'font-medium text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                      {n.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default NotificationBell