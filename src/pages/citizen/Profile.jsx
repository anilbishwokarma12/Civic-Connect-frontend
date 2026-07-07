import { useState } from 'react'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { updateUser } from '../../store/slices/authSlice'
import { authAPI } from '../../api/auth'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import { useAuth } from '../../hooks/useAuth'
import { HiUser, HiEnvelope, HiPhone, HiLockClosed, HiCamera, HiCheckCircle, HiBell } from 'react-icons/hi2'
import { useNotifications } from '../../context/NotificationContext'
import toast from 'react-hot-toast'

export default function Profile() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(false)
  const dispatch = useDispatch()
  const { user } = useAuth()
  const { requestPermission } = useNotifications()

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || ''
  })

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '', newPassword: '', confirmPassword: ''
  })

  const handleProfileSave = async () => {
    setLoading(true)
    try {
      await authAPI.updateProfile(profileForm)
      dispatch(updateUser(profileForm))
      toast.success('Profile updated!')
    } catch (error) {
      toast.error(error?.message || 'Failed to update profile')
    }
    finally { setLoading(false) }
  }

  const handlePasswordChange = async () => {
    // ✅ Frontend validations with toast popups
    if (!passwordForm.currentPassword) {
      toast.error('❌ Please enter your current password')
      return
    }
    if (!passwordForm.newPassword) {
      toast.error('❌ Please enter a new password')
      return
    }
    if (!passwordForm.confirmPassword) {
      toast.error('❌ Please confirm your new password')
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('❌ Passwords do not match')
      return
    }
    if (passwordForm.newPassword.length < 8) {
      toast.error('❌ Password must be at least 8 characters')
      return
    }
    
    setLoading(true)
    try {
      await authAPI.changePassword(passwordForm)
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success('✅ Password changed successfully!')
    } catch (error) {
      // ✅ Detailed error handling with specific messages
      const errorMessage = error?.message || ''
      
      if (errorMessage.toLowerCase().includes('current password') || 
          errorMessage.toLowerCase().includes('old password') ||
          errorMessage.toLowerCase().includes('invalid password')) {
        toast.error('❌ Current password is incorrect. Please try again.')
      } else if (errorMessage.toLowerCase().includes('same')) {
        toast.error('❌ New password must be different from current password')
      } else if (errorMessage.toLowerCase().includes('confirm')) {
        toast.error('❌ Password confirmation does not match')
      } else {
        toast.error(errorMessage || '❌ Failed to change password. Please try again.')
      }
    }
    finally { setLoading(false) }
  }

  const handleNotificationPermission = async () => {
    const result = await requestPermission()
    if (result === 'granted') toast.success('Notifications enabled!')
    else toast.error('Notification permission denied')
  }

  const tabs = [
    { id: 'profile', label: 'Profile Info' },
    { id: 'security', label: 'Security' },
    { id: 'notifications', label: 'Notifications' }
  ]

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Profile Settings" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Avatar Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="card p-6 flex items-center gap-5">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center
                  text-primary-700 dark:text-primary-400 font-bold text-3xl">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary-600 text-white rounded-full
                  flex items-center justify-center hover:bg-primary-700 transition-colors">
                  <HiCamera size={14} />
                </button>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
                <span className={`badge mt-1 capitalize ${
                  user?.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                  user?.role === 'worker' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                  'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                }`}>{user?.role}</span>
              </div>
            </motion.div>

            {/* Tabs */}
            <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
              {tabs.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                    activeTab === tab.id ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'
                  }`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="card p-6 space-y-5">
                <h3 className="font-semibold text-gray-900 dark:text-white">Personal Information</h3>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
                    <div className="relative">
                      <HiUser size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))}
                        className="input-field pl-9" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Phone</label>
                    <div className="relative">
                      <HiPhone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input value={profileForm.phone} onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))}
                        className="input-field pl-9" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
                  <div className="relative">
                    <HiEnvelope size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input value={profileForm.email} onChange={e => setProfileForm(f => ({ ...f, email: e.target.value }))}
                      type="email" className="input-field pl-9" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Bio</label>
                  <textarea value={profileForm.bio} onChange={e => setProfileForm(f => ({ ...f, bio: e.target.value }))}
                    placeholder="Tell us a bit about yourself..." rows={3} className="input-field resize-none" />
                </div>

                <button onClick={handleProfileSave} disabled={loading} className="btn-primary flex items-center gap-2">
                  {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <HiCheckCircle size={18} />}
                  Save Changes
                </button>
              </motion.div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="card p-6 space-y-5">
                <h3 className="font-semibold text-gray-900 dark:text-white">Change Password</h3>

                {[
                  { label: 'Current Password', key: 'currentPassword' },
                  { label: 'New Password', key: 'newPassword' },
                  { label: 'Confirm New Password', key: 'confirmPassword' }
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
                    <div className="relative">
                      <HiLockClosed size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="password" value={passwordForm[key]}
                        onChange={e => setPasswordForm(f => ({ ...f, [key]: e.target.value }))}
                        placeholder="••••••••" className="input-field pl-9" />
                    </div>
                  </div>
                ))}

                <button onClick={handlePasswordChange} disabled={loading} className="btn-primary flex items-center gap-2">
                  {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <HiLockClosed size={18} />}
                  Change Password
                </button>
              </motion.div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="card p-6 space-y-5">
                <h3 className="font-semibold text-gray-900 dark:text-white">Notification Preferences</h3>

                {[
                  { label: 'Complaint Status Updates', desc: 'Get notified when your complaint status changes', key: 'status' },
                  { label: 'Worker Assignment', desc: 'Notify when a worker is assigned to your complaint', key: 'assignment' },
                  { label: 'Resolution Complete', desc: 'Alert when your complaint is resolved', key: 'resolution' },
                  { label: 'Emergency Alerts', desc: 'Critical civic emergency notifications', key: 'emergency' }
                ].map((pref, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
                    <div>
                      <p className="font-medium text-sm text-gray-900 dark:text-white">{pref.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{pref.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer
                        dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white
                        after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white
                        after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600" />
                    </label>
                  </div>
                ))}

                <button onClick={handleNotificationPermission}
                  className="btn-secondary flex items-center gap-2 w-full justify-center">
                  <HiBell size={18} /> Enable Push Notifications
                </button>
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}