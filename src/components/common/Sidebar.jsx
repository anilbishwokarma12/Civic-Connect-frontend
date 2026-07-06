import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useSelector, useDispatch } from 'react-redux'
import { logoutUser } from '../../store/slices/authSlice'
import {
  HiHome, HiDocumentPlus, HiClipboardDocumentList, HiUser,
  HiChartBar, HiUsers, HiCpuChip, HiArrowRightOnRectangle,
  HiShieldCheck, HiXMark, HiWrenchScrewdriver, HiClock,
  HiUserGroup, HiBell, HiUserCircle,
  HiPaperAirplane,  // ← ADD THIS
} from 'react-icons/hi2'
import ThemeToggle from './ThemeToggle'

const NAV_LINKS = {
  citizen: [
    { to: '/dashboard', icon: HiHome, label: 'Dashboard' },
    { to: '/submit-complaint', icon: HiDocumentPlus, label: 'New Complaint' },
    { to: '/my-complaints', icon: HiClipboardDocumentList, label: 'My Complaints' },
    { to: '/profile', icon: HiUser, label: 'Profile' }
  ],
  admin: [
    { to: '/admin', icon: HiHome, label: 'Dashboard' },
    { to: '/admin/complaints', icon: HiClipboardDocumentList, label: 'Complaints' },
    { to: '/admin/citizens', icon: HiUserGroup, label: 'Citizens' },
    { to: '/admin/workers', icon: HiUsers, label: 'Workers' },
    { to: '/admin/assistance', icon: HiPaperAirplane, label: 'Assistance' },  // ← ADD THIS
    { to: '/admin/analytics', icon: HiChartBar, label: 'Analytics' },
    { to: '/admin/ai-monitor', icon: HiCpuChip, label: 'AI Monitor' },
    { to: '/admin/notifications', icon: HiBell, label: 'Notifications' },
    { to: '/profile', icon: HiUserCircle, label: 'Profile' }
  ],
  worker: [
    { to: '/worker', icon: HiHome, label: 'My Tasks' },
    { to: '/worker/history', icon: HiClock, label: 'Task History' },
    { to: '/profile', icon: HiUser, label: 'Profile' }
  ]
}

const ROLE_STYLES = {
  citizen: { label: 'Citizen', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', banner: 'from-blue-600 to-cyan-500' },
  admin: { label: 'Administrator', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400', banner: 'from-purple-600 to-indigo-600' },
  worker: { label: 'Field Worker', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400', banner: 'from-orange-500 to-amber-500' }
}

export default function Sidebar({ isOpen, onClose }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector(state => state.auth)

  const role = user?.role || 'citizen'
  const links = NAV_LINKS[role] || NAV_LINKS.citizen
  const roleStyle = ROLE_STYLES[role] || ROLE_STYLES.citizen

  const handleLogout = async () => {
    await dispatch(logoutUser())
    navigate('/login')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-200 dark:border-gray-800">
        <div className={`w-10 h-10 bg-gradient-to-br ${roleStyle.banner} rounded-xl flex items-center justify-center flex-shrink-0`}>
          <HiShieldCheck size={22} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="font-bold text-gray-900 dark:text-white text-sm">Civic Connect</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Smart Civic Management</p>
        </div>
        <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex-shrink-0">
          <HiXMark size={18} className="text-gray-500" />
        </button>
      </div>

      {/* User Info */}
      <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${roleStyle.banner} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{user?.name || 'User'}</p>
            <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium mt-0.5 ${roleStyle.color}`}>
              {roleStyle.label}
            </span>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin' || to === '/worker' || to === '/dashboard'}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer text-sm font-medium ${
                isActive
                  ? `bg-gradient-to-r ${roleStyle.banner} text-white shadow-sm`
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
              }`
            }
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-800 space-y-2">
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">Theme</span>
          <ThemeToggle />
        </div>
        <button onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-all duration-200 text-sm font-medium">
          <HiArrowRightOnRectangle size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-gray-200 dark:border-gray-800 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
              className="fixed left-0 top-0 h-full w-72 z-50 lg:hidden border-r border-gray-200 dark:border-gray-800"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}