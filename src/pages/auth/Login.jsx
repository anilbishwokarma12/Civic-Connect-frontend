import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { loginUser, clearError } from '../../store/slices/authSlice'
import { motion } from 'framer-motion'
import { HiShieldCheck, HiArrowRight, HiEye, HiEyeSlash } from 'react-icons/hi2'
import toast from 'react-hot-toast'

const DEMOS = [
  { role: 'Citizen',  email: 'citizen@demo.com', emoji: '👤', border: 'border-blue-400',   bg: 'bg-blue-50 dark:bg-blue-900/20'     },
  { role: 'Admin',    email: 'admin@demo.com',   emoji: '🛡️', border: 'border-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/20' },
  { role: 'Worker',   email: 'worker@demo.com',  emoji: '👷', border: 'border-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/20' }
]

export default function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error, isAuthenticated, user } = useSelector(s => s.auth)

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow]         = useState(false)
  const [active, setActive]     = useState(null)

  useEffect(() => {
    if (!isAuthenticated || !user) return
    if (user.role === 'admin')  { navigate('/admin',     { replace: true }); return }
    if (user.role === 'worker') { navigate('/worker',    { replace: true }); return }
    navigate('/dashboard', { replace: true })
  }, [isAuthenticated, user])

  useEffect(() => {
    if (error) {
      toast.error(error)
      dispatch(clearError())
      setActive(null)
    }
  }, [error])

  const doQuick = (acc) => {
    setActive(acc.role)
    dispatch(loginUser({ email: acc.email, password: 'demo123' }))
  }

  const doManual = (e) => {
    e.preventDefault()
    if (!email || !password) { toast.error('Fill in email and password'); return }
    setActive('manual')
    dispatch(loginUser({ email, password }))
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }} className="w-full max-w-md space-y-4">

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
            <HiShieldCheck size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Civic Connect</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">AI-Powered Civic Management</p>
        </div>

        {/* One-click demo */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="font-bold text-gray-800 dark:text-white text-sm">⚡ One-Click Demo</span>
            <span className="ml-auto text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full">No backend</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {DEMOS.map(acc => (
              <button key={acc.role} onClick={() => doQuick(acc)} disabled={loading}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all disabled:opacity-60 hover:shadow-md ${acc.border} ${acc.bg}`}>
                <span className="text-2xl">
                  {active === acc.role && loading
                    ? <span className="block w-6 h-6 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
                    : acc.emoji
                  }
                </span>
                <span className="text-xs font-bold text-gray-800 dark:text-white">{acc.role}</span>
                <span className="text-xs text-gray-400 font-mono leading-tight text-center">{acc.email}</span>
              </button>
            ))}
          </div>

          <p className="text-center text-xs text-gray-400 mt-3">
            Password for all: <code className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded font-bold text-gray-700 dark:text-gray-300">demo123</code>
          </p>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-gray-200 dark:bg-gray-800" />
          <span className="text-xs text-gray-400">or sign in manually</span>
          <div className="flex-1 h-px bg-gray-200 dark:bg-gray-800" />
        </div>

        {/* Manual form */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
          <form onSubmit={doManual} className="space-y-3">
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="Email (e.g. admin@demo.com)"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
            />
            <div className="relative">
              <input
                type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Password (demo123)"
                className="w-full px-4 py-3 pr-11 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
              />
              <button type="button" onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {show ? <HiEyeSlash size={18} /> : <HiEye size={18} />}
              </button>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2">
              {active === 'manual' && loading
                ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in...</>
                : 'Sign In'
              }
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          No account? <Link to="/register" className="text-blue-600 hover:underline font-medium">Register</Link>
        </p>

      </motion.div>
    </div>
  )
}