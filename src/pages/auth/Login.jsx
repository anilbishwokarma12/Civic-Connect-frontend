// src/pages/auth/Login.jsx
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { loginUser, clearError } from '../../store/slices/authSlice'
import { motion } from 'framer-motion'
import { HiShieldCheck, HiEye, HiEyeSlash } from 'react-icons/hi2'
import toast from 'react-hot-toast'

export default function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error, isAuthenticated, user } = useSelector(s => s.auth)

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow]         = useState(false)

  // ✅ Redirect after login
  useEffect(() => {
    console.log('🔍 Auth state:', { isAuthenticated, user })
    
    if (!isAuthenticated || !user) {
      console.log('⏳ Not authenticated yet, waiting...')
      return
    }
    
    console.log('✅ Authenticated! User data:', user)
    
    // ✅ Get role from user
    const role = user.role || user.roles?.[0] || ''
    const roleLower = role.toString().toLowerCase()
    
    console.log('👤 User role:', role)
    console.log('👤 Role lowercase:', roleLower)
    
    // ✅ Redirect based on role
    if (roleLower === 'admin') { 
      console.log('👉 Redirecting to /admin')
      navigate('/admin', { replace: true })
    } else if (roleLower === 'worker') { 
      console.log('👉 Redirecting to /worker')
      navigate('/worker', { replace: true })
    } else if (roleLower === 'citizen') { 
      console.log('👉 Redirecting to /dashboard')
      navigate('/dashboard', { replace: true })
    } else {
      console.log('⚠️ Unknown role, redirecting to /dashboard')
      navigate('/dashboard', { replace: true })
    }
  }, [isAuthenticated, user, navigate])

  // ✅ Enhanced error handling with specific error messages
  useEffect(() => {
    if (error) {
      // ✅ Check for different error types and show appropriate messages
      const errorLower = error.toLowerCase()
      
      if (errorLower.includes('password') || 
          errorLower.includes('credentials') ||
          errorLower.includes('bad credentials') ||
          errorLower.includes('invalid password')) {
        toast.error('❌ Incorrect password. Please try again.')
      } else if (errorLower.includes('email') || 
                 errorLower.includes('not found') ||
                 errorLower.includes('no user')) {
        toast.error('❌ Email not found. Please check your email address.')
      } else if (errorLower.includes('verified') || 
                 errorLower.includes('verify')) {
        toast.error('❌ Please verify your email before logging in.')
      } else if (errorLower.includes('locked') || 
                 errorLower.includes('disabled')) {
        toast.error('❌ Your account is locked. Please contact support.')
      } else {
        toast.error(error || '❌ Login failed. Please try again.')
      }
      
      dispatch(clearError())
    }
  }, [error, dispatch])

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // ✅ Frontend validations with toast popups
    if (!email) {
      toast.error('❌ Please enter your email address')
      return
    }
    if (!password) {
      toast.error('❌ Please enter your password')
      return
    }
    if (password.length < 6) {
      toast.error('❌ Password must be at least 6 characters')
      return
    }
    
    toast.loading('Signing in...', { id: 'login-loading' })
    dispatch(loginUser({ email, password }))
  }

  // ✅ Show loading while redirecting
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Signing in...</p>
        </div>
      </div>
    )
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

        {/* Login Form */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'} 
                  value={password} 
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 pr-11 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                />
                <button 
                  type="button" 
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {show ? <HiEyeSlash size={18} /> : <HiEye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Link 
                to="/forgot-password" 
                className="text-sm text-blue-600 hover:underline dark:text-blue-400"
              >
                Forgot password?
              </Link>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          Don't have an account? <Link to="/register" className="text-blue-600 hover:underline font-medium">Register</Link>
        </p>

      </motion.div>
    </div>
  )
}