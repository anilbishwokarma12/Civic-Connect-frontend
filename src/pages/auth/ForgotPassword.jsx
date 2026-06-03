import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiShieldCheck, HiEnvelope, HiArrowLeft, HiCheckCircle } from 'react-icons/hi2'
import { authAPI } from '../../api/auth'
import toast from 'react-hot-toast'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    try {
      await authAPI.forgotPassword(email)
      setSent(true)
      toast.success('Reset link sent!')
    } catch {
      toast.error('Failed to send reset link. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/">
            <div className="w-14 h-14 bg-gradient-to-br from-primary-600 to-civic-teal rounded-2xl flex items-center justify-center mx-auto mb-4">
              <HiShieldCheck size={30} className="text-white" />
            </div>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {sent ? 'Email Sent!' : 'Reset Password'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            {sent ? `Check ${email} for a reset link` : 'Enter your email to receive a reset link'}
          </p>
        </div>

        <div className="card p-8">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center mx-auto">
                <HiCheckCircle size={32} className="text-green-600" />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                We sent a password reset link to <strong>{email}</strong>. Check your inbox and follow the instructions.
              </p>
              <button onClick={() => setSent(false)} className="btn-secondary w-full py-3">
                Try another email
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
                <div className="relative">
                  <HiEnvelope size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com" required className="input-field pl-10" />
                </div>
              </div>
              <motion.button type="submit" disabled={loading} whileTap={{ scale: 0.98 }}
                className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                {loading ? (
                  <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                ) : 'Send Reset Link'}
              </motion.button>
            </form>
          )}
        </div>

        <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400 mt-6 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
          <HiArrowLeft size={16} /> Back to login
        </Link>
      </motion.div>
    </div>
  )
}