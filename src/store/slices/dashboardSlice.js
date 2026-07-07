// src/store/slices/dashboardSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { complaintsAPI } from '../../api/complaints'

// ── FETCH DASHBOARD STATS ──
export const fetchDashboard = createAsyncThunk(
  'dashboard/fetchDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await complaintsAPI.getStats()
      console.log('📊 Dashboard stats from API:', response)
      // ✅ Handle different response structures safely
      const data = response?.data || response || {}
      return data
    } catch (error) {
      console.error('❌ Fetch dashboard error:', error)
      return rejectWithValue(error.message || 'Failed to fetch dashboard')
    }
  }
)

// ── FETCH MY COMPLAINTS ──
export const fetchMyComplaints = createAsyncThunk(
  'dashboard/fetchMyComplaints',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await complaintsAPI.getMyComplaints(params)
      console.log('📋 My complaints from API:', response)
      const data = response?.data || response || {}
      const paged = data.complaints || {}
      return {
        complaints: paged.content || [],
        total: paged.totalElements || 0
      }
    } catch (error) {
      console.error('❌ Fetch complaints error:', error)
      return rejectWithValue(error.message || 'Failed to fetch complaints')
    }
  }
)

// ── SLICE ──
const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    dashboardData: null,
    complaints: [],
    totalComplaints: 0,
    loading: false,
    error: null,
  },
  reducers: {
    clearDashboardError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false
        // ✅ Only set data if it's valid
        state.dashboardData = action.payload || null
        state.error = null
        console.log('✅ Dashboard data stored:', state.dashboardData)
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Failed to fetch dashboard'
        console.error('❌ Dashboard rejected:', action.payload)
      })
      .addCase(fetchMyComplaints.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchMyComplaints.fulfilled, (state, action) => {
        state.loading = false
        // ✅ Ensure complaints is always an array
        state.complaints = Array.isArray(action.payload?.complaints) ? action.payload.complaints : []
        state.totalComplaints = action.payload?.total || 0
        state.error = null
        console.log('✅ Complaints stored:', state.complaints.length)
      })
      .addCase(fetchMyComplaints.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Failed to fetch complaints'
        state.complaints = []
        state.totalComplaints = 0
        console.error('❌ Complaints rejected:', action.payload)
      })
  }
})

export const { clearDashboardError } = dashboardSlice.actions
export default dashboardSlice.reducer