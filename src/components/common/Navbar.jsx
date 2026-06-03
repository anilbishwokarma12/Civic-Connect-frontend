import { useState } from 'react'
import { motion } from 'framer-motion'
import { HiBars3, HiMagnifyingGlass, HiMapPin } from 'react-icons/hi2'
import NotificationBell from './NotificationBell'
import { useSocket } from '../../context/SocketContext'
import InstallButton from "./InstallButton";

const Navbar = ({ onMenuClick, title }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const { isConnected } = useSocket()

  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800
      flex items-center px-4 gap-4 sticky top-0 z-20">
      <button onClick={onMenuClick}
        className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
        <HiBars3 size={22} className="text-gray-600 dark:text-gray-400" />
      </button>

      <div className="flex-1 flex items-center gap-4">
        <h2 className="font-semibold text-gray-900 dark:text-white text-lg hidden sm:block">{title}</h2>
        <div className="flex-1 max-w-md hidden md:flex items-center gap-2 bg-gray-100 dark:bg-gray-800
          rounded-xl px-3 py-2">
          <HiMagnifyingGlass size={18} className="text-gray-400 flex-shrink-0" />
          <input
            value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search complaints, workers..."
            className="flex-1 bg-transparent text-sm text-gray-700 dark:text-gray-300
              placeholder-gray-400 outline-none"
          />
        </div>
      </div>

    <div className="flex items-center gap-2">
  {/* Connection Status */}
  <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full
    bg-gray-100 dark:bg-gray-800">
    <span className={`w-2 h-2 rounded-full ${
      isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-400'
    }`} />

    <span className="text-xs text-gray-500 dark:text-gray-400">
      {isConnected ? 'Live' : 'Offline'}
    </span>
  </div>

  <InstallButton />

  <NotificationBell />
</div>
    </header>
  )
}

export default Navbar