// Dummy API — no backend needed
// All responses are simulated locally

export const authAPI = {
  login: async (data) => {
    await new Promise(r => setTimeout(r, 500))

    const user = {
      _id: `user_${Date.now()}`,
      name: data.name || 'Demo User',
      email: data.email,
      role: 'citizen',
      createdAt: new Date().toISOString()
    }

    localStorage.setItem('civic_user', JSON.stringify(user))
    localStorage.setItem('civic_token', 'dummy_token')

    return {
      data: {
        success: true,
        user,
        token: 'dummy_token'
      }
    }
  },

  register: async (data) => {
    await new Promise(r => setTimeout(r, 500))

    const user = {
      _id: `user_${Date.now()}`,
      name: data.name,
      email: data.email,
      role: 'citizen',
      createdAt: new Date().toISOString()
    }

    localStorage.setItem('civic_user', JSON.stringify(user))
    localStorage.setItem('civic_token', 'dummy_token')

    return {
      data: {
        success: true,
        user,
        token: 'dummy_token'
      }
    }
  },

  logout: async () => {
    await new Promise(r => setTimeout(r, 200))

    localStorage.removeItem('civic_user')
    localStorage.removeItem('civic_token')

    return { data: { success: true } }
  },

  forgotPassword: async (email) => {
    await new Promise(r => setTimeout(r, 800))

    return {
      data: {
        success: true,
        message: 'Reset link sent!'
      }
    }
  },

  resetPassword: async (token, password) => {
    await new Promise(r => setTimeout(r, 800))

    return {
      data: {
        success: true
      }
    }
  },

  verifyEmail: async (token) => {
    await new Promise(r => setTimeout(r, 500))

    return {
      data: {
        success: true
      }
    }
  },

  getProfile: async () => {
    await new Promise(r => setTimeout(r, 300))

    const user = JSON.parse(
      localStorage.getItem('civic_user') || '{}'
    )

    return { data: user }
  },

  updateProfile: async (data) => {
    await new Promise(r => setTimeout(r, 600))

    const existing = JSON.parse(
      localStorage.getItem('civic_user') || '{}'
    )

    const updated = {
      ...existing,
      ...data
    }

    localStorage.setItem(
      'civic_user',
      JSON.stringify(updated)
    )

    return { data: updated }
  },

  changePassword: async (data) => {
    await new Promise(r => setTimeout(r, 600))

    if (data.currentPassword !== 'demo123') {
      throw {
        response: {
          data: {
            message:
              'Current password is incorrect. Use: demo123'
          }
        }
      }
    }

    return {
      data: {
        success: true
      }
    }
  },

  refreshToken: async () => {
    return {
      data: {
        token: localStorage.getItem('civic_token')
      }
    }
  }
}