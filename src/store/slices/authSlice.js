import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { authAPI } from '../../api/auth'

// ── REGISTER THUNK ──
export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const mappedData = {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        phone: userData.phone || '',
        address: userData.address || '',
        bio: userData.bio || '',
        role: userData.role ? userData.role.toUpperCase() : 'CITIZEN',
        citizenshipNo: userData.idNumber || '',
        idType: userData.idType || ''
      }
      
      console.log('📤 Sending to API:', mappedData)
      
      const response = await authAPI.register(mappedData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.message || 'Registration failed')
    }
  }
)

// ── LOGIN THUNK ── (✅ FIXED)
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue, dispatch }) => {
    try {
      const response = await authAPI.login(credentials)
      
      console.log('📤 Login response:', response)  // Debug log
      console.log('📤 Response data:', response.data)  // Debug log
      
      // ✅ Check if we have user data
      const userData = response.data?.user || response.data?.data?.user
      const token = response.data?.token || response.data?.data?.token
      
      console.log('👤 User data:', userData)  // Debug log
      console.log('👤 User role:', userData?.role)  // Debug log
      
      // ✅ Store token and user
      if (token) {
        localStorage.setItem('civic_token', token)
      }
      if (userData) {
        localStorage.setItem('civic_user', JSON.stringify(userData))
      }
      
      // ✅ Return the user data
      return { 
        user: userData, 
        token: token,
        success: true 
      }
    } catch (error) {
      console.error('❌ Login error:', error)
      return rejectWithValue(error.message || 'Login failed')
    }
  }
)

// ── LOGOUT THUNK ──
export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await authAPI.logout()
      return true
    } catch (error) {
      return rejectWithValue(error.message || 'Logout failed')
    }
  }
)

// ── GET PROFILE THUNK ──
export const getProfile = createAsyncThunk(
  'auth/getProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authAPI.getProfile()
      return response.data
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to get profile')
    }
  }
)

// ── UPDATE PROFILE THUNK ──
export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await authAPI.updateProfile(profileData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update profile')
    }
  }
)

// ── CHANGE PASSWORD THUNK ──
export const changePassword = createAsyncThunk(
  'auth/changePassword',
  async (passwordData, { rejectWithValue }) => {
    try {
      const response = await authAPI.changePassword(passwordData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to change password')
    }
  }
)

// ── LOAD USER FROM LOCALSTORAGE ──
const loadUser = () => {
  try {
    const raw = localStorage.getItem('civic_user')
    if (raw) {
      const u = JSON.parse(raw)
      if (u && u.role) return u
    }
  } catch {}
  return null
}

const saved = loadUser()

// ── SLICE ──
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: saved,
    isAuthenticated: !!saved,
    loading: false,
    error: null,
    registrationSuccess: false,
  },
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    resetRegSuccess: (state) => {
      state.registrationSuccess = false
    },
    clearRegistrationSuccess: (state) => {
      state.registrationSuccess = false
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload }
      localStorage.setItem('civic_user', JSON.stringify(state.user))
    },
  },
  extraReducers: (builder) => {
    builder
      // ── REGISTER ──
      .addCase(registerUser.pending, (state) => {
        state.loading = true
        state.error = null
        state.registrationSuccess = false
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false
        state.registrationSuccess = true
        state.error = null
        if (action.payload?.user) {
          state.user = action.payload.user
          state.isAuthenticated = true
          localStorage.setItem('civic_user', JSON.stringify(action.payload.user))
        }
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        state.registrationSuccess = false
      })

      // ── LOGIN ── (✅ FIXED)
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        console.log('✅ Login fulfilled, payload:', action.payload)  // Debug log
        
        // ✅ Handle different response structures
        const userData = action.payload?.user || action.payload
        
        if (userData) {
          state.user = userData
          state.isAuthenticated = true
          state.error = null
          localStorage.setItem('civic_user', JSON.stringify(userData))
          console.log('✅ User stored in Redux:', state.user)  // Debug log
        } else {
          console.warn('⚠️ No user data in login response:', action.payload)
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        console.error('❌ Login rejected:', action.payload)  // Debug log
      })

      // ── LOGOUT ──
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
        state.isAuthenticated = false
        state.error = null
      })

      // ── GET PROFILE ──
      .addCase(getProfile.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload) {
          state.user = action.payload
          state.isAuthenticated = true
          localStorage.setItem('civic_user', JSON.stringify(action.payload))
        }
        state.error = null
      })
      .addCase(getProfile.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // ── UPDATE PROFILE ──
      .addCase(updateProfile.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload) {
          state.user = { ...state.user, ...action.payload }
          localStorage.setItem('civic_user', JSON.stringify(state.user))
        }
        state.error = null
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // ── CHANGE PASSWORD ──
      .addCase(changePassword.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.loading = false
        state.error = null
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const {
  clearError,
  resetRegSuccess,
  clearRegistrationSuccess,
  updateUser,
} = authSlice.actions

export default authSlice.reducer