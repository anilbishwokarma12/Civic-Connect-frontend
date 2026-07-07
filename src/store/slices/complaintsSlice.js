// src/store/slices/complaintsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { complaintsAPI } from '../../api/complaints'

// ── FETCH COMPLAINTS ──
export const fetchComplaints = createAsyncThunk(
  'complaints/fetchComplaints',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await complaintsAPI.getMyComplaints(params)
      return response.data || response
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch complaints')
    }
  }
)

// ── FETCH COMPLAINT BY ID ──
export const fetchComplaintById = createAsyncThunk(
  'complaints/fetchComplaintById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await complaintsAPI.getById(id)
      return response.data || response
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch complaint')
    }
  }
)

// ── SUBMIT COMPLAINT ──
export const submitComplaint = createAsyncThunk(
  'complaints/submitComplaint',
  async (formData, { rejectWithValue }) => {
    try {
      // If formData is FormData, convert to JSON
      let data = formData
      if (formData instanceof FormData) {
        data = {
          title: formData.get('title'),
          description: formData.get('description'),
          category: formData.get('category'),
          priority: formData.get('priority'),
          isEmergency: formData.get('isEmergency') === 'true',
          location: JSON.parse(formData.get('location') || '{}')
        }
      }
      
      const response = await complaintsAPI.create(data)
      return response.data || response
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to submit complaint')
    }
  }
)

// ── UPDATE COMPLAINT STATUS ──
export const updateComplaintStatus = createAsyncThunk(
  'complaints/updateComplaintStatus',
  async ({ id, status, notes }, { rejectWithValue }) => {
    try {
      const response = await complaintsAPI.update(id, { status, notes })
      return response.data || response
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update complaint')
    }
  }
)

// ── DELETE COMPLAINT ──
export const deleteComplaint = createAsyncThunk(
  'complaints/deleteComplaint',
  async (id, { rejectWithValue }) => {
    try {
      await complaintsAPI.delete(id)
      return id
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete complaint')
    }
  }
)

// ── SLICE ──
const complaintsSlice = createSlice({
  name: 'complaints',
  initialState: {
    list: [],
    selected: null,
    loading: false,
    error: null,
    filters: { status: '', category: '', priority: '', search: '' },
    totalCount: 0
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    setSelected: (state, action) => {
      state.selected = action.payload
    },
    addComplaint: (state, action) => {
      state.list.unshift(action.payload)
      state.totalCount++
    },
    updateComplaint: (state, action) => {
      const idx = state.list.findIndex(c => c._id === action.payload._id)
      if (idx !== -1) state.list[idx] = { ...state.list[idx], ...action.payload }
      if (state.selected?._id === action.payload._id) {
        state.selected = { ...state.selected, ...action.payload }
      }
    },
    updateStatus: (state, action) => {
      const { id, status, notes } = action.payload
      const idx = state.list.findIndex(c => c._id === id)
      if (idx !== -1) {
        state.list[idx].status = status
        state.list[idx].updatedAt = new Date().toISOString()
        state.list[idx].timeline = [
          ...(state.list[idx].timeline || []),
          { status, notes, createdAt: new Date().toISOString(), updatedBy: 'Admin' }
        ]
      }
      if (state.selected?._id === id) {
        state.selected.status = status
        state.selected.updatedAt = new Date().toISOString()
        state.selected.timeline = [
          ...(state.selected.timeline || []),
          { status, notes, createdAt: new Date().toISOString(), updatedBy: 'Admin' }
        ]
      }
    },
    addRealtimeComplaint: (state, action) => {
      state.list.unshift(action.payload)
      state.totalCount++
    },
    updateRealtimeComplaint: (state, action) => {
      const idx = state.list.findIndex(c => c._id === action.payload._id)
      if (idx !== -1) state.list[idx] = action.payload
    },
    clearComplaints: (state) => {
      state.list = []
      state.selected = null
      state.totalCount = 0
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    clearError: (state) => {
      state.error = null
    }
  },
  extraReducers: (builder) => {
    builder
      // ── FETCH COMPLAINTS ──
      .addCase(fetchComplaints.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchComplaints.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload?.complaints || []
        state.totalCount = action.payload?.total || 0
        state.error = null
      })
      .addCase(fetchComplaints.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // ── FETCH COMPLAINT BY ID ──
      .addCase(fetchComplaintById.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchComplaintById.fulfilled, (state, action) => {
        state.loading = false
        state.selected = action.payload
        state.error = null
      })
      .addCase(fetchComplaintById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // ── SUBMIT COMPLAINT ──
      .addCase(submitComplaint.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(submitComplaint.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload) {
          state.list.unshift(action.payload)
          state.totalCount++
        }
        state.error = null
      })
      .addCase(submitComplaint.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // ── UPDATE COMPLAINT STATUS ──
      .addCase(updateComplaintStatus.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateComplaintStatus.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload) {
          const idx = state.list.findIndex(c => c._id === action.payload._id)
          if (idx !== -1) {
            state.list[idx] = action.payload
          }
          if (state.selected?._id === action.payload._id) {
            state.selected = action.payload
          }
        }
        state.error = null
      })
      .addCase(updateComplaintStatus.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // ── DELETE COMPLAINT ──
      .addCase(deleteComplaint.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteComplaint.fulfilled, (state, action) => {
        state.loading = false
        state.list = state.list.filter(c => c._id !== action.payload)
        state.totalCount = state.list.length
        state.error = null
      })
      .addCase(deleteComplaint.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  }
})

// ── EXPORT ALL ACTIONS ──
export const {
  setFilters,
  setSelected,
  addComplaint,
  updateComplaint,
  updateStatus,
  addRealtimeComplaint,
  updateRealtimeComplaint,
  clearComplaints,
  setLoading,
  clearError
} = complaintsSlice.actions

export default complaintsSlice.reducer