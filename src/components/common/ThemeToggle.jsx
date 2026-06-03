import { motion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'
import { HiSun, HiMoon } from 'react-icons/hi2'

const ThemeToggle = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme()

  return (
    <motion.button
      onClick={toggleTheme}
      whileTap={{ scale: 0.9 }}
      className={`relative w-10 h-10 rounded-xl flex items-center justify-center
        bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700
        text-gray-600 dark:text-gray-400 transition-all duration-200 ${className}`}
      aria-label="Toggle theme"
    >
      <motion.div
        initial={false}
        animate={{ rotate: theme === 'dark' ? 180 : 0 }}
        transition={{ duration: 0.4, type: 'spring', stiffness: 200 }}
      >
        {theme === 'dark' ? <HiMoon size={18} /> : <HiSun size={18} />}
      </motion.div>
    </motion.button>
  )
}

export default ThemeToggle