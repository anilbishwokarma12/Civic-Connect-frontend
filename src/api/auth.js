import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('civic_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('civic_token')
      localStorage.removeItem('civic_user')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  // ── REGISTER ──
  register: async (data) => {
    try {
      const payload = {
        fullName: data.name,
        email: data.email,
        password: data.password,
        phoneNumber: data.phone || '',
        address: data.address || '',
        bio: data.bio || '',
        role: data.role ? data.role.toUpperCase() : 'CITIZEN'
      }
      
      console.log('📤 Registration payload:', payload)
      
      const response = await api.post('/auth/register', payload)
      
      return {
        data: {
          success: true,
          message: response.data.message || 'Registration successful. Please verify your email.'
        }
      }
    } catch (error) {
      console.error('❌ Registration error:', error.response?.data || error)
      let message = 'Registration failed'
      if (error.response?.data?.message) {
        message = error.response.data.message
      } else if (error.response?.data?.errors) {
        const errors = error.response.data.errors
        message = Object.values(errors).join(', ')
      }
      throw { message }
    }
  },

  // ── LOGIN ── (✅ FIXED)
  login: async (data) => {
    try {
      console.log('🔐 Attempting login for:', data.email)
      
      const response = await api.post('/auth/login', {
        email: data.email,
        password: data.password,
      })
      
      console.log('📤 Full login response:', response.data)
      
      const authData = response.data?.data
      console.log('📤 Auth data from backend:', authData)
      
      // ✅ Your backend returns individual fields: { token, email, role, fullName, profileImageUrl }
      // Build user object from these fields
      const user = authData ? {
        email: authData.email,
        role: authData.role,
        fullName: authData.fullName || authData.name,
        profileImageUrl: authData.profileImageUrl || '',
        name: authData.fullName || authData.name,
      } : null
      
      console.log('👤 User object built:', user)
      console.log('👤 User role:', user?.role)
      
      if (authData?.token) {
        localStorage.setItem('civic_token', authData.token)
      }
      
      if (user) {
        localStorage.setItem('civic_user', JSON.stringify(user))
      }
      
      return {
        data: {
          success: true,
          message: response.data.message || 'Login successful',
          user: user,
          token: authData?.token || null
        }
      }
    } catch (error) {
      console.error('❌ Login API error:', error.response?.data || error)
      const message = error.response?.data?.message || 'Login failed'
      throw { message }
    }
  },

  // ── LOGOUT ──
  logout: async () => {
    try {
      localStorage.removeItem('civic_user')
      localStorage.removeItem('civic_token')
    } catch (error) {
      console.warn('Logout error:', error)
    }
    return { data: { success: true } }
  },

  // ── VERIFY EMAIL ──
  verifyEmail: async (token) => {
    try {
      const response = await api.get('/auth/verify-email', { params: { token } })
      return {
        data: {
          success: true,
          message: response.data.message || 'Email verified successfully'
        }
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Verification failed'
      throw { message }
    }
  },

  // ── RESEND VERIFICATION ──
  resendVerification: async (email) => {
    try {
      const response = await api.post('/auth/resend-verification', { email })
      return {
        data: {
          success: true,
          message: response.data.message || 'Verification email resent'
        }
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resend verification'
      throw { message }
    }
  },

  // ── FORGOT PASSWORD ──
  forgotPassword: async (email) => {
    try {
      const response = await api.post('/auth/forgot-password', { email })
      return {
        data: {
          success: true,
          message: response.data || 'Password reset link sent'
        }
      }
    } catch (error) {
      const message = error.response?.data || 'Failed to send reset link'
      throw { message }
    }
  },

  // ── RESET PASSWORD ──
  resetPassword: async (token, password) => {
    try {
      const response = await api.post('/auth/reset-password', {
        token,
        newPassword: password,
      })
      return {
        data: {
          success: true,
          message: response.data.message || 'Password reset successful'
        }
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to reset password'
      throw { message }
    }
  },

  // ── GET PROFILE ──
  getProfile: async () => {
    try {
      const response = await api.get('/user/me')
      const user = response.data?.data
      
      if (user) {
        localStorage.setItem('civic_user', JSON.stringify(user))
      }
      
      return { data: user }
    } catch (error) {
      const user = JSON.parse(localStorage.getItem('civic_user') || 'null')
      if (user) {
        return { data: user }
      }
      const message = error.response?.data?.message || 'Failed to get profile'
      throw { message }
    }
  },

  // ── UPDATE PROFILE ──
  updateProfile: async (data) => {
    try {
      const response = await api.put('/user/me', {
        name: data.name,
        phone: data.phone || '',
        address: data.address || ''
      })
      
      const updatedUser = response.data?.data
      
      if (updatedUser) {
        localStorage.setItem('civic_user', JSON.stringify(updatedUser))
      }
      
      return {
        data: updatedUser,
        message: response.data.message || 'Profile updated successfully'
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update profile'
      throw { message }
    }
  },

  // ── CHANGE PASSWORD ──
  changePassword: async (data) => {
    try {
      const response = await api.put('/user/me/password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword 
      })
      
      return {
        data: {
          success: true,
          message: response.data.message || 'Password changed successfully'
        }
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to change password'
      throw { message }
    }
  },

  // ── UPLOAD PROFILE IMAGE ──
  uploadProfileImage: async (file) => {
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await api.post('/user/profile-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      const updatedUser = response.data
      
      if (updatedUser) {
        localStorage.setItem('civic_user', JSON.stringify(updatedUser))
      }
      
      return { data: updatedUser }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to upload image'
      throw { message }
    }
  },

  // ── REMOVE PROFILE IMAGE ──
  removeProfileImage: async () => {
    try {
      const response = await api.delete('/user/me/profile-image')
      const updatedUser = response.data?.data
      
      if (updatedUser) {
        localStorage.setItem('civic_user', JSON.stringify(updatedUser))
      }
      
      return {
        data: updatedUser,
        message: response.data.message || 'Profile image removed'
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to remove image'
      throw { message }
    }
  }
}

export default api